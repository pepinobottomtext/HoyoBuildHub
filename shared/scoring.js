/**
 * Shared Build Evaluation & Ranking Engine (B -> SSS+)
 * Works identically on Node.js backend and browser frontend (pure ESM).
 */

export const GAME_META = {
  hsr: {
    id: 'hsr',
    name: 'Honkai: Star Rail',
    shortName: 'HSR',
    accent: '#eab308',
    weaponLabel: 'Light Cone',
    setLabel: 'Relic Set (4pc / 2+2)',
    secondarySetLabel: 'Planar Ornament (2pc)',
    constellationLabel: 'Eidolon',
    refinementLabel: 'Superimposition',
    slots: [
      { key: 'body', label: 'Body' },
      { key: 'feet', label: 'Feet' },
      { key: 'sphere', label: 'Planar Sphere' },
      { key: 'rope', label: 'Link Rope' }
    ],
    statFields: [
      { key: 'hp', label: 'HP', unit: '' },
      { key: 'atk', label: 'ATK', unit: '' },
      { key: 'def', label: 'DEF', unit: '' },
      { key: 'spd', label: 'SPD', unit: '' },
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'breakEffect', label: 'Break Effect', unit: '%' },
      { key: 'effectHitRate', label: 'Effect Hit Rate', unit: '%' },
      { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%' }
    ],
    prydwenBase: 'https://www.prydwen.gg/star-rail/characters/'
  },
  zzz: {
    id: 'zzz',
    name: 'Zenless Zone Zero',
    shortName: 'ZZZ',
    accent: '#a3e635',
    weaponLabel: 'W-Engine',
    setLabel: 'Drive Disc (4pc)',
    secondarySetLabel: 'Drive Disc (2pc)',
    constellationLabel: 'Mindscape',
    refinementLabel: 'Overclock',
    slots: [
      { key: 'disc4', label: 'Disc 4' },
      { key: 'disc5', label: 'Disc 5' },
      { key: 'disc6', label: 'Disc 6' }
    ],
    statFields: [
      { key: 'hp', label: 'HP', unit: '' },
      { key: 'atk', label: 'ATK', unit: '' },
      { key: 'def', label: 'DEF', unit: '' },
      { key: 'impact', label: 'Impact', unit: '' },
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '' },
      { key: 'anomalyMastery', label: 'Anomaly Mastery', unit: '' },
      { key: 'energyRegen', label: 'Energy Regen', unit: '' }
    ],
    prydwenBase: 'https://www.prydwen.gg/zenless/characters/'
  },
  genshin: {
    id: 'genshin',
    name: 'Genshin Impact',
    shortName: 'Genshin',
    accent: '#38bdf8',
    weaponLabel: 'Weapon',
    setLabel: 'Artifact Set (4pc / 2+2)',
    secondarySetLabel: 'Secondary Set (if 2+2)',
    constellationLabel: 'Constellation',
    refinementLabel: 'Refinement',
    slots: [
      { key: 'sands', label: 'Sands' },
      { key: 'goblet', label: 'Goblet' },
      { key: 'circlet', label: 'Circlet' }
    ],
    statFields: [
      { key: 'hp', label: 'HP', unit: '' },
      { key: 'atk', label: 'ATK', unit: '' },
      { key: 'def', label: 'DEF', unit: '' },
      { key: 'em', label: 'Elemental Mastery', unit: '' },
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'er', label: 'Energy Recharge', unit: '%' }
    ],
    prydwenBase: 'https://www.prydwen.gg/genshin-impact/characters/'
  }
};

export const RANK_TIERS = [
  { grade: 'SSS+', min: 98, label: 'Endgame Perfection', color: '#ff4fd8' },
  { grade: 'SSS', min: 94, label: 'Exceptional', color: '#f97316' },
  { grade: 'SS+', min: 89, label: 'Top Endgame', color: '#f59e0b' },
  { grade: 'SS', min: 84, label: 'Very Solid', color: '#eab308' },
  { grade: 'S+', min: 78, label: 'Strong', color: '#84cc16' },
  { grade: 'S', min: 72, label: 'Good', color: '#22c55e' },
  { grade: 'A+', min: 64, label: 'Decent', color: '#14b8a6' },
  { grade: 'A', min: 55, label: 'Growing', color: '#38bdf8' },
  { grade: 'B+', min: 45, label: 'Basic', color: '#818cf8' },
  { grade: 'B', min: 0, label: 'Needs Work', color: '#94a3b8' }
];

export function scoreToRank(score) {
  const safe = Number.isFinite(score) ? score : 0;
  for (const tier of RANK_TIERS) {
    if (safe >= tier.min) return tier;
  }
  return RANK_TIERS[RANK_TIERS.length - 1];
}

function norm(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9%+ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fuzzyMatch(input, target) {
  const a = norm(input);
  const b = norm(target);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes(b) || b.includes(a)) return true;
  const tokensA = a.split(' ').filter((t) => t.length > 2);
  const tokensB = b.split(' ').filter((t) => t.length > 2);
  if (!tokensA.length || !tokensB.length) return false;
  const overlap = tokensA.filter((t) => tokensB.includes(t)).length;
  return overlap / Math.min(tokensA.length, tokensB.length) >= 0.7;
}

export function evaluateBuild(character, userBuild) {
  if (!character || !userBuild || !character.build) {
    const fallbackTier = scoreToRank(0);
    return {
      score: 0,
      noGuide: Boolean(character && !character.build),
      rank: character && !character.build
        ? { grade: 'N/A', min: 0, label: 'No Reference Guide', color: '#94a3b8' }
        : fallbackTier,
      breakdown: {
        weapon: { score: 0, max: 20, label: 'Weapon', detail: 'Not set' },
        sets: { score: 0, max: 20, label: 'Equipped Sets', detail: 'Not set' },
        mainStats: { score: 0, max: 25, label: 'Main Stats', detail: 'Not set' },
        stats: { score: 0, max: 35, label: 'Target Stats', detail: 'Not set' }
      },
      statComparisons: [],
      suggestions: [
        {
          priority: 'medium',
          text:
            character && !character.build
              ? 'No verified reference build guide is synced for this character yet. Add a custom guide under Sync & Manage to enable B–SSS+ scoring.'
              : 'Enter your build details or import via UID to compute your rank.'
        }
      ]
    };
  }

  const gameMeta = GAME_META[character.game] || GAME_META.hsr;
  const build = character.build || {};
  const suggestions = [];

  // 1. WEAPON / LIGHT CONE / W-ENGINE (20 pts)
  let weaponScore = 0;
  let weaponDetail = 'Not specified';
  const recWeapons = build.weapons || [];
  const condWeapons = build.conditionalWeapons || [];
  if (userBuild.weapon && userBuild.weapon.trim()) {
    const matchedIdx = recWeapons.findIndex((w) => fuzzyMatch(userBuild.weapon, w.name));
    const matchedCond = matchedIdx === -1 ? condWeapons.find((w) => fuzzyMatch(userBuild.weapon, w.name)) : null;
    if (matchedIdx !== -1) {
      const w = recWeapons[matchedIdx];
      const tierScores = { BiS: 20, Top: 18.5, Great: 17, Ottima: 17, F2P: 15.5, Good: 14.5, Buona: 14.5 };
      const basePts = tierScores[w.tier] ?? Math.max(14, 20 - matchedIdx * 2);
      const refBonus = Math.min(1, Math.max(0, (Number(userBuild.refinement || 1) - 1) * 0.25));
      weaponScore = Math.min(20, basePts + (w.tier === 'BiS' ? 0 : refBonus));
      weaponDetail = `${w.name} (${w.tier || 'Recommended'})`;
      if (w.tier !== 'BiS' && recWeapons[0]) {
        suggestions.push({
          priority: 'medium',
          text: `${gameMeta.weaponLabel}: currently using "${w.name}" (${w.tier}). Best-in-Slot is "${recWeapons[0].name}".`
        });
      }
    } else if (matchedCond) {
      weaponScore = 18;
      weaponDetail = `${matchedCond.name} (Conditional)`;
      if (matchedCond.note) {
        suggestions.push({
          priority: 'low',
          text: `${matchedCond.name} (Conditional): ${matchedCond.note}`
        });
      }
    } else {
      weaponScore = 9;
      weaponDetail = `${userBuild.weapon} (off-meta)`;
      if (recWeapons[0]) {
        suggestions.push({
          priority: 'high',
          text: `${gameMeta.weaponLabel}: "${userBuild.weapon}" is not in the recommended list. Consider "${recWeapons[0].name}" or a recommended F2P option.`
        });
      }
    }
  } else {
    suggestions.push({
      priority: 'high',
      text: `Enter your equipped ${gameMeta.weaponLabel} to complete the evaluation.`
    });
  }

  // 2. SETS (20 pts)
  let setScore = 0;
  let setDetail = 'Not set';
  const recPrimarySets = build.sets || [];
  const recSecondarySets = build.secondarySets || [];
  const hasSecondaryRequirement = character.game === 'hsr' || character.game === 'zzz';

  if (hasSecondaryRequirement) {
    let pScore = 0;
    let sScore = 0;
    const pText = userBuild.primarySet || '';
    const sText = userBuild.secondarySet || '';

    if (pText.trim()) {
      const idx = recPrimarySets.findIndex((s) => fuzzyMatch(pText, s.name));
      if (idx !== -1) {
        pScore = recPrimarySets[idx].tier === 'BiS' ? 12 : idx === 0 ? 12 : 10;
      } else {
        pScore = 5;
        if (recPrimarySets[0]) {
          suggestions.push({
            priority: 'high',
            text: `Primary set: "${pText}" is sub-optimal. Aim for "${recPrimarySets[0].name}".`
          });
        }
      }
    } else {
      suggestions.push({ priority: 'high', text: `Enter your ${gameMeta.setLabel}.` });
    }

    if (sText.trim()) {
      const idx = recSecondarySets.findIndex((s) => fuzzyMatch(sText, s.name));
      if (idx !== -1) {
        sScore = recSecondarySets[idx].tier === 'BiS' ? 8 : idx === 0 ? 8 : 6.5;
      } else {
        sScore = 3.5;
        if (recSecondarySets[0]) {
          suggestions.push({
            priority: 'medium',
            text: `${gameMeta.secondarySetLabel}: "${sText}" is sub-optimal. Recommended: "${recSecondarySets[0].name}".`
          });
        }
      }
    } else {
      suggestions.push({ priority: 'medium', text: `Enter your ${gameMeta.secondarySetLabel}.` });
    }

    setScore = pScore + sScore;
    setDetail = [pText || '—', sText || '—'].join(' + ');
  } else {
    const combinedSet = userBuild.secondarySet
      ? `${userBuild.primarySet || ''} + ${userBuild.secondarySet}`
      : userBuild.primarySet || '';
    const condSets = build.conditionalSets || [];
    if (combinedSet.trim()) {
      const idx = recPrimarySets.findIndex((s) => fuzzyMatch(combinedSet, s.name) || fuzzyMatch(userBuild.primarySet, s.name));
      const matchedCondSet =
        idx === -1
          ? condSets.find((s) => fuzzyMatch(combinedSet, s.name) || fuzzyMatch(userBuild.primarySet, s.name))
          : null;
      if (idx !== -1) {
        setScore = recPrimarySets[idx].tier === 'BiS' ? 20 : idx === 0 ? 20 : 17;
        setDetail = `${recPrimarySets[idx].name} (${recPrimarySets[idx].tier || 'Recommended'})`;
      } else if (matchedCondSet) {
        setScore = 18.5;
        setDetail = `${matchedCondSet.name} (Conditional)`;
        if (matchedCondSet.note) {
          suggestions.push({
            priority: 'low',
            text: `${matchedCondSet.name} (Conditional): ${matchedCondSet.note}`
          });
        }
      } else {
        setScore = 9;
        setDetail = `${combinedSet} (off-meta)`;
        if (recPrimarySets[0]) {
          suggestions.push({
            priority: 'high',
            text: `Artifact Set: "${combinedSet}" is not recommended. Aim for "${recPrimarySets[0].name}".`
          });
        }
      }
    } else {
      suggestions.push({ priority: 'high', text: `Enter your ${gameMeta.setLabel}.` });
    }
  }

  // 3. MAIN STATS (25 pts)
  const recMainStats = build.mainStats || {};
  const userMainStats = userBuild.mainStats || {};
  const slots = gameMeta.slots;
  const ptsPerSlot = 25 / slots.length;
  let mainStatScore = 0;
  let matchedSlots = 0;

  for (const slot of slots) {
    const recList = recMainStats[slot.key] || [];
    const chosen = userMainStats[slot.key] || '';
    if (!chosen.trim()) {
      suggestions.push({
        priority: 'medium',
        text: `Missing ${slot.label} main stat (recommended: ${recList.join(' / ') || 'see guide'}).`
      });
      continue;
    }
    const idx = recList.findIndex((r) => fuzzyMatch(chosen, r));
    if (idx === 0) {
      mainStatScore += ptsPerSlot;
      matchedSlots++;
    } else if (idx > 0) {
      mainStatScore += ptsPerSlot * 0.88;
      matchedSlots++;
    } else if (recList.length > 0) {
      mainStatScore += ptsPerSlot * 0.25;
      suggestions.push({
        priority: 'high',
        text: `${slot.label} main stat: "${chosen}" does not match recommended options (${recList.join(' or ')}).`
      });
    } else {
      mainStatScore += ptsPerSlot * 0.8;
    }
  }
  const mainStatDetail = `${matchedSlots}/${slots.length} optimal slots`;

  // 4. TARGET STATS COMPARISON (35 pts + up to 5 excellence bonus)
  const targets = build.statTargets || [];
  const userStats = userBuild.stats || {};
  const statComparisons = [];

  let weightedRatioSum = 0;
  let totalWeight = 0;
  let overcapPenalty = 0;
  let excellenceBonus = 0;

  for (const t of targets) {
    const rawVal = userStats[t.key];
    const hasVal = rawVal !== undefined && rawVal !== '' && rawVal !== null && Number.isFinite(Number(rawVal));
    const actual = hasVal ? Number(rawVal) : 0;
    const minT = Number(t.min || 0);
    const idealT = Number(t.ideal || minT || 1);
    const weight = Number(t.weight || 1);

    let ratio = 0;
    let status = 'missing';

    const overcapLimit =
      t.overcapAt !== undefined
        ? Number(t.overcapAt)
        : t.key === 'critRate'
          ? 100
          : null;

    if (hasVal && actual > 0) {
      if (actual >= idealT) {
        ratio = 1.0;
        status = 'ideal';
        if (overcapLimit !== null && actual > overcapLimit) {
          overcapPenalty += Math.min(2.5, (actual - overcapLimit) * 0.15);
          status = 'overcap';
          suggestions.push({
            priority: 'low',
            text:
              t.overcapNote ||
              `${t.label} exceeds effective cap (${actual}${t.unit || ''} vs cap ${overcapLimit}${t.unit || ''}): shift rolls into other useful stats.`
          });
        } else if (actual >= idealT * 1.06) {
          excellenceBonus += 1.2 * weight;
        }
      } else if (actual >= minT && minT > 0) {
        const span = Math.max(1, idealT - minT);
        ratio = 0.78 + 0.22 * ((actual - minT) / span);
        status = 'good';
      } else {
        const denom = Math.max(1, minT || idealT);
        ratio = Math.min(0.75, (actual / denom) * 0.75);
        status = 'low';
        const unit = t.unit || '';
        suggestions.push({
          priority: weight >= 1.2 ? 'high' : 'medium',
          text: `${t.label} is below target (${actual}${unit} vs ${minT}–${idealT}${unit}).`
        });
      }
    } else {
      suggestions.push({
        priority: 'medium',
        text: `Enter your ${t.label} value (recommended target: ${minT}–${idealT}${t.unit || ''}).`
      });
    }

    weightedRatioSum += ratio * weight;
    totalWeight += weight;

    statComparisons.push({
      key: t.key,
      label: t.label,
      unit: t.unit || '',
      note: t.note || '',
      actual: hasVal ? actual : null,
      min: minT,
      ideal: idealT,
      pct: Math.round(Math.min(125, (actual / Math.max(1, idealT)) * 100)),
      status
    });
  }

  // Conditional Favonius CRIT Rate check (directly from official Helper Team notes, only when user equips Favonius!)
  if (
    character.game === 'genshin' &&
    userBuild.weapon &&
    userBuild.weapon.toLowerCase().includes('favonius') &&
    !targets.some((t) => t.key === 'critRate')
  ) {
    const cr = Number(userStats.critRate || 0);
    if (cr < 30) {
      suggestions.push({
        priority: 'medium',
        text: `Favonius weapon equipped: build ~30–40% CRIT Rate (currently ${cr || 0}%) to trigger its Energy particles consistently.`
      });
    }
  }

  let statsScore = totalWeight > 0 ? (weightedRatioSum / totalWeight) * 35 : 30;
  const cappedBonus = Math.min(5, totalWeight > 0 ? (excellenceBonus / totalWeight) * 4 : 0);
  statsScore = Math.max(0, Math.min(40, statsScore + cappedBonus - overcapPenalty));

  const totalScore = Math.max(
    0,
    Math.min(105, Math.round((weaponScore + setScore + mainStatScore + statsScore) * 10) / 10)
  );
  const rank = scoreToRank(totalScore);

  const prioOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => (prioOrder[a.priority] ?? 2) - (prioOrder[b.priority] ?? 2));

  const statsReached = statComparisons.filter((s) => s.status === 'ideal' || s.status === 'good').length;

  return {
    score: totalScore,
    rank,
    breakdown: {
      weapon: { score: round1(weaponScore), max: 20, label: gameMeta.weaponLabel, detail: weaponDetail },
      sets: { score: round1(setScore), max: 20, label: 'Equipped Sets', detail: setDetail },
      mainStats: { score: round1(mainStatScore), max: 25, label: 'Main Stats', detail: mainStatDetail },
      stats: {
        score: round1(Math.min(35, statsScore)),
        bonus: round1(Math.max(0, statsScore - 35)),
        max: 35,
        label: 'Target Stats',
        detail: `${statsReached}/${statComparisons.length} targets met`
      }
    },
    statComparisons,
    suggestions: suggestions.slice(0, 6)
  };
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

const SUBSTAT_KEY_MATCHERS = [
  { key: 'critRate', rx: /\bcrit\s*rate\b/i },
  { key: 'critDmg', rx: /\bcrit\s*dmg\b/i },
  { key: 'atkPct', rx: /\batk%/i },
  { key: 'hpPct', rx: /\bhp%/i },
  { key: 'defPct', rx: /\bdef%/i },
  { key: 'atkFlat', rx: /\bflat\s*atk\b/i },
  { key: 'hpFlat', rx: /\bflat\s*hp\b/i },
  { key: 'defFlat', rx: /\bflat\s*def\b/i },
  { key: 'em', rx: /\belemental\s*mastery\b/i },
  { key: 'er', rx: /\benergy\s*recharge\b/i },
  { key: 'spd', rx: /\bspd\b|\bspeed\b/i },
  { key: 'breakEffect', rx: /\bbreak\s*effect\b/i },
  { key: 'effectHitRate', rx: /\beffect\s*hit\s*rate\b/i },
  { key: 'effectRes', rx: /\beffect\s*res\b/i },
  { key: 'anomalyProficiency', rx: /\banomaly\s*proficiency\b/i },
  { key: 'penFlat', rx: /\bpen\b(?!\s*ratio)/i }
];

const TARGET_TO_SUBSTAT = {
  hp: 'hpPct',
  atk: 'atkPct',
  def: 'defPct',
  critRate: 'critRate',
  critDmg: 'critDmg',
  em: 'em',
  er: 'er',
  spd: 'spd',
  breakEffect: 'breakEffect',
  effectHitRate: 'effectHitRate',
  anomalyProficiency: 'anomalyProficiency'
};

/**
 * Evaluates individual equipped Artifacts / Relics / Drive Discs:
 *  - Aggregates substat roll distribution across all pieces
 *  - Grades each piece (B -> SSS+) strictly against this character's real priority substats & main stats
 *  - Pinpoints the weakest pieces to upgrade first
 */
export function evaluatePieces(character, userBuild) {
  const pieces = Array.isArray(userBuild?.pieces) ? userBuild.pieces : [];
  if (!character || !pieces.length) return null;

  const gameMeta = GAME_META[character.game] || GAME_META.genshin;
  const guide = character.build || {};
  const hasFavonius =
    character.game === 'genshin' &&
    String(userBuild?.weapon || '').toLowerCase().includes('favonius');

  // 1. Determine which substat keys are Priority vs Minor vs Dead strictly from this character's guide
  const priorityKeys = new Set();
  const minorKeys = new Set();
  const explicitFlatKeys = new Set();

  for (const s of guide.substats || []) {
    const isObj = typeof s === 'object' && s !== null;
    const label = isObj ? s.label : String(s);
    const conditional = isObj ? Boolean(s.conditional) : false;
    if (conditional && !(hasFavonius && /crit\s*rate/i.test(label))) continue;

    for (const m of SUBSTAT_KEY_MATCHERS) {
      if (m.rx.test(label)) {
        if (m.key === 'atkFlat' || m.key === 'hpFlat' || m.key === 'defFlat' || m.key === 'penFlat') {
          minorKeys.add(m.key);
          explicitFlatKeys.add(m.key);
        } else {
          priorityKeys.add(m.key);
        }
      }
    }
  }

  for (const t of guide.statTargets || []) {
    const sk = TARGET_TO_SUBSTAT[t.key];
    if (sk) priorityKeys.add(sk);
  }
  if (hasFavonius) priorityKeys.add('critRate');

  // Flat stats of a primary scaling stat count as minor (0.45) if not already explicit
  if (priorityKeys.has('hpPct') && !priorityKeys.has('hpFlat')) minorKeys.add('hpFlat');
  if (priorityKeys.has('atkPct') && !priorityKeys.has('atkFlat')) minorKeys.add('atkFlat');
  if (priorityKeys.has('defPct') && !priorityKeys.has('defFlat')) minorKeys.add('defFlat');

  const wantsCrit = priorityKeys.has('critRate') || priorityKeys.has('critDmg');
  const variableSlotKeys = new Set(gameMeta.slots.map((s) => s.key));
  const maxPieceLevel = character.game === 'genshin' ? 20 : 15;

  const distMap = new Map();
  let totalRollsAll = 0;
  let totalUsefulRolls = 0;
  let totalEffectiveRolls = 0;
  let totalCritValue = 0;

  const analyzedPieces = pieces.map((piece) => {
    const isVarSlot = variableSlotKeys.has(piece.slotKey);
    const recMains = isVarSlot ? guide.mainStats?.[piece.slotKey] || [] : [];
    const mainLabel = piece.mainStat?.label || '';

    let mainStatus = 'fixed';
    if (isVarSlot && recMains.length) {
      const mIdx = recMains.findIndex((r) => fuzzyMatch(mainLabel, r));
      mainStatus = mIdx === 0 ? 'optimal' : mIdx > 0 ? 'valid' : 'off';
    }

    let pieceTotalRolls = 0;
    let pieceUsefulRolls = 0;
    let pieceEffective = 0;
    let pieceCv = 0;
    const wastedLabels = [];

    const subs = (piece.substats || []).map((sub) => {
      const rolls = Math.max(1, Number(sub.rolls || 1));
      const val = Number(sub.value || 0);
      const tier = priorityKeys.has(sub.key)
        ? 'priority'
        : minorKeys.has(sub.key)
          ? 'minor'
          : 'dead';
      const weight =
        tier === 'priority' ? 1.0 : tier === 'minor' ? (explicitFlatKeys.has(sub.key) ? 0.72 : 0.45) : 0;

      pieceTotalRolls += rolls;
      totalRollsAll += rolls;
      if (tier === 'priority' || (tier === 'minor' && explicitFlatKeys.has(sub.key))) {
        pieceUsefulRolls += rolls;
        totalUsefulRolls += rolls;
      } else if (tier === 'dead') {
        wastedLabels.push(sub.label);
      }
      pieceEffective += rolls * weight;
      totalEffectiveRolls += rolls * weight;

      if (sub.key === 'critRate') pieceCv += val * 2;
      if (sub.key === 'critDmg') pieceCv += val;

      // Aggregate global substat distribution
      if (!distMap.has(sub.key)) {
        distMap.set(sub.key, {
          key: sub.key,
          label: sub.label,
          unit: sub.unit || '',
          rolls: 0,
          totalValue: 0,
          tier
        });
      }
      const d = distMap.get(sub.key);
      d.rolls += rolls;
      d.totalValue = round1(d.totalValue + val);

      return { ...sub, rolls, tier };
    });

    totalCritValue += pieceCv;

    // Score piece (0..100) calibrated by how many priority substats can actually roll on this slot
    // (e.g. HP% Sands/Goblet/Circlet cannot roll HP% substat; pure Anomaly units only want AP + ATK%)
    const mainMatchesKey = SUBSTAT_KEY_MATCHERS.find((m) => m.rx.test(mainLabel))?.key || '';
    const availablePrioCount = [...priorityKeys].filter((k) => k !== mainMatchesKey).length;
    const idealEffective =
      availablePrioCount <= 1
        ? 2.6
        : availablePrioCount === 2
          ? isVarSlot
            ? 3.8
            : 4.6
          : availablePrioCount === 3
            ? isVarSlot
              ? 5.0
              : 5.8
            : isVarSlot
              ? 5.6
              : 6.4;
    let subScore = Math.min(100, (pieceEffective / idealEffective) * 96);
    if (pieceEffective >= idealEffective + 0.8) subScore = Math.min(102, subScore + 4);

    // Main stat & level adjustments
    let pieceScore = subScore;
    if (mainStatus === 'valid') pieceScore = Math.max(0, pieceScore - 4);
    else if (mainStatus === 'off') pieceScore = Math.min(48, pieceScore * 0.55);

    const isUnderleveled = Number(piece.level || 0) < maxPieceLevel;
    if (isUnderleveled) pieceScore = Math.max(0, pieceScore - 12);

    pieceScore = round1(Math.min(100, Math.max(0, pieceScore)));
    const rank = scoreToRank(pieceScore);

    let advice = '';
    if (mainStatus === 'off') {
      advice = `Off-meta main stat (${mainLabel}): farm ${recMains.slice(0, 2).join(' or ')} instead.`;
    } else if (isUnderleveled) {
      advice = `Level this piece to +${maxPieceLevel} (currently +${piece.level}).`;
    } else if (pieceScore < 72) {
      const deadStr = wastedLabels.length ? ` (${wastedLabels.slice(0, 2).join(', ')} wasted)` : '';
      advice = `Upgrade priority: only ${pieceUsefulRolls}/${pieceTotalRolls} priority rolls${deadStr}.`;
    } else if (pieceScore < 84) {
      advice = `Solid piece (${pieceUsefulRolls}/${pieceTotalRolls} priority rolls); room for higher substat rolls.`;
    }

    return {
      ...piece,
      mainStatus,
      recMains,
      substats: subs,
      totalRolls: pieceTotalRolls,
      usefulRolls: pieceUsefulRolls,
      effectiveRolls: round1(pieceEffective),
      cv: round1(pieceCv),
      score: pieceScore,
      rank,
      advice
    };
  });

  // Sort distribution: priority first, then minor, then dead; within each tier by rolls descending
  const tierOrder = { priority: 0, minor: 1, dead: 2 };
  const distribution = [...distMap.values()]
    .map((d) => ({
      ...d,
      sharePct: totalRollsAll > 0 ? Math.round((d.rolls / totalRollsAll) * 100) : 0
    }))
    .sort((a, b) => (tierOrder[a.tier] - tierOrder[b.tier]) || (b.rolls - a.rolls));

  const avgScore = analyzedPieces.length
    ? round1(analyzedPieces.reduce((sum, p) => sum + p.score, 0) / analyzedPieces.length)
    : 0;
  const avgRank = scoreToRank(avgScore);

  // Identify weakest pieces to upgrade first (up to 2 pieces below SS / 84)
  const upgradePriorities = [...analyzedPieces]
    .sort((a, b) => a.score - b.score)
    .filter((p) => p.score < 86 || p.mainStatus === 'off')
    .slice(0, 2);

  const weakestSlotKeys = new Set(upgradePriorities.map((p) => p.slotKey));

  return {
    pieces: analyzedPieces.map((p) => ({ ...p, isUpgradeTarget: weakestSlotKeys.has(p.slotKey) })),
    distribution,
    summary: {
      pieceCount: analyzedPieces.length,
      totalRolls: totalRollsAll,
      usefulRolls: totalUsefulRolls,
      usefulPct: totalRollsAll > 0 ? Math.round((totalUsefulRolls / totalRollsAll) * 100) : 0,
      effectiveRolls: round1(totalEffectiveRolls),
      totalCv: wantsCrit ? round1(totalCritValue) : null,
      wantsCrit,
      avgScore,
      avgRank
    },
    upgradePriorities
  };
}
