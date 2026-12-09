/**
 * Open-Source Honkai: Star Rail Build, Breakpoint & Benchmark Team Sync
 * Source: https://github.com/fribbels/hsr-optimizer
 *
 * Parses ALL Fribbels character configs including:
 *  - Novaflare buffed/reworked variants (*B1.ts preferred over deprecated base files)
 *  - ALL simulation types: simulation (DPS), supportSimulation, shieldSimulation, healSimulation
 *  - Official SPREAD_RELICS_4P_* & SPREAD_ORNAMENTS_2P_* from scoringConstants.ts
 *  - Exact hardBreakpoints, softBreakpoints, buffStat, errRopeEidolon considerations
 *  - Aggregated real alternative Light Cones & 4-member benchmark/leaderboard teams
 */

import { readCache, writeCache } from './store.js';

const USER_AGENT = 'HoYoBuildHub/1.0 (+fribbels-sync)';
const RAW_BASE = 'https://raw.githubusercontent.com/fribbels/hsr-optimizer/main';

async function fetchText(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function normKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function splitCamel(s) {
  return String(s || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim();
}

const STAT_LABEL_MAP = {
  HP: 'HP',
  HP_P: 'HP%',
  ATK: 'ATK',
  ATK_P: 'ATK%',
  DEF: 'DEF',
  DEF_P: 'DEF%',
  SPD: 'SPD',
  CR: 'CRIT Rate',
  CD: 'CRIT DMG',
  EHR: 'Effect Hit Rate%',
  RES: 'Effect RES%',
  BE: 'Break Effect%',
  ERR: 'Energy Regen Rate%',
  OHB: 'Outgoing Healing%',
  Physical_DMG: 'Physical DMG%',
  Fire_DMG: 'Fire DMG%',
  Ice_DMG: 'Ice DMG%',
  Lightning_DMG: 'Lightning DMG%',
  Wind_DMG: 'Wind DMG%',
  Quantum_DMG: 'Quantum DMG%',
  Imaginary_DMG: 'Imaginary DMG%'
};

const PRESET_TO_SET_ENUM = {
  PRISONER_SET: 'PrisonerInDeepConfinement',
  VALOROUS_SET: 'TheWindSoaringValorous',
  WARRIOR_SET: 'WarriorGoddessOfSunAndThunder',
  BANANA_SET: 'TheWondrousBananAmusementPark',
  MASTER_SMITH_SET: 'PrisonerInDeepConfinement',
  fnAshblazingSet: 'TheAshblazingGrandDuke',
  fnPioneerSet: 'PioneerDiverOfDeadWaters',
  fnSacerdosSet: 'SacerdosRelivedOrdeal',
  fnWatchmakerSet: 'WatchmakerMasterOfDreamMachinations',
  fnMessengerSet: 'MessengerTraversingHackerspace',
  fnScholarSet: 'ScholarLostInErudition',
  fnPoetSet: 'PoetOfMourningCollapse',
  fnHeroSet: 'HeroOfTriumphantSong'
};

function extractBalancedBlock(text, startIdx, openCh = '{', closeCh = '}') {
  const first = text.indexOf(openCh, startIdx);
  if (first === -1) return '';
  let depth = 0;
  for (let i = first; i < text.length; i++) {
    const ch = text[i];
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return text.slice(first, i + 1);
    }
  }
  return '';
}

function parseSetsEnum(constantsTs) {
  const map = new Map();
  const idx = constantsTs.indexOf('export const Sets');
  if (idx === -1) return map;
  const block = extractBalancedBlock(constantsTs, idx);
  const re = /(\w+)\s*:\s*(['"])((?:\\.|(?!\2)[^\\])*)\2/g;
  let m;
  while ((m = re.exec(block))) {
    map.set(m[1], m[3].replaceAll("\\'", "'").replaceAll('\\"', '"'));
  }
  return map;
}

function parseSpreadConstants(scoringConstantsTs, setsEnum) {
  const relicSpreads = new Map();
  const ornSpreads = new Map();
  if (!scoringConstantsTs) return { relicSpreads, ornSpreads };

  const exportRe = /export\s+const\s+(SPREAD_(?:RELICS|ORNAMENTS)_\w+)\s*=\s*\[/g;
  let m;
  while ((m = exportRe.exec(scoringConstantsTs))) {
    const name = m[1];
    const arrBlock = extractBalancedBlock(scoringConstantsTs, m.index, '[', ']');
    if (name.startsWith('SPREAD_RELICS_')) {
      const list = [];
      for (const sp of arrBlock.matchAll(/\.\.\.(SPREAD_RELICS_\w+)/g)) {
        for (const item of relicSpreads.get(sp[1]) || []) list.push(item);
      }
      for (const pm of arrBlock.matchAll(/\[\s*Sets\.(\w+)\s*,\s*Sets\.(\w+)\s*\]/g)) {
        const s1 = setsEnum.get(pm[1]) || splitCamel(pm[1]);
        const s2 = setsEnum.get(pm[2]) || splitCamel(pm[2]);
        list.push(pm[1] === pm[2] ? `${s1} (4pc)` : `${s1} (2pc) + ${s2} (2pc)`);
      }
      relicSpreads.set(name, [...new Set(list)]);
    } else {
      const list = [];
      for (const sp of arrBlock.matchAll(/\.\.\.(SPREAD_ORNAMENTS_\w+)/g)) {
        for (const item of ornSpreads.get(sp[1]) || []) list.push(item);
      }
      for (const om of arrBlock.matchAll(/Sets\.(\w+)/g)) {
        const sName = setsEnum.get(om[1]) || splitCamel(om[1]);
        list.push(`${sName} (2pc)`);
      }
      ornSpreads.set(name, [...new Set(list)]);
    }
  }
  return { relicSpreads, ornSpreads };
}

function parsePartsBlock(block) {
  const out = { body: [], feet: [], sphere: [], rope: [] };
  if (!block) return out;
  const slotMap = [
    ['Body', 'body'],
    ['Feet', 'feet'],
    ['PlanarSphere', 'sphere'],
    ['LinkRope', 'rope']
  ];
  for (const [tsKey, key] of slotMap) {
    const m = block.match(new RegExp(`\\[Parts\\.${tsKey}\\]\\s*:\\s*\\[([\\s\\S]*?)\\]`));
    if (!m) continue;
    const stats = [...m[1].matchAll(/Stats\.(\w+)/g)]
      .map((x) => STAT_LABEL_MAP[x[1]] || x[1])
      .filter(Boolean);
    out[key] = [...new Set(stats)];
  }
  return out;
}

function parseStatWeights(scoringBlock) {
  const weights = {};
  const m = scoringBlock.match(/stats\s*:\s*\{([\s\S]*?)\}/);
  if (!m) return weights;
  const re = /\[Stats\.(\w+)\]\s*:\s*([0-9.]+)/g;
  let match;
  while ((match = re.exec(m[1]))) {
    weights[match[1]] = Number(match[2]);
  }
  return weights;
}

function parseBreakpoints(simBlock) {
  const bpMap = new Map();
  const bpNotes = [];
  for (const kind of ['hardBreakpoints', 'softBreakpoints']) {
    const idx = simBlock.indexOf(`${kind}:`);
    if (idx === -1) continue;
    const arrBlock = extractBalancedBlock(simBlock, idx, '[', ']');
    for (const m of arrBlock.matchAll(/stat\s*:\s*Stats\.(\w+)[\s\S]*?threshold\s*:\s*([0-9.]+)/g)) {
      const stat = m[1];
      const rawVal = Number(m[2]);
      if (!Number.isFinite(rawVal) || rawVal <= 0) continue;
      // Fribbels stores percentage thresholds as decimals (e.g. 0.75 = 75%, 1.20 = 120%, 2.50 = 250%)
      const isPct = ['EHR', 'CR', 'CD', 'BE', 'RES', 'ERR'].includes(stat);
      const val = isPct && rawVal <= 10 ? Math.round(rawVal * 1000) / 10 : rawVal;
      bpMap.set(stat, val);
      const label = STAT_LABEL_MAP[stat] || stat;
      const unit = isPct ? '%' : '';
      bpNotes.push(
        `Fribbels ${kind === 'hardBreakpoints' ? 'hard' : 'soft'} breakpoint: aim for at least ${val}${unit} ${label}.`
      );
    }
  }
  return { bpMap, bpNotes };
}

function parsePresetSets(scoringBlock, setsEnum) {
  const sets = [];
  const m = scoringBlock.match(/presets\s*:\s*\[([\s\S]*?)\]/);
  if (!m) return sets;
  for (const pm of m[1].matchAll(/PresetEffects\.(\w+)/g)) {
    const enumKey = PRESET_TO_SET_ENUM[pm[1]];
    if (!enumKey) continue;
    const setName = setsEnum.get(enumKey) || splitCamel(enumKey);
    const label = `${setName} (4pc)`;
    if (!sets.includes(label)) sets.push(label);
  }
  return sets;
}

function buildStatTargetsFromWeights(weights, mainStats, primarySets, bpMap, simKind) {
  const targets = [];
  const hasPoet = primarySets.some((s) => s.name.toLowerCase().includes('poet of mourning collapse'));
  const w = (k) => Number(weights[k] || 0);
  const isSupportSim = simKind === 'supportSimulation' || simKind === 'healSimulation' || simKind === 'shieldSimulation';

  if (w('HP_P') >= 0.7 || (w('HP_P') >= 0.5 && w('ATK_P') === 0)) {
    const isTank = w('CR') < 0.5 || isSupportSim;
    targets.push({
      key: 'hp',
      label: 'HP',
      unit: '',
      min: isTank ? 5000 : 6500,
      ideal: isTank ? 6500 : 8200,
      weight: Math.max(1.2, Math.min(1.8, w('HP_P') * 1.6))
    });
  }
  if (w('DEF_P') >= 0.7 || (w('DEF_P') >= 0.5 && w('ATK_P') === 0)) {
    targets.push({
      key: 'def',
      label: 'DEF',
      unit: '',
      min: 3600,
      ideal: 4200,
      weight: Math.max(1.3, Math.min(1.8, w('DEF_P') * 1.7))
    });
  }
  if (w('ATK_P') >= 0.5) {
    const isDoTOrAtkSupport = (w('CR') < 0.4 && w('BE') < 0.5) || simKind === 'supportSimulation';
    targets.push({
      key: 'atk',
      label: 'ATK',
      unit: '',
      min: isDoTOrAtkSupport ? 3500 : 2800,
      ideal: isDoTOrAtkSupport ? 4200 : 3400,
      weight: Math.max(1.0, Math.min(1.8, w('ATK_P') * (isDoTOrAtkSupport ? 1.7 : 1.3)))
    });
  }
  if (w('CR') >= 0.5) {
    const crIdeal = bpMap.get('CR') || (hasPoet ? 68 : 85);
    const crMin = Math.max(40, Math.round(crIdeal - 15));
    targets.push({
      key: 'critRate',
      label: 'CRIT Rate',
      unit: '%',
      min: crMin,
      ideal: crIdeal,
      ...(hasPoet
        ? {
            overcapAt: 72,
            overcapNote: '4pc Poet grants +32% CRIT Rate (keep SPD < 95): exceeding 68% out-of-combat overcaps!',
            note: '4pc Poet grants +32% CRIT Rate in combat (keep SPD < 95)'
          }
        : {}),
      weight: Math.max(1.3, Math.min(1.7, w('CR') * 1.6))
    });
  }
  if (w('CD') >= 0.5) {
    const cdIdeal = bpMap.get('CD') || (simKind === 'supportSimulation' ? 200 : 185);
    const cdMin = Math.max(120, Math.round(cdIdeal - 40));
    targets.push({
      key: 'critDmg',
      label: 'CRIT DMG',
      unit: '%',
      min: cdMin,
      ideal: cdIdeal,
      weight: Math.max(1.2, Math.min(1.6, w('CD') * 1.5))
    });
  }
  if (w('BE') >= 0.5 || bpMap.has('BE')) {
    const beIdeal = bpMap.get('BE') || 220;
    const beMin = Math.max(120, Math.round(beIdeal * 0.78));
    targets.push({
      key: 'breakEffect',
      label: 'Break Effect',
      unit: '%',
      min: beMin,
      ideal: beIdeal,
      ...(bpMap.has('BE') ? { note: `Fribbels Break Effect breakpoint: ${beIdeal}%` } : {}),
      weight: Math.max(1.4, Math.min(1.9, (w('BE') || 1) * 1.8))
    });
  }
  if (w('EHR') >= 0.5 || bpMap.has('EHR')) {
    const ehrIdeal = bpMap.get('EHR') || 110;
    const ehrMin = bpMap.has('EHR') ? Math.max(40, Math.round(ehrIdeal * 0.85)) : 67;
    targets.push({
      key: 'effectHitRate',
      label: 'Effect Hit Rate',
      unit: '%',
      min: ehrMin,
      ideal: ehrIdeal,
      ...(bpMap.has('EHR') ? { note: `Fribbels Effect Hit Rate breakpoint: ${ehrIdeal}%` } : {}),
      weight: Math.max(1.1, Math.min(1.6, (w('EHR') || 1) * 1.5))
    });
  }
  if (w('SPD') >= 0.5 && !hasPoet) {
    const fastSupport = w('CR') < 0.5 && w('BE') < 0.7;
    const spdIdeal = bpMap.get('SPD') || (fastSupport ? 160 : 143);
    targets.push({
      key: 'spd',
      label: 'SPD',
      unit: '',
      min: 134,
      ideal: spdIdeal,
      weight: Math.max(1.0, Math.min(1.6, w('SPD') * 1.4))
    });
  }
  if ((mainStats.rope || []).includes('Energy Regen Rate%')) {
    targets.push({
      key: 'energyRegen',
      label: 'Energy Regen Rate',
      unit: '%',
      min: 119.4,
      ideal: 124.4,
      weight: 1.3
    });
  }
  return targets;
}

function buildSubstatList(weights, simSubstats) {
  if (simSubstats.length) {
    return simSubstats.map((lbl) => ({ label: lbl, note: '', conditional: false }));
  }
  return Object.entries(weights)
    .filter(([, val]) => val >= 0.5)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => ({ label: STAT_LABEL_MAP[k] || k, note: '', conditional: false }))
    .slice(0, 5);
}

function parseSimSets(simBlock, setsEnum, spreadConstants) {
  const primarySets = [];
  const seenPrimary = new Set();
  const pushRelic = (label, note) => {
    if (!label || seenPrimary.has(label)) return;
    seenPrimary.add(label);
    primarySets.push({
      name: label,
      tier: primarySets.length === 0 ? 'BiS' : primarySets.length <= 2 ? 'Great' : 'Good',
      note: note || (primarySets.length === 0 ? 'Fribbels Benchmark BiS' : 'Fribbels Recommended Alternative')
    });
  };

  const relicIdx = simBlock.indexOf('relicSets:');
  if (relicIdx !== -1) {
    const relicArr = extractBalancedBlock(simBlock, relicIdx, '[', ']');
    // Explicit pairs first (highest priority)
    for (const pm of relicArr.matchAll(/\[\s*Sets\.(\w+)\s*,\s*Sets\.(\w+)\s*\]/g)) {
      const s1 = setsEnum.get(pm[1]) || splitCamel(pm[1]);
      const s2 = setsEnum.get(pm[2]) || splitCamel(pm[2]);
      pushRelic(pm[1] === pm[2] ? `${s1} (4pc)` : `${s1} (2pc) + ${s2} (2pc)`);
    }
    // Check excluded sets in .filter(([set]) => set !== Sets.X)
    const excluded = new Set([...relicArr.matchAll(/set\s*!==\s*Sets\.(\w+)/g)].map((x) => setsEnum.get(x[1])));
    for (const sp of relicArr.matchAll(/\.\.\.(SPREAD_RELICS_\w+)/g)) {
      for (const lbl of spreadConstants.relicSpreads.get(sp[1]) || []) {
        const base = lbl.replace(/\s*\(4pc\)$/, '');
        if (excluded.has(base)) continue;
        pushRelic(lbl, 'Fribbels Support / Utility Alternative');
      }
    }
  }

  const secondarySets = [];
  const seenSec = new Set();
  const pushOrn = (label, note) => {
    if (!label || seenSec.has(label)) return;
    seenSec.add(label);
    secondarySets.push({
      name: label,
      tier: secondarySets.length === 0 ? 'BiS' : secondarySets.length <= 2 ? 'Great' : 'Good',
      note: note || (secondarySets.length === 0 ? 'Fribbels Benchmark BiS' : 'Fribbels Recommended Alternative')
    });
  };

  const ornIdx = simBlock.indexOf('ornamentSets:');
  if (ornIdx !== -1) {
    const ornArr = extractBalancedBlock(simBlock, ornIdx, '[', ']');
    for (const om of ornArr.matchAll(/Sets\.(\w+)/g)) {
      const sName = setsEnum.get(om[1]) || splitCamel(om[1]);
      pushOrn(`${sName} (2pc)`);
    }
    for (const sp of ornArr.matchAll(/\.\.\.(SPREAD_ORNAMENTS_\w+)/g)) {
      for (const lbl of spreadConstants.ornSpreads.get(sp[1]) || []) {
        pushOrn(lbl, 'Fribbels Support / Utility Alternative');
      }
    }
  }

  return { primarySets: primarySets.slice(0, 6), secondarySets: secondarySets.slice(0, 6) };
}

function getFallbackSetsForPath(pathName, scoringBlock, weights, setsEnum, spreadConstants) {
  const primarySets = [];
  const seenP = new Set();
  const pushP = (label, tier, note) => {
    if (!label || seenP.has(label)) return;
    seenP.add(label);
    primarySets.push({ name: label, tier, note });
  };

  // 1. Fribbels scoring.presets first!
  for (const presetLabel of parsePresetSets(scoringBlock, setsEnum)) {
    pushP(presetLabel, primarySets.length === 0 ? 'BiS' : 'Great', 'Fribbels Scoring Preset');
  }

  // 2. Break / DoT / Path-matched official Fribbels SPREAD sets
  if (Number(weights.BE || 0) >= 0.8) {
    pushP('Iron Cavalry Against the Scourge (4pc)', primarySets.length === 0 ? 'BiS' : 'Great', 'Break / Super Break BiS');
    pushP('Watchmaker, Master of Dream Machinations (4pc)', 'Great', 'Team Break Effect support set');
  }
  if (pathName === 'Abundance') {
    for (const lbl of spreadConstants.relicSpreads.get('SPREAD_RELICS_4P_HEAL') || []) {
      pushP(lbl, primarySets.length === 0 ? 'BiS' : 'Great', 'Fribbels Healer Set Pool');
    }
  } else if (pathName === 'Preservation') {
    for (const lbl of spreadConstants.relicSpreads.get('SPREAD_RELICS_4P_SHIELD') || []) {
      pushP(lbl, primarySets.length === 0 ? 'BiS' : 'Great', 'Fribbels Shield / Sustain Set Pool');
    }
  } else {
    for (const lbl of spreadConstants.relicSpreads.get('SPREAD_RELICS_4P_SUPPORT') || []) {
      pushP(lbl, primarySets.length === 0 ? 'BiS' : 'Great', 'Fribbels Support Set Pool');
    }
  }

  const secondarySets = [];
  const seenS = new Set();
  const pushS = (label, tier, note) => {
    if (!label || seenS.has(label)) return;
    seenS.add(label);
    secondarySets.push({ name: label, tier, note });
  };
  if (Number(weights.BE || 0) >= 0.8) {
    pushS('Forge of the Kalpagni Lantern (2pc)', 'BiS', 'SPD +6% & Break Effect +40% vs Fire-weak');
    pushS('Talia: Kingdom of Banditry (2pc)', 'Great', 'Break Effect +16–36%');
  }
  if (Number(weights.EHR || 0) >= 0.7) {
    pushS('Pan-Cosmic Commercial Enterprise (2pc)', secondarySets.length === 0 ? 'BiS' : 'Great', 'Effect Hit Rate +10% & ATK conversion');
  }
  const ornPool =
    pathName === 'Abundance'
      ? spreadConstants.ornSpreads.get('SPREAD_ORNAMENTS_2P_HEAL') || []
      : spreadConstants.ornSpreads.get('SPREAD_ORNAMENTS_2P_SUPPORT') || [];
  for (const lbl of ornPool) {
    pushS(lbl, secondarySets.length === 0 ? 'BiS' : 'Great', 'Fribbels Support / Sustain Ornament Pool');
  }

  return { primarySets: primarySets.slice(0, 5), secondarySets: secondarySets.slice(0, 5) };
}

/**
 * Fetches & parses ALL Fribbels HSR character configs into real verified builds, notes, altBuilds & teams.
 * Returns Map<enkaId, { build, altBuilds, teams, source }>
 */
export async function fetchFribbelsHsrBuilds(hsrCharList, hsrLightCones) {
  let tree = await readCache('fribbels_hsr_tree');
  if (!tree) {
    tree = await fetchJson('https://api.github.com/repos/fribbels/hsr-optimizer/git/trees/main?recursive=1');
    await writeCache('fribbels_hsr_tree', tree, 60 * 60 * 24);
  }

  const charFiles = (tree.tree || [])
    .filter((f) => f.path.startsWith('src/lib/conditionals/character/') && f.path.endsWith('.ts'))
    .map((f) => f.path);

  const [constantsTs, scoringConstantsTs] = await Promise.all([
    fetchText(`${RAW_BASE}/src/lib/constants/constants.ts`),
    fetchText(`${RAW_BASE}/src/lib/scoring/scoringConstants.ts`).catch(() => '')
  ]);

  const setsEnum = parseSetsEnum(constantsTs);
  const spreadConstants = parseSpreadConstants(scoringConstantsTs, setsEnum);

  const lcByNorm = new Map();
  const lcByPath = new Map();
  for (const lc of hsrLightCones || []) {
    lcByNorm.set(normKey(lc.name), lc);
    const p = String(lc.equipClass || '').toLowerCase();
    if (!lcByPath.has(p)) lcByPath.set(p, []);
    lcByPath.get(p).push(lc);
  }

  const charById = new Map();
  const charPathById = new Map();
  const charByNorm = new Map();
  for (const ch of hsrCharList || []) {
    charById.set(String(ch.enkaId), ch.name);
    charPathById.set(String(ch.enkaId), ch.equipClass || '');
    charByNorm.set(normKey(ch.name), ch.name);
  }

  // Fetch all character TS files in parallel batches of 24
  const rawFiles = [];
  const BATCH = 24;
  for (let i = 0; i < charFiles.length; i += BATCH) {
    const slice = charFiles.slice(i, i + BATCH);
    const results = await Promise.all(
      slice.map(async (p) => {
        try {
          const text = await fetchText(`${RAW_BASE}/${p}`);
          return { path: p, text };
        } catch {
          return null;
        }
      })
    );
    for (const r of results) if (r) rawFiles.push(r);
  }

  const identToCharName = new Map();
  const identToBaseId = new Map();
  const parsedRaw = [];

  for (const { path: filePath, text } of rawFiles) {
    const exportMatches = [...text.matchAll(/export\s+const\s+(\w+)\s*:\s*CharacterConfig\s*=\s*\{([\s\S]*?)\n\}/g)];
    if (!exportMatches.length) continue;
    for (const em of exportMatches) {
      const exportIdent = em[1];
      const cfgBody = em[2];
      const idMatch = cfgBody.match(/id\s*:\s*['"](\d+[a-z0-9]*)['"]/i);
      if (!idMatch) continue;
      const rawId = idMatch[1];
      const baseId = rawId.replace(/[a-z].*$/i, '');
      const variantNum = rawId !== baseId ? Number(rawId.replace(/^\d+[a-z]*/i, '') || 1) : 0;
      const realName = charById.get(baseId) || splitCamel(exportIdent);
      identToCharName.set(exportIdent, realName);
      identToBaseId.set(exportIdent, baseId);
      parsedRaw.push({ exportIdent, rawId, baseId, variantNum, realName, cfgBody, text, filePath });
    }
  }

  // Sort so highest Novaflare buffed variant (*B1 -> variantNum 1) is processed FIRST per baseId!
  parsedRaw.sort((a, b) => b.variantNum - a.variantNum);

  const resolveIdent = (ident) => {
    if (!ident) return '';
    if (identToCharName.has(ident)) return identToCharName.get(ident);
    const cleaned = normKey(ident);
    if (charByNorm.has(cleaned)) return charByNorm.get(cleaned);
    for (const [k, name] of charByNorm.entries()) {
      if (cleaned.startsWith(k) || k.startsWith(cleaned)) return name;
    }
    return splitCamel(ident);
  };

  const resolveLcName = (ident) => {
    if (!ident || ident === 'defaultLightCone') return '';
    const cleaned = normKey(ident);
    if (lcByNorm.has(cleaned)) return lcByNorm.get(cleaned).name;
    for (const [k, lc] of lcByNorm.entries()) {
      if (k.includes(cleaned) || cleaned.includes(k)) return lc.name;
    }
    return splitCamel(ident);
  };

  // Pass 1.5: aggregate real Light Cones used by each character when appearing in teammates / leaderboardTeams!
  const teammateLcsByBaseId = new Map();
  for (const { text } of parsedRaw) {
    for (const tm of text.matchAll(/characterId\s*:\s*(\w+)\.id[\s\S]{0,180}?lightCone\s*:\s*(\w+)\.id/g)) {
      const bid = identToBaseId.get(tm[1]);
      const lcName = resolveLcName(tm[2]);
      if (bid && lcName) {
        if (!teammateLcsByBaseId.has(bid)) teammateLcsByBaseId.set(bid, new Map());
        const counts = teammateLcsByBaseId.get(bid);
        counts.set(lcName, (counts.get(lcName) || 0) + 1);
      }
    }
    for (const tm of text.matchAll(/characterId\s*:\s*(\w+)\.id[\s\S]{0,160}?lightCones\s*:\s*\[([^\]]+)\]/g)) {
      const bid = identToBaseId.get(tm[1]);
      if (!bid) continue;
      if (!teammateLcsByBaseId.has(bid)) teammateLcsByBaseId.set(bid, new Map());
      const counts = teammateLcsByBaseId.get(bid);
      for (const lm of tm[2].matchAll(/(\w+)\.id/g)) {
        const lcName = resolveLcName(lm[1]);
        if (lcName) counts.set(lcName, (counts.get(lcName) || 0) + 1);
      }
    }
  }

  // Pass 2: build complete guides (supporting ALL simulation types + altBuilds + notes + teams!)
  const buildsById = new Map();
  const SIM_ROLE_LABEL = {
    simulation: 'DPS / Main Build',
    supportSimulation: 'Support Build',
    shieldSimulation: 'Shield Sustain',
    healSimulation: 'Healer Sustain'
  };

  for (const entry of parsedRaw) {
    // Because we sorted by variantNum DESC, buffed *B1 always wins over deprecated base file!
    if (buildsById.has(entry.baseId)) continue;

    const { baseId, realName, cfgBody, text, variantNum } = entry;
    const pathName = charPathById.get(baseId) || '';

    const lcMatch = cfgBody.match(/defaultLightCone\s*:\s*(\w+)\.id/);
    const bisLcName = lcMatch ? resolveLcName(lcMatch[1]) : '';

    // Build weapons list: Default/Signature BiS + Fribbels teammate-verified LCs + 4★ F2P same-Path option
    const weapons = [];
    const seenW = new Set();
    const pushW = (name, tier, note) => {
      if (!name || seenW.has(name.toLowerCase())) return;
      seenW.add(name.toLowerCase());
      weapons.push({ name, tier, note });
    };
    if (bisLcName) {
      pushW(bisLcName, 'BiS', 'Fribbels Default / Signature Light Cone');
    }
    const freqLcs = [...(teammateLcsByBaseId.get(baseId)?.entries() || [])].sort((a, b) => b[1] - a[1]);
    for (const [lcName] of freqLcs.slice(0, 4)) {
      const meta = lcByNorm.get(normKey(lcName));
      const is4 = meta && meta.rarity <= 4;
      pushW(lcName, is4 ? 'F2P' : 'Great', is4 ? '4★ F2P option used in Fribbels teams' : 'Used in Fribbels benchmark teams');
    }
    if (weapons.length < 3 && pathName) {
      const pathLcs = (lcByPath.get(pathName.toLowerCase()) || []).filter((l) => l.rarity === 4);
      for (const f2p of pathLcs.slice(0, 2)) {
        pushW(f2p.name, 'F2P', `4★ ${pathName} F2P option`);
      }
    }

    const scIdx = text.indexOf('const scoring');
    const scoringBlock = scIdx !== -1 ? extractBalancedBlock(text, scIdx) : '';
    const weights = parseStatWeights(scoringBlock);
    const scoringParts = parsePartsBlock(scoringBlock);

    // Find ALL simulation blocks in this file (simulation, supportSimulation, shieldSimulation, healSimulation)
    const simMatches = [...text.matchAll(/const\s+(simulation|supportSimulation|shieldSimulation|healSimulation)\s*=/g)];
    const teams = [];
    const seenTeamSigs = new Set();

    const addTeam = (teamName, type, memberIdents, note) => {
      const members = [realName, ...memberIdents.map(resolveIdent)].filter(Boolean);
      const uniqueMembers = [...new Set(members)];
      if (uniqueMembers.length < 2) return;
      const sig = uniqueMembers.map(normKey).sort().join('|');
      if (seenTeamSigs.has(sig)) return;
      seenTeamSigs.add(sig);
      teams.push({ name: teamName, type, members: uniqueMembers, note });
    };

    const parsedSims = [];

    for (const sm of simMatches) {
      const simKind = sm[1];
      const simBlock = extractBalancedBlock(text, sm.index);
      const simParts = parsePartsBlock(simBlock);

      // Merge sim parts with scoring parts so no slot is needlessly blank
      const mainStats = {
        body: simParts.body.length ? simParts.body : scoringParts.body,
        feet: simParts.feet.length ? simParts.feet : scoringParts.feet,
        sphere: simParts.sphere.length ? simParts.sphere : scoringParts.sphere,
        rope: simParts.rope.length ? simParts.rope : scoringParts.rope
      };
      const mainStatDetails = {
        body: mainStats.body.map((l) => ({ label: l, note: '', conditional: false })),
        feet: mainStats.feet.map((l) => ({ label: l, note: '', conditional: false })),
        sphere: mainStats.sphere.length
          ? mainStats.sphere.map((l) => ({ label: l, note: '', conditional: false }))
          : [{ label: 'HP% / DEF%', note: 'Flexible defensive orb for survivability', conditional: true }],
        rope: mainStats.rope.map((l) => ({ label: l, note: '', conditional: false }))
      };
      if (!mainStats.sphere.length) mainStats.sphere = ['HP%', 'DEF%'];

      const { primarySets, secondarySets } = parseSimSets(simBlock, setsEnum, spreadConstants);
      const { bpMap, bpNotes } = parseBreakpoints(simBlock);

      const simSubs = [];
      const subMatch = simBlock.match(/substats\s*:\s*\[([\s\S]*?)\]/);
      if (subMatch) {
        for (const sub of subMatch[1].matchAll(/Stats\.(\w+)/g)) {
          const lbl = STAT_LABEL_MAP[sub[1]] || sub[1];
          if (!simSubs.includes(lbl)) simSubs.push(lbl);
        }
      }

      // Extract real Fribbels considerations (buffStat, errRopeEidolon, Novaflare, breakpoints)
      const overviewNotes = [];
      if (variantNum > 0) {
        overviewNotes.push('Updated to the Novaflare buffed kit configuration from Fribbels HSR Optimizer.');
      }
      const buffStatM = simBlock.match(/buffStat\s*:\s*StatKey\.(\w+)/);
      if (buffStatM) {
        const bLbl = STAT_LABEL_MAP[buffStatM[1]] || buffStatM[1];
        overviewNotes.push(`Primary team buff scales directly with ${bLbl}.`);
      }
      const errM = simBlock.match(/errRopeEidolon\s*:\s*(\d+)/);
      if (errM) {
        overviewNotes.push(`Energy Regen Rate% Link Rope is recommended starting at E${errM[1]}.`);
      }
      for (const n of bpNotes) overviewNotes.push(n);

      // Extract teams
      const tmIdx = simBlock.indexOf('teammates:');
      if (tmIdx !== -1) {
        const tmArr = extractBalancedBlock(simBlock, tmIdx, '[', ']');
        const idents = [...tmArr.matchAll(/characterId\s*:\s*(\w+)\.id/g)].map((m) => m[1]);
        if (idents.length) {
          addTeam(
            `${realName} Fribbels Benchmark`,
            'Meta',
            idents,
            'Official Fribbels HSR Optimizer simulation benchmark team.'
          );
        }
      }
      const lbIdx = simBlock.indexOf('leaderboardTeams:');
      if (lbIdx !== -1) {
        const lbArr = extractBalancedBlock(simBlock, lbIdx, '[', ']');
        let searchPos = 0;
        let lbCount = 0;
        while (lbCount < 3) {
          const nextTm = lbArr.indexOf('teammates:', searchPos);
          if (nextTm === -1) break;
          const tmSub = extractBalancedBlock(lbArr, nextTm, '[', ']');
          searchPos = nextTm + Math.max(10, tmSub.length);
          const idents = [...tmSub.matchAll(/characterId\s*:\s*(\w+)\.id/g)].map((m) => m[1]);
          if (idents.length >= 2) {
            lbCount++;
            addTeam(
              `${realName} Leaderboard Comp #${lbCount}`,
              'Meta',
              idents,
              'Verified Fribbels leaderboard team composition.'
            );
          }
        }
      }

      const statTargets = buildStatTargetsFromWeights(weights, mainStats, primarySets, bpMap, simKind);
      const substats = buildSubstatList(weights, simSubs);

      parsedSims.push({
        slug: simKind.toLowerCase(),
        roleName: SIM_ROLE_LABEL[simKind] || 'Recommended Build',
        isBest: parsedSims.length === 0,
        build: {
          weapons,
          sets: primarySets,
          secondarySets,
          mainStats,
          mainStatDetails,
          substats,
          skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
          statTargets,
          notes: {
            overview: overviewNotes,
            weapons: [],
            artifacts: [],
            mainStats: [],
            substats: bpNotes,
            talents: []
          }
        }
      });
    }

    // Fallback for the ~12 older characters without a *Simulation block in Fribbels
    if (!parsedSims.length) {
      const mainStats = {
        body: scoringParts.body.length ? scoringParts.body : ['HP%', 'DEF%'],
        feet: scoringParts.feet.length ? scoringParts.feet : ['SPD'],
        sphere: scoringParts.sphere.length ? scoringParts.sphere : ['HP%', 'DEF%'],
        rope: scoringParts.rope.length ? scoringParts.rope : ['Energy Regen Rate%']
      };
      const mainStatDetails = {
        body: mainStats.body.map((l) => ({ label: l, note: '', conditional: false })),
        feet: mainStats.feet.map((l) => ({ label: l, note: '', conditional: false })),
        sphere: scoringParts.sphere.length
          ? scoringParts.sphere.map((l) => ({ label: l, note: '', conditional: false }))
          : [{ label: 'HP% / DEF%', note: 'Flexible defensive orb for survivability', conditional: true }],
        rope: mainStats.rope.map((l) => ({ label: l, note: '', conditional: false }))
      };
      const { primarySets, secondarySets } = getFallbackSetsForPath(
        pathName,
        scoringBlock,
        weights,
        setsEnum,
        spreadConstants
      );
      const statTargets = buildStatTargetsFromWeights(weights, mainStats, primarySets, new Map(), 'supportSimulation');
      const substats = buildSubstatList(weights, []);

      parsedSims.push({
        slug: 'standard',
        roleName: `${pathName || 'Standard'} Build`,
        isBest: true,
        build: {
          weapons,
          sets: primarySets,
          secondarySets,
          mainStats,
          mainStatDetails,
          substats,
          skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
          statTargets,
          notes: {
            overview: [
              'Stat weights and main stats sourced from Fribbels HSR Optimizer scoring metadata; relic and planar sets from Fribbels official Path/Preset pools.'
            ],
            weapons: [],
            artifacts: [],
            mainStats: [],
            substats: [],
            talents: []
          }
        }
      });
    }

    const primary = parsedSims[0];
    buildsById.set(baseId, {
      source: 'Fribbels HSR Optimizer (GitHub)',
      build: primary.build,
      altBuilds: parsedSims.length > 1 ? parsedSims : [],
      teams
    });
  }

  return buildsById;
}
