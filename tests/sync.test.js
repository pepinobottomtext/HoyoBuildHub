import { after, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createEmptyEquipment, createSyncedCatalog, useTemporaryDataDir } from './helpers.js';

const { syncedCatalogFile, remove } = await useTemporaryDataDir();
const { mergeWithPreviousCatalog, syncOpenSourceCatalog } = await import('../server/sync.js');
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});
after(remove);

test('a fully offline sync leaves the stored catalog untouched', async () => {
  const stored = JSON.stringify(createSyncedCatalog('2026-01-01T00:00:00.000Z'));
  await fs.writeFile(syncedCatalogFile, stored);
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed');
  };
  const result = await syncOpenSourceCatalog();
  assert.ok(result.sources.length && result.sources.every((source) => source.status === 'error'));
  assert.equal(result.characters.length, 2);
  assert.equal(await fs.readFile(syncedCatalogFile, 'utf8'), stored);
});

test('a partial outage keeps the games and equipment that failed', () => {
  const fresh = { characters: [{ id: 'zzz-new', game: 'zzz', build: { weapons: [] } }], equipment: createEmptyEquipment() };
  const merged = mergeWithPreviousCatalog(fresh, createSyncedCatalog());
  assert.deepEqual(merged.characters.map((character) => character.id).sort(), ['hsr-known', 'zzz-new']);
  assert.equal(merged.equipment.hsr.weapons[0].name, 'Known Cone');
});

test('known guides are carried over when only the guide source fails', () => {
  const fresh = {
    characters: [
      { id: 'hsr-known', game: 'hsr', name: 'Known', icon: 'new-icon', role: 'Roster', hasGuide: false, build: null },
      { id: 'hsr-new', game: 'hsr', name: 'New', hasGuide: false, build: null }
    ],
    equipment: createEmptyEquipment()
  };
  const { characters } = mergeWithPreviousCatalog(fresh, createSyncedCatalog());
  const known = characters.find((character) => character.id === 'hsr-known');
  assert.equal(known.build.weapons[0].name, 'Known Cone');
  assert.equal(known.role, 'Known Role');
  assert.equal(known.icon, 'new-icon');
  assert.ok(characters.some((character) => character.id === 'hsr-new'));
});

test('a first sync works without a previous catalog', () => {
  const fresh = { characters: [{ id: 'hsr-new', game: 'hsr', build: null }], equipment: createEmptyEquipment() };
  assert.equal(mergeWithPreviousCatalog(fresh, null).characters.length, 1);
});
