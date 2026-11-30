import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const cli = 'node_modules/wrangler/bin/wrangler.js';
const configPath = 'wrangler.jsonc';
const placeholder = '00000000-0000-0000-0000-000000000000';
const action = process.argv[2];
function wrangler(args, { capture = false, input } = {}) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    stdio: [input === undefined ? 'inherit' : 'pipe', capture ? 'pipe' : 'inherit', 'inherit'],
    ...(input === undefined ? {} : { input })
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Wrangler завершился с ошибкой (${args.slice(0, 2).join(' ')}).`);
  return result.stdout;
}
function readConfig() { return JSON.parse(readFileSync(configPath, 'utf8')); }
function setup() {
  const config = readConfig();
  const db = config.d1_databases.find((item) => item.binding === 'DB');
  if (!db) throw new Error('В wrangler.jsonc отсутствует binding DB.');
  if (db.database_id && db.database_id !== placeholder) {
    console.log('База уже привязана. Проверяем доступ…');
    wrangler(['d1', 'info', db.database_name]);
    return;
  }
  const databases = JSON.parse(wrangler(['d1', 'list', '--json'], { capture: true }));
  let database = databases.find((item) => item.name === db.database_name);
  if (!database) {
    wrangler(['d1', 'create', db.database_name, '--update-config=false']);
    const updated = JSON.parse(wrangler(['d1', 'list', '--json'], { capture: true }));
    database = updated.find((item) => item.name === db.database_name);
  }
  const id = database?.uuid || database?.id;
  if (!/^[a-f0-9-]{36}$/i.test(id || '')) throw new Error('Cloudflare не вернул корректный ID базы.');
  db.database_id = id;
  writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
  console.log('D1 привязана. Изменение wrangler.jsonc можно закоммитить: ID базы не является секретом.');
}
function deploy() {
  const db = readConfig().d1_databases.find((item) => item.binding === 'DB');
  if (!db?.database_id || db.database_id === placeholder) throw new Error('Сначала выполни npm run setup:cloudflare.');
  const check = spawnSync(process.execPath, ['scripts/check.mjs'], { stdio: 'inherit' });
  if (check.status !== 0) throw new Error('Проверка проекта не прошла.');
  wrangler(['d1', 'migrations', 'apply', 'DB', '--remote']);
  wrangler(['deploy']);
}
function initSecret() {
  const secrets = JSON.parse(wrangler(['secret', 'list', '--format', 'json'], { capture: true }));
  if (secrets.some((item) => item.name === 'AUTH_SECRET')) {
    console.log('AUTH_SECRET уже настроен; существующее значение сохранено.');
    return;
  }
  wrangler(['secret', 'put', 'AUTH_SECRET'], { input: `${randomBytes(32).toString('hex')}\n` });
  console.log('AUTH_SECRET создан в Cloudflare. Секрет не сохранялся в файлах и не выводился на экран.');
}
try {
  if (action === 'setup') setup();
  else if (action === 'deploy') deploy();
  else if (action === 'secret') initSecret();
  else if (action === 'launch') { setup(); deploy(); initSecret(); }
  else throw new Error('Использование: node scripts/cloudflare.mjs setup|deploy|secret|launch');
} catch (error) {
  console.error(error.message);
  console.error('Проверь npx wrangler whoami; при необходимости выполни npx wrangler login.');
  process.exitCode = 1;
}
