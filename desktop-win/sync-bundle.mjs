import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BUNDLE = path.join(__dirname, 'app-bundle');

async function copyDir(src, dest, skipNames = new Set()) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    if (skipNames.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(s, d, skipNames);
    } else if (entry.isFile()) {
      await fs.copyFile(s, d);
    }
  }
}

await fs.rm(BUNDLE, { recursive: true, force: true });
await fs.mkdir(BUNDLE, { recursive: true });

// Ensure ESM imports work cleanly inside app-bundle
await fs.writeFile(
  path.join(BUNDLE, 'package.json'),
  JSON.stringify({ name: 'hoyo-build-hub-core', private: true, type: 'module' }, null, 2),
  'utf8'
);

await copyDir(path.join(ROOT, 'server'), path.join(BUNDLE, 'server'));
await copyDir(path.join(ROOT, 'shared'), path.join(BUNDLE, 'shared'));
await copyDir(path.join(ROOT, 'public'), path.join(BUNDLE, 'public'));

// Bundle the public pre-synced character catalog (never private user-data.json!)
const seedSrc = path.join(ROOT, 'data', 'cache', 'synced-characters.json');
const seedDir = path.join(BUNDLE, 'seed');
await fs.mkdir(seedDir, { recursive: true });
try {
  await fs.copyFile(seedSrc, path.join(seedDir, 'synced-characters.json'));
  console.log('Seeded synced-characters.json into app-bundle/seed/');
} catch {
  console.warn('Warning: no synced-characters.json found to seed; app will auto-sync on first launch.');
}

console.log('Prepared app-bundle cleanly.');
