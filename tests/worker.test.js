import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';
import { loadContent } from '../scripts/content.mjs';

const root = resolve(import.meta.dirname, '..');
const origin = 'https://devops.test';
const fixture = {
  version: 1,
  updatedAt: '2026-11-30',
  topics: [
    { id: 'linux', prefix: 'L', title: 'Linux', description: 'Диагностика Linux' },
    { id: 'aws', prefix: 'A', title: 'AWS', description: 'Облачная инфраструктура' },
  ],
  questions: [
    { id: 'L1', topic: 'linux', title: 'Диск заполнен', question: 'Что проверить при ENOSPC?', answer: 'Проверь блоки и inode.', keyPoints: ['df -h', 'df -i'], sources: [{ title: 'GNU', url: 'https://www.gnu.org/software/coreutils/manual/' }] },
    { id: 'L2', topic: 'linux', title: 'Высокая нагрузка', question: 'Почему растёт load average?', answer: 'Проверь runnable и uninterruptible задачи.', keyPoints: ['vmstat', 'iostat'], sources: [{ title: 'Linux', url: 'https://docs.kernel.org/' }] },
    { id: 'A1', topic: 'aws', title: 'Доступ к S3', question: 'Как выдать доступ приложению?', answer: 'Назначь IAM role и минимальные разрешения.', keyPoints: ['IAM role', 'Least privilege'], sources: [{ title: 'AWS', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/' }] },
    { id: 'A2', topic: 'aws', title: 'Multi-AZ', question: 'Как пережить отказ зоны?', answer: 'Размести компоненты в нескольких AZ.', keyPoints: ['Multi-AZ', 'Failover'], sources: [{ title: 'AWS', url: 'https://docs.aws.amazon.com/' }] },
  ],
};

let mf;
let db;
let storage;
let originalScript;
function createRuntime(script) {
  return new Miniflare({
    resourcePersistencePath: storage,
    workers: [{
      config: {
        name: 'devops-integration-tests',
        compatibilityDate: '2026-07-01',
        manifest: {
          mainModule: 'worker.js',
          modules: { 'worker.js': { type: 'esm', contents: script } },
        },
        env: {
          AUTH_SECRET: { type: 'text', value: 'only-for-tests-this-secret-is-at-least-32-characters' },
          DB: { type: 'd1', id: 'devops-integration-tests' },
        },
      },
      // Simulate the trusted header Cloudflare supplies in production.
      dev: { stripCfConnectingIp: false },
    }],
  });
}

async function bundle(questionBank = fixture) {
  const output = await build({
    entryPoints: [resolve(root, 'src/worker.js')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    plugins: [{
      name: 'test-question-bank',
      setup(builder) {
        builder.onResolve({ filter: /questions\.json$/ }, () => ({ path: 'questions', namespace: 'test-bank' }));
        builder.onLoad({ filter: /.*/, namespace: 'test-bank' }, () => ({ contents: JSON.stringify(questionBank), loader: 'json' }));
      },
    }],
  });
  return output.outputFiles[0].text;
}

async function request(path, { method = 'GET', body, cookie, headers = {}, rawBody } = {}) {
  const requestHeaders = { ...headers };
  if (cookie) requestHeaders.Cookie = cookie;
  if (method === 'POST') {
    if (!Object.hasOwn(requestHeaders, 'Origin')) requestHeaders.Origin = origin;
    if (!Object.hasOwn(requestHeaders, 'Content-Type')) requestHeaders['Content-Type'] = 'application/json';
  }
  const response = await mf.dispatchFetch(`${origin}${path}`, {
    method,
    headers: requestHeaders,
    ...(method === 'POST' ? { body: rawBody ?? JSON.stringify(body ?? {}) } : {}),
  });
  const data = await response.json();
  return { response, status: response.status, data };
}

async function login(name = 'Ed', pin = '0123', headers = {}) {
  const result = await request('/api/auth', { method: 'POST', body: { name, pin }, headers });
  assert.ok([200, 201].includes(result.status), JSON.stringify(result.data));
  return { ...result, cookie: result.response.headers.get('Set-Cookie').split(';')[0] };
}

const post = (path, cookie, body = {}) => request(path, { method: 'POST', cookie, body });

describe('DevOps Challenge Worker with a real D1 database', { concurrency: false }, () => {
  before(async () => {
    storage = await mkdtemp(resolve(tmpdir(), 'devops-d1-'));
    originalScript = await bundle();
    mf = createRuntime(originalScript);
    db = await mf.getD1Database('DB');
    const migration = await readFile(resolve(root, 'migrations/0001_initial.sql'), 'utf8');
    const statements = migration.replace(/^--.*$/gm, '').split(';').map((sql) => sql.trim()).filter(Boolean);
    await db.batch(statements.map((sql) => db.prepare(sql)));
  });

  beforeEach(async () => {
    await db.batch([
      db.prepare('DELETE FROM training_sessions'),
      db.prepare('DELETE FROM auth_sessions'),
      db.prepare('DELETE FROM users'),
      db.prepare('DELETE FROM auth_limits'),
    ]);
  });

  after(async () => {
    if (mf) await mf.dispose();
    if (storage) await rm(storage, { recursive: true, force: true });
  });

  it('exposes the shared topics publicly without exposing answers or private history', async () => {
    const result = await request('/api/bootstrap');
    assert.equal(result.status, 200);
    assert.equal(result.data.user, null);
    assert.equal(result.data.questionCount, 4);
    assert.deepEqual(result.data.topics.map((topic) => topic.count), [2, 2]);
    assert.deepEqual(result.data.topics.map((topic) => topic.prefix), ['L', 'A']);
    assert.deepEqual(result.data.stats, { sessions: 0, total: 0, correct: 0, incorrect: 0 });
    assert.equal(result.data.activeSession, null);
    assert.equal(JSON.stringify(result.data).includes('Проверь блоки'), false);
    assert.equal(result.response.headers.get('Cache-Control'), 'no-store');
  });

  it('enforces HTTPS before pages and API mutations while retaining local HTTP development', async () => {
    for (const method of ['GET', 'HEAD']) {
      const redirect = await mf.dispatchFetch('http://devops.test/?from=test', { method, redirect: 'manual' });
      assert.equal(redirect.status, 308);
      assert.equal(redirect.headers.get('Location'), 'https://devops.test/?from=test');
    }
    for (const host of ['devops.test', 'localhost.attacker.test']) {
      const denied = await mf.dispatchFetch(`http://${host}/api/auth`, {
        method: 'POST',
        headers: { Origin: `http://${host}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Ed', pin: '0123' }),
        redirect: 'manual',
      });
      assert.equal(denied.status, 403);
      assert.equal((await denied.json()).code, 'HTTPS_REQUIRED');
      assert.equal(denied.headers.get('Set-Cookie'), null);
      assert.equal(denied.headers.get('Location'), null);
    }
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM users').first()).count, 0);
    assert.equal((await request('/api/bootstrap')).response.headers.get('Strict-Transport-Security'), 'max-age=31536000');
    const staticResponse = await mf.dispatchFetch(`${origin}/no-assets-in-test`);
    assert.equal(staticResponse.headers.get('Strict-Transport-Security'), 'max-age=31536000');
    for (const [index, host] of ['localhost', '127.0.0.1', '[::1]'].entries()) {
      const local = await mf.dispatchFetch(`http://${host}/api/auth`, {
        method: 'POST',
        headers: { Origin: `http://${host}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `Local${index}`, pin: '0123' }),
      });
      assert.equal(local.status, 201);
      assert.ok(local.headers.get('Set-Cookie').startsWith('devops_session='));
      assert.equal(local.headers.get('Set-Cookie').includes('; Secure'), false);
      assert.equal(local.headers.get('Strict-Transport-Security'), null);
    }
  });

  it('creates an account, normalizes its name, hashes the PIN and revokes logout sessions', async () => {
    const first = await login('  Эд   DevOps  ');
    assert.equal(first.status, 201);
    assert.equal(first.data.created, true);
    assert.equal(first.data.user.name, 'Эд DevOps');
    const cookie = first.response.headers.get('Set-Cookie');
    for (const attribute of ['__Host-devops_session=', 'HttpOnly', 'SameSite=Lax', 'Secure', 'Path=/']) assert.ok(cookie.includes(attribute));
    const saved = await db.prepare('SELECT * FROM users').first();
    assert.equal(saved.name_key, 'эд devops');
    assert.notEqual(saved.pin_hash, '0123');
    assert.equal(Buffer.from(saved.pin_hash, 'base64').length, 32);
    assert.equal(Buffer.from(saved.pin_salt, 'base64').length, 16);
    assert.equal(saved.pin_iterations, 100000);
    const storedToken = await db.prepare('SELECT token_hash FROM auth_sessions').first();
    assert.equal(storedToken.token_hash.includes(first.cookie.split('=')[1]), false);
    const second = await login('ЭД DEVOPS');
    assert.equal(second.data.created, false);
    assert.equal(second.data.user.id, first.data.user.id);
    const wrong = await post('/api/auth', null, { name: 'эд devops', pin: '9999' });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.data.code, 'INVALID_CREDENTIALS');
    assert.equal((await request('/api/bootstrap', { cookie: first.cookie })).data.user.id, saved.id);
    assert.equal((await post('/api/logout', first.cookie)).status, 200);
    assert.equal((await request('/api/bootstrap', { cookie: first.cookie })).data.user, null);
    assert.equal((await request('/api/bootstrap', { cookie: second.cookie })).data.user.id, saved.id);
  });

  it('normalizes full-width and common Unicode case-fold forms consistently', async () => {
    const wide = await login('Ｅｄ');
    const plain = await login('ed');
    assert.equal(wide.data.user.id, plain.data.user.id);
    const german = await login('Straße');
    const upper = await login('STRASSE');
    assert.equal(german.data.user.id, upper.data.user.id);
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM users').first()).count, 2);
  });

  it('lets only the winning PIN create a name when registrations race', async () => {
    const attempts = await Promise.all([
      post('/api/auth', null, { name: 'NewUser', pin: '0123' }),
      post('/api/auth', null, { name: 'newuser', pin: '9999' }),
    ]);
    assert.deepEqual(attempts.map((attempt) => attempt.status).sort(), [201, 401]);
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM users').first()).count, 1);
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM auth_sessions').first()).count, 1);
  });

  it('rejects malformed credentials, cross-origin mutations and oversized or non-JSON bodies', async () => {
    for (const pin of [1234, '123', '12345', '１２３４', 'abcd']) {
      assert.equal((await post('/api/auth', null, { name: 'Ed', pin })).status, 400);
    }
    for (const name of ['', 'E', '<script>', 'a'.repeat(33), { x: 1 }]) {
      assert.equal((await post('/api/auth', null, { name, pin: '0123' })).status, 400);
    }
    const otherOrigin = await request('/api/auth', { method: 'POST', body: { name: 'Ed', pin: '0123' }, headers: { Origin: 'https://evil.test' } });
    assert.equal(otherOrigin.status, 403);
    const missingOrigin = await request('/api/auth', { method: 'POST', body: { name: 'Ed', pin: '0123' }, headers: { Origin: '' } });
    assert.equal(missingOrigin.status, 403);
    const notJson = await request('/api/auth', { method: 'POST', rawBody: 'name=Ed&pin=0123', headers: { 'Content-Type': 'text/plain' } });
    assert.equal(notJson.status, 415);
    for (const rawBody of ['[]', 'null', '{bad']) assert.equal((await request('/api/auth', { method: 'POST', rawBody })).status, 400);
    assert.equal((await post('/api/auth', null, { name: 'Ed', pin: '0123', score: 100 })).data.code, 'INVALID_FIELDS');
    assert.equal((await request('/api/auth', { method: 'POST', rawBody: 'x'.repeat(5000) })).status, 413);
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM users').first()).count, 0);
  });

  it('persists an uninterrupted random training flow, makes writes idempotent and saves exact history', async () => {
    const { cookie } = await login();
    let current = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
    const id = current.id;
    assert.equal(current.questionCount, 2);
    assert.equal(current.current.topic, 'linux');
    assert.match(current.current.id, /^L[12]$/);
    assert.equal(current.current.revealed, false);
    assert.equal('answer' in current.current, false);
    assert.equal((await post('/api/sessions', cookie, { topics: ['aws'] })).data.id, id);
    const firstQuestion = current.current.id;
    assert.equal((await post(`/api/sessions/${id}/answers`, cookie, { questionId: firstQuestion, correct: true })).data.code, 'ANSWER_NOT_REVEALED');
    current = (await post(`/api/sessions/${id}/reveal`, cookie, { questionId: firstQuestion })).data;
    assert.equal(current.current.revealed, true);
    assert.ok(current.current.answer);
    assert.equal((await request('/api/bootstrap', { cookie })).data.activeSession.current.revealed, true);
    const savedFirst = current.current;
    current = (await post(`/api/sessions/${id}/answers`, cookie, { questionId: firstQuestion, correct: true })).data;
    assert.equal(current.answeredCount, 1);
    assert.equal(current.correctCount, 1);
    assert.equal(current.current.revealed, false);
    assert.notEqual(current.current.id, firstQuestion);
    assert.equal((await post(`/api/sessions/${id}/answers`, cookie, { questionId: firstQuestion, correct: true })).data.answeredCount, 1);
    assert.equal((await post(`/api/sessions/${id}/answers`, cookie, { questionId: firstQuestion, correct: false })).data.code, 'ANSWER_ALREADY_SAVED');
    assert.equal((await post(`/api/sessions/${id}/reveal`, cookie, { questionId: firstQuestion })).data.code, 'STALE_QUESTION');
    assert.equal((await request('/api/bootstrap', { cookie })).data.stats.sessions, 0);
    const secondQuestion = current.current.id;
    await post(`/api/sessions/${id}/reveal`, cookie, { questionId: secondQuestion });
    current = (await post(`/api/sessions/${id}/answers`, cookie, { questionId: secondQuestion, correct: false })).data;
    assert.equal(current.exhausted, true);
    assert.equal(current.current, null);
    const done = (await post(`/api/sessions/${id}/finish`, cookie)).data;
    assert.equal(done.status, 'completed');
    assert.deepEqual([done.answeredCount, done.correctCount, done.incorrectCount], [2, 1, 1]);
    assert.equal(done.answers.length, 2);
    assert.equal(done.answers[0].questionId, firstQuestion);
    assert.equal(done.answers[0].answer, savedFirst.answer);
    assert.equal(done.answers[0].correct, true);
    assert.equal(done.answers[1].correct, false);
    assert.equal((await post(`/api/sessions/${id}/finish`, cookie)).data.finishedAt, done.finishedAt);
    assert.deepEqual((await request('/api/bootstrap', { cookie })).data.stats, { sessions: 1, total: 2, correct: 1, incorrect: 1 });
    const history = (await request('/api/history?limit=1&offset=0', { cookie })).data;
    assert.equal(history.total, 1);
    assert.equal(history.sessions[0].id, id);
    assert.equal('answers' in history.sessions[0], false);
    assert.deepEqual((await request(`/api/sessions/${id}`, { cookie })).data.answers, done.answers);
    assert.notEqual((await post('/api/sessions', cookie, { topics: [] })).data.id, id);
  });

  it('keeps every session and its detail private to its account', async () => {
    const first = await login('First');
    const second = await login('Second');
    const session = (await post('/api/sessions', first.cookie, { topics: [] })).data;
    for (const action of ['reveal', 'answers', 'finish']) {
      const body = action === 'finish' ? {} : { questionId: session.current.id, ...(action === 'answers' ? { correct: true } : {}) };
      assert.equal((await post(`/api/sessions/${session.id}/${action}`, second.cookie, body)).status, 404);
    }
    assert.equal((await request(`/api/sessions/${session.id}`, { cookie: second.cookie })).status, 404);
    assert.equal((await request('/api/history', { cookie: second.cookie })).data.total, 0);
    assert.equal((await request('/api/bootstrap', { cookie: second.cookie })).data.activeSession, null);
    assert.equal((await post('/api/sessions', null, { topics: [] })).status, 401);
    assert.equal((await request(`/api/sessions/${session.id}`)).status, 401);
  });

  it('serializes concurrent starts and duplicate answers, including stale tabs', async () => {
    const { cookie } = await login();
    const starts = await Promise.all(Array.from({ length: 4 }, () => post('/api/sessions', cookie, { topics: ['linux'] })));
    assert.ok(starts.every((result) => result.status === 200));
    assert.equal(new Set(starts.map((result) => result.data.id)).size, 1);
    const session = starts[0].data;
    await post(`/api/sessions/${session.id}/reveal`, cookie, { questionId: session.current.id });
    const answers = await Promise.all(Array.from({ length: 4 }, () => post(`/api/sessions/${session.id}/answers`, cookie, { questionId: session.current.id, correct: true })));
    assert.ok(answers.every((result) => result.status === 200));
    assert.ok(answers.every((result) => result.data.answeredCount === 1));
    const row = await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(session.id).first();
    assert.equal(row.cursor, 1);
    assert.equal(JSON.parse(row.results_json).length, 1);
    const next = (await request(`/api/sessions/${session.id}`, { cookie })).data;
    assert.equal((await post(`/api/sessions/${session.id}/answers`, cookie, { questionId: next.current.id, correct: 'true' })).status, 400);
    assert.equal((await post(`/api/sessions/${session.id}/answers`, cookie, { questionId: next.current.id, correct: true, answeredAt: '1999-01-01' })).status, 400);
    await post(`/api/sessions/${session.id}/finish`, cookie);
    assert.equal((await post(`/api/sessions/${session.id}/answers`, cookie, { questionId: next.current.id, correct: true })).data.code, 'SESSION_FINISHED');
  });

  it('serializes finish against a racing grade without losing or adding answers after completion', async () => {
    const { cookie } = await login();
    const session = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
    await post(`/api/sessions/${session.id}/reveal`, cookie, { questionId: session.current.id });
    const [grade, finish] = await Promise.all([
      post(`/api/sessions/${session.id}/answers`, cookie, { questionId: session.current.id, correct: true }),
      post(`/api/sessions/${session.id}/finish`, cookie),
    ]);
    assert.equal(finish.status, 200);
    assert.ok([200, 409].includes(grade.status));
    const after = (await request(`/api/sessions/${session.id}`, { cookie })).data;
    assert.equal(after.status, 'completed');
    assert.equal(after.answeredCount, grade.status === 200 ? 1 : 0);
    assert.equal(after.answers.length, after.answeredCount);
    assert.equal(after.correctCount, after.answeredCount);
  });

  it('supports an explicitly finished empty session and rejects unknown filters or pagination', async () => {
    const { cookie } = await login();
    for (const topics of [['unknown'], 'linux', [1], null]) {
      assert.equal((await post('/api/sessions', cookie, { topics })).status, 400);
    }
    const session = (await post('/api/sessions', cookie, { topics: [] })).data;
    const done = (await post(`/api/sessions/${session.id}/finish`, cookie)).data;
    assert.equal(done.answeredCount, 0);
    assert.deepEqual(done.answers, []);
    assert.equal((await request('/api/history', { cookie })).data.total, 1);
    for (const search of ['limit=0', 'limit=101', 'offset=-1', 'offset=100001', 'limit=2.5']) {
      assert.equal((await request(`/api/history?${search}`, { cookie })).status, 400);
    }
  });

  it('limits PIN guessing across IPs and expires old limits without blocking normal login forever', async () => {
    await login();
    for (let attempt = 0; attempt < 9; attempt += 1) {
      const denied = await request('/api/auth', { method: 'POST', body: { name: 'ED', pin: '9999' }, headers: { 'CF-Connecting-IP': `192.0.2.${attempt + 1}` } });
      assert.equal(denied.status, 401);
    }
    const limited = await post('/api/auth', null, { name: 'ed', pin: '0123' });
    assert.equal(limited.status, 429);
    assert.equal(limited.data.code, 'TOO_MANY_ATTEMPTS');
    assert.ok(Number(limited.response.headers.get('Retry-After')) > 0);
    await db.prepare('UPDATE auth_limits SET expires_at = 0').run();
    assert.equal((await login()).status, 200);
    // Seed the persisted IP counter to verify a new name cannot evade it.
    await db.prepare("UPDATE auth_limits SET attempts = 50 WHERE key LIKE 'ip:%'").run();
    assert.equal((await post('/api/auth', null, { name: 'OtherName', pin: '0123' })).status, 429);
    assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM users').first()).count, 1);
  });

  it('rejects expired and malformed authentication tokens', async () => {
    const { cookie } = await login();
    await db.prepare('UPDATE auth_sessions SET expires_at = 0').run();
    assert.equal((await request('/api/bootstrap', { cookie })).data.user, null);
    assert.equal((await request('/api/history', { cookie })).status, 401);
    assert.equal((await request('/api/history', { cookie: '__Host-devops_session=broken' })).status, 401);
    const fresh = await login();
    assert.equal((await request('/api/history', { cookie: `${fresh.cookie}; ${fresh.cookie}` })).status, 401);
  });

  it('archives active demo decks without changing saved answers, completed history or new coded decks', async () => {
    const { cookie } = await login();
    const session = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
    const row = await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(session.id).first();
    const demoDeck = JSON.parse(row.deck_json).map((question, index) => ({ ...question, id: `linux-00${index + 1}` }));
    const grades = [{ questionId: demoDeck[0].id, correct: true, answeredAt: new Date().toISOString() }];
    await db.prepare('UPDATE training_sessions SET deck_json = ?, results_json = ?, cursor = 1, correct_count = 1 WHERE id = ?')
      .bind(JSON.stringify(demoDeck), JSON.stringify(grades), session.id).run();
    const before = await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(session.id).first();
    await db.prepare(`INSERT INTO training_sessions
      (id, user_id, started_at, finished_at, topics_json, deck_json, results_json, cursor, correct_count, incorrect_count, version)
      SELECT 'old-demo-history', user_id, started_at, '2026-11-29T12:00:00.000Z', topics_json, deck_json, results_json, cursor, correct_count, incorrect_count, version
      FROM training_sessions WHERE id = ?`).bind(session.id).run();
    const past = await db.prepare("SELECT * FROM training_sessions WHERE id = 'old-demo-history'").first();
    const other = await login('Other');
    const production = (await post('/api/sessions', other.cookie, { topics: ['aws'] })).data;
    const otherBefore = await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(production.id).first();
    const usersBefore = (await db.prepare('SELECT * FROM users ORDER BY id').all()).results;
    const migration = (await readFile(resolve(root, 'migrations/0002_archive_demo_sessions.sql'), 'utf8')).replace(/^--.*$/gm, '').trim();
    assert.equal((await db.prepare(migration).run()).meta.changes, 1);
    assert.equal((await db.prepare(migration).run()).meta.changes, 0);
    const after = await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(session.id).first();
    for (const field of ['deck_json', 'results_json', 'cursor', 'correct_count', 'incorrect_count', 'user_id']) assert.equal(after[field], before[field]);
    assert.ok(after.finished_at);
    assert.deepEqual((await db.prepare('SELECT * FROM users ORDER BY id').all()).results, usersBefore);
    assert.deepEqual(await db.prepare("SELECT * FROM training_sessions WHERE id = 'old-demo-history'").first(), past);
    assert.deepEqual(await db.prepare('SELECT * FROM training_sessions WHERE id = ?').bind(production.id).first(), otherBefore);
    assert.equal((await request('/api/bootstrap', { cookie })).data.activeSession, null);
    const saved = (await request(`/api/sessions/${session.id}`, { cookie })).data;
    assert.equal(saved.answers[0].questionId, 'linux-001');
    assert.equal(saved.answers[0].answer, demoDeck[0].answer);
    assert.equal(saved.answers[0].correct, true);
    const next = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
    assert.match(next.current.id, /^L[12]$/);
  });

  it('retires demo sessions created by an old Worker after the migration, including stale tabs', async () => {
    const { cookie } = await login();
    const migration = (await readFile(resolve(root, 'migrations/0002_archive_demo_sessions.sql'), 'utf8')).replace(/^--.*$/gm, '').trim();
    await db.prepare(migration).run();
    async function simulateOldWorker() {
      const session = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
      const deck = fixture.questions.filter((q) => q.topic === 'linux').map((q, i) => ({ ...q, id: `linux-00${i + 1}` }));
      const results = [{ questionId: deck[0].id, correct: false, answeredAt: new Date().toISOString() }];
      await db.prepare('UPDATE training_sessions SET deck_json = ?, results_json = ?, cursor = 1, incorrect_count = 1, revealed = 1 WHERE id = ?')
        .bind(JSON.stringify(deck), JSON.stringify(results), session.id).run();
      return session;
    }
    const first = await simulateOldWorker();
    const home = (await request('/api/bootstrap', { cookie })).data;
    assert.equal(home.activeSession, null);
    assert.deepEqual(home.stats, { sessions: 1, total: 1, correct: 0, incorrect: 1 });
    assert.equal(home.recentSessions[0].id, first.id);
    const saved = (await request(`/api/sessions/${first.id}`, { cookie })).data;
    assert.equal(saved.answers[0].questionId, 'linux-001');
    assert.equal(saved.answers[0].correct, false);
    const stale = await simulateOldWorker();
    assert.equal((await post(`/api/sessions/${stale.id}/answers`, cookie, { questionId: 'linux-002', correct: true })).data.code, 'SESSION_FINISHED');
    const third = await simulateOldWorker();
    const newSession = (await post('/api/sessions', cookie, { topics: ['aws'] })).data;
    assert.notEqual(newSession.id, third.id);
    assert.match(newSession.current.id, /^A[12]$/);
    assert.equal((await request(`/api/sessions/${third.id}`, { cookie })).data.answeredCount, 1);
  });

  it('stores a complete real production deck and preserves its Markdown answer and stable code', async () => {
    const production = loadContent(root).bank;
    await mf.dispose();
    mf = createRuntime(await bundle(production));
    db = await mf.getD1Database('DB');
    try {
      const { cookie } = await login();
      const home = (await request('/api/bootstrap', { cookie })).data;
      assert.equal(home.questionCount, production.questions.length);
      assert.equal(home.topics.length, production.topics.length);
      const session = (await post('/api/sessions', cookie, { topics: [] })).data;
      assert.equal(session.questionCount, production.questions.length);
      assert.match(session.current.id, /^[A-Z]{1,3}[1-9][0-9]*$/);
      const original = production.questions.find((q) => q.id === session.current.id);
      const revealed = (await post(`/api/sessions/${session.id}/reveal`, cookie, { questionId: original.id })).data;
      assert.equal(revealed.current.answer, original.answer);
      assert.deepEqual(revealed.current.sources, original.sources);
      assert.equal((await post(`/api/sessions/${session.id}/answers`, cookie, { questionId: original.id, correct: true })).status, 200);
      const completed = (await post(`/api/sessions/${session.id}/finish`, cookie)).data;
      assert.equal(completed.answers[0].questionId, original.id);
      assert.equal(completed.answers[0].answer, original.answer);
      const stored = await db.prepare('SELECT deck_json FROM training_sessions WHERE id = ?').bind(session.id).first();
      assert.equal(JSON.parse(stored.deck_json).length, production.questions.length);
    } finally {
      await mf.dispose();
      mf = createRuntime(originalScript);
      db = await mf.getD1Database('DB');
    }
  });

  it('survives a runtime restart and preserves old question snapshots after updating the bank', async () => {
    const { cookie } = await login();
    const session = (await post('/api/sessions', cookie, { topics: ['linux'] })).data;
    const original = fixture.questions.find((question) => question.id === session.current.id);
    await post(`/api/sessions/${session.id}/reveal`, cookie, { questionId: original.id });
    const replacement = { ...fixture, version: 2, questions: fixture.questions.map((question) => ({ ...question, title: 'NEW TITLE', answer: 'NEW ANSWER' })) };
    await mf.dispose();
    mf = createRuntime(await bundle(replacement));
    db = await mf.getD1Database('DB');
    const resumed = (await request('/api/bootstrap', { cookie })).data.activeSession;
    assert.equal(resumed.id, session.id);
    assert.equal(resumed.current.revealed, true);
    assert.equal(resumed.current.title, original.title);
    assert.equal(resumed.current.answer, original.answer);
    await post(`/api/sessions/${session.id}/answers`, cookie, { questionId: original.id, correct: true });
    const done = (await post(`/api/sessions/${session.id}/finish`, cookie)).data;
    assert.equal(done.answers[0].answer, original.answer);
    const newSession = (await post('/api/sessions', cookie, { topics: [] })).data;
    assert.equal(newSession.current.title, 'NEW TITLE');
    await mf.dispose();
    mf = createRuntime(originalScript);
    db = await mf.getD1Database('DB');
  });
});
