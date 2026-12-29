import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import { createSyncedCatalog, useTemporaryDataDir } from './helpers.js';

const { syncedCatalogFile, remove } = await useTemporaryDataDir();
// A fresh catalog prevents the startup auto-sync from reaching the network
await fs.writeFile(syncedCatalogFile, JSON.stringify(createSyncedCatalog()));
const { startServer } = await import('../server/index.js');
const originalFetch = globalThis.fetch;

let server;
let port;

before(async () => {
  ({ server, port } = await startServer(0));
});
afterEach(() => {
  globalThis.fetch = originalFetch;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await remove();
});

function request(method, urlPath, { body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: urlPath, agent: false, headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        const isJson = String(res.headers['content-type']).startsWith('application/json');
        resolve({ status: res.statusCode, headers: res.headers, text, json: isJson ? JSON.parse(text) : null });
      });
    });
    req.on('error', reject);
    req.end(typeof body === 'string' ? body : body && JSON.stringify(body));
  });
}

const exportUserData = async () => (await request('GET', '/api/backup/export')).json;

test('requests coming from other sites are refused and change nothing', async () => {
  const before = await exportUserData();
  const body = { characterId: 'hsr-attack' };
  const untrustedHeaders = [
    { Origin: 'https://evil.example', 'Content-Type': 'text/plain' },
    { Origin: 'null' },
    { Origin: 'http://localhost:1' },
    { Host: 'evil.example' },
    { Host: `evil.example:${port}` },
    { 'Sec-Fetch-Site': 'cross-site' },
    { 'Sec-Fetch-Site': 'same-site' }
  ];
  for (const headers of untrustedHeaders) {
    const { status } = await request('POST', '/api/favorites/toggle', { body, headers });
    assert.equal(status, 403, JSON.stringify(headers));
  }
  assert.equal((await request('GET', '/api/backup/export', { headers: { Host: 'evil.example' } })).status, 403);
  assert.deepEqual(await exportUserData(), before);
});

test('requests from the app itself are accepted', async () => {
  for (const name of ['127.0.0.1', 'localhost']) {
    const headers = { Host: `${name}:${port}`, Origin: `http://${name}:${port}`, 'Sec-Fetch-Site': 'same-origin' };
    assert.equal((await request('POST', '/api/favorites/toggle', { body: { characterId: 'hsr-toggle' }, headers })).status, 200);
  }
  const page = await request('GET', '/', { headers: { 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Mode': 'navigate' } });
  assert.equal(page.status, 200, 'opening the app from an external link must work');
});

test('concurrent build saves are all stored and can be deleted', async () => {
  const ids = Array.from({ length: 20 }, (_, index) => `hsr-race-${index}`);
  await Promise.all(ids.map((characterId) => request('POST', '/api/builds', { body: { characterId, build: { weapon: 'Cone' } } })));
  const { builds } = await exportUserData();
  assert.ok(ids.every((id) => builds[id]));
  await Promise.all(ids.map((id) => request('DELETE', `/api/builds/${id}`)));
  const { builds: remainingBuilds } = await exportUserData();
  assert.ok(ids.every((id) => !remainingBuilds[id]));
});

test('malformed input is answered with 400', async () => {
  const cases = [
    ['POST', '/api/builds', '{bad'],
    ['POST', '/api/builds', '[]'],
    ['POST', '/api/builds', { characterId: '__proto__', build: {} }],
    ['POST', '/api/builds', { characterId: 'hsr-x', build: 'text' }],
    ['POST', '/api/favorites/toggle', { characterId: 5 }],
    ['POST', '/api/guides', { guide: { name: 'X', game: 'other' } }],
    ['POST', '/api/guides', { guide: { id: '__proto__', name: 'X', game: 'hsr' } }],
    ['DELETE', '/api/builds/%E0%A4%A', undefined],
    ['GET', '//', undefined]
  ];
  for (const [method, urlPath, body] of cases) {
    assert.equal((await request(method, urlPath, { body })).status, 400, `${method} ${urlPath} ${JSON.stringify(body)}`);
  }
});

test('an invalid backup is rejected as a whole', async () => {
  const before = await exportUserData();
  for (const body of [{ builds: { 'hsr-good': { weapon: 'x' }, 'hsr-bad': 1 } }, { builds: [] }, { favorites: 'x' }, { other: 1 }]) {
    assert.equal((await request('POST', '/api/backup/import', { body })).status, 400);
  }
  assert.deepEqual(await exportUserData(), before);
});

test('an exported backup can be imported again', async () => {
  await request('POST', '/api/builds', { body: { characterId: 'hsr-acheron', build: { weapon: 'Cone', stats: { atk: 3000 } } } });
  const { json: created } = await request('POST', '/api/guides', { body: { guide: { name: 'Custom', game: 'hsr', build: { weapons: [{ name: 'W', tier: 'BiS' }] } } } });
  const backup = await exportUserData();
  assert.ok(backup.customGuides[created.id]);
  await request('DELETE', '/api/builds/hsr-acheron');
  assert.equal((await request('POST', '/api/backup/import', { body: backup })).status, 200);
  assert.deepEqual(await exportUserData(), backup);
  assert.equal((await request('GET', '/api/bootstrap')).status, 200);
});

test('an unreachable image returns 502 to every waiting request', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed');
  };
  const imagePath = `/api/img?u=${encodeURIComponent('https://enka.network/ui/missing.png')}`;
  const responses = await Promise.all([request('GET', imagePath), request('GET', imagePath)]);
  assert.deepEqual(responses.map(({ status }) => status), [502, 502]);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal((await request('GET', '/')).status, 200);
});

test('the image proxy serves raster images only', async () => {
  const proxyPath = (name) => `/api/img?u=${encodeURIComponent(`https://raw.githubusercontent.com/a/b/${name}`)}`;
  assert.equal((await request('GET', proxyPath('x.svg'))).status, 415);
  globalThis.fetch = async () => new Response('<script></script>', { headers: { 'content-type': 'text/html' } });
  assert.equal((await request('GET', proxyPath('page.png'))).status, 415);
  globalThis.fetch = async () => new Response('png-bytes', { headers: { 'content-type': 'image/png' } });
  for (const source of ['network', 'cache']) {
    const image = await request('GET', proxyPath('ok.png'));
    assert.equal(image.status, 200, source);
    assert.equal(image.headers['content-type'], 'image/png');
    assert.equal(image.headers['x-content-type-options'], 'nosniff');
  }
});

test('a custom guide reuses the catalog character and can be deleted', async () => {
  const getCharacters = async () => (await request('GET', '/api/bootstrap')).json.characters;
  const findFurina = (characters) => characters.filter((character) => character.game === 'genshin' && character.name === 'Furina');
  const [original] = findFurina(await getCharacters());
  assert.ok(original.teams.length > 0);

  const customTeam = { name: 'Mine', type: 'Custom', members: ['Furina'], note: '' };
  const guide = { game: 'genshin', name: 'furina', build: { weapons: [{ name: 'My Sword', tier: 'BiS' }] }, teams: [customTeam] };
  const saved = await request('POST', '/api/guides', { body: { guide } });
  assert.equal(saved.json.id, original.id);
  const customized = (await getCharacters()).filter((character) => character.id === original.id);
  assert.equal(customized.length, 1);
  assert.equal(customized[0].build.weapons[0].name, 'My Sword');
  assert.equal(customized[0].teams[0].name, 'Mine');
  assert.ok(customized[0].teams.some((team) => team.name === original.teams[0].name));

  await request('POST', '/api/favorites/toggle', { body: { characterId: original.id } });
  const deleted = await request('DELETE', `/api/guides/${original.id}`);
  assert.equal(deleted.json.isStillInCatalog, true);
  assert.ok(deleted.json.favorites.includes(original.id));
  assert.deepEqual(findFurina(await getCharacters()), [original]);
});

test('deleting the guide of a character missing from the catalog removes it from favorites', async () => {
  const saved = await request('POST', '/api/guides', { body: { guide: { game: 'genshin', name: 'Brand New', build: {} } } });
  assert.equal(saved.json.id, 'gi-brand-new');
  await request('POST', '/api/favorites/toggle', { body: { characterId: 'gi-brand-new' } });
  assert.ok((await exportUserData()).favorites.includes('gi-brand-new'));
  const deleted = await request('DELETE', '/api/guides/gi-brand-new');
  assert.equal(deleted.json.isStillInCatalog, false);
  assert.ok(!deleted.json.favorites.includes('gi-brand-new'));
  assert.equal((await request('DELETE', '/api/guides/%E0%A4%A')).status, 400);
  assert.equal((await request('POST', '/api/guides', { body: { guide: { game: 'hsr', name: '黄泉', build: {} } } })).status, 400);
});
