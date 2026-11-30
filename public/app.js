const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const state = { data: null, view: 'dashboard', selected: new Set(), session: null, detail: null, history: [], historyTotal: 0, busy: false };
let noticeTimer;

const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  history: '<path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7M12 7v5l3 2"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  book: '<path d="M12 5v16M3 3c4 0 6 0 9 2 3-2 5-2 9-2v16c-4 0-6 0-9 2-3-2-5-2-9-2Z"/>',
  logout: '<path d="M9 3H4v18h5M10 12h11m-4-4 4 4-4 4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  terminal: '<path d="m6 8 4 4-4 4m7 0h5"/><rect x="2" y="3" width="20" height="18" rx="3"/>',
  stack: '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  cloud: '<path d="M7 18a5 5 0 0 1-1-9 6 6 0 0 1 11-2 5.5 5.5 0 1 1 1 11Z"/>',
  network: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
  activity: '<path d="M2 12h4l3-8 6 16 3-8h4"/>',
  box: '<path d="m12 3 9 5v9l-9 5-9-5V8Zm-9 5 9 5 9-5M12 13v9M7.5 5.5l9 5"/>',
  git: '<circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 8v8m12-7c0 5-12 2-12 7"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>'
};
const topicIcons = { linux: 'terminal', kubernetes: 'network', terraform: 'stack', ansible: 'settings', aws: 'cloud', containers: 'box', networking: 'network', cicd: 'git', observability: 'activity' };
const topicCodes = { linux: 'OS', kubernetes: 'K8S', terraform: 'IAC', ansible: 'CFG', aws: 'CLOUD', containers: 'OCI', networking: 'NET', cicd: 'CI/CD', observability: 'SRE' };
function icon(name, className = '') { return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.terminal}</svg>`; }
function esc(value = '') { return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function inline(text) { return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>'); }
function paragraphs(text) { return String(text || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${inline(p).replace(/\n/g, '<br>')}</p>`).join(''); }
function plural(n, one, few, many) { const a = n % 100; const b = n % 10; return a >= 11 && a <= 14 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; }
function questionCount(n) { return `${n} ${plural(n, 'вопрос', 'вопроса', 'вопросов')}`; }
function topicName(id) { return state.data?.topics.find((topic) => topic.id === id)?.title || id; }
function topicsLabel(ids) { return !ids?.length || ids.length === state.data?.topics.length ? 'Все темы' : ids.map(topicName).join(' · '); }
function accuracy(correct, total) { return total ? `${Math.round(correct / total * 100)}%` : '—'; }
function date(value) { return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value)); }
function duration(start, finish) { const seconds = Math.max(0, Math.round((new Date(finish) - new Date(start)) / 1000)); return seconds < 60 ? 'Меньше минуты' : `${Math.floor(seconds / 60)} мин`; }

async function api(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`/api${path}`, { credentials: 'same-origin', signal: controller.signal, headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }) });
    const data = await response.json().catch(() => null);
    if (!response.ok) { const error = new Error(data?.error || 'Не удалось выполнить запрос. Попробуй ещё раз.'); error.status = response.status; error.code = data?.code; throw error; }
    if (!data) throw new Error('Сервер вернул непонятный ответ. Обнови страницу.');
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Сервер отвечает дольше обычного. Повтори действие: результат не запишется дважды.');
    if (error instanceof TypeError) throw new Error('Нет связи с сервером. Проверь интернет и повтори действие.');
    throw error;
  } finally { clearTimeout(timer); }
}
function showNotice(message, error = false) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.className = `notice visible${error ? ' notice-error' : ''}`;
  notice.setAttribute('role', error ? 'alert' : 'status');
  noticeTimer = setTimeout(() => { notice.className = 'notice'; }, 8500);
}
async function perform(task) {
  if (state.busy) return;
  state.busy = true;
  app.setAttribute('aria-busy', 'true');
  app.querySelectorAll('button:not(:disabled)').forEach((button) => { button.disabled = true; button.dataset.busyDisabled = 'true'; });
  try { await task(); }
  catch (error) {
    if (error.status === 401) { state.data = await api('/bootstrap').catch(() => ({ ...state.data, user: null })); state.session = null; state.view = 'dashboard'; render(); }
    if (error.status === 409 && state.session && ['STALE_SESSION', 'STALE_QUESTION', 'ANSWER_ALREADY_SAVED', 'ANSWER_NOT_REVEALED', 'SESSION_FINISHED'].includes(error.code)) {
      try {
        const current = await api(`/sessions/${encodeURIComponent(state.session.id)}`);
        if (current.status === 'completed') { state.detail = current; state.session = null; state.view = 'result'; }
        else { state.session = current; state.data.activeSession = current; state.view = 'training'; }
        render();
      } catch { /* Keep the visible state and let the user retry if the network is down. */ }
    }
    showNotice(error.message, true);
  } finally {
    state.busy = false;
    app.removeAttribute('aria-busy');
    app.querySelectorAll('[data-busy-disabled]').forEach((button) => { button.disabled = false; delete button.dataset.busyDisabled; });
  }
}
async function refresh() { state.data = await api('/bootstrap'); state.session = state.data.activeSession; }
function focusHeading() { requestAnimationFrame(() => { const h = app.querySelector('main h1'); h?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }); }

function brand() { return '<span class="brand-mark" aria-hidden="true">&gt;_</span><span class="brand-text">DevOps<span>Challenge</span></span>'; }
function shell(content) {
  const training = state.view === 'training';
  return `<div class="workspace"><aside class="sidebar"><a class="brand" href="/" aria-label="DevOps Challenge, главная">${brand()}</a><div class="sidebar-label">ТВОЯ ПРАКТИКА</div><nav class="main-nav" aria-label="Навигация"><button data-action="dashboard" class="nav-item ${state.view === 'dashboard' || training ? 'active' : ''}" ${state.view === 'dashboard' ? 'aria-current="page"' : ''}>${icon('grid')}<span>Тренировка</span></button><button data-action="history" class="nav-item ${state.view === 'history' || state.view === 'result' ? 'active' : ''}" ${state.view === 'history' ? 'aria-current="page"' : ''}>${icon('history')}<span>История сессий</span></button></nav><div class="sidebar-note"><span class="note-symbol" aria-hidden="true">{ }</span><p>Уверенность<br>приходит с практикой.</p><span>По одному вопросу за раз.</span></div><a class="home-link" href="https://alphaomegos.com/">alphaomegos.com</a><div class="profile"><span class="avatar" aria-hidden="true">${esc(state.data.user.name.slice(0, 1).toLocaleUpperCase('ru'))}</span><div><strong>${esc(state.data.user.name)}</strong><span>Личный прогресс</span></div><button class="icon-button" data-action="logout" aria-label="Выйти из учётной записи" title="Выйти">${icon('logout')}</button></div></aside><div class="main-wrap"><header class="topbar"><span>ПОДГОТОВКА К СОБЕСЕДОВАНИЮ</span><span class="level-tag">Senior DevOps</span></header><main id="main">${content}</main><footer class="app-footer"><span>DevOps Challenge</span><span>Регулярная практика. Сильные ответы.</span></footer></div></div>`;
}

function login() {
  return `<div class="login-page"><section class="login-intro"><a class="brand" href="https://alphaomegos.com/">${brand()}</a><div class="intro-content"><span class="eyebrow light">ТВОЙ СЛЕДУЮЩИЙ УРОВЕНЬ</span><h1 tabindex="-1">Опыт есть.<br>Добавим<br><span>уверенности.</span></h1><p>Практика собеседований для Senior DevOps.<br>Реальные ситуации, развёрнутые ответы<br>и прогресс, который остаётся с тобой.</p><div class="intro-topics"><span>Linux</span><span>Kubernetes</span><span>Terraform</span><span>AWS</span><span>+ ещё 5 тем</span></div><div class="terminal-card" aria-hidden="true"><div class="terminal-top"><span></span><span></span><span></span><i>practice.sh</i></div><p><b>$</b> devops challenge --level senior</p><p class="terminal-dim">Загружаем твой следующий вызов…</p><p><span class="terminal-check">✓</span> Навыки готовы к росту<span class="cursor">_</span></p></div></div><div class="intro-bottom">${questionCount(state.data.questionCount)}<span>·</span>${state.data.topics.length} тем<span>·</span>Твой темп</div></section><section class="login-form-side"><a class="back-home" href="https://alphaomegos.com/">alphaomegos.com</a><div class="login-card"><span class="eyebrow">НАЧНЁМ С ЗНАКОМСТВА</span><h2>Твоя точка входа</h2><p class="login-description">Введи имя и PIN. Если имя свободно, учётная запись создастся автоматически.</p><form id="auth-form"><label for="name">Имя</label><input id="name" name="name" type="text" minlength="2" maxlength="32" autocomplete="username" placeholder="Например, Ed" required aria-describedby="name-help"><p id="name-help" class="field-hint">От 2 до 32 символов. Буквы, цифры, пробел, _ и -.</p><label for="pin">PIN-код</label><input id="pin" class="pin-input" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" autocomplete="current-password" placeholder="••••" required aria-describedby="pin-help"><p id="pin-help" class="field-hint">Ровно четыре цифры. Запомни PIN: сброса нет.</p><p id="auth-error" class="form-error" role="alert"></p><button type="submit" class="button primary login-submit">Войти и тренироваться</button></form><div class="login-footnote">${icon('shield')}<p>История хранится в твоей учётной записи.<br>Продолжай с любого устройства.</p></div></div><span class="login-bottom">Меньше волнения. Больше практики.</span></section></div>`;
}

function statCard(label, value, detail, symbol) { return `<article class="stat-card"><div class="stat-label">${label}${icon(symbol)}</div><strong>${value}</strong><span>${detail}</span></article>`; }
function dashboard() {
  const stats = state.data.stats;
  const active = state.data.activeSession;
  const selectedCount = state.data.topics.filter((topic) => !state.selected.size || state.selected.has(topic.id)).reduce((sum, topic) => sum + topic.count, 0);
  return `<section class="page-heading"><div><span class="eyebrow">ПРАКТИКА ДЕЛАЕТ СВОЁ ДЕЛО</span><h1 tabindex="-1">Время прокачать ответ.</h1><p>Привет, ${esc(state.data.user.name)}. Выбирай темы и разбирай ситуации из реальной работы.</p></div><span class="heading-stamp" aria-hidden="true">${icon('terminal')}</span></section><section class="stats-grid" aria-label="Твоя статистика">${statCard('Завершено сессий', stats.sessions, 'Каждая — шаг вперёд', 'history')}${statCard('Разобрано вопросов', stats.total, 'За все завершённые сессии', 'book')}${statCard('Правильных ответов', stats.correct, 'По твоей оценке', 'check')}${statCard('Доля правильных', accuracy(stats.correct, stats.total), stats.total ? `${stats.incorrect} нужно повторить` : 'Появится после тренировки', 'activity')}</section>${active ? `<section class="resume-banner"><span class="resume-icon">${icon('play')}</span><div><strong>У тебя есть незавершённая тренировка</strong><p>${questionCount(active.answeredCount)} ${plural(active.answeredCount, 'разобран', 'разобрано', 'разобрано')} · ${esc(topicsLabel(active.topics))}</p></div><button class="button primary" data-action="resume">Продолжить</button></section>` : ''}<section class="training-picker"><div class="section-heading"><div><h2>Что потренируем?</h2><p>Выбери одну или несколько тем. Или доверься случаю.</p></div><button class="all-topics ${state.selected.size ? '' : 'selected'}" data-action="all-topics" aria-pressed="${!state.selected.size}">${icon('stack')}Все темы<span>${state.data.questionCount}</span></button></div><div class="topic-grid">${state.data.topics.map((topic) => `<button class="topic-card ${state.selected.has(topic.id) ? 'selected' : ''}" data-action="topic" data-id="${esc(topic.id)}" aria-pressed="${state.selected.has(topic.id)}"><div class="topic-top"><span class="topic-icon topic-${esc(topic.id)}">${icon(topicIcons[topic.id])}</span><span class="topic-code">${topicCodes[topic.id] || 'OPS'}</span><span class="topic-checkbox">${state.selected.has(topic.id) ? icon('check') : ''}</span></div><h3>${esc(topic.title)}</h3><p>${esc(topic.description)}</p><span class="topic-count">${questionCount(topic.count)}</span></button>`).join('')}</div><div class="start-bar"><div><span class="start-label">${state.selected.size ? `Выбрано тем: ${state.selected.size}` : 'Все темы в одной тренировке'}</span><span>${questionCount(selectedCount)} · В случайном порядке</span></div><button class="button primary start-button" data-action="${active ? 'resume' : 'start'}">${icon('play')}${active ? 'Продолжить тренировку' : 'Начать тренировку'}</button></div></section><section class="recent-section"><div class="section-heading"><div><h2>Последние сессии</h2><p>Твой опыт, сохранённый по вопросам.</p></div>${state.data.recentSessions.length ? '<button class="text-button" data-action="history">Вся история</button>' : ''}</div>${state.data.recentSessions.length ? historyRows(state.data.recentSessions) : `<div class="empty-history">${icon('history')}<div><strong>Первая сессия ещё впереди</strong><p>Заверши тренировку — здесь появятся результаты и вопросы для повторения.</p></div></div>`}</section>`;
}

function historyRows(sessions) {
  return `<div class="history-list">${sessions.map((session) => `<button class="history-row" data-action="detail" data-id="${esc(session.id)}"><span class="history-symbol">${icon('book')}</span><span class="history-main"><strong>${esc(topicsLabel(session.topics))}</strong><span>${date(session.finishedAt || session.startedAt)} · ${duration(session.startedAt, session.finishedAt || session.startedAt)}</span></span><span class="history-score"><strong>${session.correctCount}<span> / ${session.answeredCount}</span></strong><span>правильно</span></span><span class="score-tag ${session.answeredCount && session.correctCount / session.answeredCount >= 0.7 ? 'good' : ''}">${accuracy(session.correctCount, session.answeredCount)}</span></button>`).join('')}</div>`;
}

function answerContent(question) {
  return `<div class="answer-prose">${paragraphs(question.answer)}</div><div class="key-points"><h3>Что важно упомянуть</h3><ul>${(question.keyPoints || []).map((point) => `<li>${icon('check')}<span>${inline(point)}</span></li>`).join('')}</ul></div>${question.sources?.length ? `<div class="sources"><span>Документация</span>${question.sources.map((source) => { let url; try { url = new URL(source.url); } catch { return ''; } return url.protocol === 'https:' ? `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>` : ''; }).join('')}</div>` : ''}`;
}

function training() {
  const session = state.session;
  const q = session.current;
  return `<div class="training-page-heading"><div><span class="eyebrow">ФОКУС НА ОДНОМ ВОПРОСЕ</span><h1 tabindex="-1">Твоя тренировка</h1></div><button class="button secondary" data-action="finish">Закончить</button></div><div class="training-layout"><section class="question-panel">${q ? `<div class="question-meta"><span class="topic-pill">${icon(topicIcons[q.topic])}${esc(topicName(q.topic))}</span><span>Вопрос ${session.answeredCount + 1} из ${session.questionCount}</span></div><h2>${esc(q.title)}</h2><div class="question-text">${paragraphs(q.question)}</div>${q.revealed ? `<section id="revealed-answer" class="revealed-answer" tabindex="-1"><span class="eyebrow">РАЗБОР ОТВЕТА</span>${answerContent(q)}</section><div class="self-grade"><h3>Как ты ответил?</h3><p>Оцени свой ответ по смыслу. Формулировки могут отличаться.</p><div class="grade-actions"><button class="button incorrect" data-action="answer" data-correct="false">${icon('close')}Нужно повторить</button><button class="button primary" data-action="answer" data-correct="true">${icon('check')}Ответил правильно</button></div></div>` : `<div class="reveal-box"><p>Сформулируй ответ вслух или про себя.<br>Когда будешь готов — сравни с разбором.</p><button class="button primary reveal-button" data-action="reveal">${icon('book')}Ответ</button></div>`}` : `<div class="deck-complete"><span class="complete-icon">${icon('check')}</span><span class="eyebrow">ОТЛИЧНАЯ РАБОТА</span><h2>Все вопросы разобраны.</h2><p>Ты прошёл ${questionCount(session.answeredCount)} в выбранных темах. Заверши сессию, чтобы увидеть итог.</p><button class="button primary" data-action="finish">Закончить и сохранить итог</button></div>`}</section><aside class="session-panel"><span class="eyebrow">ЭТА СЕССИЯ</span><h2>Твой прогресс</h2><div class="session-progress-count"><strong>${session.answeredCount}</strong><span>из ${session.questionCount} вопросов</span></div><progress max="${session.questionCount || 1}" value="${session.answeredCount}" aria-label="Прогресс тренировки"></progress><dl class="session-numbers"><div><dt><span class="small-dot correct-dot"></span>Правильно</dt><dd>${session.correctCount}</dd></div><div><dt><span class="small-dot incorrect-dot"></span>Повторить</dt><dd>${session.incorrectCount}</dd></div></dl><div class="session-topics"><span>ВЫБРАННЫЕ ТЕМЫ</span><p>${esc(topicsLabel(session.topics))}</p></div><div class="saving-note">${icon('shield')}<p>Каждый ответ сохраняется сразу. Можно закрыть страницу и продолжить позже.</p></div><button class="text-button return-topics" data-action="dashboard">Вернуться к темам</button></aside></div>`;
}

function historyPage() {
  return `<section class="page-heading"><div><span class="eyebrow">ПРАКТИКА ОСТАЁТСЯ С ТОБОЙ</span><h1 tabindex="-1">История сессий</h1><p>Открывай прошлые тренировки, возвращайся к вопросам и разбирай ошибки.</p></div></section><section class="history-page-card"><div class="section-heading"><h2>Завершённые тренировки</h2><span class="muted">Всего: ${state.historyTotal}</span></div>${state.history.length ? historyRows(state.history) : `<div class="empty-large">${icon('history')}<h2>Здесь будет твоя история</h2><p>Для начала пройди несколько вопросов и нажми «Закончить».</p><button class="button primary" data-action="dashboard">К тренировке</button></div>`}${state.history.length < state.historyTotal ? '<button class="button secondary load-more" data-action="load-more">Показать ещё</button>' : ''}</section>`;
}

function resultPage() {
  const session = state.detail;
  return `<section class="page-heading"><div><span class="eyebrow">СЕССИЯ СОХРАНЕНА</span><h1 tabindex="-1">Ещё немного увереннее.</h1><p>${date(session.finishedAt || session.startedAt)} · ${duration(session.startedAt, session.finishedAt || session.startedAt)} · ${esc(topicsLabel(session.topics))}</p></div><button class="button primary" data-action="dashboard">Новая тренировка</button></section><section class="result-hero"><div class="result-circle"><strong>${accuracy(session.correctCount, session.answeredCount)}</strong><span>правильно</span></div><div class="result-message"><h2>${session.answeredCount ? 'Практика засчитана.' : 'Сессия завершена.'}</h2><p>${session.answeredCount ? 'Пройденные вопросы и твои оценки сохранены. Возвращайся к разбору в любое время.' : 'Ты пока не оценил ни одного ответа. В следующей тренировке начни с любой удобной темы.'}</p><div class="result-counts"><span><b>${session.answeredCount}</b> ${plural(session.answeredCount, 'вопрос', 'вопроса', 'вопросов')}</span><span class="green-text"><b>${session.correctCount}</b> правильно</span><span class="orange-text"><b>${session.incorrectCount}</b> повторить</span></div></div></section><section class="result-answers"><div class="section-heading"><div><h2>Разбор сессии</h2><p>Сохраняются вопросы, на которые ты дал оценку.</p></div><button class="text-button" data-action="history">Вся история</button></div>${(session.answers || []).map((answer, index) => `<details class="review-question ${answer.correct ? 'review-correct' : 'review-incorrect'}"><summary><span class="review-status">${icon(answer.correct ? 'check' : 'close')}</span><span class="review-title"><span>${esc(topicName(answer.topic))} · Вопрос ${index + 1}</span><strong>${esc(answer.title)}</strong></span><span class="review-label">${answer.correct ? 'Правильно' : 'Повторить'}</span><span class="details-plus" aria-hidden="true">+</span></summary><div class="review-body"><div class="review-prompt">${paragraphs(answer.question)}</div>${answerContent(answer)}</div></details>`).join('') || '<p class="muted">Оценённых ответов в этой сессии нет.</p>'}</section>`;
}

function render() {
  document.title = `${state.view === 'training' ? 'Тренировка' : state.view === 'history' ? 'История сессий' : state.view === 'result' ? 'Результат' : 'Практика для Senior DevOps'} — DevOps Challenge`;
  if (!state.data.user) { app.innerHTML = login(); return; }
  if (state.view === 'training' && !state.session) state.view = 'dashboard';
  app.innerHTML = shell(state.view === 'training' ? training() : state.view === 'history' ? historyPage() : state.view === 'result' ? resultPage() : dashboard());
}

app.addEventListener('submit', async (event) => {
  if (event.target.id !== 'auth-form') return;
  event.preventDefault();
  if (state.busy) return;
  const form = event.target;
  const values = new FormData(form);
  const button = form.querySelector('button');
  const errorBox = form.querySelector('#auth-error');
  state.busy = true;
  button.disabled = true;
  button.textContent = 'Входим…';
  errorBox.textContent = '';
  try {
    const result = await api('/auth', { name: values.get('name'), pin: values.get('pin') });
    form.querySelector('#pin').value = '';
    await refresh();
    state.selected.clear();
    state.view = 'dashboard';
    render();
    focusHeading();
    if (result.created) showNotice('Учётная запись создана. Удачной тренировки!');
  } catch (error) {
    errorBox.textContent = error.message;
    button.disabled = false;
    button.textContent = 'Войти и тренироваться';
    form.querySelector('#pin')?.focus();
  } finally { state.busy = false; }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || state.busy) return;
  const action = button.dataset.action;
  if (action === 'topic' || action === 'all-topics') {
    if (action === 'all-topics') state.selected.clear();
    else if (state.selected.has(button.dataset.id)) state.selected.delete(button.dataset.id);
    else state.selected.add(button.dataset.id);
    const id = button.dataset.id;
    render();
    app.querySelector(id ? `[data-action="topic"][data-id="${CSS.escape(id)}"]` : '[data-action="all-topics"]')?.focus({ preventScroll: true });
    return;
  }
  perform(async () => {
    if (action === 'retry') { await boot(); return; }
    if (action === 'logout') {
      await api('/logout', {});
      state.selected.clear(); state.detail = null; state.history = []; state.historyTotal = 0; state.session = null; state.view = 'dashboard';
      state.data = { ...state.data, user: null, activeSession: null, recentSessions: [], stats: { sessions: 0, total: 0, correct: 0, incorrect: 0 } };
      render();
    }
    if (action === 'dashboard') { await refresh(); state.view = 'dashboard'; }
    if (action === 'history' || action === 'load-more') {
      const offset = action === 'load-more' ? state.history.length : 0;
      const result = await api(`/history?limit=20&offset=${offset}`);
      state.history = offset ? [...state.history, ...result.sessions] : result.sessions;
      state.historyTotal = result.total;
      state.view = 'history';
    }
    if (action === 'detail') { state.detail = await api(`/sessions/${encodeURIComponent(button.dataset.id)}`); state.view = state.detail.status === 'active' ? 'training' : 'result'; if (state.detail.status === 'active') state.session = state.detail; }
    if (action === 'start' || action === 'resume') { state.session = action === 'resume' && state.data.activeSession ? await api(`/sessions/${encodeURIComponent(state.data.activeSession.id)}`) : await api('/sessions', { topics: [...state.selected] }); if (state.session.status === 'completed') { state.detail = state.session; state.view = 'result'; } else { state.data.activeSession = state.session; state.view = 'training'; } }
    if (action === 'reveal' || action === 'answer') {
      const id = state.session.id;
      const questionId = state.session.current.id;
      state.session = await api(`/sessions/${encodeURIComponent(id)}/${action === 'reveal' ? 'reveal' : 'answers'}`, { questionId, ...(action === 'answer' ? { correct: button.dataset.correct === 'true' } : {}) });
      if (state.session.status === 'completed') { state.detail = state.session; state.view = 'result'; await refresh(); }
      else state.data.activeSession = state.session;
    }
    if (action === 'finish') { const detail = await api(`/sessions/${encodeURIComponent(state.session.id)}/finish`, {}); await refresh(); state.detail = detail; state.view = 'result'; }
    render();
    if (action === 'reveal') requestAnimationFrame(() => { const target = document.querySelector('#revealed-answer'); target?.focus({ preventScroll: true }); target?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); });
    else if (action !== 'load-more') focusHeading();
  });
});

async function boot() {
  try { await refresh(); render(); }
  catch (error) { app.innerHTML = `<div class="boot-screen"><span class="brand-mark" aria-hidden="true">&gt;_</span><h1>Не удалось загрузить тренажёр</h1><p>${esc(error.message)}</p><button class="button primary" data-action="retry">Попробовать ещё раз</button></div>`; }
}
boot();
