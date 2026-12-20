import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const requiredFiles = [
  'node_modules/raw-body/node_modules/iconv-lite/lib/index.js',
  'node_modules/express/index.js'
];

const missing = requiredFiles.filter((file) => !existsSync(file));

if (missing.length) {
  console.log('[RAFSAN-X] Missing or incomplete dependencies detected:');
  for (const file of missing) console.log(' - ' + file);
  console.log('[RAFSAN-X] Reinstalling exact production dependencies from package-lock.json...');
  const install = spawnSync('npm', ['ci', '--omit=dev'], {
    stdio: 'inherit',
    env: process.env
  });

  if (install.error) {
    console.error('[RAFSAN-X] Dependency installation could not start:', install.error.message);
    process.exit(1);
  }
  if (install.status !== 0) {
    console.error('[RAFSAN-X] Dependency installation failed. Check the npm output above.');
    process.exit(install.status ?? 1);
  }
}

const bot = spawnSync(process.execPath, ['index.js'], {
  stdio: 'inherit',
  env: process.env
});

if (bot.error) {
  console.error('[RAFSAN-X] Could not start index.js:', bot.error.message);
  process.exit(1);
}
process.exit(bot.status ?? 1);
