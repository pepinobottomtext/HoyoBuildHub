/**
 * Custom Guide Studio: converts guides to editable form values and back (pure ESM, no DOM).
 */
import { GAME_META } from './scoring.js';

const CUSTOM_TEAM_TYPE = 'Custom';

function splitLines(text) {
  return String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

function splitCommas(text) {
  return String(text || '').split(',').map((part) => part.trim()).filter(Boolean);
}

function getCustomTeamName(characterName) {
  return `${characterName} Team`;
}

function getLabel(entry) {
  return typeof entry === 'object' && entry !== null ? String(entry.label || '') : String(entry);
}

function isSameName(first, second) {
  return String(first).trim().toLowerCase() === String(second).trim().toLowerCase();
}

export function findCharacterByName(characters, game, name) {
  const compact = (value) => String(value || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const wanted = compact(name);
  if (!wanted) return null;
  return characters.find((character) => character.game === game && compact(character.name) === wanted) || null;
}

export function guideToFormValues(guide) {
  const build = guide.build || {};
  // Custom teams of other characters are cross-linked to their members: load only this guide's own
  const customTeam = (guide.teams || []).find(
    (team) => team.type === CUSTOM_TEAM_TYPE && team.name === getCustomTeamName(guide.name)
  );
  const joinNames = (entries) => (entries || []).map((entry) => entry.name).join('\n');
  return {
    game: guide.game,
    rarity: String(guide.rarity || 5),
    name: guide.name || '',
    element: guide.element || '',
    role: guide.role || '',
    metaTier: guide.metaTier || '',
    weapons: joinNames(build.weapons),
    sets: joinNames(build.sets),
    secondarySets: joinNames(build.secondarySets),
    substats: (build.substats || []).map(getLabel).join('\n'),
    teamMembers: (customTeam?.members || []).join(', '),
    mainStats: Object.fromEntries(
      GAME_META[guide.game].slots.map((slot) => [slot.key, (build.mainStats?.[slot.key] || []).join(', ')])
    ),
    statTargets: Object.fromEntries(
      (build.statTargets || []).map((target) => [
        target.key,
        { min: String(target.min || ''), ideal: String(target.ideal || '') }
      ])
    )
  };
}

/** Fills blank fields with the values of an existing guide, so a partial edit never erases it. */
export function fillBlankFormValues(values, fallback) {
  const filled = { ...values };
  for (const [key, value] of Object.entries(fallback)) {
    if (typeof value === 'string' && !values[key]) filled[key] = value;
  }
  filled.mainStats = { ...fallback.mainStats };
  for (const [slotKey, text] of Object.entries(values.mainStats)) {
    if (text) filled.mainStats[slotKey] = text;
  }
  filled.statTargets = { ...fallback.statTargets };
  for (const [statKey, target] of Object.entries(values.statTargets)) {
    if (target.min || target.ideal) filled.statTargets[statKey] = target;
  }
  return filled;
}

// Entries are ordered by priority: the first one is Best-in-Slot, known entries keep tier and notes
function mergeRankedEntries(names, knownEntries = [], lowerTiers) {
  const isUnchanged =
    names.length === knownEntries.length && names.every((name, index) => isSameName(name, knownEntries[index].name));
  if (isUnchanged) return knownEntries;
  return names.map((name, index) => {
    const known = knownEntries.find((entry) => isSameName(entry.name, name));
    const knownTier = known?.tier && known.tier !== 'BiS' ? known.tier : '';
    const defaultTier = lowerTiers[Math.min(index, lowerTiers.length) - 1];
    return { note: '', ...known, name, tier: index === 0 ? 'BiS' : knownTier || defaultTier };
  });
}

function parseTargetNumber(text, label) {
  if (!String(text || '').trim()) return 0;
  const value = Number(String(text).trim().replace(',', '.'));
  if (!Number.isFinite(value) || value < 0) throw new Error(`${label}: enter a positive number.`);
  return value;
}

function buildStatTargets(values, game, knownTargets = []) {
  const targets = [];
  for (const field of GAME_META[game].statFields) {
    const input = values[field.key] || {};
    const min = parseTargetNumber(input.min, field.label);
    const ideal = parseTargetNumber(input.ideal, field.label) || min;
    if (!ideal) continue;
    if (min > ideal) throw new Error(`${field.label}: the minimum cannot exceed the ideal value.`);
    const known = knownTargets.find((target) => target.key === field.key);
    targets.push({ weight: 1, ...known, key: field.key, label: field.label, unit: field.unit, min, ideal });
  }
  return targets;
}

/** Builds the guide to save. `existing` supplies what the form does not show (notes, skills, tiers...). */
export function buildGuideFromForm(values, existing = null) {
  const knownBuild = existing?.build || {};
  const { game } = values;
  const mainStats = {};
  const mainStatDetails = { ...knownBuild.mainStatDetails };
  for (const slot of GAME_META[game].slots) {
    mainStats[slot.key] = splitCommas(values.mainStats[slot.key]);
    const knownText = (knownBuild.mainStats?.[slot.key] || []).join(', ');
    // Details describe the previous stats: drop them once the slot has been edited
    if (mainStats[slot.key].join(', ') !== knownText) delete mainStatDetails[slot.key];
  }

  const members = splitCommas(values.teamMembers);
  return {
    ...(existing ? { id: existing.id } : {}),
    game,
    name: values.name,
    element: values.element,
    rarity: Number(values.rarity) || 5,
    role: values.role || `${values.element} · Custom`,
    metaTier: values.metaTier,
    build: {
      ...knownBuild,
      weapons: mergeRankedEntries(splitLines(values.weapons), knownBuild.weapons, ['Great', 'F2P']),
      sets: mergeRankedEntries(splitLines(values.sets), knownBuild.sets, ['Great']),
      secondarySets: mergeRankedEntries(splitLines(values.secondarySets), knownBuild.secondarySets, ['Great']),
      mainStats,
      mainStatDetails,
      substats: splitLines(values.substats).map(
        (label) => (knownBuild.substats || []).find((entry) => isSameName(getLabel(entry), label)) || label
      ),
      skillPriority: knownBuild.skillPriority || [],
      statTargets: buildStatTargets(values.statTargets, game, knownBuild.statTargets)
    },
    // The custom build replaces the role variants, which would otherwise take precedence over it
    altBuilds: [],
    teams: members.length
      ? [{ name: getCustomTeamName(values.name), type: CUSTOM_TEAM_TYPE, members, note: 'Custom team composition.' }]
      : []
  };
}
