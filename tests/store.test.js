import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { useTemporaryDataDir } from './helpers.js';

const { dataDir, userDataFile, remove } = await useTemporaryDataDir();
const { readUserData, updateUserData, getRecoveredBackupFile } = await import('../server/store.js');

async function listRecoveredFiles() {
  return (await fs.readdir(dataDir)).filter((name) => name.startsWith('user-data.recovered-'));
}

beforeEach(async () => {
  await fs.rm(userDataFile, { recursive: true, force: true });
  for (const name of await listRecoveredFiles()) await fs.rm(path.join(dataDir, name));
});
after(remove);

test('a missing file yields independent copies of the defaults', async () => {
  const first = await readUserData();
  first.favorites.push('hsr-changed');
  const second = await readUserData();
  assert.ok(second.favorites.length > 0);
  assert.ok(!second.favorites.includes('hsr-changed'));
});

test('overlapping updates are all saved', async () => {
  await Promise.all(
    Array.from({ length: 30 }, (_, index) =>
      updateUserData((userData) => {
        userData.builds[`hsr-unit-${index}`] = { weapon: 'Cone' };
      })
    )
  );
  assert.equal(Object.keys((await readUserData()).builds).length, 30);
});

test('a failing update does not block the following ones nor save partial changes', async () => {
  await assert.rejects(
    updateUserData((userData) => {
      userData.favorites = ['hsr-partial'];
      throw new Error('boom');
    })
  );
  await updateUserData((userData) => userData.favorites.push('hsr-next'));
  const { favorites } = await readUserData();
  assert.ok(favorites.includes('hsr-next'));
  assert.ok(!favorites.includes('hsr-partial'));
});

test('a corrupted file is kept as a recovery copy', async () => {
  const corrupted = '{"favorites":["hsr-acheron"],"builds":{"hsr-acheron":{"weapon":"Mine"}';
  await fs.writeFile(userDataFile, corrupted);
  assert.deepEqual((await readUserData()).builds, {});
  const recovered = await listRecoveredFiles();
  assert.equal(recovered.length, 1);
  assert.equal(await fs.readFile(path.join(dataDir, recovered[0]), 'utf8'), corrupted);
  assert.equal(getRecoveredBackupFile(), recovered[0]);
});

test('unusable entries are dropped while valid ones are kept', async () => {
  await fs.writeFile(userDataFile, JSON.stringify({ builds: { 'hsr-good': { weapon: 'Cone' }, 'hsr-bad': 'text' } }));
  assert.deepEqual(Object.keys((await readUserData()).builds), ['hsr-good']);
  assert.equal((await listRecoveredFiles()).length, 1);
  await readUserData();
  assert.equal((await listRecoveredFiles()).length, 1, 'recovery must not repeat on each read');
});

test('an unreadable file raises an error instead of being replaced', async () => {
  await fs.mkdir(userDataFile);
  await assert.rejects(readUserData());
  assert.ok((await fs.stat(userDataFile)).isDirectory());
});
