import { readCache, writeCache, readSyncedCharacters } from './store.js';

const USER_AGENT = 'HoYoBuildHub/1.0 (+local-companion-app)';

const ENKA_ENDPOINTS = {
  genshin: (uid) => `https://enka.network/api/uid/${encodeURIComponent(uid)}/`,
  hsr: (uid) => `https://enka.network/api/hsr/uid/${encodeURIComponent(uid)}/`,
  zzz: (uid) => `https://enka.network/api/zzz/uid/${encodeURIComponent(uid)}/`
};

const ENKA_STORE_BASE = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store';

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...headers },
      signal: controller.signal
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function getCachedExternalJson(cacheKey, url, ttlSeconds = 60 * 60 * 24 * 3) {
  const cached = await readCache(cacheKey);
  if (cached) return cached;
  try {
    const res = await fetchJsonWithTimeout(url, {}, 10000);
    if (!res.ok) return null;
    const data = await res.json();
    await writeCache(cacheKey, data, ttlSeconds);
    return data;
  } catch {
    return null;
  }
}

async function getEnkaStoreFile(cacheKey, relativePath) {
  return getCachedExternalJson(cacheKey, `${ENKA_STORE_BASE}/${relativePath}`);
}

async function buildSyncedEquipmentMaps(game) {
  const weaponById = new Map();
  const setById = new Map();
  const synced = await readSyncedCharacters();
  const eq = synced?.equipment?.[game];
  if (eq) {
    for (const w of eq.weapons || []) {
      if (w?.id && w?.name) weaponById.set(String(w.id), w.name);
    }
    for (const s of [...(eq.primarySets || []), ...(eq.secondarySets || [])]) {
      if (s?.id && (s?.baseName || s?.name)) {
        setById.set(String(s.id), s.baseName || s.name.replace(/\s*\(\d+pc\)$/i, ''));
      }
    }
  }
  return { weaponById, setById };
}

async function getGenshinEquipmentMaps() {
  const { weaponById, setById } = await buildSyncedEquipmentMaps('genshin');
  // Fallback to Project Amber / Yatta if local synced equipment lacks IDs
  if (weaponById.size === 0 || setById.size === 0) {
    const [wpRes, relRes] = await Promise.all([
      weaponById.size === 0
        ? getCachedExternalJson('yatta_gi_weapons', 'https://gi.yatta.moe/api/v2/en/weapon')
        : null,
      setById.size === 0
        ? getCachedExternalJson('yatta_gi_reliquary', 'https://gi.yatta.moe/api/v2/en/reliquary')
        : null
    ]);
    for (const [id, w] of Object.entries(wpRes?.data?.items || {})) {
      if (w?.name) weaponById.set(String(w.id || id), w.name);
    }
    for (const [id, art] of Object.entries(relRes?.data?.items || {})) {
      if (art?.name) setById.set(String(art.id || id), art.name);
    }
  }
  return { weaponById, setById };
}

async function getHsrEquipmentMaps() {
  const { weaponById, setById } = await buildSyncedEquipmentMaps('hsr');
  if (weaponById.size === 0 || setById.size === 0) {
    const [lcs, relics] = await Promise.all([
      weaponById.size === 0
        ? getCachedExternalJson(
            'starrailres_lcs',
            'https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cones.json'
          )
        : null,
      setById.size === 0
        ? getCachedExternalJson(
            'starrailres_relic_sets',
            'https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/relic_sets.json'
          )
        : null
    ]);
    for (const [id, lc] of Object.entries(lcs || {})) {
      if (lc?.name) weaponById.set(String(lc.id || id), lc.name);
    }
    for (const [id, rs] of Object.entries(relics || {})) {
      if (rs?.name) setById.set(String(rs.id || id), rs.name);
    }
  }
  return { weaponById, setById };
}

const GI_MAIN_STAT_MAP = {
  FIGHT_PROP_HP: 'HP',
  FIGHT_PROP_HP_PERCENT: 'HP%',
  FIGHT_PROP_ATTACK: 'ATK',
  FIGHT_PROP_ATTACK_PERCENT: 'ATK%',
  FIGHT_PROP_DEFENSE: 'DEF',
  FIGHT_PROP_DEFENSE_PERCENT: 'DEF%',
  FIGHT_PROP_CRITICAL: 'CRIT Rate',
  FIGHT_PROP_CRITICAL_HURT: 'CRIT DMG',
  FIGHT_PROP_CHARGE_EFFICIENCY: 'Energy Recharge%',
  FIGHT_PROP_HEAL_ADD: 'Healing Bonus%',
  FIGHT_PROP_ELEMENT_MASTERY: 'Elemental Mastery',
  FIGHT_PROP_PHYSICAL_ADD_HURT: 'Physical DMG%',
  FIGHT_PROP_FIRE_ADD_HURT: 'Pyro DMG%',
  FIGHT_PROP_ELEC_ADD_HURT: 'Electro DMG%',
  FIGHT_PROP_WATER_ADD_HURT: 'Hydro DMG%',
  FIGHT_PROP_WIND_ADD_HURT: 'Anemo DMG%',
  FIGHT_PROP_ICE_ADD_HURT: 'Cryo DMG%',
  FIGHT_PROP_ROCK_ADD_HURT: 'Geo DMG%',
  FIGHT_PROP_GRASS_ADD_HURT: 'Dendro DMG%'
};

const GI_SLOT_META = {
  EQUIP_BRACER: { key: 'flower', label: 'Flower', order: 1 },
  EQUIP_NECKLACE: { key: 'plume', label: 'Plume', order: 2 },
  EQUIP_SHOES: { key: 'sands', label: 'Sands', order: 3 },
  EQUIP_RING: { key: 'goblet', label: 'Goblet', order: 4 },
  EQUIP_DRESS: { key: 'circlet', label: 'Circlet', order: 5 }
};

const GI_SUBSTAT_META = {
  FIGHT_PROP_HP: { key: 'hpFlat', label: 'Flat HP', unit: '', code: 2 },
  FIGHT_PROP_HP_PERCENT: { key: 'hpPct', label: 'HP%', unit: '%', code: 3 },
  FIGHT_PROP_ATTACK: { key: 'atkFlat', label: 'Flat ATK', unit: '', code: 5 },
  FIGHT_PROP_ATTACK_PERCENT: { key: 'atkPct', label: 'ATK%', unit: '%', code: 6 },
  FIGHT_PROP_DEFENSE: { key: 'defFlat', label: 'Flat DEF', unit: '', code: 8 },
  FIGHT_PROP_DEFENSE_PERCENT: { key: 'defPct', label: 'DEF%', unit: '%', code: 9 },
  FIGHT_PROP_CRITICAL: { key: 'critRate', label: 'CRIT Rate', unit: '%', code: 20 },
  FIGHT_PROP_CRITICAL_HURT: { key: 'critDmg', label: 'CRIT DMG', unit: '%', code: 22 },
  FIGHT_PROP_CHARGE_EFFICIENCY: { key: 'er', label: 'Energy Recharge', unit: '%', code: 23 },
  FIGHT_PROP_ELEMENT_MASTERY: { key: 'em', label: 'Elemental Mastery', unit: '', code: 24 }
};

function parseGenshinShowcase(raw, catalog, { locEn, weaponById, setById }) {
  const player = {
    nickname: raw.playerInfo?.nickname || 'Traveler',
    level: raw.playerInfo?.level || 0,
    signature: raw.playerInfo?.signature || ''
  };

  const list = raw.avatarInfoList || [];
  const characters = list.map((av) => {
    const enkaId = String(av.avatarId);
    const catalogMatch = catalog.find((c) => c.game === 'genshin' && String(c.enkaId) === enkaId);
    const fp = av.fightPropMap || {};

    let weaponName = '';
    let refinement = 1;
    const setCounts = new Map();
    const mainStats = { sands: '', goblet: '', circlet: '' };
    const pieces = [];

    for (const eq of av.equipList || []) {
      const flat = eq.flat || {};
      if (flat.itemType === 'ITEM_WEAPON') {
        weaponName =
          weaponById.get(String(eq.itemId || '')) ||
          (locEn && locEn[flat.nameTextMapHash]) ||
          (eq.itemId ? `Weapon #${eq.itemId}` : 'Unknown Weapon');
        const affixVals = Object.values(eq.weapon?.affixMap || {});
        refinement = affixVals.length ? Number(affixVals[0]) + 1 : 1;
      } else if (flat.itemType === 'ITEM_RELIQUARY') {
        const iconSetMatch = String(flat.icon || '').match(/UI_RelicIcon_(\d+)_/);
        const setId = String(flat.setId || iconSetMatch?.[1] || '');
        const setName =
          (setId && setById.get(setId)) ||
          (locEn && locEn[flat.setNameTextMapHash]) ||
          '';
        if (setName) setCounts.set(setName, (setCounts.get(setName) || 0) + 1);
        const mainPropId = flat.reliquaryMainstat?.mainPropId || '';
        const mainProp = GI_MAIN_STAT_MAP[mainPropId] || mainPropId || '';
        if (flat.equipType === 'EQUIP_SHOES') mainStats.sands = mainProp;
        if (flat.equipType === 'EQUIP_RING') mainStats.goblet = mainProp;
        if (flat.equipType === 'EQUIP_DRESS') mainStats.circlet = mainProp;

        const slotMeta = GI_SLOT_META[flat.equipType] || { key: 'piece', label: 'Artifact', order: 9 };
        const rollCountsByCode = new Map();
        for (const rid of eq.reliquary?.appendPropIdList || []) {
          const code = Math.floor(Number(rid) / 10) % 100;
          rollCountsByCode.set(code, (rollCountsByCode.get(code) || 0) + 1);
        }
        const mainIsPct =
          mainProp.includes('%') || mainProp === 'CRIT Rate' || mainProp === 'CRIT DMG';
        const substats = (flat.reliquarySubstats || []).map((s) => {
          const sm = GI_SUBSTAT_META[s.appendPropId] || {
            key: s.appendPropId,
            label: GI_MAIN_STAT_MAP[s.appendPropId] || s.appendPropId,
            unit: '',
            code: -1
          };
          const rolls = rollCountsByCode.get(sm.code) || 1;
          return {
            key: sm.key,
            label: sm.label,
            value: Number(s.statValue || 0),
            unit: sm.unit,
            rolls
          };
        });

        pieces.push({
          slotKey: slotMeta.key,
          slotLabel: slotMeta.label,
          order: slotMeta.order,
          setName: setName || 'Unknown Set',
          level: Math.max(0, Number(eq.reliquary?.level || 1) - 1),
          rarity: Number(flat.rankLevel || 5),
          mainStat: {
            label: mainProp,
            value: Number(flat.reliquaryMainstat?.statValue || 0),
            unit: mainIsPct ? '%' : ''
          },
          substats
        });
      }
    }

    pieces.sort((a, b) => a.order - b.order);

    const sortedSets = [...setCounts.entries()].sort((a, b) => b[1] - a[1]);
    let primarySet = '';
    let secondarySet = '';
    if (sortedSets[0] && sortedSets[0][1] >= 4) {
      primarySet = `${sortedSets[0][0]} (4pc)`;
    } else if (sortedSets[0] && sortedSets[0][1] >= 2) {
      primarySet = `${sortedSets[0][0]} (2pc)`;
      if (sortedSets[1] && sortedSets[1][1] >= 2) {
        secondarySet = `${sortedSets[1][0]} (2pc)`;
      }
    }

    const level = Number(av.propMap?.['4001']?.val || 90);
    const constellation = Array.isArray(av.talentIdList) ? av.talentIdList.length : 0;

    return {
      enkaId,
      catalogId: catalogMatch?.id || null,
      name: catalogMatch?.name || `Genshin Avatar #${enkaId}`,
      game: 'genshin',
      level,
      constellation,
      build: {
        level,
        constellation,
        weapon: weaponName,
        refinement,
        primarySet,
        secondarySet,
        mainStats,
        pieces,
        stats: {
          hp: Math.round(Number(fp['2000'] || 0)),
          atk: Math.round(Number(fp['2001'] || 0)),
          def: Math.round(Number(fp['2002'] || 0)),
          em: Math.round(Number(fp['28'] || 0)),
          critRate: Math.round(Number(fp['20'] || 0) * 1000) / 10,
          critDmg: Math.round(Number(fp['22'] || 0) * 1000) / 10,
          er: Math.round(Number(fp['23'] || 0) * 1000) / 10
        },
        importedFrom: 'Enka.Network',
        updatedAt: new Date().toISOString()
      }
    };
  });

  return { player, characters };
}

async function getHsrCalcTables() {
  const base = 'https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en';
  const [charPromos, skillTrees, lcRanks, relicSets] = await Promise.all([
    getCachedExternalJson('starrailres_char_promos', `${base}/character_promotions.json`),
    getCachedExternalJson('starrailres_skill_trees', `${base}/character_skill_trees.json`),
    getCachedExternalJson('starrailres_lc_ranks', `${base}/light_cone_ranks.json`),
    getCachedExternalJson('starrailres_relic_sets', `${base}/relic_sets.json`)
  ]);
  return { charPromos, skillTrees, lcRanks, relicSets };
}

const HSR_MAIN_STAT_MAP = {
  HPAddedRatio: 'HP%',
  AttackAddedRatio: 'ATK%',
  DefenceAddedRatio: 'DEF%',
  SpeedDelta: 'SPD',
  CriticalChanceBase: 'CRIT Rate',
  CriticalDamageBase: 'CRIT DMG',
  HealRatioBase: 'Outgoing Healing%',
  StatusProbabilityBase: 'Effect Hit Rate%',
  BreakDamageAddedRatioBase: 'Break Effect%',
  SPRatioBase: 'Energy Regen Rate%',
  PhysicalAddedRatio: 'Physical DMG%',
  FireAddedRatio: 'Fire DMG%',
  IceAddedRatio: 'Ice DMG%',
  ThunderAddedRatio: 'Lightning DMG%',
  WindAddedRatio: 'Wind DMG%',
  QuantumAddedRatio: 'Quantum DMG%',
  ImaginaryAddedRatio: 'Imaginary DMG%'
};

function parseHsrShowcase(raw, catalog, hsrDicts) {
  const detail = raw.detailInfo || {};
  const player = {
    nickname: detail.nickname || 'Trailblazer',
    level: detail.level || 0,
    signature: detail.signature || ''
  };

  const rawAvatars = [
    ...(detail.avatarDetailList || []),
    ...(detail.assistAvatarList || [])
  ];
  const seen = new Set();
  const uniqueAvatars = rawAvatars.filter((a) => {
    const id = String(a.avatarId || '');
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  const { avatars, weps, relics, locEn, weaponById, setById, charPromos, skillTrees, lcRanks, relicSets } = hsrDicts || {};

  const characters = uniqueAvatars.map((av) => {
    const enkaId = String(av.avatarId);
    const catalogMatch = catalog.find((c) => c.game === 'hsr' && String(c.enkaId) === enkaId);
    const dictChar = avatars?.[enkaId];
    const dictName = dictChar?.AvatarName?.Hash ? locEn?.[dictChar.AvatarName.Hash] : null;

    const level = Number(av.level || 80);
    const promotion = Number(av.promotion ?? 6);
    const constellation = Number(av.rank || 0);

    // 1. Character Base Stats (from StarRailRes character_promotions.json)
    const promoArr = charPromos?.[enkaId]?.values || [];
    const promoVals = promoArr[Math.min(promotion, Math.max(0, promoArr.length - 1))] || null;

    let baseHp = promoVals ? Number(promoVals.hp.base) + Number(promoVals.hp.step) * Math.max(0, level - 1) : 0;
    let baseAtk = promoVals ? Number(promoVals.atk.base) + Number(promoVals.atk.step) * Math.max(0, level - 1) : 0;
    let baseDef = promoVals ? Number(promoVals.def.base) + Number(promoVals.def.step) * Math.max(0, level - 1) : 0;
    const baseSpd = promoVals ? Number(promoVals.spd.base || 100) : 100;

    const acc = {
      hpPct: 0,
      hpFlat: 0,
      atkPct: 0,
      atkFlat: 0,
      defPct: 0,
      defFlat: 0,
      spdPct: 0,
      spdFlat: 0,
      critRate: promoVals ? Number(promoVals.crit_rate?.base ?? 0.05) : 0.05,
      critDmg: promoVals ? Number(promoVals.crit_dmg?.base ?? 0.5) : 0.5,
      breakEffect: 0,
      effectHitRate: 0,
      energyRegen: 1.0
    };

    const addProp = (type, rawVal) => {
      const val = Number(rawVal || 0);
      if (!type || !Number.isFinite(val)) return;
      if (type === 'BaseHP') baseHp += val;
      else if (type === 'BaseAttack') baseAtk += val;
      else if (type === 'BaseDefence') baseDef += val;
      else if (type === 'HPAddedRatio') acc.hpPct += val;
      else if (type === 'HPDelta') acc.hpFlat += val;
      else if (type === 'AttackAddedRatio') acc.atkPct += val;
      else if (type === 'AttackDelta') acc.atkFlat += val;
      else if (type === 'DefenceAddedRatio') acc.defPct += val;
      else if (type === 'DefenceDelta') acc.defFlat += val;
      else if (type === 'SpeedAddedRatio') acc.spdPct += val;
      else if (type === 'SpeedDelta') acc.spdFlat += val;
      else if (type === 'CriticalChanceBase' || type === 'CriticalChance') acc.critRate += val;
      else if (type === 'CriticalDamageBase' || type === 'CriticalDamage') acc.critDmg += val;
      else if (type === 'BreakDamageAddedRatioBase' || type === 'BreakDamageAddedRatio') acc.breakEffect += val;
      else if (type === 'StatusProbabilityBase' || type === 'StatusProbability') acc.effectHitRate += val;
      else if (type === 'SPRatioBase' || type === 'SPRatio') acc.energyRegen += val;
    };

    // 2. Light Cone (Name + Base Stats from _flat.props + Unconditional Passive Stats from light_cone_ranks)
    let weaponName = '';
    let refinement = 1;
    if (av.equipment?.tid) {
      const tid = String(av.equipment.tid);
      const lcInfo = weps?.[tid];
      weaponName =
        weaponById?.get(tid) ||
        (lcInfo?.EquipmentName?.Hash && locEn?.[lcInfo.EquipmentName.Hash]) ||
        `Light Cone #${tid}`;
      refinement = Number(av.equipment.rank || 1);

      for (const p of av.equipment._flat?.props || []) {
        addProp(p.type, p.value);
      }
      const lcProps = lcRanks?.[tid]?.properties?.[Math.max(0, refinement - 1)] || [];
      for (const p of lcProps) {
        addProp(p.type, p.value);
      }
    }

    // 3. Unlocked Trace Stat Nodes (character_skill_trees.json)
    for (const node of av.skillTreeList || []) {
      const treeMeta = skillTrees?.[String(node.pointId)];
      if (!treeMeta?.levels?.length) continue;
      const lvObj = treeMeta.levels[Math.max(0, Math.min(treeMeta.levels.length - 1, Number(node.level || 1) - 1))];
      for (const p of lvObj?.properties || []) {
        addProp(p.type, p.value);
      }
    }

    // 4. Relics & Planar Ornaments (Set IDs from _flat.setID, Main Stats, Substats, Set Bonuses)
    const HSR_SLOT_META = {
      1: { key: 'head', label: 'Head' },
      2: { key: 'hands', label: 'Hands' },
      3: { key: 'body', label: 'Body' },
      4: { key: 'feet', label: 'Feet' },
      5: { key: 'sphere', label: 'Planar Sphere' },
      6: { key: 'rope', label: 'Link Rope' }
    };
    const HSR_PROP_META = {
      HPDelta: { key: 'hpFlat', label: 'Flat HP', unit: '', isPct: false },
      AttackDelta: { key: 'atkFlat', label: 'Flat ATK', unit: '', isPct: false },
      DefenceDelta: { key: 'defFlat', label: 'Flat DEF', unit: '', isPct: false },
      HPAddedRatio: { key: 'hpPct', label: 'HP%', unit: '%', isPct: true },
      AttackAddedRatio: { key: 'atkPct', label: 'ATK%', unit: '%', isPct: true },
      DefenceAddedRatio: { key: 'defPct', label: 'DEF%', unit: '%', isPct: true },
      SpeedDelta: { key: 'spd', label: 'SPD', unit: '', isPct: false },
      CriticalChanceBase: { key: 'critRate', label: 'CRIT Rate', unit: '%', isPct: true },
      CriticalChance: { key: 'critRate', label: 'CRIT Rate', unit: '%', isPct: true },
      CriticalDamageBase: { key: 'critDmg', label: 'CRIT DMG', unit: '%', isPct: true },
      CriticalDamage: { key: 'critDmg', label: 'CRIT DMG', unit: '%', isPct: true },
      BreakDamageAddedRatioBase: { key: 'breakEffect', label: 'Break Effect', unit: '%', isPct: true },
      BreakDamageAddedRatio: { key: 'breakEffect', label: 'Break Effect', unit: '%', isPct: true },
      StatusProbabilityBase: { key: 'effectHitRate', label: 'Effect Hit Rate', unit: '%', isPct: true },
      StatusProbability: { key: 'effectHitRate', label: 'Effect Hit Rate', unit: '%', isPct: true },
      StatusResistanceBase: { key: 'effectRes', label: 'Effect RES', unit: '%', isPct: true },
      StatusResistance: { key: 'effectRes', label: 'Effect RES', unit: '%', isPct: true },
      SPRatioBase: { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', isPct: true },
      HealRatioBase: { key: 'ohb', label: 'Outgoing Healing', unit: '%', isPct: true }
    };

    const cavernCounts = new Map();
    const planarCounts = new Map();
    const setIdCounts = new Map();
    const mainStats = { body: '', feet: '', sphere: '', rope: '' };
    const pieces = [];

    for (const rel of av.relicList || []) {
      const rInfo = relics?.[String(rel.tid)];
      const setId = String(rel._flat?.setID || rInfo?.SetID || '');
      const rType = Number(rel.type || 0);
      const resolvedSet = setId ? relicSets?.[setId]?.name || setById?.get(setId) || `Set #${setId}` : 'Unknown Set';
      if (setId) {
        setIdCounts.set(setId, (setIdCounts.get(setId) || 0) + 1);
        if (rType <= 4) cavernCounts.set(resolvedSet, (cavernCounts.get(resolvedSet) || 0) + 1);
        else planarCounts.set(resolvedSet, (planarCounts.get(resolvedSet) || 0) + 1);
      }

      const flatProps = rel._flat?.props || [];
      let pieceMain = { label: '', value: 0, unit: '' };
      if (flatProps.length) {
        const mainType = flatProps[0].type;
        const mainValRaw = Number(flatProps[0].value || 0);
        const mainLabel = HSR_MAIN_STAT_MAP[mainType] || HSR_PROP_META[mainType]?.label || mainType;
        const isMainPct =
          HSR_PROP_META[mainType]?.isPct ??
          (mainLabel.includes('%') || mainLabel === 'CRIT Rate' || mainLabel === 'CRIT DMG');
        pieceMain = {
          label: mainLabel,
          value: isMainPct ? Math.round(mainValRaw * 1000) / 10 : Math.round(mainValRaw * 10) / 10,
          unit: isMainPct ? '%' : ''
        };
        if (rType === 3 && mainLabel) mainStats.body = mainLabel;
        if (rType === 4 && mainLabel) mainStats.feet = mainLabel;
        if (rType === 5 && mainLabel) mainStats.sphere = mainLabel;
        if (rType === 6 && mainLabel) mainStats.rope = mainLabel;
      }

      const subAffixes = rel.subAffixList || [];
      const substats = flatProps.slice(1).map((p, idx) => {
        const pm = HSR_PROP_META[p.type] || { key: p.type, label: p.type, unit: '', isPct: false };
        const rawV = Number(p.value || 0);
        const val = pm.isPct ? Math.round(rawV * 1000) / 10 : Math.round(rawV * 10) / 10;
        const rolls = Number(subAffixes[idx]?.cnt || 1);
        return {
          key: pm.key,
          label: pm.label,
          value: val,
          unit: pm.unit,
          rolls
        };
      });

      const slotMeta = HSR_SLOT_META[rType] || { key: `slot${rType}`, label: `Slot ${rType}` };
      pieces.push({
        slotKey: slotMeta.key,
        slotLabel: slotMeta.label,
        order: rType,
        setName: resolvedSet,
        level: Number(rel.level || 0),
        rarity: Number(rInfo?.Rarity || 5),
        mainStat: pieceMain,
        substats
      });

      for (const p of flatProps) {
        addProp(p.type, p.value);
      }
    }
    pieces.sort((a, b) => a.order - b.order);

    // Add 2pc & 4pc Relic / Planar Set Stat Bonuses
    for (const [sid, count] of setIdCounts.entries()) {
      const setProps = relicSets?.[sid]?.properties || [];
      if (count >= 2 && Array.isArray(setProps[0])) {
        for (const p of setProps[0]) addProp(p.type, p.value);
      }
      if (count >= 4 && Array.isArray(setProps[1])) {
        for (const p of setProps[1]) addProp(p.type, p.value);
      }
    }

    const topCavern = [...cavernCounts.entries()].sort((a, b) => b[1] - a[1]);
    const topPlanar = [...planarCounts.entries()].sort((a, b) => b[1] - a[1]);

    let primarySet = '';
    if (topCavern[0] && topCavern[0][1] >= 4) {
      primarySet = `${topCavern[0][0]} (4pc)`;
    } else if (topCavern[0] && topCavern[0][1] >= 2) {
      primarySet =
        topCavern[1] && topCavern[1][1] >= 2
          ? `${topCavern[0][0]} (2pc) + ${topCavern[1][0]} (2pc)`
          : `${topCavern[0][0]} (2pc)`;
    }
    const secondarySet =
      topPlanar[0] && topPlanar[0][1] >= 2 ? `${topPlanar[0][0]} (2pc)` : '';

    const hasComputed = Boolean(promoVals);
    const stats = hasComputed
      ? {
          hp: Math.floor(baseHp * (1 + acc.hpPct) + acc.hpFlat),
          atk: Math.floor(baseAtk * (1 + acc.atkPct) + acc.atkFlat),
          def: Math.floor(baseDef * (1 + acc.defPct) + acc.defFlat),
          spd: Math.round((baseSpd * (1 + acc.spdPct) + acc.spdFlat) * 10) / 10,
          critRate: Math.round(acc.critRate * 1000) / 10,
          critDmg: Math.round(acc.critDmg * 1000) / 10,
          breakEffect: Math.round(acc.breakEffect * 1000) / 10,
          effectHitRate: Math.round(acc.effectHitRate * 1000) / 10,
          energyRegen: Math.round(acc.energyRegen * 1000) / 10
        }
      : {
          hp: '',
          atk: '',
          def: '',
          spd: '',
          critRate: '',
          critDmg: '',
          breakEffect: '',
          effectHitRate: '',
          energyRegen: ''
        };

    return {
      enkaId,
      catalogId: catalogMatch?.id || null,
      name: catalogMatch?.name || dictName || `HSR Character #${enkaId}`,
      game: 'hsr',
      level,
      constellation,
      build: {
        level,
        constellation,
        weapon: weaponName,
        refinement,
        primarySet,
        secondarySet,
        mainStats,
        pieces,
        stats,
        importedFrom: 'Enka.Network',
        updatedAt: new Date().toISOString()
      }
    };
  });

  return { player, characters };
}

const ZZZ_MAIN_STAT_MAP = {
  11102: 'HP%',
  12102: 'ATK%',
  13102: 'DEF%',
  12202: 'Impact%',
  20103: 'CRIT Rate%',
  21103: 'CRIT DMG%',
  23103: 'PEN Ratio%',
  30502: 'Energy Regen%',
  31203: 'Anomaly Proficiency',
  31402: 'Anomaly Mastery%',
  31503: 'Physical DMG%',
  31603: 'Fire DMG%',
  31703: 'Ice DMG%',
  31803: 'Electric DMG%',
  31903: 'Ether DMG%',
  32303: 'Wind DMG%'
};

const ZZZ_DISC_RARITY_SCALE = {
  4: 0.2,
  3: 0.25,
  2: 0.3
};

function parseZzzShowcase(raw, catalog, zzzDicts) {
  const social = raw.PlayerInfo?.SocialDetail || {};
  const player = {
    nickname: social.ProfileDetail?.Nickname || 'Proxy',
    level: social.ProfileDetail?.Level || 0,
    signature: social.Desc || ''
  };

  const avatarList = raw.PlayerInfo?.ShowcaseDetail?.AvatarList || [];
  const { avatars, weapons, equipments, locEn, weaponById, setById } = zzzDicts || {};

  const characters = avatarList.map((av) => {
    const enkaId = String(av.Id);
    const catalogMatch = catalog.find((c) => c.game === 'zzz' && String(c.enkaId) === enkaId);
    const dictChar = avatars?.[enkaId];
    const dictName = dictChar?.Name && locEn?.[dictChar.Name] ? locEn[dictChar.Name] : null;

    const level = Number(av.Level || 60);
    const constellation = Number(av.TalentLevel || 0);

    // Accumulate raw property totals (official Enka.Network / Mero ZZZ formulas)
    const props = {};
    const addProp = (pid, val) => {
      if (!pid || !Number.isFinite(val)) return;
      const k = String(pid);
      props[k] = (props[k] || 0) + val;
    };

    // 1. Agent Base + Level Growth + Promotion + Core Skill Enhancement
    if (dictChar) {
      const promoList = Array.isArray(dictChar.PromotionProps) ? dictChar.PromotionProps : [];
      const coreList = Array.isArray(dictChar.CoreEnhancementProps) ? dictChar.CoreEnhancementProps : [];
      const promoIdx = Math.max(0, Math.min(promoList.length - 1, Number(av.PromotionLevel || 1) - 1));
      const coreIdx = Math.max(0, Math.min(coreList.length - 1, Number(av.CoreSkillEnhancement || 0)));
      const promo = promoList[promoIdx] || {};
      const core = coreList[coreIdx] || {};

      const baseKeys = new Set([
        ...Object.keys(dictChar.BaseProps || {}),
        ...Object.keys(dictChar.GrowthProps || {}),
        ...Object.keys(promo),
        ...Object.keys(core)
      ]);
      for (const pid of baseKeys) {
        const base = Number(dictChar.BaseProps?.[pid] || 0);
        const growth = Math.floor((Number(dictChar.GrowthProps?.[pid] || 0) * Math.max(0, level - 1)) / 10000);
        const pr = Number(promo[pid] || 0);
        const co = Number(core[pid] || 0);
        addProp(pid, base + growth + pr + co);
      }
    }

    // 2. Equipped W-Engine (Main Base ATK + Secondary Stat)
    let weaponName = '';
    let refinement = 1;
    if (av.Weapon?.Id) {
      const wid = String(av.Weapon.Id);
      const wInfo = weapons?.[wid];
      weaponName =
        weaponById?.get(wid) ||
        (wInfo?.ItemName && locEn?.[wInfo.ItemName]) ||
        `W-Engine #${wid}`;
      refinement = Number(av.Weapon.UpgradeLevel || 1);

      if (wInfo) {
        const wLv = Number(av.Weapon.Level || 1);
        const wBreak = Number(av.Weapon.BreakLevel || 0);
        if (wInfo.MainStat?.PropertyId) {
          const val = Math.floor(
            Number(wInfo.MainStat.PropertyValue || 0) * (1 + 0.1568166666666667 * wLv + 0.8922 * wBreak)
          );
          addProp(wInfo.MainStat.PropertyId, val);
        }
        if (wInfo.SecondaryStat?.PropertyId) {
          const val = Math.round(Number(wInfo.SecondaryStat.PropertyValue || 0) * (1 + 0.3 * wBreak));
          addProp(wInfo.SecondaryStat.PropertyId, val);
        }
      }
    }

    // 3. Equipped Drive Discs (Sets + Main Stats + Substats + 2pc Set Bonuses)
    const ZZZ_PROP_META = {
      11103: { key: 'hpFlat', label: 'Flat HP', unit: '', div: 1 },
      11102: { key: 'hpPct', label: 'HP%', unit: '%', div: 100 },
      12103: { key: 'atkFlat', label: 'Flat ATK', unit: '', div: 1 },
      12102: { key: 'atkPct', label: 'ATK%', unit: '%', div: 100 },
      13103: { key: 'defFlat', label: 'Flat DEF', unit: '', div: 1 },
      13102: { key: 'defPct', label: 'DEF%', unit: '%', div: 100 },
      20103: { key: 'critRate', label: 'CRIT Rate', unit: '%', div: 100 },
      21103: { key: 'critDmg', label: 'CRIT DMG', unit: '%', div: 100 },
      23203: { key: 'penFlat', label: 'PEN', unit: '', div: 1 },
      23103: { key: 'penRatio', label: 'PEN Ratio%', unit: '%', div: 100 },
      31203: { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', div: 1 },
      31402: { key: 'anomalyMastery', label: 'Anomaly Mastery%', unit: '%', div: 100 },
      12202: { key: 'impact', label: 'Impact%', unit: '%', div: 100 },
      30502: { key: 'energyRegen', label: 'Energy Regen%', unit: '%', div: 100 }
    };

    const suitCounts = new Map();
    const discNameCounts = new Map();
    const mainStats = { disc4: '', disc5: '', disc6: '' };
    const pieces = [];

    for (const eq of av.EquippedList || []) {
      const disc = eq.Equipment;
      const discId = String(disc?.Id || '');
      if (!disc || !discId) continue;

      const itemMeta = equipments?.Items?.[discId];
      const suitId = String(itemMeta?.SuitId || discId.slice(0, 5));
      const suitName =
        setById?.get(suitId) ||
        (equipments?.Suits?.[suitId]?.Name && locEn?.[equipments.Suits[suitId].Name]) ||
        '';
      if (suitId) suitCounts.set(suitId, (suitCounts.get(suitId) || 0) + 1);
      if (suitName) discNameCounts.set(suitName, (discNameCounts.get(suitName) || 0) + 1);

      const rarity = Number(itemMeta?.Rarity || 4);
      const scale = ZZZ_DISC_RARITY_SCALE[rarity] ?? 0.2;
      const dLv = Number(disc.Level || 0);

      let pieceMain = { label: '', value: 0, unit: '' };
      for (const mp of disc.MainPropertyList || []) {
        const val = Math.round(Number(mp.PropertyValue || 0) * (1 + dLv * scale));
        addProp(mp.PropertyId, val);
        const mLabel = ZZZ_MAIN_STAT_MAP[mp.PropertyId] || ZZZ_PROP_META[mp.PropertyId]?.label || '';
        const pm = ZZZ_PROP_META[mp.PropertyId];
        const isMainPct = pm ? pm.div === 100 : mLabel.includes('%');
        pieceMain = {
          label: mLabel || String(mp.PropertyId),
          value: isMainPct ? Math.round((val / 100) * 10) / 10 : val,
          unit: isMainPct ? '%' : ''
        };
        if (eq.Slot === 4 && mLabel) mainStats.disc4 = mLabel;
        if (eq.Slot === 5 && mLabel) mainStats.disc5 = mLabel;
        if (eq.Slot === 6 && mLabel) mainStats.disc6 = mLabel;
      }

      const substats = (disc.RandomPropertyList || []).map((rp) => {
        const rolls = Number(rp.PropertyLevel || 1);
        const totalRaw = Number(rp.PropertyValue || 0) * rolls;
        addProp(rp.PropertyId, totalRaw);
        const pm = ZZZ_PROP_META[rp.PropertyId] || { key: String(rp.PropertyId), label: String(rp.PropertyId), unit: '', div: 1 };
        const dispVal = pm.div > 1 ? Math.round((totalRaw / pm.div) * 10) / 10 : Math.round(totalRaw);
        return {
          key: pm.key,
          label: pm.label,
          value: dispVal,
          unit: pm.unit,
          rolls
        };
      });

      const slotNum = Number(eq.Slot || 0);
      pieces.push({
        slotKey: `disc${slotNum}`,
        slotLabel: `Disc ${slotNum}`,
        order: slotNum,
        setName: suitName || 'Unknown Set',
        level: dLv,
        rarity: rarity >= 4 ? 5 : rarity === 3 ? 4 : 3,
        mainStat: pieceMain,
        substats
      });
    }
    pieces.sort((a, b) => a.order - b.order);

    // Add 2pc Drive Disc set bonus stats
    for (const [sid, count] of suitCounts.entries()) {
      if (count >= 2) {
        const bonus = equipments?.Suits?.[sid]?.SetBonusProps || {};
        for (const [pid, val] of Object.entries(bonus)) {
          addProp(pid, Number(val || 0));
        }
      }
    }

    const sortedDiscs = [...discNameCounts.entries()].sort((a, b) => b[1] - a[1]);
    let primarySet = '';
    let secondarySet = '';
    if (sortedDiscs[0] && sortedDiscs[0][1] >= 4) {
      primarySet = `${sortedDiscs[0][0]} (4pc)`;
      if (sortedDiscs[1] && sortedDiscs[1][1] >= 2) {
        secondarySet = `${sortedDiscs[1][0]} (2pc)`;
      }
    } else if (sortedDiscs[0] && sortedDiscs[0][1] >= 2) {
      primarySet = `${sortedDiscs[0][0]} (2pc)`;
      if (sortedDiscs[1] && sortedDiscs[1][1] >= 2) {
        secondarySet = `${sortedDiscs[1][0]} (2pc)`;
      }
    }

    const hasComputed = Boolean(dictChar);
    const calcScaled = (g) =>
      Math.floor((props[`${g}01`] || 0) * (1 + (props[`${g}02`] || 0) / 10000) + (props[`${g}03`] || 0));

    const stats = hasComputed
      ? {
          hp: calcScaled('111'),
          atk: calcScaled('121'),
          def: calcScaled('131'),
          impact: calcScaled('122'),
          critRate: Math.round(((props['20101'] || 0) + (props['20103'] || 0)) / 10) / 10,
          critDmg: Math.round(((props['21101'] || 0) + (props['21103'] || 0)) / 10) / 10,
          anomalyProficiency: calcScaled('312'),
          anomalyMastery: calcScaled('314'),
          energyRegen:
            Math.round((props['30501'] || 0) * (1 + (props['30502'] || 0) / 10000) + (props['30503'] || 0)) / 100
        }
      : {
          hp: '',
          atk: '',
          def: '',
          impact: '',
          critRate: '',
          critDmg: '',
          anomalyProficiency: '',
          anomalyMastery: '',
          energyRegen: ''
        };

    return {
      enkaId,
      catalogId: catalogMatch?.id || null,
      name: catalogMatch?.name || dictName || `ZZZ Agent #${enkaId}`,
      game: 'zzz',
      level,
      constellation,
      build: {
        level,
        constellation,
        weapon: weaponName,
        refinement,
        primarySet,
        secondarySet,
        mainStats,
        pieces,
        stats,
        importedFrom: 'Enka.Network',
        updatedAt: new Date().toISOString()
      }
    };
  });

  return { player, characters };
}

export async function fetchEnkaProfile(game, uid, catalog) {
  const cleanUid = String(uid || '').trim();
  if (!/^\d{6,12}$/.test(cleanUid)) {
    throw new Error('Invalid UID: enter digits only (6–12 numbers).');
  }
  const urlBuilder = ENKA_ENDPOINTS[game];
  if (!urlBuilder) {
    throw new Error(`Unsupported game for Enka.Network: ${game}`);
  }

  const cacheKey = `enka_${game}_${cleanUid}`;
  const cached = await readCache(cacheKey);
  let raw = cached;
  let fromCache = Boolean(cached);

  if (!raw) {
    let res;
    try {
      res = await fetchJsonWithTimeout(urlBuilder(cleanUid));
    } catch (err) {
      throw new Error(`Unable to reach Enka.Network (${err.message}). Check your internet connection.`);
    }

    if (res.status === 400) throw new Error('Invalid UID format according to Enka.Network (HTTP 400).');
    if (res.status === 404) throw new Error('Player not found on Enka.Network (HTTP 404). Check your UID and selected game.');
    if (res.status === 424) throw new Error('Game server maintenance or Enka data update in progress (HTTP 424).');
    if (res.status === 429) throw new Error('Too many requests to Enka.Network (HTTP 429). Please retry in a few minutes.');
    if (!res.ok) throw new Error(`Enka.Network error (HTTP ${res.status}).`);

    raw = await res.json();
    const ttl = Math.max(60, Math.min(600, Number(raw.ttl || 120)));
    await writeCache(cacheKey, raw, ttl);
  }

  let parsed;
  if (game === 'genshin') {
    const [loc, giMaps] = await Promise.all([
      getEnkaStoreFile('enka_gi_loc', 'loc.json'),
      getGenshinEquipmentMaps()
    ]);
    parsed = parseGenshinShowcase(raw, catalog, {
      locEn: loc?.en || {},
      weaponById: giMaps.weaponById,
      setById: giMaps.setById
    });
  } else if (game === 'hsr') {
    const [avatars, weps, relics, loc, hsrMaps, calcTables] = await Promise.all([
      getEnkaStoreFile('enka_hsr_avatars', 'hsr/honker_characters.json'),
      getEnkaStoreFile('enka_hsr_weps', 'hsr/honker_weps.json'),
      getEnkaStoreFile('enka_hsr_relics', 'hsr/honker_relics.json'),
      getEnkaStoreFile('enka_hsr_loc', 'hsr/hsr.json'),
      getHsrEquipmentMaps(),
      getHsrCalcTables()
    ]);
    parsed = parseHsrShowcase(raw, catalog, {
      avatars,
      weps,
      relics,
      locEn: loc?.en || {},
      weaponById: hsrMaps.weaponById,
      setById: hsrMaps.setById,
      ...calcTables
    });
  } else {
    const [avatars, weapons, equipments, loc, zzzMaps] = await Promise.all([
      getEnkaStoreFile('enka_zzz_avatars', 'zzz/avatars.json'),
      getEnkaStoreFile('enka_zzz_weapons', 'zzz/weapons.json'),
      getEnkaStoreFile('enka_zzz_equipments', 'zzz/equipments.json'),
      getEnkaStoreFile('enka_zzz_loc', 'zzz/locs.json'),
      buildSyncedEquipmentMaps('zzz')
    ]);
    parsed = parseZzzShowcase(raw, catalog, {
      avatars,
      weapons,
      equipments,
      locEn: loc?.en || {},
      weaponById: zzzMaps.weaponById,
      setById: zzzMaps.setById
    });
  }

  return {
    game,
    uid: cleanUid,
    fromCache,
    ttl: Number(raw.ttl || 120),
    ...parsed
  };
}
