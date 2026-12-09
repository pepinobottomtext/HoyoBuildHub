/**
 * Official Genshin Impact Helper Team Build Sync
 * Source: https://github.com/genshin-impact-helper-team/genshin-builds
 * Live site: https://genshin-impact-helper-team.github.io/genshin-builds/en/
 *
 * Downloads the repository archive once (immune to GitHub REST API 60/hr rate limits)
 * and extracts ALL 129 characters, ALL build roles (altBuilds), conditional weapons/sets,
 * mechanic tips, and every section/item note verbatim from the official repo.
 *
 * Strictly derives statTargets ONLY from stats unconditionally recommended on the site.
 * Never invents generic ATK/CRIT targets for characters that do not need them.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const USER_AGENT = 'HoYoBuildHub/1.0 (+gi-helper-sync)';
const TARBALL_URL =
  'https://codeload.github.com/genshin-impact-helper-team/genshin-builds/tar.gz/refs/heads/main';
const SITE_BASE = 'https://genshin-impact-helper-team.github.io/genshin-builds/en';

function normKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function titleFromSlug(slug) {
  return String(slug || '')
    .replaceAll('-', ' ')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function readJsonOrNull(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function resolveTag(kind, rawSlug, dicts) {
  const [slugPart, customLabel] = String(rawSlug || '').split('|');
  if (customLabel && customLabel.trim()) return customLabel.trim();
  const slug = slugPart.trim();
  const k = kind === 'abillity' ? 'ability' : kind;
  if (k === 'note') return dicts.notes[slug] || titleFromSlug(slug);
  if (k === 'character') return dicts.characters[slug] || titleFromSlug(slug);
  if (k === 'weapon') return dicts.weapons[slug] || titleFromSlug(slug);
  if (k === 'set' || k === 'artifact' || k === 'artifact-set') {
    return dicts.artifacts[slug] || titleFromSlug(slug);
  }
  if (k === 'stat') return (dicts.stats[slug] || titleFromSlug(slug)).replace(/\bCrit\b/g, 'CRIT');
  if (k === 'ability') return dicts.abilities[slug] || titleFromSlug(slug);
  if (k === 'element') return dicts.elements[slug] || titleFromSlug(slug);
  return titleFromSlug(slug);
}

function cleanHelperMarkup(text, dicts) {
  if (!text) return '';
  let out = String(text);
  // 2 passes so [[note:...]] containing nested [[stat:...]] or [[weapon:...]] expands completely
  for (let pass = 0; pass < 2; pass++) {
    out = out.replace(/\[\[([a-zA-Z0-9_-]+):([^\]]+)\]\]/g, (_, kind, rawSlug) =>
      resolveTag(kind.toLowerCase(), rawSlug, dicts)
    );
    // Also catch bare [[slug]] typos in upstream repo (e.g. [[atk%]], [[primordial-jade-winged-spear]])
    out = out.replace(/\[\[([^\]:]+)\]\]/g, (_, rawSlug) => {
      const s = rawSlug.trim();
      return (
        dicts.stats[s] ||
        dicts.stats[s.toLowerCase()] ||
        dicts.weapons[s] ||
        dicts.artifacts[s] ||
        dicts.characters[s] ||
        dicts.abilities[s] ||
        dicts.elements[s] ||
        titleFromSlug(s)
      ).replace(/\bCrit\b/g, 'CRIT');
    });
  }
  return out
    // Unwrap custom rotation / inline tags like {rot:E > CA > 3(N5D)} -> E > CA > 3(N5D)
    .replace(/\{[a-zA-Z0-9_-]+:([^}]+)\}/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/\*\*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractNoteList(notesVal, dicts) {
  const out = [];
  if (!notesVal) return out;
  const arr = Array.isArray(notesVal) ? notesVal : [notesVal];
  for (const n of arr) {
    const raw = typeof n === 'string' ? n : n?.en || '';
    const cleaned = cleanHelperMarkup(raw, dicts);
    if (cleaned && !out.includes(cleaned)) out.push(cleaned);
  }
  return out;
}

/**
 * Returns true ONLY when the site note explicitly marks a stat as conditional/optional
 * (e.g., CRIT Rate only for Favonius, DEF% only for Peak Patrol Song, ER "can be ignored").
 */
function isConditionalOnlyNote(noteText) {
  const s = String(noteText || '').toLowerCase();
  if (!s) return false;
  return (
    s.includes('only recommended if') ||
    s.includes('only when using') ||
    s.includes('only prioritized when') ||
    s.includes('only used in') ||
    s.includes('typically only used') ||
    s.includes('only an option if') ||
    s.includes('only desirable in') ||
    s.includes('only useful in') ||
    s.includes('should only be considered if') ||
    s.includes('only necessary if') ||
    s.includes('only if needed') ||
    s.includes('only use this if') ||
    s.includes('can be considered on the circlet if') ||
    s.includes('good option on the circlet if') ||
    s.includes('can be ignored') ||
    s.includes('can ignore') ||
    s.includes('should not be prioritized') ||
    s.includes('safe to ignore') ||
    s.includes('not recommended to build')
  );
}

function expandStatSlugToLabels(rawSlug, dicts) {
  const str = String(rawSlug || '').trim();
  if (!str) return [];
  if (str.includes('[[')) {
    return [cleanHelperMarkup(str, dicts)];
  }
  const s = str.toLowerCase();
  if (s === 'cr/cd' || s === 'crit-rate/crit-dmg') return ['CRIT Rate', 'CRIT DMG'];
  if (s === 'cr') return ['CRIT Rate'];
  if (s === 'cd') return ['CRIT DMG'];
  if (s === 'er') return ['Energy Recharge%'];
  if (s === 'em') return ['Elemental Mastery'];
  if (s === 'hb' || s === 'healing-bonus') return ['Healing Bonus%'];
  if (s === 'hp%') return ['HP%'];
  if (s === 'hp') return ['Flat HP'];
  if (s === 'atk%') return ['ATK%'];
  if (s === 'atk') return ['Flat ATK'];
  if (s === 'def%') return ['DEF%'];
  if (s === 'def') return ['Flat DEF'];
  if (s.endsWith('-dmg')) {
    const el = s.slice(0, -4);
    return [`${dicts.elements[el] || titleFromSlug(el)} DMG%`];
  }
  const label = dicts.stats[s] || dicts.stats[str];
  if (label) {
    if (label === 'Energy Recharge') return ['Energy Recharge%'];
    if (label === 'Healing Bonus') return ['Healing Bonus%'];
    if (label === 'Crit Rate / Crit DMG') return ['CRIT Rate', 'CRIT DMG'];
    return [label.replace(/\bCrit\b/g, 'CRIT')];
  }
  return [titleFromSlug(str)];
}

function formatSubstatLabel(rawSlug, dicts) {
  const str = String(rawSlug || '').trim();
  if (!str) return '';
  if (str.includes('[[')) return cleanHelperMarkup(str, dicts);
  const s = str.toLowerCase();
  if (s === 'cr/cd' || s === 'crit-rate/crit-dmg') return 'CRIT Rate / CRIT DMG';
  if (s === 'cr') return 'CRIT Rate';
  if (s === 'cd') return 'CRIT DMG';
  if (s === 'er') return 'Energy Recharge';
  if (s === 'em') return 'Elemental Mastery';
  return (dicts.stats[s] || dicts.stats[str] || titleFromSlug(str)).replace(/\bCrit\b/g, 'CRIT');
}

function formatArtifactItem(item, dicts) {
  if (!item) return '';
  if (typeof item === 'string') return dicts.artifacts[item] || titleFromSlug(item);
  const name = dicts.artifacts[item.name] || titleFromSlug(item.name);
  const pieces = item.pieces ? ` (${item.pieces}pc)` : '';
  return `${name}${pieces}`;
}

function collectArtifactGroupNotes(grp, items, dicts) {
  const parts = [];
  const push = (raw) => {
    const c = cleanHelperMarkup(raw, dicts);
    if (c && !parts.includes(c)) parts.push(c);
  };
  if (grp?.note?.en) push(grp.note.en);
  if (grp?.notes?.en) push(grp.notes.en);
  for (const it of items || []) {
    if (typeof it === 'object' && it) {
      if (it.note?.en) push(it.note.en);
      if (it.notes?.en) push(it.notes.en);
    }
  }
  return parts.join(' ');
}

function formatArtifactGroup(grp, dicts) {
  if (!grp) return null;
  if (Array.isArray(grp.choices) && grp.choices.length) {
    const choiceLabels = grp.choices
      .map((c) => (c?.items || []).map((it) => formatArtifactItem(it, dicts)).filter(Boolean).join(' + '))
      .filter(Boolean);
    const allItems = grp.choices.flatMap((c) => c?.items || []);
    const note = collectArtifactGroupNotes(grp, allItems, dicts);
    return {
      label: choiceLabels.join(' / '),
      note
    };
  }
  const items = grp.items || [];
  if (!items.length) return null;
  const note = collectArtifactGroupNotes(grp, items, dicts);
  if (grp.choose && items.length > 2) {
    const opts = items.map((it) => formatArtifactItem(it, dicts)).filter(Boolean);
    return {
      label: `Choose 2pc + 2pc: ${opts.join(' / ')}`,
      note
    };
  }
  const label = items.map((it) => formatArtifactItem(it, dicts)).filter(Boolean).join(' + ');
  return label ? { label, note } : null;
}

function findMatchingStatNote(statRegex, _mainStatDetails, substats) {
  // Only pull general substat-level notes (e.g. ER requirement, Nilou 74444 HP cap).
  // Slot-specific main-stat notes (e.g. "generalist pick for the goblet") stay in Main Stats by Slot.
  for (const x of substats || []) {
    if (!x.conditional && x.note && statRegex.test(x.label)) {
      return x.note;
    }
  }
  return '';
}

/**
 * Strictly derives stat targets ONLY from the stats explicitly recommended unconditionally
 * by the character's official Helper Team build. Never invents ATK or CRIT for supports/shielders/healers!
 */
function deriveStrictStatTargets(mainStatDetails, substats, sets, roleName) {
  const roleLow = String(roleName || '').toLowerCase();
  const topSet = (sets?.[0]?.name || '').toLowerCase();
  const isPureSupport =
    roleLow.includes('shield') ||
    roleLow.includes('heal') ||
    (roleLow.includes('support') && !roleLow.includes('dps') && !roleLow.includes('burst'));

  const uncondSands = (mainStatDetails.sands || []).filter((x) => !x.conditional);
  const uncondGoblet = (mainStatDetails.goblet || []).filter((x) => !x.conditional);
  const uncondCirclet = (mainStatDetails.circlet || []).filter((x) => !x.conditional);
  const uncondMain = [...uncondSands, ...uncondGoblet, ...uncondCirclet];
  const uncondSub = (substats || []).filter((x) => !x.conditional);

  const hasIn = (list, rx) => list.some((x) => rx.test(x.label));

  // Detect strictly which stats this build actually prioritizes unconditionally
  const hpInMain = hasIn(uncondMain, /\bhp%/i);
  const defInMain = hasIn(uncondMain, /\bdef%/i);
  const atkInMain = hasIn(uncondMain, /\batk%/i);
  const emInMain = hasIn(uncondMain, /elemental mastery/i);

  const wantsHp = hpInMain || hasIn(uncondSub, /\bhp%?/i);
  const wantsDef = defInMain || hasIn(uncondSub, /\bdef%?/i);
  const wantsAtk = atkInMain || hasIn(uncondSub, /\batk%?/i);
  const wantsEm = emInMain || hasIn(uncondSub, /elemental mastery/i);
  const wantsCritRate = hasIn(uncondCirclet, /crit rate/i) || hasIn(uncondSub, /crit rate/i);
  const wantsCritDmg = hasIn(uncondCirclet, /crit dmg/i) || hasIn(uncondSub, /crit dmg/i);
  const wantsEr = hasIn(uncondSands, /energy recharge/i) || hasIn(uncondSub, /energy recharge/i);

  const targets = [];

  if (wantsHp) {
    const tripleHp =
      hasIn(uncondSands, /\bhp%/i) &&
      hasIn(uncondGoblet, /\bhp%/i) &&
      hasIn(uncondCirclet, /\bhp%|healing/i);
    const siteNote = findMatchingStatNote(/\bhp%?/i, mainStatDetails, substats);
    const hpTarget = {
      key: 'hp',
      label: 'HP',
      unit: '',
      min: tripleHp ? 38000 : hpInMain ? 28000 : 20000,
      ideal: tripleHp ? 48000 : hpInMain ? 36000 : 25000,
      weight: tripleHp ? 2.0 : hpInMain ? 1.5 : 0.8
    };
    if (siteNote) hpTarget.note = siteNote;
    targets.push(hpTarget);
  }

  if (wantsDef) {
    const pureDef = hasIn(uncondSands, /\bdef%/i) && hasIn(uncondGoblet, /\bdef%/i);
    const siteNote = findMatchingStatNote(/\bdef%?/i, mainStatDetails, substats);
    const defTarget = {
      key: 'def',
      label: 'DEF',
      unit: '',
      min: pureDef ? 2500 : defInMain ? 2000 : 1300,
      ideal: pureDef ? 3200 : defInMain ? 2600 : 1700,
      weight: pureDef ? 1.9 : defInMain ? 1.5 : 0.8
    };
    if (siteNote) defTarget.note = siteNote;
    targets.push(defTarget);
  }

  if (wantsAtk && !(isPureSupport && (wantsHp || wantsDef) && !hasIn(uncondSands, /\batk%/i))) {
    const atkScaler =
      hasIn(uncondSands, /\batk%/i) &&
      hasIn(uncondGoblet, /\batk%/i) &&
      hasIn(uncondCirclet, /\batk%/i);
    const secondaryAtkOnly = !atkInMain && (defInMain || hpInMain || emInMain);
    const siteNote = findMatchingStatNote(/\batk%?/i, mainStatDetails, substats);
    const atkTarget = {
      key: 'atk',
      label: 'ATK',
      unit: '',
      min: atkScaler ? 2600 : secondaryAtkOnly ? 1350 : 1850,
      ideal: atkScaler ? 3200 : secondaryAtkOnly ? 1650 : 2250,
      weight: atkScaler ? 1.8 : secondaryAtkOnly ? 0.7 : 1.2
    };
    if (siteNote) atkTarget.note = siteNote;
    targets.push(atkTarget);
  }

  if (wantsEm) {
    const fullEm =
      hasIn(uncondSands, /elemental mastery/i) &&
      hasIn(uncondGoblet, /elemental mastery/i);
    const siteNote = findMatchingStatNote(/elemental mastery/i, mainStatDetails, substats);
    const emTarget = {
      key: 'em',
      label: 'Elemental Mastery',
      unit: '',
      min: fullEm ? 750 : emInMain ? 250 : 120,
      ideal: fullEm ? 950 : emInMain ? 400 : 250,
      weight: fullEm ? 1.9 : emInMain ? 1.3 : 1.0
    };
    if (siteNote) emTarget.note = siteNote;
    targets.push(emTarget);
  }

  if (wantsCritRate) {
    const critRateOnlyUtility = !wantsCritDmg;
    const usesMH = topSet.includes('marechaussee hunter');
    const usesObsidian = topSet.includes('obsidian codex');
    const usesBlizzard = topSet.includes('blizzard strayer');
    const siteNote = findMatchingStatNote(/crit rate/i, mainStatDetails, substats);

    if (critRateOnlyUtility) {
      targets.push({
        key: 'critRate',
        label: 'CRIT Rate',
        unit: '%',
        min: 30,
        ideal: 45,
        weight: 0.9,
        note: siteNote || 'Utility CRIT Rate for consistent Favonius passive procs'
      });
    } else {
      const crIdeal = usesObsidian ? 60 : usesMH ? 64 : usesBlizzard ? 45 : 75;
      const crMin = Math.max(30, crIdeal - 14);
      const crTarget = {
        key: 'critRate',
        label: 'CRIT Rate',
        unit: '%',
        min: crMin,
        ideal: crIdeal,
        weight: 1.6
      };
      if (usesMH) {
        crTarget.overcapAt = 68;
        crTarget.overcapNote = '4pc Marechaussee Hunter adds +36% CRIT Rate: exceeding 64% on sheet overcaps!';
        crTarget.note = siteNote || '4pc Marechaussee Hunter gives +36% CRIT Rate (64% sheet cap)';
      } else if (usesObsidian) {
        crTarget.overcapAt = 64;
        crTarget.overcapNote = '4pc Obsidian Codex adds +40% CRIT Rate: exceeding 60% on sheet overcaps!';
        crTarget.note = siteNote || '4pc Obsidian Codex gives +40% CRIT Rate (60% sheet cap)';
      } else if (usesBlizzard) {
        crTarget.overcapAt = 55;
        crTarget.note = siteNote || '4pc Blizzard Strayer adds up to +40% CRIT Rate vs Frozen enemies';
      } else if (siteNote) {
        crTarget.note = siteNote;
      }
      targets.push(crTarget);
    }
  }

  if (wantsCritDmg) {
    const siteNote = findMatchingStatNote(/crit dmg/i, mainStatDetails, substats);
    const cdTarget = {
      key: 'critDmg',
      label: 'CRIT DMG',
      unit: '%',
      min: 145,
      ideal: 195,
      weight: 1.5
    };
    if (siteNote) cdTarget.note = siteNote;
    targets.push(cdTarget);
  }

  if (wantsEr) {
    const erSands = hasIn(uncondSands, /energy recharge/i);
    const highEr = erSands || roleLow.includes('high-energy') || roleLow.includes('high energy');
    const siteNote = findMatchingStatNote(/energy recharge/i, mainStatDetails, substats);
    targets.push({
      key: 'er',
      label: 'Energy Recharge',
      unit: '%',
      min: highEr ? 170 : 120,
      ideal: highEr ? 210 : 145,
      weight: highEr ? 1.5 : 0.9,
      note: siteNote || 'Prioritize until you can use your burst every rotation'
    });
  }

  return targets;
}

function parseSingleBuildFromDisk({ charRootDir, buildSlug, allSlugs, dicts, weaponRarityByNorm }) {
  const baseDir = path.join(charRootDir, buildSlug);
  const fallbackSlugs = allSlugs.filter((s) => s !== buildSlug);

  const readWithFallback = (filename) => {
    const direct = readJsonOrNull(path.join(baseDir, filename));
    if (direct) return direct;
    const rootFile = readJsonOrNull(path.join(charRootDir, filename));
    if (rootFile) return rootFile;
    for (const alt of fallbackSlugs) {
      const sib = readJsonOrNull(path.join(charRootDir, alt, filename));
      if (sib) return sib;
    }
    return null;
  };

  const bnData = readJsonOrNull(path.join(baseDir, 'build-notes.json'));
  const wData = readWithFallback('weapons.json');
  const aData = readWithFallback('artifacts-sets.json');
  const msData = readWithFallback('artifacts-mainstats.json');
  const ssData = readWithFallback('artifacts-substats.json');
  const tData = readWithFallback('talents.json');

  if (!wData && !aData && !msData) return null;

  // 1. Weapons + Conditional Weapons + Weapon Section Notes
  const weapons = [];
  const seenW = new Set();
  const weaponNotes = extractNoteList(wData?.notes, dicts);
  let rankIdx = 0;
  let hasFavoniusHint = false;

  for (const rankGroup of wData?.weapons || []) {
    for (const grpNote of extractNoteList(rankGroup?.notes, dicts)) {
      if (!weaponNotes.includes(grpNote)) weaponNotes.push(grpNote);
    }
    for (const item of rankGroup?.items || []) {
      const slug = typeof item === 'string' ? item : item?.name;
      if (!slug) continue;
      const wName = dicts.weapons[slug] || titleFromSlug(slug);
      if (seenW.has(wName)) continue;
      seenW.add(wName);
      if (wName.toLowerCase().includes('favonius')) hasFavoniusHint = true;
      const wRarity = weaponRarityByNorm.get(normKey(wName)) || 4;
      const ref = typeof item === 'object' && item?.refinement ? `R${item.refinement} · ` : '';
      const rawNote = typeof item === 'object' && item?.note?.en ? cleanHelperMarkup(item.note.en, dicts) : '';
      const isF2P = wRarity <= 4 && rankIdx > 0;
      const tier = rankIdx === 0 ? 'BiS' : isF2P ? 'F2P' : rankIdx <= 2 ? 'Great' : 'Good';
      weapons.push({
        name: wName,
        tier,
        note: rawNote ? `${ref}${rawNote}` : `${ref}${wRarity}★ · Rank #${rankIdx + 1}`
      });
      if (weapons.length >= 10) break;
    }
    rankIdx++;
    if (weapons.length >= 10) break;
  }

  const conditionalWeapons = [];
  for (const cw of wData?.conditional || []) {
    const slug = typeof cw === 'string' ? cw : cw?.name;
    if (!slug) continue;
    const wName = dicts.weapons[slug] || titleFromSlug(slug);
    if (wName.toLowerCase().includes('favonius')) hasFavoniusHint = true;
    const rawNote = typeof cw === 'object' && cw?.note?.en ? cleanHelperMarkup(cw.note.en, dicts) : '';
    conditionalWeapons.push({
      name: wName,
      tier: 'Cond',
      note: rawNote || 'Conditional / situational option'
    });
  }

  // 2. Artifact Sets + Conditional Sets + Artifact Section Notes
  const sets = [];
  const seenS = new Set();
  let setRank = 0;
  for (const rankGroup of aData?.artifact_sets || []) {
    for (const grp of rankGroup?.groups || []) {
      const formatted = formatArtifactGroup(grp, dicts);
      if (!formatted || !formatted.label || seenS.has(formatted.label)) continue;
      seenS.add(formatted.label);
      const tier = setRank === 0 ? 'BiS' : setRank === 1 ? 'Great' : 'Good';
      sets.push({
        name: formatted.label,
        tier,
        note: formatted.note || (setRank === 0 ? 'Top recommended set' : `Rank #${setRank + 1} option`)
      });
      if (sets.length >= 8) break;
    }
    setRank++;
    if (sets.length >= 8) break;
  }

  const conditionalSets = [];
  for (const cs of aData?.conditional || []) {
    if (Array.isArray(cs?.groups)) {
      for (const grp of cs.groups) {
        const formatted = formatArtifactGroup(grp, dicts);
        if (formatted?.label) {
          conditionalSets.push({
            name: formatted.label,
            tier: 'Cond',
            note: formatted.note || 'Conditional / situational set'
          });
        }
      }
    } else if (Array.isArray(cs?.items)) {
      const formatted = formatArtifactGroup(cs, dicts);
      if (formatted?.label) {
        conditionalSets.push({
          name: formatted.label,
          tier: 'Cond',
          note: formatted.note || 'Conditional / situational set'
        });
      }
    }
  }
  const artifactNotes = extractNoteList(aData?.notes, dicts);

  // 3. Main Stats (with per-item notes & conditional detection) + section notes
  const rawMs = msData?.main_stats || {};
  const parseSlot = (arr) => {
    const details = [];
    const seen = new Set();
    const pushOne = (slug, noteStr) => {
      if (!slug) return;
      const cleanedNote = cleanHelperMarkup(noteStr, dicts);
      const conditional = isConditionalOnlyNote(cleanedNote);
      if (cleanedNote.toLowerCase().includes('favonius')) hasFavoniusHint = true;
      for (const lbl of expandStatSlugToLabels(slug, dicts)) {
        if (seen.has(lbl)) continue;
        seen.add(lbl);
        details.push({ label: lbl, note: cleanedNote, conditional });
      }
    };
    for (const it of arr || []) {
      if (typeof it === 'string') {
        pushOne(it, '');
      } else if (Array.isArray(it?.items)) {
        const grpNote = it?.note?.en || '';
        for (const sub of it.items) {
          if (typeof sub === 'string') pushOne(sub, grpNote);
          else pushOne(sub?.name, sub?.note?.en || grpNote);
        }
      } else if (it?.name) {
        pushOne(it.name, it?.note?.en || '');
      }
    }
    return details;
  };

  const mainStatDetails = {
    sands: parseSlot(rawMs.sands),
    goblet: parseSlot(rawMs.goblet),
    circlet: parseSlot(rawMs.circlet)
  };
  const mainStats = {
    sands: mainStatDetails.sands.map((x) => x.label),
    goblet: mainStatDetails.goblet.map((x) => x.label),
    circlet: mainStatDetails.circlet.map((x) => x.label)
  };
  const mainStatNotes = extractNoteList(msData?.notes, dicts);

  // 4. Substats Priority (preserving exact per-stat notes & conditional flags) + section notes
  const substats = [];
  const seenSub = new Set();
  const pushSub = (slug, noteStr) => {
    if (!slug) return;
    const lbl = formatSubstatLabel(slug, dicts);
    if (!lbl || seenSub.has(lbl)) return;
    seenSub.add(lbl);
    const cleanedNote = cleanHelperMarkup(noteStr, dicts);
    const conditional = isConditionalOnlyNote(cleanedNote);
    if (cleanedNote.toLowerCase().includes('favonius')) hasFavoniusHint = true;
    substats.push({ label: lbl, note: cleanedNote, conditional });
  };
  for (const ss of ssData?.substats_priority || []) {
    if (typeof ss === 'string') {
      pushSub(ss, '');
    } else if (Array.isArray(ss?.items)) {
      const grpNote = ss?.note?.en || '';
      for (const sub of ss.items) {
        if (typeof sub === 'string') pushSub(sub, grpNote);
        else pushSub(sub?.name, sub?.note?.en || grpNote);
      }
    } else if (ss?.name) {
      pushSub(ss.name, ss?.note?.en || '');
    }
  }
  const substatNotes = extractNoteList(ssData?.notes, dicts);

  // 5. Talent Priority (preserving notes & approx equal priority) + section notes
  const skillPriority = [];
  const seenTal = new Set();
  for (const tg of tData?.talents || []) {
    const grpNote = tg?.note?.en ? cleanHelperMarkup(tg.note.en, dicts) : '';
    const isApprox = Boolean(tg?.approx);
    for (const ti of tg?.items || []) {
      const slug = typeof ti === 'string' ? ti : ti?.name;
      if (!slug) continue;
      const lbl = dicts.abilities[slug] || titleFromSlug(slug);
      if (seenTal.has(lbl)) continue;
      seenTal.add(lbl);
      const itemNote = typeof ti === 'object' && ti?.note?.en ? cleanHelperMarkup(ti.note.en, dicts) : grpNote;
      if (itemNote || isApprox) {
        skillPriority.push({ label: lbl, note: itemNote, approx: isApprox });
      } else {
        skillPriority.push(lbl);
      }
    }
  }
  const talentNotes = extractNoteList(tData?.notes, dicts);

  // 6. Overview Build Notes + Mechanic Tips
  const overviewNotes = extractNoteList(bnData?.notes, dicts);
  const tips = [];
  for (const tip of bnData?.tips || []) {
    const title = cleanHelperMarkup(tip?.title?.en || '', dicts);
    const content = cleanHelperMarkup(tip?.content?.en || '', dicts);
    if (title || content) tips.push({ title: title || 'Tip', content });
  }

  const roleName = cleanHelperMarkup(bnData?.name?.en || titleFromSlug(buildSlug), dicts);
  const statTargets = deriveStrictStatTargets(mainStatDetails, substats, sets, roleName);

  return {
    slug: buildSlug,
    roleName,
    isBest: Boolean(bnData?.best),
    lastUpdated: bnData?.last_updated || '',
    build: {
      weapons,
      conditionalWeapons,
      sets,
      conditionalSets,
      mainStats,
      mainStatDetails,
      substats,
      skillPriority: skillPriority.length ? skillPriority : ['Burst', 'Skill', 'Normal Attack'],
      statTargets,
      hasFavoniusHint,
      tips,
      notes: {
        overview: overviewNotes,
        weapons: weaponNotes,
        artifacts: artifactNotes,
        mainStats: mainStatNotes,
        substats: substatNotes,
        talents: talentNotes
      }
    }
  };
}

async function downloadAndExtractRepo() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hoyo-gi-helper-'));
  const tarPath = path.join(tmpDir, 'repo.tar.gz');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(TARBALL_URL, {
      headers: { 'User-Agent': USER_AGENT },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading genshin-builds archive`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(tarPath, buf);
  } finally {
    clearTimeout(timer);
  }

  await execFileAsync('tar', ['-xzf', tarPath, '-C', tmpDir], { timeout: 15000 });
  const entries = fs.readdirSync(tmpDir, { withFileTypes: true });
  const repoDirEntry = entries.find((e) => e.isDirectory() && e.name.startsWith('genshin-builds'));
  if (!repoDirEntry) throw new Error('Extracted genshin-builds directory not found');
  return { tmpDir, repoDir: path.join(tmpDir, repoDirEntry.name) };
}

/**
 * Fetches ALL official Genshin Impact Helper Team builds (including ALL alternate roles,
 * conditional weapons/sets, mechanic tips, and every official note!).
 * Returns Map<normCharName, { roleName, build, altBuilds, guideUrl, source }>
 */
export async function fetchGenshinHelperTeamBuilds(giWeaponsList) {
  const { tmpDir, repoDir } = await downloadAndExtractRepo();
  try {
    const i18nDir = path.join(repoDir, 'src', 'i18n', 'en');
    const dicts = {
      weapons: readJsonOrNull(path.join(i18nDir, 'weapons.json')) || {},
      artifacts: readJsonOrNull(path.join(i18nDir, 'artifact-sets.json')) || {},
      characters: readJsonOrNull(path.join(i18nDir, 'characters.json')) || {},
      stats: readJsonOrNull(path.join(i18nDir, 'stats.json')) || {},
      abilities: readJsonOrNull(path.join(i18nDir, 'abilities.json')) || {},
      elements: readJsonOrNull(path.join(i18nDir, 'elements.json')) || {},
      notes: readJsonOrNull(path.join(i18nDir, 'notes.json')) || {}
    };

    const weaponRarityByNorm = new Map();
    for (const w of giWeaponsList || []) {
      weaponRarityByNorm.set(normKey(w.name), w.rarity || 4);
    }

    const contentDir = path.join(repoDir, 'src', 'content');
    const map = new Map();

    for (const elEntry of fs.readdirSync(contentDir, { withFileTypes: true })) {
      if (!elEntry.isDirectory() || elEntry.name === 'site') continue;
      const el = elEntry.name;
      const elDir = path.join(contentDir, el);

      for (const rarEntry of fs.readdirSync(elDir, { withFileTypes: true })) {
        if (!rarEntry.isDirectory() || !/^\d$/.test(rarEntry.name)) continue;
        const rarity = rarEntry.name;
        const rarDir = path.join(elDir, rarity);

        for (const charEntry of fs.readdirSync(rarDir, { withFileTypes: true })) {
          if (!charEntry.isDirectory()) continue;
          const charSlug = charEntry.name;
          const charRootDir = path.join(rarDir, charSlug);

          const buildSlugs = fs
            .readdirSync(charRootDir, { withFileTypes: true })
            .filter((d) => d.isDirectory())
            .map((d) => d.name);

          if (!buildSlugs.length) continue;

          const parsedBuilds = buildSlugs
            .map((buildSlug) =>
              parseSingleBuildFromDisk({
                charRootDir,
                buildSlug,
                allSlugs: buildSlugs,
                dicts,
                weaponRarityByNorm
              })
            )
            .filter(Boolean);

          if (!parsedBuilds.length) continue;

          parsedBuilds.sort((a, b) => (b.isBest ? 1 : 0) - (a.isBest ? 1 : 0));
          const primary = parsedBuilds[0];

          const displayName =
            charSlug === 'traveler'
              ? `Traveler (${titleFromSlug(el)})`
              : dicts.characters[charSlug] || titleFromSlug(charSlug);

          const item = {
            key: normKey(displayName),
            slugKey: normKey(charSlug === 'traveler' ? `traveler${el}` : charSlug),
            displayName,
            roleName: primary.roleName,
            guideUrl: `${SITE_BASE}/${el}/${rarity}/${charSlug}/`,
            source: 'Genshin Impact Helper Team',
            build: primary.build,
            altBuilds: parsedBuilds.map((pb) => ({
              slug: pb.slug,
              roleName: pb.roleName,
              isBest: pb.isBest,
              lastUpdated: pb.lastUpdated,
              build: pb.build
            }))
          };

          map.set(item.key, item);
          map.set(item.slugKey, item);
        }
      }
    }

    return map;
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup failure
    }
  }
}
