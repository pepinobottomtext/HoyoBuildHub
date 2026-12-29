/**
 * Validation & normalization of persisted user data (favorites, builds, custom guides, UIDs).
 * Used on every entry point (disk, API, backup import) because a single wrongly typed value
 * would otherwise break the shared scoring engine and the whole UI at startup.
 */

export const DEFAULT_USER_DATA = Object.freeze({
  favorites: ['hsr-acheron', 'zzz-miyabi', 'gi-neuvillette'],
  builds: {},
  customGuides: {},
  lastUid: { hsr: '', zzz: '', genshin: '' }
});

const GAME_IDS = ['hsr', 'zzz', 'genshin'];
// Must start with an alphanumeric character: this also rejects keys such as "__proto__"
const CHARACTER_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,127}$/i;

export function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidCharacterId(value) {
  return typeof value === 'string' && CHARACTER_ID_PATTERN.test(value);
}

function toText(value) {
  if (typeof value === 'string') return value;
  return typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
}

function toFiniteNumber(value, fallback) {
  if (value === '' || value === null || typeof value === 'object') return fallback;
  // Older saves may contain a decimal comma
  const parsed = Number(typeof value === 'string' ? value.replace(',', '.') : value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function mapObjectValues(source, mapValue) {
  if (!isPlainObject(source)) return {};
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, mapValue(value)]));
}

function normalizePiece(piece) {
  return {
    ...piece,
    slotKey: toText(piece.slotKey),
    slotLabel: toText(piece.slotLabel),
    setName: toText(piece.setName),
    level: toFiniteNumber(piece.level, 0),
    mainStat: isPlainObject(piece.mainStat)
      ? {
          ...piece.mainStat,
          label: toText(piece.mainStat.label),
          value: toFiniteNumber(piece.mainStat.value, 0),
          unit: toText(piece.mainStat.unit)
        }
      : { label: '', value: 0, unit: '' },
    substats: (Array.isArray(piece.substats) ? piece.substats : []).filter(isPlainObject).map((substat) => ({
      ...substat,
      key: toText(substat.key),
      label: toText(substat.label),
      value: toFiniteNumber(substat.value, 0),
      unit: toText(substat.unit),
      rolls: toFiniteNumber(substat.rolls, 1)
    }))
  };
}

/** Returns a build that is safe for the scoring engine, or null when the value is not a build at all. */
export function normalizeBuild(build) {
  if (!isPlainObject(build)) return null;
  const normalized = {
    ...build,
    weapon: toText(build.weapon),
    primarySet: toText(build.primarySet),
    secondarySet: toText(build.secondarySet),
    mainStats: mapObjectValues(build.mainStats, toText),
    stats: mapObjectValues(build.stats, (value) => toFiniteNumber(value, '')),
    pieces: (Array.isArray(build.pieces) ? build.pieces : []).filter(isPlainObject).map(normalizePiece)
  };
  // Optional fields stay absent so the UI keeps applying its per-game defaults
  for (const key of ['level', 'constellation', 'refinement']) {
    if (key in build) {
      const parsed = toFiniteNumber(build[key], null);
      if (parsed === null) delete normalized[key];
      else normalized[key] = parsed;
    }
  }
  if ('note' in build) normalized.note = toText(build.note);
  return normalized;
}

function normalizeNamedEntries(entries) {
  return (Array.isArray(entries) ? entries : [])
    .filter((entry) => isPlainObject(entry) && toText(entry.name))
    .map((entry) => ({ ...entry, name: toText(entry.name), tier: toText(entry.tier), note: toText(entry.note) }));
}

function normalizeLabels(entries) {
  return (Array.isArray(entries) ? entries : [])
    .map((entry) => (isPlainObject(entry) ? { ...entry, label: toText(entry.label) } : toText(entry)))
    .filter((entry) => (typeof entry === 'string' ? entry : entry.label));
}

function toTextList(values) {
  return (Array.isArray(values) ? values : []).map(toText).filter(Boolean);
}

function normalizeGuideBuild(build) {
  if (!isPlainObject(build)) return null;
  const normalized = {
    ...build,
    weapons: normalizeNamedEntries(build.weapons),
    sets: normalizeNamedEntries(build.sets),
    secondarySets: normalizeNamedEntries(build.secondarySets),
    mainStats: mapObjectValues(build.mainStats, toTextList),
    substats: normalizeLabels(build.substats),
    skillPriority: normalizeLabels(build.skillPriority),
    statTargets: (Array.isArray(build.statTargets) ? build.statTargets : [])
      .filter((target) => isPlainObject(target) && toText(target.key))
      .map((target) => ({ ...target, key: toText(target.key), label: toText(target.label), unit: toText(target.unit) }))
  };
  for (const key of ['conditionalWeapons', 'conditionalSets']) {
    if (key in build) normalized[key] = normalizeNamedEntries(build[key]);
  }
  if ('notes' in build) normalized.notes = mapObjectValues(build.notes, toTextList);
  return normalized;
}

/** Returns a guide that is safe to merge in the catalog, or null when name/game are missing or invalid. */
export function normalizeGuide(guide) {
  if (!isPlainObject(guide) || !GAME_IDS.includes(guide.game)) return null;
  const name = toText(guide.name).trim();
  if (!name) return null;
  const normalized = { ...guide, name };
  if ('build' in guide) normalized.build = normalizeGuideBuild(guide.build);
  if ('altBuilds' in guide) {
    normalized.altBuilds = (Array.isArray(guide.altBuilds) ? guide.altBuilds : [])
      .filter((alt) => isPlainObject(alt) && isPlainObject(alt.build))
      .map((alt) => ({ ...alt, roleName: toText(alt.roleName), build: normalizeGuideBuild(alt.build) }));
  }
  if ('teams' in guide) {
    normalized.teams = (Array.isArray(guide.teams) ? guide.teams : []).filter(isPlainObject).map((team) => ({
      ...team,
      name: toText(team.name),
      type: toText(team.type),
      note: toText(team.note),
      members: toTextList(team.members)
    }));
  }
  for (const key of ['element', 'role', 'metaTier', 'icon', 'equipClass', 'source', 'prydwenSlug', 'guideUrl']) {
    if (key in guide) normalized[key] = toText(guide[key]);
  }
  return normalized;
}

/**
 * Normalizes a whole user-data document.
 * `issues` lists every section or entry that had to be discarded because it was unusable.
 */
export function normalizeUserData(raw) {
  const issues = [];
  const source = isPlainObject(raw) ? raw : {};
  if (!isPlainObject(raw)) issues.push('document is not a JSON object');

  const normalizeEntries = (section, normalizeEntry) => {
    if (source[section] === undefined || source[section] === null) return {};
    if (!isPlainObject(source[section])) {
      issues.push(`"${section}" is not an object`);
      return {};
    }
    const entries = [];
    for (const [id, value] of Object.entries(source[section])) {
      const normalized = isValidCharacterId(id) ? normalizeEntry(value) : null;
      if (normalized) entries.push([id, normalized]);
      else issues.push(`"${section}" entry "${id.slice(0, 60)}" is invalid`);
    }
    return Object.fromEntries(entries);
  };

  let favorites = [...DEFAULT_USER_DATA.favorites];
  if (Array.isArray(source.favorites)) {
    favorites = [...new Set(source.favorites.filter(isValidCharacterId))];
  } else if (source.favorites !== undefined) {
    issues.push('"favorites" is not a list');
  }

  const uids = isPlainObject(source.lastUid) ? source.lastUid : {};
  const data = {
    ...source,
    favorites,
    builds: normalizeEntries('builds', normalizeBuild),
    customGuides: normalizeEntries('customGuides', normalizeGuide),
    lastUid: Object.fromEntries(GAME_IDS.map((game) => [game, toText(uids[game])]))
  };
  return { data, issues };
}
