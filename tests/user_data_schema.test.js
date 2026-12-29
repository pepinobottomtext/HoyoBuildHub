import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidCharacterId, normalizeBuild, normalizeGuide, normalizeUserData } from '../server/user_data_schema.js';
import { evaluateBuild, evaluatePieces } from '../shared/scoring.js';
import { INITIAL_CATALOG } from '../shared/catalog.js';

test('wrongly typed builds become safe for the scoring engine', () => {
  const malformed = [
    { weapon: 5 },
    { primarySet: {}, secondarySet: [] },
    { mainStats: { body: 3 } },
    { mainStats: 'x', stats: 'y', pieces: 'z' },
    { pieces: [null, 4, { substats: 'x', mainStat: 1 }, { substats: [null, { rolls: 'a' }] }] }
  ];
  for (const build of malformed) {
    const normalized = normalizeBuild(build);
    for (const character of INITIAL_CATALOG) {
      assert.ok(Number.isFinite(evaluateBuild(character, normalized).score));
      evaluatePieces(character, normalized);
    }
  }
});

test('valid builds keep their values, unknown fields and absent optional fields', () => {
  const build = {
    weapon: 'Cone', primarySet: 'A', secondarySet: 'B', mainStats: { body: 'CRIT Rate' },
    stats: { atk: 3000, critRate: '', spd: 134.5 }, pieces: [], level: 80, constellation: 0, updatedAt: 'now'
  };
  assert.deepEqual(normalizeBuild(build), build);
  assert.equal(normalizeBuild({ stats: { critRate: '65,5' } }).stats.critRate, 65.5);
});

test('character ids reject prototype keys and unsafe values', () => {
  assert.ok(INITIAL_CATALOG.every((character) => isValidCharacterId(character.id)));
  for (const id of ['__proto__', '', '../x', 'a b', 5, null]) assert.equal(isValidCharacterId(id), false);
  const { data, issues } = normalizeUserData(JSON.parse('{"builds":{"__proto__":{"weapon":"x"}}}'));
  assert.equal(issues.length, 1);
  assert.equal(data.builds.weapon, undefined);
});

test('guides need a name and a supported game, and their lists are cleaned', () => {
  assert.equal(normalizeGuide({ name: 'X', game: 'other' }), null);
  assert.equal(normalizeGuide({ game: 'hsr' }), null);
  const guide = normalizeGuide({ name: 'X', game: 'hsr', build: { weapons: 'bad', sets: [null, { name: 'Set' }], mainStats: { body: 'x' } }, teams: [{ members: 'bad' }] });
  assert.deepEqual(guide.build.weapons, []);
  assert.equal(guide.build.sets[0].name, 'Set');
  assert.deepEqual(guide.teams[0].members, []);
  assert.ok(Number.isFinite(evaluateBuild(guide, normalizeBuild({ weapon: 'x', mainStats: { body: 'y' } })).score));
});

test('curated guides are left unchanged by normalization', () => {
  for (const character of INITIAL_CATALOG) {
    const normalized = normalizeGuide(character);
    const reference = { weapon: character.build.weapons[0].name, primarySet: character.build.sets[0].name, mainStats: {}, stats: {} };
    assert.deepEqual(evaluateBuild(normalized, reference), evaluateBuild(character, reference));
  }
});
