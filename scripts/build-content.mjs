import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { contentIndex, loadContent } from './content.mjs';

const root = resolve(import.meta.dirname, '..');
export function buildContent({ checkIndex = false } = {}) {
  const content = loadContent(root);
  const index = contentIndex(content);
  const indexPath = resolve(root, 'content/README.md');
  if (checkIndex && (!existsSync(indexPath) || readFileSync(indexPath, 'utf8') !== index)) {
    throw new Error('Каталог content/README.md устарел. Выполни npm run content:build и добавь его в коммит.');
  }
  mkdirSync(resolve(root, 'data'), { recursive: true });
  const output = `${JSON.stringify(content.bank, null, 2)}\n`;
  const outputPath = resolve(root, 'data/questions.json');
  // Do not trigger Wrangler's file watcher when the generated file is unchanged.
  if (!existsSync(outputPath) || readFileSync(outputPath, 'utf8') !== output) writeFileSync(outputPath, output);
  if (!checkIndex && (!existsSync(indexPath) || readFileSync(indexPath, 'utf8') !== index)) writeFileSync(indexPath, index);
  return content.bank;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  try {
    const bank = buildContent({ checkIndex: process.argv.includes('--check') });
    console.log(`Собрано: ${bank.questions.length} вопросов, ${bank.topics.length} тем. Демо исключено.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
