import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');

// There is no bundler: a wrong import would only show up as a blank page in the browser
test('every frontend import points to an existing export', async () => {
  const moduleNames = await fs.readdir(path.join(publicDir, 'js'));
  const files = [path.join(publicDir, 'app.js'), ...moduleNames.map((name) => path.join(publicDir, 'js', name))];
  let importCount = 0;
  for (const file of files) {
    const source = await fs.readFile(file, 'utf8');
    for (const [, names, specifier] of source.matchAll(/^import \{([^}]+)\} from '([^']+)';/gm)) {
      const target = specifier.startsWith('/shared/')
        ? path.join(rootDir, specifier)
        : path.resolve(path.dirname(file), specifier);
      const targetSource = await fs.readFile(target, 'utf8');
      const exported = new Set(
        Array.from(targetSource.matchAll(/^export (?:async )?(?:function|const) ([\w$]+)/gm), ([, name]) => name)
      );
      for (const name of names.split(',').map((part) => part.trim()).filter(Boolean)) {
        assert.ok(exported.has(name), `${path.basename(file)} imports ${name} from ${specifier}`);
        importCount += 1;
      }
    }
  }
  assert.ok(importCount > 0);
});
