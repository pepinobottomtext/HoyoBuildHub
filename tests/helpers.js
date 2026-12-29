import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/** Points the server modules to a throwaway data folder. Call it before importing them. */
export async function useTemporaryDataDir() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hoyo-build-hub-test-'));
  await fs.mkdir(path.join(dataDir, 'cache'));
  process.env.HOYO_DATA_DIR = dataDir;
  delete process.env.HOYO_SEED_CACHE;
  return {
    dataDir,
    userDataFile: path.join(dataDir, 'user-data.json'),
    syncedCatalogFile: path.join(dataDir, 'cache', 'synced-characters.json'),
    remove: () => fs.rm(dataDir, { recursive: true, force: true })
  };
}

export function createEmptyEquipment() {
  const emptyLists = () => ({ weapons: [], primarySets: [], secondarySets: [] });
  return { genshin: emptyLists(), hsr: emptyLists(), zzz: emptyLists() };
}

export function createSyncedCatalog(updatedAt = new Date().toISOString()) {
  const equipment = createEmptyEquipment();
  equipment.hsr.weapons.push({ id: '1', name: 'Known Cone', rarity: 5 });
  return {
    updatedAt,
    sources: [],
    characters: [
      { id: 'hsr-known', game: 'hsr', name: 'Known', role: 'Known Role', hasGuide: true, source: 'Test', build: { weapons: [{ name: 'Known Cone', tier: 'BiS' }] }, altBuilds: [], teams: [] },
      { id: 'zzz-known', game: 'zzz', name: 'Known Agent', build: null, teams: [] }
    ],
    equipment
  };
}
