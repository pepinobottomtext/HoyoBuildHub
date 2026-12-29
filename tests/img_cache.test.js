import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { useTemporaryDataDir } from './helpers.js';

const { remove } = await useTemporaryDataDir();
after(remove);

// Runs in a plain Node process: the test runner would intercept the unhandled rejection that used
// to terminate the real server.
test('an unreachable image does not terminate the process', async () => {
  const moduleUrl = new URL('../server/img_cache.js', import.meta.url).href;
  const script = `
    globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
    const { serveCachedImage } = await import(${JSON.stringify(moduleUrl)});
    const res = { writeHead: (status) => console.log(status), end() {} };
    await serveCachedImage(res, 'https://enka.network/ui/missing.png');
    setTimeout(() => console.log('alive'), 50);
  `;
  const { stdout } = await promisify(execFile)(process.execPath, ['--input-type=module', '-e', script]);
  assert.deepEqual(stdout.trim().split('\n'), ['502', 'alive']);
});
