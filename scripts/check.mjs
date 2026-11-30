import { spawnSync } from 'node:child_process';
import { buildContent } from './build-content.mjs';

const bank = buildContent({ checkIndex: true });
for (const path of ['src/worker.js', 'public/app.js', 'public/markdown.js', 'scripts/content.mjs', 'scripts/build-content.mjs', 'scripts/dev.mjs', 'scripts/cloudflare.mjs']) {
  const result = spawnSync(process.execPath, ['--check', path], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log(`Проверено: ${bank.questions.length} вопросов, ${bank.topics.length} тем; каталог актуален, демо исключено, JavaScript без синтаксических ошибок.`);
