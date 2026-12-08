import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root = process.cwd();
const directory = path.join(homedir(), '.config/systemd/user');
const destination = path.join(directory, 'waste2wealth.service');
const quote = value => '"' + value.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('%', '%%') + '"';
const template = await readFile('deploy/waste2wealth.service.template', 'utf8');
try {
  const current = await readFile(destination, 'utf8');
  if (!current.startsWith('# Managed by Waste2Wealth')) throw new Error('Refusing to replace an unmanaged existing service');
} catch (error) { if (error.code !== 'ENOENT') throw error; }
await mkdir(directory, { recursive: true });
await writeFile(destination, template.replace('@PROJECT_DIR@', root.replaceAll('%', '%%')).replace('@NODE_BIN@', quote(process.execPath)), { mode: 0o600 });
for (const args of [['--user', 'daemon-reload'], ['--user', 'enable', '--now', 'waste2wealth.service']]) {
  const result = spawnSync('systemctl', args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error('Service installation failed');
}
console.log('Waste2Wealth user service installed and enabled.');
