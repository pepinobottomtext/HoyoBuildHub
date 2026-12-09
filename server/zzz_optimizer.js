/**
 * Open-Source Zenless Zone Zero Build & Kit Sync
 * Sources:
 *  - southxpaw/zzz.optimizer (Interknot Network stat weights, per-agent breakpoints,
 *    in-combat buff/scaling metadata, W-Engines, and Drive Disc 4pc/2pc passives)
 *  - EnkaNetwork/API-docs (exact Signature WeaponId per agent)
 *  - tony-tron/zzz-team-optimizer (Additional Ability triggers, synergy tags, coreStat)
 *
 * Strictly extracts ONLY the stats each agent actually builds (from Interknot weights & kit).
 * Never invents generic CRIT/ATK targets for pure Anomaly, HP, DEF, or Support agents.
 */

const USER_AGENT = 'HoYoBuildHub/1.0 (+zzz-optimizer-sync)';
const SOUTHXPAW_BASE = 'https://raw.githubusercontent.com/southxpaw/zzz.optimizer/trunk/src/assets/data';
const TONY_CHARS_URL = 'https://raw.githubusercontent.com/tony-tron/zzz-team-optimizer/main/data/characters.json';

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

const ELEMENT_DMG_LABEL = {
  Fire: 'Fire DMG%',
  Ice: 'Ice DMG%',
  Frost: 'Ice DMG%',
  Electric: 'Electric DMG%',
  Ether: 'Ether DMG%',
  'Auric Ink': 'Ether DMG%',
  Physical: 'Physical DMG%',
  'Honed Edge': 'Physical DMG%',
  'Genesis Flare': 'Fire DMG%',
  Wind: 'Wind DMG%',
  Lumen: 'ATK%',
  Lumiflux: 'ATK%'
};

function formatMainStatKey(rawKey, elementName) {
  const k = String(rawKey || '');
  if (k === 'Element_DMG') return ELEMENT_DMG_LABEL[elementName] || `${elementName} DMG%`;
  if (k === 'CRIT_Rate') return 'CRIT Rate%';
  if (k === 'CRIT_DMG') return 'CRIT DMG%';
  if (k === 'Anomaly_Proficiency') return 'Anomaly Proficiency';
  if (k === 'Anomaly_Mastery') return 'Anomaly Mastery%';
  if (k === 'PEN_Ratio') return 'PEN Ratio%';
  if (k === 'Energy_Regen') return 'Energy Regen%';
  if (k === 'Impact') return 'Impact%';
  if (k === 'ATK%') return 'ATK%';
  if (k === 'HP%') return 'HP%';
  if (k === 'DEF%') return 'DEF%';
  return k.replaceAll('_', ' ');
}

function formatSubstatKey(rawKey) {
  const k = String(rawKey || '');
  if (k === 'CRIT_Rate') return 'CRIT Rate';
  if (k === 'CRIT_DMG') return 'CRIT DMG';
  if (k === 'Anomaly_Proficiency') return 'Anomaly Proficiency';
  if (k === 'ATK%') return 'ATK%';
  if (k === 'HP%') return 'HP%';
  if (k === 'DEF%') return 'DEF%';
  if (k === 'ATK') return 'Flat ATK';
  if (k === 'HP') return 'Flat HP';
  if (k === 'DEF') return 'Flat DEF';
  if (k === 'PEN') return 'PEN';
  return k.replaceAll('_', ' ');
}

function formatBuffNotes(agentMeta, tonyMeta) {
  const overview = [];
  const mainStatNotes = [];
  const substatNotes = [];
  let freeCritRate = 0;

  for (const buff of agentMeta?.scoring?.buffs || []) {
    const type = String(buff.type || '');
    const val = Number(buff.value || 0);
    if (buff.condition?.sourceStat) {
      const src = String(buff.condition.sourceStat)
        .replace(/anomalyMastery/i, 'Anomaly Mastery')
        .replace(/anomalyProficiency/i, 'Anomaly Proficiency')
        .replace(/energyRegen/i, 'Energy Regen')
        .replace(/critRate/i, 'CRIT Rate')
        .replace(/^atk$/i, 'ATK')
        .replace(/^hp$/i, 'HP')
        .replace(/^def$/i, 'DEF')
        .replace(/^impact$/i, 'Impact');
      const target = type
        .replace(/Bonus$/, '')
        .replace(/CRITRate/i, 'CRIT Rate')
        .replace(/CRITDMG/i, 'CRIT DMG')
        .replace(/AnomalyProficiency/i, 'Anomaly Proficiency')
        .replace(/AnomalyMastery/i, 'Anomaly Mastery');
      const capStr = buff.condition.cap ? ` (up to ${buff.condition.cap})` : '';
      const line = `Kit passive converts ${src} into ${target}${capStr}.`;
      if (!overview.includes(line)) overview.push(line);
      if (!substatNotes.includes(line)) substatNotes.push(line);
    } else if (val > 0) {
      if (type === 'CRITRateBonus') {
        freeCritRate += val;
        const line = `Kit grants +${val}% CRIT Rate in combat — avoid overcapping past ${Math.max(5, 100 - val)}% on the stat sheet.`;
        if (!overview.includes(line)) overview.push(line);
        if (!mainStatNotes.includes(line)) mainStatNotes.push(line);
      } else if (type === 'CRITDMGBonus') {
        overview.push(`Kit grants +${val}% CRIT DMG in combat.`);
      } else if (type === 'ATKBonus') {
        overview.push(`Kit grants +${val}${buff.format === '%' ? '%' : ''} ATK in combat.`);
      } else if (type === 'DMGBonus' || type === 'ElementDMG') {
        overview.push(`Kit grants +${val}% DMG Bonus in combat.`);
      } else if (type === 'ImpactBonus') {
        overview.push(`Kit grants +${val}% Impact in combat.`);
      } else if (type === 'AnomalyProficiency') {
        overview.push(`Kit grants +${val} Anomaly Proficiency in combat.`);
      }
    }
  }

  if (tonyMeta?.additionalAbility?.any?.length) {
    const reqs = tonyMeta.additionalAbility.any.map((r) => r.value).filter(Boolean);
    if (reqs.length) {
      overview.push(`Additional Ability activates when paired with: ${reqs.join(' or ')}.`);
    }
  }

  for (const syn of tonyMeta?.synergyBonus || []) {
    if (syn?.label && syn.label.startsWith('AA:') && !overview.includes(syn.label)) {
      overview.push(syn.label);
    }
  }

  return { overview, mainStatNotes, substatNotes, freeCritRate };
}

function selectDriveDiscs({ specialty, elementName, primaryStats, tonyTags, hasCrit, hasAp, hasHp, hasDef, hasEr }) {
  const tags = new Set((tonyTags || []).map((t) => String(t).toLowerCase()));
  const sets = [];
  const push4 = (name, tier, note) => {
    const full = `${name} (4pc)`;
    if (!sets.some((s) => s.name === full)) sets.push({ name: full, tier, note });
  };

  // Dedicated mechanic / specialty / element 4pc sets strictly based on in-game 4pc passives
  if (tags.has('etherveilverdict') || (specialty === 'Attack' && tags.has('etherveil'))) {
    push4('White Water Ballad', 'BiS', 'Ether Veil grants +20% CRIT Rate and +10% ATK for Attack agents');
  }

  if (specialty === 'Armorer') {
    if (elementName === 'Genesis Flare' || elementName === 'Fire') {
      push4('Monument of the Star', 'BiS', '+12% CRIT Rate & 20% DEF ignore on Fire Sharp DMG');
      push4('Thorned Rose', 'Great', '+15% DMG and +16% CRIT Rate at 1800+ DEF');
    } else {
      push4('Thorned Rose', 'BiS', '+15% DMG and +16% CRIT Rate at 1800+ DEF');
      push4('Monument of the Star', 'Great', '+16% DEF (2pc) & +12% CRIT Rate (4pc)');
    }
  } else if (specialty === 'Rupture') {
    push4('Yunkui Tales', 'BiS', 'HP +10% (2pc); EX/Chain/Ult grants up to +12% CRIT Rate & +10% Sheer DMG');
    push4('Woodpecker Electro', 'Great', 'General CRIT Rate +8% and ATK/CRIT uptime');
  } else if (specialty === 'Anomaly') {
    if (elementName === 'Lumen' || elementName === 'Lumiflux') {
      push4('Feathered Fate', 'BiS', '+30 AP (2pc); +50 AP & +15% Lumiflux Attribute Anomaly DMG (4pc)');
    } else if (elementName === 'Wind') {
      push4('Wuthering Salon', 'BiS', 'Wind DMG +10% (2pc); EX Special stacks Anomaly Proficiency');
    } else if (elementName === 'Ice' || elementName === 'Frost') {
      push4('Notes From the Chained', 'BiS', 'Ice DMG +10% (2pc); +48 AP on Abloom');
      push4('Branch & Blade Song', 'Great', 'CRIT DMG +16% & +30% CRIT DMG at 115+ Anomaly Mastery');
    } else if (elementName === 'Ether') {
      push4('Shining Aria', 'BiS', 'Ether DMG +10% (2pc); Basic Attack grants +36 Anomaly Proficiency');
      push4("Phaethon's Melody", 'Great', 'Anomaly Mastery +8% & +45 AP after squad EX Special');
    } else if (elementName === 'Physical') {
      push4('Fanged Metal', 'BiS', 'Physical DMG +10% & +35% DMG after Assault');
      push4('Freedom Blues', 'Great', 'AP +30 & reduces enemy Physical Anomaly Buildup RES');
    } else if (elementName === 'Fire' || elementName === 'Electric') {
      push4('Chaos Jazz', 'BiS', 'AP +30 (2pc); +15% Fire/Electric DMG & off-field EX/Assist boost');
      push4('Freedom Blues', 'Great', 'AP +30 & reduces enemy Anomaly Buildup RES');
    }
    push4("Phaethon's Melody", sets.length ? 'Great' : 'BiS', 'Anomaly Mastery +8% & +45 AP after squad EX Special');
    push4('Chaos Jazz', 'Good', 'AP +30 (2pc) & strong general Anomaly option');
  } else if (specialty === 'Stun') {
    push4('King of the Summit', 'BiS', 'Daze +6% (2pc); EX/Chain boosts squad CRIT DMG (best team Stun set)');
    if (hasCrit) {
      push4('Bloodwing Nocturne', 'Great', 'Energy Regen +20% (2pc); +30% CRIT DMG & +5% Daze for Stun agents');
    }
    push4('Shockstar Disco', 'Great', 'Impact +6% (2pc) & +20% Basic/Dash/Dodge Counter Daze');
    if (hasAp) {
      push4('Freedom Blues', 'Good', 'Useful in Anomaly teams to shred enemy Buildup RES');
    }
  } else if (specialty === 'Support') {
    push4('Moonlight Lullaby', 'BiS', 'Energy Regen +20% (2pc); EX/Ult increases all squad DMG');
    push4('Astral Voice', 'Great', 'ATK +10% (2pc); Quick Assist stacks up to +24% squad DMG');
    push4('Swing Jazz', 'Good', 'Energy Regen +20% (2pc); Chain/Ult boosts squad DMG by +15%');
  } else if (specialty === 'Defense') {
    if (hasHp) {
      push4('Bunny in Wonderland', 'BiS', 'HP +10% (2pc); Defense EX Special buffs squad DMG & survivability');
    }
    push4('Proto Punk', hasHp ? 'Great' : 'BiS', 'Shield +15% (2pc); Defensive/Evasive Assist boosts squad DMG by +15%');
    push4('Swing Jazz', 'Good', 'Energy Regen +20% & +15% squad DMG after Chain/Ult');
  } else {
    // Attack specialty
    if (elementName === 'Ether') {
      push4('The Sky Ablaze', 'BiS', 'Ether DMG +10% (2pc); +30% CRIT DMG for Ether agents');
      push4('Chaotic Metal', 'Great', 'Ether DMG +10% & CRIT DMG stacks on Corruption');
    } else if (elementName === 'Electric') {
      push4('Shadow Harmony', 'Great', 'Aftershock/Dash DMG +15% & ATK/CRIT stacks');
      push4('Thunder Metal', 'Great', 'Electric DMG +10% & +28% ATK vs Shocked enemies');
    } else if (elementName === 'Fire') {
      push4('Inferno Metal', 'Great', 'Fire DMG +10% & +28% CRIT Rate vs Burning enemies');
    } else if (elementName === 'Ice' || elementName === 'Frost') {
      push4('Polar Metal', 'Great', 'Ice DMG +10% & +20–40% Basic/Dash DMG');
    } else if (elementName === 'Physical') {
      push4('Fanged Metal', 'Great', 'Physical DMG +10% & +35% DMG after Assault');
    }
    push4('Woodpecker Electro', sets.length === 0 ? 'BiS' : 'Great', 'CRIT Rate +8% & reliable in-combat ATK% stacks');
    push4("Dawn's Bloom", 'Good', 'Basic Attack DMG +35% for Basic-focused Attack agents');
    push4('Hormone Punk', 'Good', 'ATK +10% (2pc) & +25% burst ATK window on swap-in');
  }

  // 2pc Drive Disc Sets strictly matched to priority stats
  const secondarySets = [];
  const push2 = (name, tier, note) => {
    const full = `${name} (2pc)`;
    if (!secondarySets.some((s) => s.name === full)) secondarySets.push({ name: full, tier, note });
  };

  if (hasEr || specialty === 'Support') {
    push2('Swing Jazz', 'BiS', 'Energy Regen +20%');
    push2('Moonlight Lullaby', 'Great', 'Energy Regen +20%');
  }
  if (primaryStats.has('pen') && specialty === 'Support') {
    push2('Puffer Electro', 'BiS', 'PEN Ratio +8%');
  }
  if (hasAp) {
    push2('Freedom Blues', 'BiS', 'Anomaly Proficiency +30');
    push2('Chaos Jazz', 'BiS', 'Anomaly Proficiency +30');
    push2("Phaethon's Melody", 'Great', 'Anomaly Mastery +8%');
  }
  if (hasCrit) {
    push2('Woodpecker Electro', 'BiS', 'CRIT Rate +8%');
    push2('Branch & Blade Song', 'BiS', 'CRIT DMG +16%');
  }
  if (hasHp) {
    push2('Yunkui Tales', 'BiS', 'HP +10%');
    push2('Bunny in Wonderland', 'Great', 'HP +10%');
  }
  if (hasDef) {
    push2('Soul Rock', 'BiS', 'DEF +16%');
    push2('Thorned Rose', 'Great', 'DEF +16%');
  }
  if (specialty === 'Stun') {
    push2('Shockstar Disco', 'BiS', 'Impact +6%');
    push2('King of the Summit', 'Great', 'Daze +6%');
  }
  if (primaryStats.has('atk')) {
    push2('Hormone Punk', secondarySets.length ? 'Great' : 'BiS', 'ATK +10%');
    push2('Astral Voice', 'Great', 'ATK +10%');
  }
  if (primaryStats.has('pen')) {
    push2('Puffer Electro', 'Great', 'PEN Ratio +8%');
  }

  return { sets: sets.slice(0, 4), secondarySets: secondarySets.slice(0, 4) };
}

function selectWEngines({ enkaId, specialty, enkaAvatars, wenginesDict, zzzWeaponNameById, hasCrit, hasAp, hasHp, hasDef, hasEr }) {
  const weapons = [];
  const seen = new Set();

  // 1. Exact Signature W-Engine from official Enka game data (avatars.json -> WeaponId)
  const sigId = enkaAvatars?.[enkaId]?.WeaponId ? String(enkaAvatars[enkaId].WeaponId) : '';
  const sigName = sigId ? (wenginesDict?.[sigId]?.Name || zzzWeaponNameById.get(sigId) || '') : '';
  if (sigName) {
    seen.add(sigName.toLowerCase());
    const subName = wenginesDict?.[sigId]?.SecondaryProperty?.Name2 || wenginesDict?.[sigId]?.SecondaryProperty?.Name || '';
    weapons.push({
      name: sigName,
      tier: 'BiS',
      note: subName ? `Signature W-Engine · ${subName}` : 'Signature W-Engine'
    });
  }

  // 2. Same-specialty alternatives whose SecondaryProperty aligns with this agent's scaling
  const desiredSubTokens = [];
  if (hasCrit) desiredSubTokens.push('crit');
  if (hasAp) desiredSubTokens.push('anomaly');
  if (hasHp) desiredSubTokens.push('hp');
  if (hasDef) desiredSubTokens.push('def');
  if (specialty === 'Stun') desiredSubTokens.push('impact');
  if (hasEr || specialty === 'Support') desiredSubTokens.push('energy');
  desiredSubTokens.push('atk', 'pen');

  const candidates = [];
  for (const [id, w] of Object.entries(wenginesDict || {})) {
    if (!w?.Name || seen.has(w.Name.toLowerCase())) continue;
    const wSpec = Object.values(w.WeaponType || {})[0] || '';
    if (wSpec.toLowerCase() !== String(specialty || '').toLowerCase()) continue;
    const rarity = Number(w.Rarity || 2);
    if (rarity < 3) continue; // Skip B-Rank filler
    const subLabel = String(w.SecondaryProperty?.Name2 || w.SecondaryProperty?.Name || '');
    const subLow = subLabel.toLowerCase();
    const matchIdx = desiredSubTokens.findIndex((tok) => subLow.includes(tok));
    const score = (matchIdx === -1 ? 0 : 20 - matchIdx * 2) + (rarity === 4 ? 3 : 0);
    candidates.push({ id, name: w.Name, rarity, subLabel, score });
  }

  candidates.sort((a, b) => b.score - a.score || b.rarity - a.rarity || a.name.localeCompare(b.name));

  // Pick up to 2 S-Rank Great + 2 A-Rank F2P options
  const sPicks = candidates.filter((c) => c.rarity >= 4).slice(0, 2);
  const aPicks = candidates.filter((c) => c.rarity === 3).slice(0, 2);

  for (const c of sPicks) {
    if (seen.has(c.name.toLowerCase())) continue;
    seen.add(c.name.toLowerCase());
    weapons.push({
      name: c.name,
      tier: weapons.length === 0 ? 'BiS' : 'Great',
      note: c.subLabel ? `S-Rank ${specialty} · ${c.subLabel}` : `S-Rank ${specialty} alternative`
    });
  }
  for (const c of aPicks) {
    if (seen.has(c.name.toLowerCase())) continue;
    seen.add(c.name.toLowerCase());
    weapons.push({
      name: c.name,
      tier: 'F2P',
      note: c.subLabel ? `A-Rank F2P · ${c.subLabel}` : `A-Rank F2P ${specialty} option`
    });
  }

  return weapons.slice(0, 5);
}

function buildSingleZzzProfile({
  profileName,
  profileObj,
  agentMeta,
  bpEntry,
  tonyMeta,
  enkaId,
  specialty,
  elementName,
  enkaAvatars,
  wenginesDict,
  zzzWeaponNameById
}) {
  const cw = profileObj?.contextualWeights || {};

  // 1. Main Stats (Disc 4 / Disc 5 / Disc 6) strictly from Interknot contextualWeights
  const parseSlot = (slotObj) => {
    const entries = Object.entries(slotObj || {})
      .filter(([, v]) => Number(v?.mainStatPoints || 0) >= 2)
      .sort((a, b) => Number(b[1].mainStatPoints) - Number(a[1].mainStatPoints));
    const seen = new Set();
    const out = [];
    for (const [rawKey, v] of entries) {
      const label = formatMainStatKey(rawKey, elementName);
      if (seen.has(label)) continue;
      seen.add(label);
      const pts = Number(v.mainStatPoints || 0);
      out.push({
        label,
        note: pts >= 3 ? '' : 'Viable alternative depending on substats / team buffs',
        conditional: pts < 3
      });
    }
    return out;
  };

  const mainStatDetails = {
    disc4: parseSlot(cw.Drive4),
    disc5: parseSlot(cw.Drive5),
    disc6: parseSlot(cw.Drive6)
  };
  const mainStats = {
    disc4: mainStatDetails.disc4.map((x) => x.label),
    disc5: mainStatDetails.disc5.map((x) => x.label),
    disc6: mainStatDetails.disc6.map((x) => x.label)
  };

  // 2. Substat Priority strictly from Drive1 substatWeights (weight >= 0.25)
  const rawSubs = cw.Drive1?.HP?.substatWeights || {};
  const substats = Object.entries(rawSubs)
    .filter(([, w]) => Number(w || 0) >= 0.25)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .map(([k, w]) => ({
      label: formatSubstatKey(k),
      note: Number(w) < 0.5 ? 'Minor bonus roll' : '',
      conditional: false
    }));

  const primarySubKeys = new Set(
    Object.entries(rawSubs)
      .filter(([, w]) => Number(w || 0) >= 0.5)
      .map(([k]) => k)
  );
  const topMainLabels = [
    ...mainStatDetails.disc4.filter((x) => !x.conditional),
    ...mainStatDetails.disc5.filter((x) => !x.conditional),
    ...mainStatDetails.disc6.filter((x) => !x.conditional)
  ].map((x) => x.label.toLowerCase());

  const isSupportLike = specialty === 'Support' || specialty === 'Defense';
  const hasCrit =
    primarySubKeys.has('CRIT_Rate') ||
    primarySubKeys.has('CRIT_DMG') ||
    (!isSupportLike && topMainLabels.some((l) => l.includes('crit')));
  const hasAp =
    primarySubKeys.has('Anomaly_Proficiency') ||
    topMainLabels.some((l) => l.includes('anomaly proficiency'));
  const hasAm = topMainLabels.some((l) => l.includes('anomaly mastery'));
  const hasHp = primarySubKeys.has('HP%') || topMainLabels.some((l) => l === 'hp%');
  const hasDef = primarySubKeys.has('DEF%') || topMainLabels.some((l) => l === 'def%');
  const hasAtk = primarySubKeys.has('ATK%') || topMainLabels.some((l) => l === 'atk%');
  const hasImpact = specialty === 'Stun' || topMainLabels.some((l) => l.includes('impact'));
  const hasEr = topMainLabels.some((l) => l.includes('energy regen'));
  const hasPen = topMainLabels.some((l) => l.includes('pen ratio'));

  const primaryStats = new Set();
  if (hasAtk) primaryStats.add('atk');
  if (hasHp) primaryStats.add('hp');
  if (hasDef) primaryStats.add('def');
  if (hasCrit) primaryStats.add('crit');
  if (hasAp) primaryStats.add('ap');
  if (hasPen) primaryStats.add('pen');

  // 3. Kit Buffs & Considerations (from agents.json + tony-tron)
  const { overview, mainStatNotes, substatNotes, freeCritRate } = formatBuffNotes(agentMeta, tonyMeta);

  // 4. Strict Stat Targets (ONLY stats this agent actually builds, from agent-breakpoints.json!)
  const bp = bpEntry?.breakpoints || {};
  const baseLv60 = agentMeta?.lvl60_stats || {};
  const statTargets = [];

  const pushTarget = (key, label, unit, bpObj, weight, opts = {}) => {
    let min = Number(bpObj?.min || 0);
    let ideal = Number(bpObj?.optimal || 0);
    if (opts.normalizeEr && (min > 20 || ideal > 20)) {
      min = Math.round(min) / 100;
      ideal = Math.round(ideal) / 100;
    }
    if (ideal <= 0 && min <= 0) return;
    if (ideal < min) ideal = min;
    if (min <= 0) min = Math.round(ideal * 0.85 * 10) / 10;
    const t = { key, label, unit, min, ideal, weight };
    if (opts.note) t.note = opts.note;
    if (opts.overcapAt !== undefined) t.overcapAt = opts.overcapAt;
    if (opts.overcapNote) t.overcapNote = opts.overcapNote;
    statTargets.push(t);
  };

  if (hasHp && bp.hp?.optimal > 0) {
    pushTarget('hp', 'HP', '', bp.hp, specialty === 'Rupture' || specialty === 'Defense' ? 1.8 : 1.3);
  }
  if (hasDef && bp.def?.optimal > 0) {
    pushTarget('def', 'DEF', '', bp.def, specialty === 'Armorer' ? 1.8 : 1.4);
  }
  if (hasAtk && !hasDef && !(specialty === 'Rupture' && hasHp) && bp.atk?.optimal > 0) {
    pushTarget('atk', 'ATK', '', bp.atk, specialty === 'Support' ? 1.8 : 1.4);
  }
  if (hasImpact && bp.impact?.optimal > 0) {
    pushTarget('impact', 'Impact', '', bp.impact, 1.8);
  }
  if (hasCrit && bp.critRate?.optimal > 0) {
    const crOpts = {};
    if (specialty === 'Armorer') {
      crOpts.overcapAt = null;
      crOpts.note = 'Over-100% CRIT Rate triggers extra Multi-CRIT checks';
    } else if (freeCritRate > 0) {
      const sheetCap = Math.max(25, 100 - freeCritRate);
      crOpts.overcapAt = Math.min(100, sheetCap + 5);
      crOpts.note = `Kit grants +${freeCritRate}% CRIT Rate in combat (${sheetCap}% sheet cap)`;
      crOpts.overcapNote = `With +${freeCritRate}% in-combat CRIT Rate from kit, exceeding ${sheetCap}% on sheet overcaps!`;
    }
    pushTarget('critRate', 'CRIT Rate', '%', bp.critRate, 1.6, crOpts);
  }
  if (hasCrit && bp.critDmg?.optimal > 0) {
    pushTarget('critDmg', 'CRIT DMG', '%', bp.critDmg, 1.5);
  }
  if (hasAp && bp.anomalyProficiency?.optimal > 0) {
    pushTarget('anomalyProficiency', 'Anomaly Proficiency', '', bp.anomalyProficiency, 1.9);
  }
  if ((hasAm || specialty === 'Anomaly') && bp.anomalyMastery?.optimal > 0) {
    const baseAm = Number(baseLv60.ElementAbnormalPower || 0);
    if (bp.anomalyMastery.optimal > baseAm + 5) {
      pushTarget('anomalyMastery', 'Anomaly Mastery', '', bp.anomalyMastery, 1.4);
    }
  }
  if (bp.energyRegen?.optimal > 0 && (hasEr || specialty === 'Support' || bp.energyRegen.optimal >= 1.4)) {
    pushTarget('energyRegen', 'Energy Regen', '', bp.energyRegen, 1.3, { normalizeEr: true });
  }

  // 5. Weapons & Drive Discs
  const weapons = selectWEngines({
    enkaId,
    specialty,
    enkaAvatars,
    wenginesDict,
    zzzWeaponNameById,
    hasCrit,
    hasAp,
    hasHp,
    hasDef,
    hasEr
  });

  const { sets, secondarySets } = selectDriveDiscs({
    specialty,
    elementName,
    primaryStats,
    tonyTags: tonyMeta?.tags || [],
    hasCrit,
    hasAp,
    hasHp,
    hasDef,
    hasEr
  });

  const skillPriority =
    specialty === 'Support'
      ? ['Core Skill', 'Special Attack', 'Ultimate', 'Chain Attack']
      : specialty === 'Stun'
        ? ['Core Skill', 'Basic Attack', 'Special Attack', 'Ultimate']
        : specialty === 'Anomaly'
          ? ['Core Skill', 'Special Attack', 'Basic Attack', 'Ultimate']
          : ['Core Skill', 'Basic Attack', 'Ultimate', 'Special Attack'];

  const roleLabel =
    profileName === 'CRIT'
      ? `${specialty} (${elementName} CRIT)`
      : profileName === 'Anomaly'
        ? `${specialty} (${elementName} Anomaly)`
        : `${specialty} (${profileName})`;

  return {
    slug: normKey(profileName),
    roleName: roleLabel,
    isBest: false,
    build: {
      weapons,
      sets,
      secondarySets,
      mainStats,
      mainStatDetails,
      substats,
      skillPriority,
      statTargets,
      notes: {
        overview,
        weapons: [],
        artifacts: [],
        mainStats: mainStatNotes,
        substats: substatNotes,
        talents: []
      }
    }
  };
}

/**
 * Fetches ALL open-source ZZZ builds from southxpaw/zzz.optimizer (Interknot weights + breakpoints)
 * enriched with Enka Signature W-Engines and tony-tron kit metadata.
 * Returns Map<enkaId, { roleName, build, altBuilds, source }>
 */
export async function fetchZzzOptimizerBuilds(enkaAvatars, zzzWeaponsList) {
  const [agentsRaw, weightsRaw, bpRaw, wenginesRaw, tonyRaw] = await Promise.all([
    fetchJson(`${SOUTHXPAW_BASE}/agents.json`),
    fetchJson(`${SOUTHXPAW_BASE}/agent-stat-weights.json`),
    fetchJson(`${SOUTHXPAW_BASE}/agent-breakpoints.json`),
    fetchJson(`${SOUTHXPAW_BASE}/wengines.json`),
    fetchJson(TONY_CHARS_URL).catch(() => [])
  ]);

  const agentsList = Array.isArray(agentsRaw) ? agentsRaw : Object.values(agentsRaw || {});
  const agentById = new Map(agentsList.map((a) => [String(a.id), a]));
  const weightsById = weightsRaw?.agents || {};
  const bpById = bpRaw?.agents || {};

  const tonyByNorm = new Map();
  for (const t of Array.isArray(tonyRaw) ? tonyRaw : []) {
    if (t?.name) tonyByNorm.set(normKey(t.name), t);
  }

  const zzzWeaponNameById = new Map();
  for (const w of zzzWeaponsList || []) {
    if (w?.id && w?.name) zzzWeaponNameById.set(String(w.id), w.name);
  }

  const map = new Map();

  for (const [enkaId, weightEntry] of Object.entries(weightsById)) {
    const agentMeta = agentById.get(enkaId);
    const bpEntry = bpById[enkaId];
    const name = agentMeta?.name || weightEntry?.name || bpEntry?.name || '';
    if (!name) continue;

    const specialty = agentMeta?.specialty?.name || enkaAvatars?.[enkaId]?.ProfessionType || 'Attack';
    const elementName = agentMeta?.element?.name || 'Physical';
    const tonyMeta = tonyByNorm.get(normKey(name)) || null;

    const buildsObj = weightEntry?.builds || {};
    const buildEntries = Object.entries(buildsObj);
    if (!buildEntries.length) continue;

    // Order primary build profile intelligently: Anomaly specialty -> Anomaly first; else CRIT first
    buildEntries.sort(([a], [b]) => {
      const wantAnomaly = specialty === 'Anomaly';
      const score = (k) => (wantAnomaly ? (k === 'Anomaly' ? 2 : 1) : k === 'CRIT' ? 2 : 1);
      return score(b) - score(a);
    });

    const parsedBuilds = buildEntries.map(([profileName, profileObj], idx) => {
      const pb = buildSingleZzzProfile({
        profileName,
        profileObj,
        agentMeta,
        bpEntry,
        tonyMeta,
        enkaId,
        specialty,
        elementName,
        enkaAvatars,
        wenginesDict: wenginesRaw || {},
        zzzWeaponNameById
      });
      pb.isBest = idx === 0;
      return pb;
    });

    const primary = parsedBuilds[0];
    map.set(enkaId, {
      name,
      roleName: primary.roleName,
      source: 'Interknot / ZZZ Optimizer',
      build: primary.build,
      altBuilds: parsedBuilds.map((pb) => ({
        slug: pb.slug,
        roleName: pb.roleName,
        isBest: pb.isBest,
        build: pb.build
      }))
    });
  }

  return map;
}
