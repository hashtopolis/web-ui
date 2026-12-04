import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const changed = JSON.parse(process.env.CHANGED_FILES || '[]');
const existing = changed.filter((file) => existsSync(file));
const source = existing.filter((file) => file.startsWith('src/'));
const lint = source.filter((file) => /\.(ts|html)$/.test(file) && !file.startsWith('src/generated/'));
const format = source.filter((file) => /\.(js|jsx|ts|tsx|html|css|scss)$/.test(file));

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (lint.length) run('npx', ['eslint', '--', ...lint]);
if (format.length) run('npx', ['prettier', '--check', '--', ...format]);
if (changed.some((file) => file === 'eslint.config.mjs' || file.startsWith('scripts/eslint/'))) {
  run('npm', ['run', 'test:lint']);
}
