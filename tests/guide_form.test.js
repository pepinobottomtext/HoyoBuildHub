import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGuideFromForm, fillBlankFormValues, findCharacterByName, guideToFormValues } from '../shared/guide_form.js';
import { INITIAL_CATALOG } from '../shared/catalog.js';
import { GAME_META, evaluateBuild } from '../shared/scoring.js';

function createFormValues(overrides = {}) {
  return {
    game: 'zzz', rarity: '5', name: 'New Agent', element: 'Ice', role: '', metaTier: '',
    weapons: 'First Engine\nSecond Engine', sets: 'Woodpecker', secondarySets: '', substats: 'CRIT Rate\nCRIT DMG',
    teamMembers: '', mainStats: { disc4: 'CRIT Rate%, CRIT DMG%' }, statTargets: { impact: { min: '100', ideal: '140,5' } },
    ...overrides
  };
}

const curatedGuides = INITIAL_CATALOG.filter((character) => character.build);

test('a new guide only contains what the user entered', () => {
  const { build, role, teams } = buildGuideFromForm(createFormValues());
  assert.deepEqual(build.weapons.map((weapon) => weapon.tier), ['BiS', 'Great']);
  assert.deepEqual(build.mainStats, { disc4: ['CRIT Rate%', 'CRIT DMG%'], disc5: [], disc6: [] });
  assert.deepEqual(build.statTargets, [{ weight: 1, key: 'impact', label: 'Impact', unit: '', min: 100, ideal: 140.5 }]);
  assert.equal(role, 'Ice · Custom');
  assert.deepEqual(teams, []);
});

test('invalid stat targets are rejected', () => {
  for (const target of [{ min: 'abc', ideal: '' }, { min: '-1', ideal: '5' }, { min: '200', ideal: '100' }]) {
    assert.throws(() => buildGuideFromForm(createFormValues({ statTargets: { impact: target } })), /Impact/);
  }
});

test('loading and saving a curated guide keeps its build unchanged', () => {
  assert.ok(curatedGuides.length > 0);
  for (const character of curatedGuides) {
    const { build } = buildGuideFromForm(guideToFormValues(character), character);
    const ideal = { stats: {}, mainStats: {}, weapon: build.weapons[0]?.name, primarySet: build.sets[0]?.name };
    for (const target of build.statTargets) ideal.stats[target.key] = target.ideal;
    for (const slot of GAME_META[character.game].slots) ideal.mainStats[slot.key] = build.mainStats[slot.key][0];
    assert.deepEqual(build.weapons, character.build.weapons, character.id);
    assert.deepEqual(build.sets, character.build.sets, character.id);
    assert.deepEqual(build.substats, character.build.substats, character.id);
    assert.equal(evaluateBuild({ ...character, build }, ideal).score, evaluateBuild(character, ideal).score, character.id);
  }
});

test('only the custom team of the guide itself is loaded', () => {
  const linkedTeam = { name: 'Friend Team', type: 'Custom', members: ['Friend', 'Hero'] };
  const guide = { game: 'hsr', name: 'Hero', teams: [linkedTeam] };
  assert.equal(guideToFormValues(guide).teamMembers, '');
  guide.teams.push({ name: 'Hero Team', type: 'Custom', members: ['Hero', 'Healer'] });
  assert.equal(guideToFormValues(guide).teamMembers, 'Hero, Healer');
});

test('blank fields keep the values of the existing guide', () => {
  const existing = guideToFormValues(curatedGuides[0]);
  const values = createFormValues({ weapons: 'My Weapon', sets: '', mainStats: {}, statTargets: {} });
  const filled = fillBlankFormValues(values, existing);
  assert.equal(filled.weapons, 'My Weapon');
  assert.equal(filled.sets, existing.sets);
  assert.deepEqual(filled.mainStats, existing.mainStats);
  assert.deepEqual(filled.statTargets, existing.statTargets);
});

test('characters are matched by game and name, ignoring case and punctuation', () => {
  const characters = [{ id: 'gi-hu-tao', game: 'genshin', name: 'Hu Tao' }];
  assert.equal(findCharacterByName(characters, 'genshin', ' hu-tao ').id, 'gi-hu-tao');
  assert.equal(findCharacterByName(characters, 'hsr', 'Hu Tao'), null);
  assert.equal(findCharacterByName(characters, 'genshin', ''), null);
});
