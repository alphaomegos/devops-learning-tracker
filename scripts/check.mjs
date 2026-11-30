import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const bank = JSON.parse(readFileSync('data/questions.json', 'utf8'));
assert.equal(bank.version, 1, 'Unsupported question-bank schema');
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(bank.updatedAt), 'Bank needs an ISO update date');
assert.ok(Array.isArray(bank.topics) && bank.topics.length > 0);
assert.ok(Array.isArray(bank.questions) && bank.questions.length > 0);
const topics = new Set();
const ids = new Set();
for (const topic of bank.topics) {
  assert.ok(/^[a-z][a-z0-9-]*$/.test(topic.id), `Invalid topic: ${topic.id}`);
  assert.ok(!topics.has(topic.id), `Duplicate topic: ${topic.id}`);
  assert.ok(topic.title?.trim() && topic.description?.trim());
  topics.add(topic.id);
}
for (const question of bank.questions) {
  assert.ok(/^[a-z][a-z0-9-]*$/.test(question.id), `Invalid ID: ${question.id}`);
  assert.ok(!ids.has(question.id), `Duplicate question: ${question.id}`);
  ids.add(question.id);
  assert.ok(topics.has(question.topic), `Unknown topic: ${question.topic}`);
  for (const field of ['title', 'question', 'answer']) assert.ok(typeof question[field] === 'string' && question[field].trim(), `${question.id}: empty ${field}`);
  assert.ok(Array.isArray(question.keyPoints) && question.keyPoints.length >= 3, `${question.id}: need key points`);
  for (const point of question.keyPoints) assert.ok(typeof point === 'string' && point.trim());
  assert.ok(question.sources?.length > 0, `${question.id}: need sources`);
  for (const source of question.sources) {
    assert.equal(new URL(source.url).protocol, 'https:');
    assert.ok(source.title?.trim());
  }
}
for (const topic of topics) assert.ok(bank.questions.some((q) => q.topic === topic), `Empty topic: ${topic}`);
for (const path of ['src/worker.js', 'public/app.js', 'scripts/dev.mjs', 'scripts/cloudflare.mjs']) {
  const result = spawnSync(process.execPath, ['--check', path], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log(`Проверено: ${bank.questions.length} вопросов, ${topics.size} тем; JavaScript без синтаксических ошибок.`);
