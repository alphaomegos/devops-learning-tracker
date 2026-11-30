import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const sections = {
  ru: ['Вопрос', 'Ответ', 'Ключевые пункты', 'Источники'],
  en: ['Question', 'Answer', 'Key points', 'Sources'],
};
const fail = (condition, message) => assert.ok(condition, message);
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));

// JSON is a strict subset of YAML: front matter remains readable in GitHub,
// while parsing requires no YAML extensions, executable tags, or dependencies.
export function parseQuestion(text, filename = 'question.md') {
  const header = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  fail(header, `${filename}: expected JSON front matter between --- lines`);
  let metadata;
  try { metadata = JSON.parse(header[1]); }
  catch { throw new Error(`${filename}: invalid JSON in front matter`); }
  const labels = sections[metadata.locale];
  fail(labels, `${filename}: unsupported locale ${metadata.locale}`);
  const body = text.replace(/\r\n/g, '\n').slice(header[0].length).trim();
  const lines = body.split('\n');
  fail(/^# [^#].+/.test(lines[0]), `${filename}: missing # title`);
  const title = lines.shift().slice(2).trim();
  const values = new Map();
  let current;
  let fence;
  for (const line of lines) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
    }
    const heading = !fence && !marker && line.match(/^## (.+)$/);
    if (heading) {
      current = heading[1].trim();
      fail(labels.includes(current), `${filename}: unknown section ${current}; use ### inside answers`);
      fail(!values.has(current), `${filename}: repeated section ${current}`);
      fail(current === labels[values.size], `${filename}: expected section ${labels[values.size]} before ${current}`);
      values.set(current, []);
    } else if (current) values.get(current).push(line);
    else fail(!line.trim(), `${filename}: text outside sections`);
  }
  fail(!fence, `${filename}: unclosed code fence`);
  const content = labels.map((label) => {
    fail(values.has(label), `${filename}: missing section ${label}`);
    const value = values.get(label).join('\n').trim();
    fail(value, `${filename}: empty section ${label}`);
    return value;
  });
  const keyPoints = content[2].split('\n').filter((line) => line.trim()).map((line) => {
    fail(line.startsWith('- '), `${filename}: each key point must start with '- '`);
    return line.slice(2).trim();
  });
  const sources = content[3].split('\n').filter((line) => line.trim()).map((line) => {
    const link = line.match(/^- \[(.+)\]\((?:<([^>]+)>|(\S+))\)$/);
    fail(link, `${filename}: sources must be Markdown links in a list`);
    return { title: link[1], url: link[2] || link[3] };
  });
  return { ...metadata, title, question: content[0], answer: content[1], keyPoints, sources };
}

function markdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    fail(!entry.isSymbolicLink(), `${path}: symlinks are not allowed in question content`);
    return entry.isDirectory() ? markdownFiles(path) : entry.name.endsWith('.md') ? [path] : [];
  }).sort();
}

export function loadContent(root, { locale } = {}) {
  const directory = join(root, 'content');
  const config = json(join(directory, 'bank.json'));
  fail(config.schemaVersion === 1, 'Unsupported content schema');
  fail(sections[config.defaultLocale], 'Unknown default locale');
  locale ||= config.defaultLocale;
  fail(sections[locale], `Unsupported locale ${locale}`);
  fail(/^\d{4}-\d{2}-\d{2}$/.test(config.updatedAt), 'Bank needs an ISO update date');
  fail(Array.isArray(config.topics) && config.topics.length, 'Bank needs topics');
  const topics = new Map();
  const prefixes = new Set();
  for (const topic of config.topics) {
    fail(/^[a-z][a-z0-9-]*$/.test(topic.id), `Invalid topic ${topic.id}`);
    fail(!topics.has(topic.id), `Duplicate topic ${topic.id}`);
    fail(/^[A-Z]{1,3}$/.test(topic.prefix), `Invalid code prefix ${topic.prefix}`);
    fail(!prefixes.has(topic.prefix), `Duplicate code prefix ${topic.prefix}`);
    for (const field of ['title', 'description']) fail(topic[config.defaultLocale]?.[field]?.trim(), `${topic.id}: missing ${field}`);
    topics.set(topic.id, topic);
    prefixes.add(topic.prefix);
  }
  const documents = new Map(json(join(directory, 'sources.json')).documents.map((source) => [source.id, source]));
  const records = new Map();
  const paths = new Map();
  const wording = new Map();
  for (const path of markdownFiles(join(directory, 'questions'))) {
    const q = parseQuestion(readFileSync(path, 'utf8'), relative(root, path));
    const topic = topics.get(q.topic);
    fail(topic, `${path}: unknown topic ${q.topic}`);
    fail(new RegExp(`^${topic.prefix}[1-9][0-9]*$`).test(q.id), `${path}: invalid code ${q.id}`);
    const expected = join(directory, 'questions', q.topic, `${q.id}.${q.locale}.md`);
    fail(path === expected, `${path}: expected ${relative(root, expected)}`);
    const key = `${q.id}.${q.locale}`;
    fail(!records.has(key), `Duplicate question ${key}`);
    for (const field of ['title', 'question', 'answer']) fail(typeof q[field] === 'string' && q[field].trim(), `${key}: empty ${field}`);
    fail(q.keyPoints.length >= 3 && q.keyPoints.every((point) => point.trim()), `${key}: need at least three key points`);
    fail(q.sources.length > 0, `${key}: need documentation sources`);
    for (const source of q.sources) {
      fail(new URL(source.url).protocol === 'https:' && source.title.trim(), `${key}: invalid documentation link`);
    }
    fail(Array.isArray(q.sourceRefs), `${key}: sourceRefs must be an array (empty for newly authored questions)`);
    for (const ref of q.sourceRefs) {
      const document = documents.get(ref.document);
      fail(document, `${key}: unknown source document ${ref.document}`);
      fail(Number.isInteger(ref.page) && ref.page >= 1 && ref.page <= document.pages, `${key}: invalid source page ${ref.page}`);
      fail(typeof ref.item === 'string' && ref.item.trim(), `${key}: missing source item`);
    }
    const normalized = `${q.locale}:${q.question.toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}]/gu, '')}`;
    fail(!wording.has(normalized), `${key}: duplicate question text with ${wording.get(normalized)}`);
    wording.set(normalized, key);
    records.set(key, q);
    paths.set(key, relative(directory, path).split(sep).join('/'));
  }
  const base = [...records.values()].filter((q) => q.locale === config.defaultLocale);
  fail(base.length, 'Production question bank is empty');
  for (const q of records.values()) {
    const original = records.get(`${q.id}.${config.defaultLocale}`);
    fail(original && original.topic === q.topic, `${q.id}: translation requires an original with the same topic and code`);
  }
  // Stable codes are never derived from array positions. Sorting changes only
  // the GitHub index order; training decks are shuffled separately by the API.
  const order = [...topics.keys()];
  base.sort((a, b) => order.indexOf(a.topic) - order.indexOf(b.topic) || Number(a.id.match(/\d+$/)[0]) - Number(b.id.match(/\d+$/)[0]));
  for (const topic of topics.keys()) fail(base.some((q) => q.topic === topic), `Empty topic ${topic}`);
  const questions = base.map((q) => records.get(`${q.id}.${locale}`) || q);
  const bank = {
    version: 1,
    updatedAt: config.updatedAt,
    locale,
    topics: config.topics.map(({ id, prefix, ...labels }) => ({ id, prefix, ...(labels[locale] || labels[config.defaultLocale]) })),
    questions,
  };
  return { bank, config, records, paths };
}

export function contentIndex({ bank, config, records, paths }) {
  const lines = [
    '# Банк вопросов', '',
    `**${bank.questions.length} вопросов · ${bank.topics.length} тем.** Основной язык — русский.`, '',
    'Этот каталог собирается из Markdown-карточек командой `npm run content:build`. Правь сами карточки; затем обновляй каталог этой командой.', '',
    '[Как редактировать и переводить](AUTHORING.md) · [Отчёт о переносе из PDF](IMPORT_REPORT.md) · [Архив «Демо»](demo/README.md)', '',
    '| Код | Тема | Вопросов |', '|---|---|---:|',
    ...bank.topics.map((topic) => `| ${topic.prefix} | [${topic.title}](#${topic.id}) | ${bank.questions.filter((q) => q.topic === topic.id).length} |`), '',
  ];
  for (const topic of bank.topics) {
    lines.push(`<a id="${topic.id}"></a>`, '', `## ${topic.title}`, '', topic.description, '');
    for (const q of bank.questions.filter((q) => q.topic === topic.id)) {
      const versions = Object.keys(sections).filter((language) => language !== config.defaultLocale && records.has(`${q.id}.${language}`));
      lines.push(`- [**${q.id}** — ${q.title.replaceAll('[', '\\[').replaceAll(']', '\\]')}](${paths.get(`${q.id}.${config.defaultLocale}`)})${versions.map((language) => ` · [${language.toUpperCase()}](${paths.get(`${q.id}.${language}`)})`).join('')}`);
    }
    lines.push('');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}
