import bank from '../data/questions.json';
import demoArchive from '../content/demo/manifest.json';

const retiredDemoIds = new Set(demoArchive.questionIds);

const PIN_ITERATIONS = 100000;
const AUTH_TTL = 30 * 24 * 60 * 60;
const RATE_WINDOW = 15 * 60;
const NAME_LIMIT = 10;
const IP_LIMIT = 50;
const BODY_LIMIT = 4096;
const encoder = new TextEncoder();
const questionCounts = new Map(bank.topics.map((topic) => [topic.id, 0]));
for (const question of bank.questions) {
  questionCounts.set(question.topic, (questionCounts.get(question.topic) || 0) + 1);
}
const publicTopics = bank.topics.map((topic) => ({
  id: topic.id,
  prefix: topic.prefix,
  title: topic.title,
  description: topic.description,
  count: questionCounts.get(topic.id) || 0,
}));
const topicIds = new Set(publicTopics.map((topic) => topic.id));

class ApiError extends Error {
  constructor(status, code, message, headers = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

const fail = (status, code, message, headers) => {
  throw new ApiError(status, code, message, headers);
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      Vary: 'Cookie',
      ...extraHeaders,
    },
  });
}

function ensureDatabase(env) {
  if (!env.DB) fail(503, 'SETUP_REQUIRED', 'База данных пока не настроена.');
}

function ensureSecret(env) {
  if (typeof env.AUTH_SECRET !== 'string' || env.AUTH_SECRET.length < 32) {
    fail(503, 'SETUP_REQUIRED', 'Вход пока не настроен: требуется секрет приложения.');
  }
}

function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function randomToken() {
  return toBase64(crypto.getRandomValues(new Uint8Array(32)))
    .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

async function sha256(value) {
  return toBase64(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  return crypto.subtle.sign('HMAC', key, encoder.encode(value));
}

async function hashPin(pin, salt, secret, iterations = PIN_ITERATIONS) {
  // The secret pepper stays outside D1; the per-user salt is safe to store there.
  const material = await hmac(secret, `devops-pin:${pin}`);
  const key = await crypto.subtle.importKey('raw', material, 'PBKDF2', false, ['deriveBits']);
  return toBase64(await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations,
  }, key, 256));
}

function equalHashes(left, right) {
  const a = fromBase64(left);
  const b = fromBase64(right);
  let difference = a.length ^ b.length;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index] ^ (b[index] || 0);
  }
  return difference === 0;
}

function normalizeName(value) {
  if (typeof value !== 'string' || value.length > 256) {
    fail(400, 'INVALID_NAME', 'Имя должно содержать от 2 до 32 символов.');
  }
  const name = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  if ([...name].length < 2 || [...name].length > 32 || !/^[\p{L}\p{N} _-]+$/u.test(name)) {
    fail(400, 'INVALID_NAME', 'Используй 2–32 символа: буквы, цифры, пробел, дефис или подчёркивание.');
  }
  // Unicode lowercasing plus the common case-fold expansions keeps names such as
  // STRASSE/straße and Greek final sigma consistent as well as Cyrillic/Latin.
  const key = name.toLowerCase().replaceAll('ß', 'ss').replaceAll('ς', 'σ');
  return { name, key };
}

function cookieName(request) {
  return new URL(request.url).protocol === 'https:' ? '__Host-devops_session' : 'devops_session';
}

function readToken(request) {
  const wanted = cookieName(request);
  const candidates = (request.headers.get('Cookie') || '').split(';')
    .map((item) => item.trim()).filter((item) => item.startsWith(`${wanted}=`));
  if (candidates.length !== 1) return null;
  const value = candidates[0].slice(wanted.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null;
}

function authCookie(request, token, maxAge = AUTH_TTL) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${cookieName(request)}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function signedInUser(request, env, required = true) {
  const token = readToken(request);
  if (!token) {
    if (required) fail(401, 'AUTH_REQUIRED', 'Войди по имени и PIN.');
    return null;
  }
  ensureSecret(env);
  const user = await env.DB.prepare(`
    SELECT u.id, u.name FROM auth_sessions a
    JOIN users u ON u.id = a.user_id WHERE a.token_hash = ? AND a.expires_at > ?
  `).bind(await sha256(token), Math.floor(Date.now() / 1000)).first();
  if (!user && required) fail(401, 'AUTH_REQUIRED', 'Войди по имени и PIN.');
  return user || null;
}

function checkMutationOrigin(request) {
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) {
    fail(403, 'ORIGIN_REJECTED', 'Этот запрос должен быть отправлен со страницы тренажёра.');
  }
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    fail(403, 'ORIGIN_REJECTED', 'Этот запрос должен быть отправлен со страницы тренажёра.');
  }
}

async function readBody(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    fail(415, 'JSON_REQUIRED', 'Запрос должен содержать JSON.');
  }
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > BODY_LIMIT) fail(413, 'BODY_TOO_LARGE', 'Слишком большой запрос.');
  const reader = request.body?.getReader();
  const chunks = [];
  let length = 0;
  if (reader) {
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > BODY_LIMIT) {
          await reader.cancel();
          fail(413, 'BODY_TOO_LARGE', 'Слишком большой запрос.');
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  try {
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('object required');
    return parsed;
  } catch {
    fail(400, 'INVALID_JSON', 'Не удалось прочитать запрос.');
  }
}

function onlyKeys(body, allowed) {
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    fail(400, 'INVALID_FIELDS', 'В запросе есть неизвестные поля.');
  }
}

async function checkLoginRate(request, env, nameKey) {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = (Math.floor(now / RATE_WINDOW) + 1) * RATE_WINDOW;
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const [nameDigest, ipDigest] = await Promise.all([
    hmac(env.AUTH_SECRET, `rate-name:${nameKey}`), hmac(env.AUTH_SECRET, `rate-ip:${ip}`),
  ]);
  const statement = (key) => env.DB.prepare(`
    INSERT INTO auth_limits (key, attempts, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET attempts = MIN(auth_limits.attempts + 1, 100000)
    RETURNING attempts
  `).bind(key, expiresAt);
  const result = await env.DB.batch([
    env.DB.prepare('DELETE FROM auth_limits WHERE expires_at <= ?').bind(now),
    env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at <= ?').bind(now),
    statement(`name:${toBase64(nameDigest)}`), statement(`ip:${toBase64(ipDigest)}`),
  ]);
  if (result[2].results[0].attempts > NAME_LIMIT || result[3].results[0].attempts > IP_LIMIT) {
    fail(429, 'TOO_MANY_ATTEMPTS', 'Слишком много попыток входа. Попробуй через несколько минут.', {
      'Retry-After': String(Math.max(1, expiresAt - now)),
    });
  }
}

async function authenticate(request, env, body) {
  onlyKeys(body, ['name', 'pin']);
  ensureSecret(env);
  const normalized = normalizeName(body.name);
  if (typeof body.pin !== 'string' || !/^[0-9]{4}$/.test(body.pin)) {
    fail(400, 'INVALID_PIN', 'PIN должен состоять ровно из четырёх цифр.');
  }
  await checkLoginRate(request, env, normalized.key);
  let user = await env.DB.prepare('SELECT * FROM users WHERE name_key = ?').bind(normalized.key).first();
  let created = false;
  if (!user) {
    const id = crypto.randomUUID();
    const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await hashPin(body.pin, salt, env.AUTH_SECRET);
    await env.DB.prepare(`
      INSERT OR IGNORE INTO users (id, name, name_key, pin_salt, pin_hash, pin_iterations, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(id, normalized.name, normalized.key, salt, hash, PIN_ITERATIONS, new Date().toISOString()).run();
    user = await env.DB.prepare('SELECT * FROM users WHERE name_key = ?').bind(normalized.key).first();
    created = user.id === id;
  }
  if (!created && !equalHashes(await hashPin(body.pin, user.pin_salt, env.AUTH_SECRET, user.pin_iterations), user.pin_hash)) {
    fail(401, 'INVALID_CREDENTIALS', 'Неверный PIN для этого имени.');
  }
  const token = randomToken();
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(`
    INSERT INTO auth_sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)
  `).bind(await sha256(token), user.id, new Date().toISOString(), now + AUTH_TTL).run();
  return json({ user: { id: user.id, name: user.name }, created }, created ? 201 : 200, {
    'Set-Cookie': authCookie(request, token),
  });
}

function sessionSummary(row) {
  return {
    id: row.id,
    status: row.finished_at ? 'completed' : 'active',
    startedAt: row.started_at,
    finishedAt: row.finished_at || null,
    topics: JSON.parse(row.topics_json),
    questionCount: row.question_count ?? JSON.parse(row.deck_json).length,
    answeredCount: row.cursor,
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
  };
}

function sessionView(row, includeAnswers = false) {
  const deck = JSON.parse(row.deck_json);
  const summary = sessionSummary(row);
  const question = !row.finished_at ? deck[row.cursor] : null;
  const current = question ? {
    id: question.id,
    topic: question.topic,
    title: question.title,
    question: question.question,
    revealed: Boolean(row.revealed),
    ...(row.revealed ? {
      answer: question.answer,
      keyPoints: question.keyPoints,
      sources: question.sources,
    } : {}),
  } : null;
  const result = { ...summary, current, exhausted: row.cursor >= deck.length };
  if (includeAnswers && row.finished_at) {
    const saved = JSON.parse(row.results_json);
    result.answers = saved.map((answer, index) => ({
      questionId: deck[index].id,
      topic: deck[index].topic,
      title: deck[index].title,
      question: deck[index].question,
      answer: deck[index].answer,
      keyPoints: deck[index].keyPoints,
      sources: deck[index].sources,
      correct: answer.correct,
      answeredAt: answer.answeredAt,
    }));
  }
  return result;
}

async function archiveDemoSession(env, row) {
  if (!row || row.finished_at || !JSON.parse(row.deck_json).some((question) => retiredDemoIds.has(question.id))) return row;
  // A previous Worker can still create a demo deck between the D1 migration
  // and the new deployment becoming live. Close that deck without touching
  // its answers or counters; the update also serializes with a late grade.
  await env.DB.prepare(`UPDATE training_sessions
    SET finished_at = ?, revealed = 0, version = version + 1
    WHERE id = ? AND user_id = ? AND finished_at IS NULL`)
    .bind(new Date().toISOString(), row.id, row.user_id).run();
  return env.DB.prepare('SELECT * FROM training_sessions WHERE id = ? AND user_id = ?').bind(row.id, row.user_id).first();
}

async function loadSession(env, userId, sessionId) {
  const row = await env.DB.prepare('SELECT * FROM training_sessions WHERE id = ? AND user_id = ?')
    .bind(sessionId, userId).first();
  if (!row) fail(404, 'SESSION_NOT_FOUND', 'Тренировка не найдена.');
  return archiveDemoSession(env, row);
}

const summaryColumns = `id, user_id, started_at, finished_at, topics_json,
  json_array_length(deck_json) AS question_count, cursor, correct_count, incorrect_count`;

async function bootstrap(request, env) {
  const user = await signedInUser(request, env, false);
  const base = {
    user,
    topics: publicTopics,
    questionCount: bank.questions.length,
    stats: { sessions: 0, total: 0, correct: 0, incorrect: 0 },
    activeSession: null,
    recentSessions: [],
  };
  if (!user) return json(base);
  const previous = await env.DB.prepare('SELECT * FROM training_sessions WHERE user_id = ? AND finished_at IS NULL').bind(user.id).first();
  const active = await archiveDemoSession(env, previous);
  const [stats, recent] = await Promise.all([
    env.DB.prepare(`
      SELECT COUNT(*) AS sessions, COALESCE(SUM(cursor), 0) AS total,
      COALESCE(SUM(correct_count), 0) AS correct, COALESCE(SUM(incorrect_count), 0) AS incorrect
      FROM training_sessions WHERE user_id = ? AND finished_at IS NOT NULL
    `).bind(user.id).first(),
    env.DB.prepare(`SELECT ${summaryColumns} FROM training_sessions
      WHERE user_id = ? AND finished_at IS NOT NULL ORDER BY finished_at DESC, id DESC LIMIT 5`).bind(user.id).all(),
  ]);
  return json({ ...base, stats, activeSession: active && !active.finished_at ? sessionView(active) : null, recentSessions: recent.results.map(sessionSummary) });
}

function shuffle(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    // Rejection sampling avoids modulo bias, including when the bank grows.
    const range = index + 1;
    const limit = Math.floor(0x100000000 / range) * range;
    let random;
    do { random = crypto.getRandomValues(new Uint32Array(1))[0]; } while (random >= limit);
    const target = random % range;
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

async function startSession(env, user, body) {
  onlyKeys(body, ['topics']);
  if (!Array.isArray(body.topics) || body.topics.length > topicIds.size || body.topics.some((id) => typeof id !== 'string' || !topicIds.has(id))) {
    fail(400, 'INVALID_TOPICS', 'Выбери темы из списка.');
  }
  const topics = [...new Set(body.topics)].sort();
  const deck = shuffle(bank.questions.filter((question) => !topics.length || topics.includes(question.topic)));
  if (!deck.length) fail(400, 'EMPTY_TOPIC', 'В выбранных темах пока нет вопросов.');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await env.DB.prepare(`
      INSERT OR IGNORE INTO training_sessions (id, user_id, started_at, topics_json, deck_json)
      VALUES (?, ?, ?, ?, ?)
    `).bind(crypto.randomUUID(), user.id, new Date().toISOString(), JSON.stringify(topics), JSON.stringify(deck)).run();
    const existing = await env.DB.prepare('SELECT * FROM training_sessions WHERE user_id = ? AND finished_at IS NULL').bind(user.id).first();
    const row = await archiveDemoSession(env, existing);
    if (row && !row.finished_at) return json(sessionView(row));
  }
  fail(409, 'STALE_SESSION', 'Состояние тренировки изменилось. Обнови страницу.');
}

function validateQuestionId(body) {
  if (typeof body.questionId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(body.questionId)) {
    fail(400, 'INVALID_QUESTION', 'Некорректный идентификатор вопроса.');
  }
}

async function revealAnswer(env, user, sessionId, body) {
  onlyKeys(body, ['questionId']);
  validateQuestionId(body);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const row = await loadSession(env, user.id, sessionId);
    const deck = JSON.parse(row.deck_json);
    if (row.finished_at) fail(409, 'SESSION_FINISHED', 'Эта тренировка уже завершена.');
    if (deck[row.cursor]?.id !== body.questionId) fail(409, 'STALE_QUESTION', 'Вопрос уже сменился. Обнови тренировку.');
    if (row.revealed) return json(sessionView(row));
    const updated = await env.DB.prepare(`
      UPDATE training_sessions SET revealed = 1, version = version + 1
      WHERE id = ? AND user_id = ? AND version = ? AND finished_at IS NULL
    `).bind(sessionId, user.id, row.version).run();
    if (updated.meta.changes) return json(sessionView({ ...row, revealed: 1, version: row.version + 1 }));
  }
  fail(409, 'STALE_SESSION', 'Состояние тренировки изменилось. Обнови страницу.');
}

async function gradeAnswer(env, user, sessionId, body) {
  onlyKeys(body, ['questionId', 'correct']);
  validateQuestionId(body);
  if (typeof body.correct !== 'boolean') fail(400, 'INVALID_GRADE', 'Выбери, правильно ли ты ответил.');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const row = await loadSession(env, user.id, sessionId);
    const deck = JSON.parse(row.deck_json);
    const results = JSON.parse(row.results_json);
    const previous = results.find((answer) => answer.questionId === body.questionId);
    if (previous) {
      if (previous.correct !== body.correct) fail(409, 'ANSWER_ALREADY_SAVED', 'Оценка этого ответа уже сохранена.');
      return json(sessionView(row, Boolean(row.finished_at)));
    }
    if (row.finished_at) fail(409, 'SESSION_FINISHED', 'Эта тренировка уже завершена.');
    if (deck[row.cursor]?.id !== body.questionId) fail(409, 'STALE_QUESTION', 'Вопрос уже сменился. Обнови тренировку.');
    if (!row.revealed) fail(409, 'ANSWER_NOT_REVEALED', 'Сначала открой ответ.');
    const nextResults = [...results, { questionId: body.questionId, correct: body.correct, answeredAt: new Date().toISOString() }];
    const correct = row.correct_count + Number(body.correct);
    const incorrect = row.incorrect_count + Number(!body.correct);
    const updated = await env.DB.prepare(`
      UPDATE training_sessions SET results_json = ?, cursor = cursor + 1, revealed = 0,
        correct_count = ?, incorrect_count = ?, version = version + 1
      WHERE id = ? AND user_id = ? AND version = ? AND finished_at IS NULL AND revealed = 1
    `).bind(JSON.stringify(nextResults), correct, incorrect, sessionId, user.id, row.version).run();
    if (updated.meta.changes) {
      return json(sessionView({
        ...row, results_json: JSON.stringify(nextResults), cursor: row.cursor + 1, revealed: 0,
        correct_count: correct, incorrect_count: incorrect, version: row.version + 1,
      }));
    }
  }
  fail(409, 'STALE_SESSION', 'Состояние тренировки изменилось. Обнови страницу.');
}

async function finishSession(env, user, sessionId, body) {
  onlyKeys(body, []);
  await loadSession(env, user.id, sessionId);
  // A single atomic update serializes finish with grades from other tabs. The
  // finished timestamp never changes on retries, and late grades are rejected.
  await env.DB.prepare(`
    UPDATE training_sessions SET finished_at = ?, version = version + 1
    WHERE id = ? AND user_id = ? AND finished_at IS NULL
  `).bind(new Date().toISOString(), sessionId, user.id).run();
  return json(sessionView(await loadSession(env, user.id, sessionId), true));
}

async function history(env, user, url) {
  const limitText = url.searchParams.get('limit') ?? '20';
  const offsetText = url.searchParams.get('offset') ?? '0';
  if (!/^\d{1,3}$/.test(limitText) || !/^\d{1,6}$/.test(offsetText)) fail(400, 'INVALID_PAGINATION', 'Некорректная страница истории.');
  const limit = Number(limitText);
  const offset = Number(offsetText);
  if (limit < 1 || limit > 100 || offset > 100000) fail(400, 'INVALID_PAGINATION', 'Некорректная страница истории.');
  const [sessions, count] = await Promise.all([
    env.DB.prepare(`SELECT ${summaryColumns} FROM training_sessions
      WHERE user_id = ? AND finished_at IS NOT NULL ORDER BY finished_at DESC, id DESC LIMIT ? OFFSET ?`).bind(user.id, limit, offset).all(),
    env.DB.prepare('SELECT COUNT(*) AS total FROM training_sessions WHERE user_id = ? AND finished_at IS NOT NULL').bind(user.id).first(),
  ]);
  return json({ sessions: sessions.results.map(sessionSummary), total: count.total });
}

const application = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }
    try {
      ensureDatabase(env);
      if (!['GET', 'POST'].includes(request.method)) fail(405, 'METHOD_NOT_ALLOWED', 'Этот метод не поддерживается.', { Allow: 'GET, POST' });
      let body;
      if (request.method === 'POST') { checkMutationOrigin(request); body = await readBody(request); }
      if (url.pathname === '/api/bootstrap' && request.method === 'GET') return await bootstrap(request, env);
      if (url.pathname === '/api/auth' && request.method === 'POST') return await authenticate(request, env, body);
      if (url.pathname === '/api/logout' && request.method === 'POST') {
        onlyKeys(body, []);
        const token = readToken(request);
        if (token) await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(await sha256(token)).run();
        return json({ ok: true }, 200, { 'Set-Cookie': authCookie(request, '', 0) });
      }
      const isSessions = url.pathname === '/api/sessions' && request.method === 'POST';
      const isHistory = url.pathname === '/api/history' && request.method === 'GET';
      const match = url.pathname.match(/^\/api\/sessions\/([0-9a-f-]{36})(?:\/(reveal|answers|finish))?$/);
      if (!isSessions && !isHistory && !match) fail(404, 'NOT_FOUND', 'Страница не найдена.');
      const user = await signedInUser(request, env);
      if (isSessions) return await startSession(env, user, body);
      if (isHistory) return await history(env, user, url);
      const [, sessionId, action] = match;
      if (request.method === 'GET' && !action) {
        const row = await loadSession(env, user.id, sessionId);
        return json(sessionView(row, Boolean(row.finished_at)));
      }
      if (request.method === 'POST') {
        if (action === 'reveal') return await revealAnswer(env, user, sessionId, body);
        if (action === 'answers') return await gradeAnswer(env, user, sessionId, body);
        if (action === 'finish') return await finishSession(env, user, sessionId, body);
      }
      fail(405, 'METHOD_NOT_ALLOWED', 'Этот метод не поддерживается.', { Allow: action ? 'POST' : 'GET' });
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message, code: error.code }, error.status, error.headers);
      console.error('DevOps API error', { name: error?.name || 'Error', route: url.pathname });
      return json({ error: 'Не удалось обработать запрос. Попробуй ещё раз.', code: 'INTERNAL_ERROR' }, 500);
    }
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol !== 'https:' && !local) {
      if (request.method === 'GET' || request.method === 'HEAD') {
        url.protocol = 'https:';
        return Response.redirect(url.toString(), 308);
      }
      // Never replay a PIN or another mutation across an HTTP redirect.
      return json({
        error: 'Открой тренажёр через HTTPS, чтобы войти и сохранить результаты.',
        code: 'HTTPS_REQUIRED',
      }, 403);
    }
    const response = await application.fetch(request, env);
    if (url.protocol !== 'https:') return response;
    const headers = new Headers(response.headers);
    headers.set('Strict-Transport-Security', 'max-age=31536000');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
