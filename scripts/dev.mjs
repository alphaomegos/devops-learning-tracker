import { existsSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnSync, spawn } from 'node:child_process';

if (!existsSync('.dev.vars')) {
  writeFileSync('.dev.vars', `AUTH_SECRET=${randomBytes(32).toString('hex')}\n`, { mode: 0o600, flag: 'wx' });
  console.log('Создан локальный секрет в .dev.vars (файл исключён из Git).');
}
const cli = 'node_modules/wrangler/bin/wrangler.js';
const migration = spawnSync(process.execPath, [cli, 'd1', 'migrations', 'apply', 'DB', '--local'], { stdio: 'inherit' });
if (migration.status !== 0) process.exit(migration.status || 1);
const extra = process.argv.slice(2);
let host = '0.0.0.0';
let port = process.env.PORT || '8787';
const forwarded = [];
for (let i = 0; i < extra.length; i++) {
  if (extra[i] === '--host' || extra[i] === '--ip') host = extra[++i] || '0.0.0.0';
  else if (extra[i] === '--port') port = extra[++i] || port;
  else if (extra[i] !== '--strictPort') forwarded.push(extra[i]);
}
// Port 0 lets the OS assign an available debugger port without scanning interfaces.
const args = [cli, 'dev', '--local', '--ip', host, '--port', port,
  '--inspector-port', '0', '--infer-origin-from-routes=false', ...forwarded];
const child = spawn(process.execPath, args, { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code || 0));
