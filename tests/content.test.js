import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { loadContent, parseQuestion } from '../scripts/content.mjs';
import { renderInline, renderMarkdown } from '../public/markdown.js';

const root = resolve(import.meta.dirname, '..');
function card({ id = 'A1', locale = 'ru', question = 'Как устроена VPC?', answer = 'Ответ с `командой`.' } = {}) {
  const labels = locale === 'ru' ? ['Вопрос', 'Ответ', 'Ключевые пункты', 'Источники'] : ['Question', 'Answer', 'Key points', 'Sources'];
  return `---\n${JSON.stringify({ id, topic: 'aws', locale, sourceRefs: [{ document: 'test', page: 1, item: '1' }] }, null, 2)}\n---\n\n# VPC\n\n## ${labels[0]}\n\n${question}\n\n## ${labels[1]}\n\n${answer}\n\n## ${labels[2]}\n\n- One\n- Two\n- Three\n\n## ${labels[3]}\n\n- [AWS VPC](https://docs.aws.amazon.com/vpc/)\n`;
}
function withContent(run) {
  const directory = mkdtempSync(join(tmpdir(), 'devops-content-'));
  const content = join(directory, 'content');
  mkdirSync(join(content, 'questions/aws'), { recursive: true });
  mkdirSync(join(content, 'demo'));
  writeFileSync(join(content, 'bank.json'), JSON.stringify({ schemaVersion: 1, defaultLocale: 'ru', updatedAt: '2026-11-30', topics: [{ id: 'aws', prefix: 'A', ru: { title: 'AWS', description: 'Облако' } }] }));
  writeFileSync(join(content, 'sources.json'), JSON.stringify({ documents: [{ id: 'test', pages: 2 }] }));
  writeFileSync(join(content, 'questions/aws/A1.ru.md'), card());
  try { run(directory, content); }
  finally { rmSync(directory, { recursive: true, force: true }); }
}

describe('Markdown question bank', () => {
  it('preserves fenced YAML and heading-like code while parsing translated sections', () => {
    const answer = 'Объяснение.\n\n```yaml\n---\n## Не раздел карточки\nname: test\n```\n\n### Проверка\n\n- Действие';
    assert.equal(parseQuestion(card({ answer })).answer, answer);
    assert.equal(parseQuestion(card({ locale: 'en', question: 'What is a VPC?' })).locale, 'en');
    assert.throws(() => parseQuestion(card({ answer: '```sh\necho broken' })), /unclosed code fence/);
    assert.throws(() => parseQuestion(card().replace('## Ответ', '## Неизвестно')), /unknown section/);
  });

  it('uses stable codes across translations, with explicit Russian fallback, and excludes demo files', () => withContent((directory, content) => {
    writeFileSync(join(content, 'demo/INVALID.ru.md'), 'this archived document is deliberately not a production card');
    writeFileSync(join(content, 'questions/aws/A1.en.md'), card({ locale: 'en', question: 'What is a VPC?' }));
    writeFileSync(join(content, 'questions/aws/A12.ru.md'), card({ id: 'A12', question: 'Как устроен NAT?' }));
    const ru = loadContent(directory).bank;
    const en = loadContent(directory, { locale: 'en' }).bank;
    assert.deepEqual(ru.questions.map((q) => q.id), ['A1', 'A12']);
    assert.deepEqual(en.questions.map((q) => q.id), ['A1', 'A12']);
    assert.equal(en.questions[0].question, 'What is a VPC?');
    assert.equal(en.questions[1].locale, 'ru');
    assert.equal(en.questions[1].question, 'Как устроен NAT?');
  }));

  it('rejects duplicate wording, incorrect topic codes and orphan translations', () => withContent((directory, content) => {
    const target = join(content, 'questions/aws/A2.ru.md');
    writeFileSync(target, card({ id: 'A2', question: 'Как устроена VPC?!' }));
    assert.throws(() => loadContent(directory), /duplicate question text/);
    writeFileSync(target, card({ id: 'K2', question: 'Другой вопрос' }));
    assert.throws(() => loadContent(directory), /invalid code/);
    rmSync(target);
    writeFileSync(join(content, 'questions/aws/A2.en.md'), card({ id: 'A2', locale: 'en', question: 'Another question?' }));
    assert.throws(() => loadContent(directory), /translation requires an original/);
  }));

  it('ships only imported coded questions and keeps every original demo record in its archive', () => {
    const { bank } = loadContent(root);
    const demo = JSON.parse(readFileSync(join(root, 'content/demo/questions.ru.json'), 'utf8'));
    const manifest = JSON.parse(readFileSync(join(root, 'content/demo/manifest.json'), 'utf8'));
    assert.equal(demo.questions.length, 72);
    assert.equal(manifest.production, false);
    assert.deepEqual([...manifest.questionIds].sort(), demo.questions.map((q) => q.id).sort());
    assert.equal(bank.topics.length, 12);
    const demoIds = new Set(demo.questions.map((q) => q.id));
    assert.ok(bank.questions.every((q) => !demoIds.has(q.id) && /^[A-Z]{1,3}[1-9][0-9]*$/.test(q.id)));
    assert.ok(bank.questions.every((q) => q.sourceRefs.length > 0));
    assert.ok(bank.topics.every((topic) => bank.questions.some((q) => q.topic === topic.id)));
  });
});

describe('safe Markdown answers', () => {
  it('renders actual code blocks and lists without treating code as markup', () => {
    const output = renderMarkdown('### Проверка\n\n```sh\nprintf "<tag>"\necho "$HOME"\n```\n\n- **Нагрузка**\n- `vmstat 1`\n\n1. Проверить\n2. Исправить');
    assert.match(output, /<h3>Проверка<\/h3>/);
    assert.match(output, /<pre tabindex="0"><code class="language-sh">printf &quot;&lt;tag&gt;&quot;\necho &quot;\$HOME&quot;<\/code><\/pre>/);
    assert.match(output, /<ul><li><strong>Нагрузка<\/strong><\/li><li><code>vmstat 1<\/code><\/li><\/ul>/);
    assert.match(output, /<ol><li>Проверить<\/li><li>Исправить<\/li><\/ol>/);
  });

  it('escapes HTML, attribute injection and JavaScript links in all rendering contexts', () => {
    const attack = '<img src=x onerror=alert(1)>\n\n[run](javascript:alert(1))\n\n`<script>alert(1)</script>`\n\n```html\n<script>alert(1)</script>\n```';
    const output = renderMarkdown(attack);
    assert.doesNotMatch(output, /<(?:img|script)\b|href="javascript:/);
    assert.match(output, /&lt;img/);
    assert.match(output, /<code>&lt;script&gt;/);
    const link = renderInline('[AWS](https://example.com/\"onclick=\"alert)');
    assert.doesNotMatch(link, /href="[^"]*"onclick=/);
    assert.match(renderInline('[AWS](https://docs.aws.amazon.com/)'), /rel="noopener noreferrer"/);
  });
});
