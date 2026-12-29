import { readSyncedCharacters, writeSyncedCharacters } from './store.js';
import { fetchFribbelsHsrBuilds } from './fribbels.js';
import { fetchGenshinHelperTeamBuilds } from './gi_helper.js';
import { fetchZzzOptimizerBuilds } from './zzz_optimizer.js';
import {
  GI_PROP_LABELS,
  cleanRichText,
  formatHsrLcPassive,
  computeHsrLcLv80Stats,
  formatZzzStatProp
} from './equipment_info.js';

const USER_AGENT = 'HoYoBuildHub/1.0 (+open-source-sync)';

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

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function normKey(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const GI_ELEMENT_MAP = {
  Fire: 'Pyro',
  Water: 'Hydro',
  Electric: 'Electro',
  Ice: 'Cryo',
  Wind: 'Anemo',
  Rock: 'Geo',
  Grass: 'Dendro'
};

const GI_WEAPON_MAP = {
  WEAPON_SWORD_ONE_HAND: 'Sword',
  WEAPON_CLAYMORE: 'Claymore',
  WEAPON_POLE: 'Polearm',
  WEAPON_BOW: 'Bow',
  WEAPON_CATALYST: 'Catalyst'
};

const HSR_PATH_MAP = {
  Warrior: 'Destruction',
  Rogue: 'The Hunt',
  Mage: 'Erudition',
  Shaman: 'Harmony',
  Warlock: 'Nihility',
  Knight: 'Preservation',
  Priest: 'Abundance',
  Memory: 'Remembrance',
  Elation: 'Elation'
};

const HSR_ELEMENT_MAP = {
  Thunder: 'Lightning',
  Ice: 'Ice',
  Fire: 'Fire',
  Wind: 'Wind',
  Quantum: 'Quantum',
  Imaginary: 'Imaginary',
  Physical: 'Physical'
};

const ZZZ_ELEMENT_MAP = {
  Elec: 'Electric',
  Physics: 'Physical',
  Fire: 'Fire',
  Ice: 'Ice',
  Ether: 'Ether',
  Frost: 'Frost',
  AuricEther: 'Auric Ink',
  GenesisFlare: 'Genesis Flare',
  ZhenZhenAssault: 'Honed Edge',
  Lumen: 'Lumen',
  Wind: 'Wind'
};

const EQUIPMENT_LISTS = ['weapons', 'primarySets', 'secondarySets'];

/**
 * Fills whatever a failed source left empty with the previously synced data, game by game,
 * so a partial outage never removes rosters, equipment or guides that were already available.
 */
export function mergeWithPreviousCatalog(fresh, previous) {
  const characters = [];
  const equipment = {};

  for (const game of Object.keys(fresh.equipment)) {
    const freshCharacters = fresh.characters.filter((character) => character.game === game);
    const previousCharacters = (previous?.characters || []).filter((character) => character.game === game);

    if (!freshCharacters.length) {
      characters.push(...previousCharacters);
    } else if (freshCharacters.some((character) => character.build)) {
      characters.push(...freshCharacters);
    } else {
      // The roster was refreshed but its guide source failed: carry the known guides over
      const previousById = new Map(previousCharacters.map((character) => [character.id, character]));
      for (const character of freshCharacters) {
        const known = previousById.get(character.id);
        characters.push(
          known?.build
            ? {
                ...character,
                role: known.role,
                guideUrl: known.guideUrl,
                hasGuide: known.hasGuide,
                source: known.source,
                build: known.build,
                altBuilds: known.altBuilds,
                teams: known.teams
              }
            : character
        );
      }
    }

    equipment[game] = Object.fromEntries(
      EQUIPMENT_LISTS.map((list) => {
        const freshList = fresh.equipment[game][list];
        return [list, freshList.length ? freshList : previous?.equipment?.[game]?.[list] || []];
      })
    );
  }

  return { characters, equipment };
}

/**
 * Syncs complete open-source rosters, equipment databases, AND verified real community builds:
 * - Genshin Impact: Project Amber / Yatta (roster + weapons + sets) + MadeBaruna/paimon-moe (real builds)
 * - Honkai: Star Rail: Mar-7th/StarRailRes (roster + LCs + relics) + Fribbels/hsr-optimizer (real builds + teams)
 * - Zenless Zone Zero: EnkaNetwork/API-docs (roster + W-Engines + Drive Discs)
 * Never generates fake/placeholder builds or invented archetype teams.
 */
export async function syncOpenSourceCatalog() {
  const sources = [];
  const characters = [];
  const equipment = {
    genshin: { weapons: [], primarySets: [], secondarySets: [] },
    hsr: { weapons: [], primarySets: [], secondarySets: [] },
    zzz: { weapons: [], primarySets: [], secondarySets: [] }
  };

  // =========================================================================
  // 1. GENSHIN IMPACT — Project Amber / Yatta + Paimon.moe Real Builds
  // =========================================================================
  try {
    const [avRes, wpRes, relRes, enkaGiChars] = await Promise.all([
      fetchJson('https://gi.yatta.moe/api/v2/en/avatar'),
      fetchJson('https://gi.yatta.moe/api/v2/en/weapon'),
      fetchJson('https://gi.yatta.moe/api/v2/en/reliquary'),
      fetchJson('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/characters.json').catch(() => ({}))
    ]);

    const giWeaponSeen = new Set();
    for (const [id, w] of Object.entries(wpRes?.data?.items || {})) {
      if (!w?.name || w.isWeaponSkin) continue;
      const wType = GI_WEAPON_MAP[w.type] || '';
      if (!wType || giWeaponSeen.has(w.name)) continue;
      giWeaponSeen.add(w.name);
      equipment.genshin.weapons.push({
        id: String(w.id || id),
        name: w.name,
        rarity: Number(w.rank || 3),
        equipClass: wType,
        substatLabel: GI_PROP_LABELS[w.specialProp]?.label || '',
        icon: w.icon ? `https://gi.yatta.moe/assets/UI/${w.icon}.png` : ''
      });
    }
    equipment.genshin.weapons.sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));

    const giSetSeen = new Set();
    for (const [id, art] of Object.entries(relRes?.data?.items || {})) {
      if (!art?.name || giSetSeen.has(art.name)) continue;
      giSetSeen.add(art.name);
      const setId = String(art.id || id);
      const maxStar = Array.isArray(art.levelList) ? Math.max(...art.levelList) : 5;
      const setIcon = art.icon ? `https://gi.yatta.moe/assets/UI/reliquary/${art.icon}.png` : '';
      const affixes = Object.values(art.affixList || {}).map((t) => cleanRichText(t));
      const bonus2pc = affixes[0] || '';
      const bonus4pc = affixes[1] || '';
      equipment.genshin.primarySets.push({ id: setId, name: `${art.name} (4pc)`, baseName: art.name, rarity: maxStar, icon: setIcon, bonus2pc, bonus4pc });
      equipment.genshin.secondarySets.push({ id: setId, name: `${art.name} (2pc)`, baseName: art.name, rarity: maxStar, icon: setIcon, bonus2pc, bonus4pc });
    }
    equipment.genshin.primarySets.sort((a, b) => b.rarity - a.rarity || a.baseName.localeCompare(b.baseName));
    equipment.genshin.secondarySets.sort((a, b) => b.rarity - a.rarity || a.baseName.localeCompare(b.baseName));

    // Fetch ALL official Genshin Impact Helper Team builds (129+ characters up to latest patch!)
    let giHelperBuilds = new Map();
    try {
      giHelperBuilds = await fetchGenshinHelperTeamBuilds(equipment.genshin.weapons);
      sources.push({
        name: 'Genshin Impact Helper Team (genshin-builds)',
        status: 'ok',
        count: new Set([...giHelperBuilds.values()].map((v) => v.displayName)).size
      });
    } catch (err) {
      sources.push({
        name: 'Genshin Impact Helper Team (genshin-builds)',
        status: 'error',
        error: err.message
      });
    }

    const items = Object.values(avRes?.data?.items || {});
    const seenTravelerEls = new Set();
    let added = 0;

    for (const info of items) {
      const rawId = String(info.id || '');
      let name = String(info.name || '').trim();
      if (!name || name.includes('(Trial)') || name.includes('(Test)')) continue;

      const element = GI_ELEMENT_MAP[info.element] || info.element || 'Adaptive';
      const weaponType = GI_WEAPON_MAP[info.weaponType] || 'Sword';
      const rarity = Number(info.rank || 4);

      if (name === 'Traveler') {
        if (seenTravelerEls.has(element)) continue;
        seenTravelerEls.add(element);
        name = `Traveler (${element})`;
      }

      const slug = slugify(name);
      const icon = info.icon ? `https://gi.yatta.moe/assets/UI/${info.icon}.png` : '';
      const gh =
        giHelperBuilds.get(normKey(name)) ||
        giHelperBuilds.get(normKey(`traveler${element}`));

      const enkaKey = name.startsWith('Traveler') ? rawId : rawId.split('-')[0];
      const enkaMeta = enkaGiChars?.[enkaKey] || enkaGiChars?.[rawId];
      const skillIcons = {};
      if (enkaMeta?.Skills && Array.isArray(enkaMeta.SkillOrder)) {
        const [nId, sId, bId] = enkaMeta.SkillOrder;
        if (nId && enkaMeta.Skills[nId]) skillIcons.normal = `https://gi.yatta.moe/assets/UI/${enkaMeta.Skills[nId]}.png`;
        if (sId && enkaMeta.Skills[sId]) skillIcons.skill = `https://gi.yatta.moe/assets/UI/${enkaMeta.Skills[sId]}.png`;
        if (bId && enkaMeta.Skills[bId]) skillIcons.burst = `https://gi.yatta.moe/assets/UI/${enkaMeta.Skills[bId]}.png`;
      }

      characters.push({
        id: `gi-${slug}`,
        enkaId: enkaKey,
        game: 'genshin',
        name,
        rarity,
        element,
        equipClass: weaponType,
        role: gh?.roleName ? `${weaponType} · ${gh.roleName}` : `${weaponType} · ${element}`,
        metaTier: '',
        prydwenSlug: slug,
        guideUrl: gh?.guideUrl || '',
        icon,
        skillIcons,
        hasGuide: Boolean(gh),
        source: gh ? gh.source : 'Project Amber / Yatta (Roster Only)',
        build: gh ? gh.build : null,
        altBuilds: gh?.altBuilds || [],
        teams: []
      });
      added++;
    }

    sources.push({
      name: 'Project Amber / Yatta (Genshin Roster & Equipment)',
      status: 'ok',
      count: added,
      weapons: equipment.genshin.weapons.length,
      sets: equipment.genshin.primarySets.length
    });
  } catch (err) {
    sources.push({ name: 'Project Amber / Yatta (Genshin Impact)', status: 'error', error: err.message });
  }

  // =========================================================================
  // 2. HONKAI: STAR RAIL — StarRailRes + Fribbels Real Builds & Teams
  // =========================================================================
  try {
    const [hsrChars, hsrLcs, hsrRelics, hsrSkills, hsrLcRanks, hsrLcPromos] = await Promise.all([
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/characters.json'),
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cones.json'),
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/relic_sets.json'),
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/character_skills.json').catch(() => ({})),
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cone_ranks.json').catch(() => ({})),
      fetchJson('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/en/light_cone_promotions.json').catch(() => ({}))
    ]);

    const lcSeen = new Set();
    for (const [id, lc] of Object.entries(hsrLcs || {})) {
      if (!lc?.name || lcSeen.has(lc.name)) continue;
      lcSeen.add(lc.name);
      const lcId = String(lc.id || id);
      const pathName = HSR_PATH_MAP[lc.path] || lc.path || '';
      const stats = computeHsrLcLv80Stats(hsrLcPromos?.[lcId]);
      const { passiveName, passiveDesc, passiveDescMax } = formatHsrLcPassive(hsrLcRanks?.[lcId]);
      equipment.hsr.weapons.push({
        id: lcId,
        name: lc.name,
        rarity: Number(lc.rarity || 3),
        equipClass: pathName,
        icon: lc.icon ? `https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/${lc.icon}` : '',
        stats,
        passiveName,
        passiveDesc,
        passiveDescMax
      });
    }
    equipment.hsr.weapons.sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));

    for (const [id, rs] of Object.entries(hsrRelics || {})) {
      if (!rs?.name) continue;
      const setId = String(rs.id || id);
      const numId = Number(setId || 0);
      const setIcon = rs.icon ? `https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/${rs.icon}` : '';
      const descs = Array.isArray(rs.desc) ? rs.desc.map((t) => cleanRichText(t)) : [];
      const bonus2pc = descs[0] || '';
      const bonus4pc = descs[1] || '';
      if (numId >= 300) {
        equipment.hsr.secondarySets.push({ id: setId, name: `${rs.name} (2pc)`, baseName: rs.name, rarity: 5, icon: setIcon, isPlanar: true, bonus2pc, bonus4pc: '' });
      } else {
        equipment.hsr.primarySets.push({ id: setId, name: `${rs.name} (4pc)`, baseName: rs.name, rarity: 5, icon: setIcon, bonus2pc, bonus4pc });
        equipment.hsr.primarySets.push({ id: setId, name: `${rs.name} (2pc)`, baseName: rs.name, rarity: 5, icon: setIcon, bonus2pc, bonus4pc });
      }
    }
    equipment.hsr.primarySets.sort((a, b) => a.name.localeCompare(b.name));
    equipment.hsr.secondarySets.sort((a, b) => a.name.localeCompare(b.name));

    const hsrBaseList = [];
    const seenSlugs = new Set();
    for (const [id, info] of Object.entries(hsrChars || {})) {
      let name = String(info.name || '').trim();
      if (!name || name.includes('{NICKNAME}')) {
        const pLabel = HSR_PATH_MAP[info.path] || info.path || 'Trailblazer';
        name = `Trailblazer (${pLabel})`;
      }
      const element = HSR_ELEMENT_MAP[info.element] || info.element || 'Physical';
      const pathName = HSR_PATH_MAP[info.path] || info.path || 'Path';
      const rarity = Number(info.rarity || 5);
      let slug = slugify(name);
      if (seenSlugs.has(slug)) {
        if (name.startsWith('Trailblazer')) continue;
        slug = `${slug}-${slugify(pathName)}`;
        name = `${name} (${pathName})`;
      }
      seenSlugs.add(slug);
      const icon = info.icon
        ? `https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/${info.icon}`
        : '';

      const skillIcons = {};
      for (const sid of info.skills || []) {
        const sk = hsrSkills?.[String(sid)];
        if (!sk?.icon) continue;
        const url = `https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/${sk.icon}`;
        const t = String(sk.type_text || '').toLowerCase();
        if (t.includes('basic') && !skillIcons.basic) skillIcons.basic = url;
        else if (t === 'skill' && !skillIcons.skill) skillIcons.skill = url;
        else if (t.includes('ultimate') && !skillIcons.ultimate) skillIcons.ultimate = url;
        else if (t.includes('talent') && !skillIcons.talent) skillIcons.talent = url;
        else if (t.includes('memo') && !skillIcons.memosprite) skillIcons.memosprite = url;
        else if (t.includes('elation') && !skillIcons.elation) skillIcons.elation = url;
      }

      hsrBaseList.push({
        id: `hsr-${slug}`,
        enkaId: String(id),
        game: 'hsr',
        name,
        rarity,
        element,
        equipClass: pathName,
        role: `${pathName} · ${element}`,
        metaTier: '',
        prydwenSlug: slug,
        icon,
        skillIcons
      });
    }

    // Fetch real HSR builds & benchmark teams from Fribbels/hsr-optimizer
    let fribbelsBuilds = new Map();
    try {
      fribbelsBuilds = await fetchFribbelsHsrBuilds(hsrBaseList, equipment.hsr.weapons);
      sources.push({
        name: 'Fribbels/hsr-optimizer (HSR Real Builds & Teams)',
        status: 'ok',
        count: fribbelsBuilds.size
      });
    } catch (err) {
      sources.push({
        name: 'Fribbels/hsr-optimizer (HSR Real Builds & Teams)',
        status: 'error',
        error: err.message
      });
    }

    for (const base of hsrBaseList) {
      const fb = fribbelsBuilds.get(base.enkaId);
      characters.push({
        ...base,
        hasGuide: Boolean(fb),
        source: fb ? fb.source : 'StarRailRes (Roster Only)',
        build: fb ? fb.build : null,
        altBuilds: fb?.altBuilds || [],
        teams: fb ? fb.teams : []
      });
    }

    sources.push({
      name: 'Mar-7th/StarRailRes (HSR Roster & Equipment)',
      status: 'ok',
      count: hsrBaseList.length,
      weapons: equipment.hsr.weapons.length,
      sets: equipment.hsr.primarySets.length / 2 + equipment.hsr.secondarySets.length
    });
  } catch (err) {
    sources.push({ name: 'Mar-7th/StarRailRes (Honkai: Star Rail)', status: 'error', error: err.message });
  }

  // =========================================================================
  // 3. ZENLESS ZONE ZERO — EnkaNetwork/API-docs (Roster + W-Engines + Drive Discs)
  // =========================================================================
  try {
    const [zzzChars, zzzWeps, zzzEq, zzzLoc, zzzOptWeps] = await Promise.all([
      fetchJson('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json'),
      fetchJson('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/weapons.json'),
      fetchJson('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/equipments.json'),
      fetchJson('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json'),
      fetchJson('https://raw.githubusercontent.com/southxpaw/zzz.optimizer/trunk/src/assets/data/wengines.json').catch(() => [])
    ]);
    const en = zzzLoc?.en || {};
    const zzzOptWepById = new Map((Array.isArray(zzzOptWeps) ? zzzOptWeps : Object.values(zzzOptWeps || {})).map((x) => [String(x.Id), x]));
    let added = 0;

    const zzzWepSeen = new Set();
    for (const [id, w] of Object.entries(zzzWeps || {})) {
      const name = w?.ItemName ? en[w.ItemName] || '' : '';
      if (!name || name.startsWith('Item_Weapon_') || zzzWepSeen.has(name)) continue;
      zzzWepSeen.add(name);
      const rawR = Number(w.Rarity || 3);
      const rarity = rawR >= 4 ? 5 : rawR === 3 ? 4 : 3;
      const wIcon = w.ImagePath ? `https://enka.network${w.ImagePath.startsWith('/') ? w.ImagePath : `/${w.ImagePath}`}` : '';
      const ow = zzzOptWepById.get(String(id));
      const stats = [];
      if (ow?.BaseProperty) {
        const s0 = formatZzzStatProp(ow.BaseProperty);
        if (s0) stats.push({ label: `${s0.label} (Lv.60)`, value: s0.value });
      }
      if (ow?.RandProperty) {
        const s1 = formatZzzStatProp(ow.RandProperty);
        if (s1) stats.push(s1);
      }
      equipment.zzz.weapons.push({
        id: String(id),
        name,
        rarity,
        equipClass: w.ProfessionType || '',
        icon: wIcon,
        stats
      });
    }
    equipment.zzz.weapons.sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));

    const zzzSetSeen = new Set();
    const zzzSuitEntries = Object.entries(zzzEq?.Suits || {});
    const zzzSuitBonuses = new Map();
    await Promise.all(
      zzzSuitEntries.map(async ([id]) => {
        try {
          const d = await fetchJson(
            `https://raw.githubusercontent.com/southxpaw/zzz.optimizer/trunk/src/assets/data/equipment/${id}.json`,
            6000
          );
          if (d) {
            zzzSuitBonuses.set(String(id), {
              bonus2pc: cleanRichText(d.Desc2 || ''),
              bonus4pc: cleanRichText(d.Desc4 || '')
            });
          }
        } catch {
          // Optional enrichment
        }
      })
    );
    for (const [id, suit] of zzzSuitEntries) {
      const name = suit?.Name ? en[suit.Name] || '' : '';
      if (!name || name.startsWith('EquipmentSuit_') || zzzSetSeen.has(name)) continue;
      zzzSetSeen.add(name);
      const sIcon = suit.Icon ? `https://enka.network${suit.Icon.startsWith('/') ? suit.Icon : `/${suit.Icon}`}` : '';
      const bonus = zzzSuitBonuses.get(String(id)) || { bonus2pc: '', bonus4pc: '' };
      equipment.zzz.primarySets.push({ id: String(id), name: `${name} (4pc)`, baseName: name, rarity: 5, icon: sIcon, bonus2pc: bonus.bonus2pc, bonus4pc: bonus.bonus4pc });
      equipment.zzz.secondarySets.push({ id: String(id), name: `${name} (2pc)`, baseName: name, rarity: 5, icon: sIcon, bonus2pc: bonus.bonus2pc, bonus4pc: bonus.bonus4pc });
    }
    equipment.zzz.primarySets.sort((a, b) => a.baseName.localeCompare(b.baseName));
    equipment.zzz.secondarySets.sort((a, b) => a.baseName.localeCompare(b.baseName));

    // Fetch real open-source ZZZ builds (Interknot Network weights + per-agent breakpoints + kit notes)
    let zzzOptBuilds = new Map();
    try {
      zzzOptBuilds = await fetchZzzOptimizerBuilds(zzzChars || {}, equipment.zzz.weapons);
      sources.push({
        name: 'southxpaw/zzz.optimizer (Interknot ZZZ Builds & Breakpoints)',
        status: 'ok',
        count: zzzOptBuilds.size
      });
    } catch (err) {
      sources.push({
        name: 'southxpaw/zzz.optimizer (Interknot ZZZ Builds & Breakpoints)',
        status: 'error',
        error: err.message
      });
    }

    for (const [id, info] of Object.entries(zzzChars || {})) {
      const name = info?.Name ? en[info.Name] || '' : '';
      if (!name || name.startsWith('Avatar_')) continue;
      const rawEl = Array.isArray(info.ElementTypes) ? info.ElementTypes[0] : info.Element || 'Physical';
      const element = ZZZ_ELEMENT_MAP[rawEl] || String(rawEl);
      const specialty = info.ProfessionType || 'Agent';
      const rarity = Number(info.Rarity || 3) >= 4 ? 5 : 4;
      const slug = slugify(name);
      const rawIcon = info.CircleIcon || info.Image || '';
      const icon = rawIcon ? `https://enka.network${rawIcon.startsWith('/') ? rawIcon : `/${rawIcon}`}` : '';
      const opt = zzzOptBuilds.get(String(id)) || null;

      characters.push({
        id: `zzz-${slug}`,
        enkaId: String(id),
        game: 'zzz',
        name,
        rarity,
        element,
        equipClass: specialty,
        role: opt?.roleName || `${specialty} · ${element}`,
        metaTier: '',
        prydwenSlug: slug,
        icon,
        hasGuide: Boolean(opt),
        source: opt ? opt.source : 'EnkaNetwork/API-docs (Roster Only)',
        build: opt ? opt.build : null,
        altBuilds: opt?.altBuilds || [],
        teams: []
      });
      added++;
    }

    sources.push({
      name: 'EnkaNetwork/API-docs (ZZZ Roster & Equipment)',
      status: 'ok',
      count: added,
      weapons: equipment.zzz.weapons.length,
      sets: equipment.zzz.primarySets.length
    });
  } catch (err) {
    sources.push({ name: 'EnkaNetwork/API-docs (Zenless Zone Zero)', status: 'error', error: err.message });
  }

  const previous = await readSyncedCharacters();
  // Nothing was reachable (e.g. offline): keep the stored catalog and its date, so the next start retries
  if (!sources.some((source) => source.status === 'ok')) {
    return { ...previous, sources };
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    sources,
    ...mergeWithPreviousCatalog({ characters, equipment }, previous)
  };
  await writeSyncedCharacters(payload);
  return payload;
}
