/** Build data helpers and cached build ratings. */
import { evaluateBuild, GAME_META } from '/shared/scoring.js';
import { state } from './state.js';

const _evalCache = new WeakMap();

export function hasBuildData(build) {
  if (!build || typeof build !== 'object') return false;
  if (String(build.weapon || '').trim()) return true;
  if (String(build.primarySet || '').trim()) return true;
  if (String(build.secondarySet || '').trim()) return true;
  if (build.mainStats && typeof build.mainStats === 'object') {
    for (const v of Object.values(build.mainStats)) {
      if (String(v || '').trim()) return true;
    }
  }
  if (build.stats && typeof build.stats === 'object') {
    for (const v of Object.values(build.stats)) {
      if (v !== null && v !== undefined && String(v).trim() !== '' && Number.isFinite(Number(String(v).replace(',', '.')))) {
        return true;
      }
    }
  }
  return false;
}

export function getShortSetLabel(game) {
  if (game === 'hsr') return 'Relic Set';
  if (game === 'zzz') return 'Drive Disc Set';
  return 'Artifact Set';
}

export function getCachedEval(ch, build) {
  if (!ch || !hasBuildData(build)) return null;
  let byChar = _evalCache.get(build);
  if (!byChar) {
    byChar = new Map();
    _evalCache.set(build, byChar);
  }
  const key = `${ch.id}:${ch.role || ''}`;
  if (byChar.has(key)) return byChar.get(key);
  const res = evaluateBuild(ch, build);
  byChar.set(key, res);
  return res;
}

export function getActiveCharVariant(ch) {
  if (!ch) return ch;
  const alts = ch.altBuilds || [];
  if (alts.length > 1 && alts[state.modalBuildIdx]) {
    const picked = alts[state.modalBuildIdx];
    return {
      ...ch,
      role: `${ch.equipClass ? `${ch.equipClass} · ` : ''}${picked.roleName}`,
      build: picked.build,
      activeBuildMeta: picked
    };
  }
  return ch;
}

export function cloneOrEmptyBuild(ch, existing) {
  const gm = GAME_META[ch.game];
  const mainStats = {};
  for (const s of gm.slots) mainStats[s.key] = existing?.mainStats?.[s.key] || '';
  const stats = {};
  for (const f of gm.statFields) stats[f.key] = existing?.stats?.[f.key] ?? '';
  return {
    level: existing?.level ?? (ch.game === 'zzz' ? 60 : ch.game === 'hsr' ? 80 : 90),
    constellation: existing?.constellation ?? 0,
    weapon: existing?.weapon || '',
    refinement: existing?.refinement ?? 1,
    primarySet: existing?.primarySet || '',
    secondarySet: existing?.secondarySet || '',
    mainStats,
    pieces: Array.isArray(existing?.pieces) ? existing.pieces : [],
    stats,
    note: existing?.note || ''
  };
}
