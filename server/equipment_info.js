/**
 * Equipment Hover Info & Detail Enrichment Engine
 * Provides real stats, passives (R1/R5, S1/S5, O1/O5), and 2pc/4pc set bonuses
 * for Genshin Impact, Honkai: Star Rail, and Zenless Zone Zero.
 * Disk-cached in CACHE_DIR/equipment-details.json for instant offline tooltips.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { CACHE_DIR } from './store.js';

const USER_AGENT = 'HoYoBuildHub/1.3 (+equipment-info)';
const DETAILS_CACHE_FILE = path.join(CACHE_DIR, 'equipment-details.json');

export const GI_PROP_LABELS = {
  FIGHT_PROP_BASE_ATTACK: { label: 'Base ATK', isPercent: false },
  FIGHT_PROP_ATTACK_PERCENT: { label: 'ATK', isPercent: true },
  FIGHT_PROP_HP_PERCENT: { label: 'HP', isPercent: true },
  FIGHT_PROP_DEFENSE_PERCENT: { label: 'DEF', isPercent: true },
  FIGHT_PROP_CRITICAL: { label: 'CRIT Rate', isPercent: true },
  FIGHT_PROP_CRITICAL_HURT: { label: 'CRIT DMG', isPercent: true },
  FIGHT_PROP_CHARGE_EFFICIENCY: { label: 'Energy Recharge', isPercent: true },
  FIGHT_PROP_ELEMENT_MASTERY: { label: 'Elemental Mastery', isPercent: false },
  FIGHT_PROP_PHYSICAL_ADD_HURT: { label: 'Physical DMG', isPercent: true }
};

export function normEqKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function stripSetCountSuffix(name) {
  return String(name || '')
    .replace(/\s*\((?:4pc|2pc|2\+2|2pc\s*\+\s*2pc)\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanRichText(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<color=[^>]*>/gi, '')
    .replace(/<\/color>/gi, '')
    .replace(/<ct\b[^>]*>/gi, '')
    .replace(/<\/ct>/gi, '')
    .replace(/<\/?(?:b|i|u|span|em|strong|small|size|unbreak)[^>]*>/gi, '')
    .replace(/\\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatHsrLcPassive(rankObj) {
  if (!rankObj?.desc) return { passiveName: rankObj?.skill || '', passiveDesc: '', passiveDescMax: '' };
  const params = Array.isArray(rankObj.params) ? rankObj.params : [];
  const pMin = Array.isArray(params[0]) ? params[0] : [];
  const pMax = Array.isArray(params[params.length - 1]) ? params[params.length - 1] : pMin;

  const formatOne = (val, fmt, isPct) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return '';
    const scaled = isPct ? n * 100 : n;
    if (fmt === 'f1' || (!Number.isInteger(Math.round(scaled * 10) / 10))) {
      return Number(scaled.toFixed(1)).toString();
    }
    return String(Math.round(scaled));
  };

  const renderFor = (arr) =>
    cleanRichText(
      String(rankObj.desc).replace(/#(\d+)\[([a-z0-9]+)\](%?)/gi, (_m, idxStr, fmt, pctSign) => {
        const idx = Number(idxStr) - 1;
        const v = arr[idx];
        if (v === undefined) return _m;
        const isPct = pctSign === '%';
        return `${formatOne(v, fmt.toLowerCase(), isPct)}${pctSign}`;
      })
    );

  const s1 = renderFor(pMin);
  const s5 = pMax !== pMin ? renderFor(pMax) : '';
  return {
    passiveName: cleanRichText(rankObj.skill || ''),
    passiveDesc: s1,
    passiveDescMax: s5 && s5 !== s1 ? s5 : ''
  };
}

export function computeHsrLcLv80Stats(promoObj) {
  const vals = promoObj?.values;
  if (!Array.isArray(vals) || !vals.length) return [];
  const last = vals[vals.length - 1];
  if (!last?.hp || !last?.atk || !last?.def) return [];
  const hp = Math.floor(Number(last.hp.base || 0) + Number(last.hp.step || 0) * 79);
  const atk = Math.floor(Number(last.atk.base || 0) + Number(last.atk.step || 0) * 79);
  const def = Math.floor(Number(last.def.base || 0) + Number(last.def.step || 0) * 79);
  return [
    { label: 'HP (Lv.80)', value: String(hp) },
    { label: 'ATK (Lv.80)', value: String(atk) },
    { label: 'DEF (Lv.80)', value: String(def) }
  ];
}

export function formatZzzStatProp(prop) {
  if (!prop?.Name || prop.Value === undefined || prop.Value === null) return null;
  const val = Number(prop.Value);
  if (!Number.isFinite(val)) return null;
  const fmt = String(prop.Format || '');
  if (fmt.includes('%')) {
    const pct = Math.round((val / 100) * 10) / 10;
    return { label: prop.Name, value: `${pct}%` };
  }
  return { label: prop.Name, value: String(Math.round(val)) };
}

function toPascalKey(name) {
  return String(name || '')
    .replace(/['’`]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join('');
}

async function fetchJson(url, timeoutMs = 12000) {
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

// Persistent disk cache of detailed weapon/set entries
let _diskCache = null;
let _writePromise = Promise.resolve();

async function loadDiskCache() {
  if (_diskCache) return _diskCache;
  try {
    const raw = await fs.readFile(DETAILS_CACHE_FILE, 'utf8');
    _diskCache = JSON.parse(raw) || {};
  } catch {
    _diskCache = {};
  }
  return _diskCache;
}

function saveDiskCache() {
  if (!_diskCache) return;
  const snapshot = JSON.stringify(_diskCache);
  _writePromise = _writePromise
    .then(async () => {
      await fs.mkdir(CACHE_DIR, { recursive: true });
      const tmp = `${DETAILS_CACHE_FILE}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, snapshot, 'utf8');
      await fs.rename(tmp, DETAILS_CACHE_FILE);
    })
    .catch(() => {});
}

// In-memory singleton caches for shared upstream tables
let _giWeaponCurve = null;
let _giReliquaryMap = null;
let _hsrLcTables = null;
let _hsrRelicSets = null;
let _zzzWenginesList = null;

async function getGiWeaponCurveLv90() {
  if (_giWeaponCurve) return _giWeaponCurve;
  const j = await fetchJson('https://gi.yatta.moe/api/v2/static/weaponCurve');
  _giWeaponCurve = j?.data?.['90']?.curveInfos || {};
  return _giWeaponCurve;
}

async function getGiReliquaryMap() {
  if (_giReliquaryMap) return _giReliquaryMap;
  const j = await fetchJson('https://gi.yatta.moe/api/v2/en/reliquary');
  _giReliquaryMap = j?.data?.items || {};
  return _giReliquaryMap;
}

async function getHsrLcTables() {
  if (_hsrLcTables) return _hsrLcTables;
  const [ranks, promos] = await Promise.all([
    fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cone_ranks.json'),
    fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cone_promotions.json')
  ]);
  _hsrLcTables = { ranks: ranks || {}, promos: promos || {} };
  return _hsrLcTables;
}

async function getHsrRelicSets() {
  if (_hsrRelicSets) return _hsrRelicSets;
  _hsrRelicSets = (await fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/relic_sets.json')) || {};
  return _hsrRelicSets;
}

async function getZzzWenginesList() {
  if (_zzzWenginesList) return _zzzWenginesList;
  const raw = await fetchJson('https://raw.githubusercontent.com/southxpaw/zzz.optimizer/trunk/src/assets/data/wengines.json');
  _zzzWenginesList = Array.isArray(raw) ? raw : Object.values(raw || {});
  return _zzzWenginesList;
}

function findInCatalog(equipmentCatalog, game, kind, name, id) {
  const g = equipmentCatalog?.[game];
  if (!g) return null;
  const list =
    kind === 'weapon'
      ? g.weapons || []
      : [...(g.primarySets || []), ...(g.secondarySets || [])];
  if (id) {
    const byId = list.find((x) => String(x.id) === String(id));
    if (byId) return byId;
  }
  const cleanName = stripSetCountSuffix(name);
  const nk = normEqKey(cleanName);
  if (!nk) return null;
  return (
    list.find((x) => normEqKey(x.baseName || x.name) === nk) ||
    list.find((x) => {
      const xk = normEqKey(x.baseName || x.name);
      return xk && (xk.includes(nk) || nk.includes(xk));
    }) ||
    null
  );
}

async function fetchSingleEquipmentDetail({ game, kind, name, id, equipmentCatalog }) {
  const cat = findInCatalog(equipmentCatalog, game, kind, name, id);
  const resolvedId = String(id || cat?.id || '');
  const displayName = cat?.baseName || stripSetCountSuffix(cat?.name || name);
  const cacheKey = `${game}:${kind}:${resolvedId || normEqKey(displayName)}`;

  const disk = await loadDiskCache();
  if (disk[cacheKey]) {
    return {
      ...disk[cacheKey],
      icon: disk[cacheKey].icon || cat?.icon || '',
      rarity: disk[cacheKey].rarity || cat?.rarity || 5,
      equipClass: disk[cacheKey].equipClass || cat?.equipClass || ''
    };
  }

  // Already enriched directly in synced-characters.json?
  if (kind === 'set' && cat && (cat.bonus2pc || cat.bonus4pc)) {
    return {
      game,
      kind,
      id: resolvedId,
      name: displayName,
      rarity: cat.rarity || 5,
      equipClass: cat.isPlanar ? 'Planar Ornament' : '',
      icon: cat.icon || '',
      bonus2pc: cat.bonus2pc || '',
      bonus4pc: cat.bonus4pc || ''
    };
  }
  if (kind === 'weapon' && cat && cat.passiveDesc && Array.isArray(cat.stats) && cat.stats.length) {
    return {
      game,
      kind,
      id: resolvedId,
      name: cat.name || displayName,
      rarity: cat.rarity || 5,
      equipClass: cat.equipClass || '',
      icon: cat.icon || '',
      stats: cat.stats,
      passiveName: cat.passiveName || '',
      passiveDesc: cat.passiveDesc,
      passiveDescMax: cat.passiveDescMax || '',
      passiveRankLabel: game === 'hsr' ? 'S1' : game === 'zzz' ? 'O1' : 'R1',
      passiveMaxLabel: game === 'hsr' ? 'S5' : game === 'zzz' ? 'O5' : 'R5'
    };
  }

  const base = {
    game,
    kind,
    id: resolvedId,
    name: displayName,
    rarity: cat?.rarity || 5,
    equipClass: cat?.equipClass || '',
    icon: cat?.icon || ''
  };

  try {
    if (game === 'genshin' && kind === 'weapon' && resolvedId) {
      const [detailRes, lv90] = await Promise.all([
        fetchJson(`https://gi.yatta.moe/api/v2/en/weapon/${encodeURIComponent(resolvedId)}`),
        getGiWeaponCurveLv90()
      ]);
      const d = detailRes?.data;
      if (d) {
        const stats = [];
        const props = d.upgrade?.prop || [];
        const promotes = d.upgrade?.promote || [];
        const lastPromo = promotes[promotes.length - 1] || {};
        const p0 = props[0];
        if (p0?.initValue && lv90[p0.type]) {
          const baseAtk = Math.round(p0.initValue * lv90[p0.type] + (lastPromo.addProps?.[p0.propType] || 0));
          stats.push({ label: 'Base ATK (Lv.90)', value: String(baseAtk) });
        }
        const p1 = props[1];
        if (p1?.initValue && lv90[p1.type]) {
          const meta = GI_PROP_LABELS[p1.propType] || { label: p1.propType, isPercent: true };
          const raw = p1.initValue * lv90[p1.type];
          const formatted = meta.isPercent ? `${(raw * 100).toFixed(1)}%` : String(Math.round(raw));
          stats.push({ label: meta.label, value: formatted });
        }
        const affixObj = d.affix ? Object.values(d.affix)[0] : null;
        const passiveName = cleanRichText(affixObj?.name || '');
        const r1 = cleanRichText(affixObj?.upgrade?.['0'] || '');
        const r5 = cleanRichText(affixObj?.upgrade?.['4'] || '');
        const enriched = {
          ...base,
          name: d.name || base.name,
          rarity: Number(d.rank || base.rarity),
          equipClass: d.type || base.equipClass,
          stats,
          passiveName,
          passiveDesc: r1,
          passiveDescMax: r5 && r5 !== r1 ? r5 : '',
          passiveRankLabel: 'R1',
          passiveMaxLabel: 'R5'
        };
        disk[cacheKey] = enriched;
        saveDiskCache();
        return enriched;
      }
    }

    if (game === 'genshin' && kind === 'set') {
      const relMap = await getGiReliquaryMap();
      const nk = normEqKey(displayName);
      const art =
        (resolvedId && relMap[resolvedId]) ||
        Object.values(relMap).find((a) => normEqKey(a?.name) === nk);
      if (art) {
        const affixes = Object.values(art.affixList || {}).map((t) => cleanRichText(t));
        const enriched = {
          ...base,
          id: String(art.id || resolvedId),
          name: art.name || base.name,
          bonus2pc: affixes[0] || '',
          bonus4pc: affixes[1] || ''
        };
        disk[cacheKey] = enriched;
        saveDiskCache();
        return enriched;
      }
    }

    if (game === 'hsr' && kind === 'weapon' && resolvedId) {
      const { ranks, promos } = await getHsrLcTables();
      const rk = ranks[resolvedId];
      const pr = promos[resolvedId];
      const stats = computeHsrLcLv80Stats(pr);
      const { passiveName, passiveDesc, passiveDescMax } = formatHsrLcPassive(rk);
      const enriched = {
        ...base,
        stats,
        passiveName,
        passiveDesc,
        passiveDescMax,
        passiveRankLabel: 'S1',
        passiveMaxLabel: 'S5'
      };
      if (stats.length || passiveDesc) {
        disk[cacheKey] = enriched;
        saveDiskCache();
      }
      return enriched;
    }

    if (game === 'hsr' && kind === 'set') {
      const rels = await getHsrRelicSets();
      const nk = normEqKey(displayName);
      const rs =
        (resolvedId && rels[resolvedId]) ||
        Object.values(rels).find((r) => normEqKey(r?.name) === nk);
      if (rs) {
        const descs = Array.isArray(rs.desc) ? rs.desc.map((t) => cleanRichText(t)) : [];
        const isPlanar = Number(rs.id || resolvedId || 0) >= 300;
        const enriched = {
          ...base,
          id: String(rs.id || resolvedId),
          name: rs.name || base.name,
          equipClass: isPlanar ? 'Planar Ornament' : 'Cavern Relic',
          bonus2pc: descs[0] || '',
          bonus4pc: descs[1] || ''
        };
        disk[cacheKey] = enriched;
        saveDiskCache();
        return enriched;
      }
    }

    if (game === 'zzz' && kind === 'weapon') {
      const list = await getZzzWenginesList();
      const nk = normEqKey(displayName);
      const w =
        list.find((x) => resolvedId && String(x.Id) === resolvedId) ||
        list.find((x) => normEqKey(x.Name) === nk);
      const stats = [];
      if (w?.BaseProperty) {
        const s0 = formatZzzStatProp(w.BaseProperty);
        if (s0) stats.push({ label: `${s0.label} (Lv.60)`, value: s0.value });
      }
      if (w?.RandProperty) {
        const s1 = formatZzzStatProp(w.RandProperty);
        if (s1) stats.push(s1);
      }

      // Try frzyc ZZZ localization for exact O1/O5 numbers & passive title
      let passiveName = '';
      let passiveDesc = '';
      let passiveDescMax = '';
      const pKey = toPascalKey(w?.Name || displayName);
      if (pKey) {
        try {
          const fr = await fetchJson(
            `https://raw.githubusercontent.com/frzyc/genshin-optimizer/master/libs/zzz/dm-localization/assets/locales/en/wengine_${encodeURIComponent(pKey)}_gen.json`,
            7000
          );
          passiveName = cleanRichText(fr?.phase || '');
          const descs = Array.isArray(fr?.phaseDescs) ? fr.phaseDescs : [];
          passiveDesc = cleanRichText(descs[0] || '');
          const o5 = cleanRichText(descs[descs.length - 1] || '');
          if (o5 && o5 !== passiveDesc) passiveDescMax = o5;
        } catch {
          // Fallback to southxpaw Effect.Desc below
        }
      }
      if (!passiveDesc && w?.Effect?.Desc) {
        passiveDesc = cleanRichText(w.Effect.Desc);
      }

      const enriched = {
        ...base,
        id: String(w?.Id || resolvedId),
        name: w?.Name || base.name,
        stats,
        passiveName,
        passiveDesc,
        passiveDescMax,
        passiveRankLabel: 'O1',
        passiveMaxLabel: 'O5'
      };
      if (stats.length || passiveDesc) {
        disk[cacheKey] = enriched;
        saveDiskCache();
      }
      return enriched;
    }

    if (game === 'zzz' && kind === 'set') {
      let bonus2pc = '';
      let bonus4pc = '';
      let resolvedName = base.name;
      if (resolvedId) {
        try {
          const eq = await fetchJson(
            `https://raw.githubusercontent.com/southxpaw/zzz.optimizer/trunk/src/assets/data/equipment/${encodeURIComponent(resolvedId)}.json`,
            7000
          );
          resolvedName = eq?.Name || resolvedName;
          bonus2pc = cleanRichText(eq?.Desc2 || '');
          bonus4pc = cleanRichText(eq?.Desc4 || '');
        } catch {
          // Fallback to frzyc below
        }
      }
      if (!bonus2pc && !bonus4pc) {
        const pKey = toPascalKey(displayName);
        if (pKey) {
          try {
            const fr = await fetchJson(
              `https://raw.githubusercontent.com/frzyc/genshin-optimizer/master/libs/zzz/dm-localization/assets/locales/en/disc_${encodeURIComponent(pKey)}_gen.json`,
              7000
            );
            resolvedName = fr?.name || resolvedName;
            bonus2pc = cleanRichText(fr?.desc2 || '');
            bonus4pc = cleanRichText(fr?.desc4 || '');
          } catch {
            // Ignore
          }
        }
      }
      const enriched = {
        ...base,
        name: resolvedName,
        equipClass: 'Drive Disc',
        bonus2pc,
        bonus4pc
      };
      if (bonus2pc || bonus4pc) {
        disk[cacheKey] = enriched;
        saveDiskCache();
      }
      return enriched;
    }
  } catch {
    // Graceful offline fallback: return catalog metadata without failing
  }

  return base;
}

export async function getEquipmentDetail({ game, kind, name, id, equipmentCatalog }) {
  const rawName = String(name || '').trim();
  // Support composite 2pc + 2pc set strings (e.g. "Set A (2pc) + Set B (2pc)")
  if (kind === 'set' && rawName.includes(' + ')) {
    const parts = rawName.split(/\s+\+\s+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length === 2 && !parts[1].toLowerCase().includes('any ')) {
      const [first, second] = await Promise.all([
        fetchSingleEquipmentDetail({ game, kind: 'set', name: parts[0], id: '', equipmentCatalog }),
        fetchSingleEquipmentDetail({ game, kind: 'set', name: parts[1], id: '', equipmentCatalog })
      ]);
      return {
        game,
        kind: 'set',
        isComposite: true,
        name: rawName,
        icon: first.icon || second.icon || '',
        rarity: Math.max(first.rarity || 5, second.rarity || 5),
        parts: [first, second]
      };
    }
  }

  return fetchSingleEquipmentDetail({ game, kind, name: rawName, id, equipmentCatalog });
}
