/** Relics / Drive Discs / Artifacts tab: gear pieces and substat roll map. */
import { evaluatePieces, GAME_META } from '/shared/scoring.js';
import { renderModalBody, renderModalHeader, renderRoleSwitcherHtml } from './character_view.js';
import { eqTipAttrs, renderPieceSlotThumbHtml, renderSetThumbHtml } from './equipment_icons.js';
import { markDraftSaved, renderAll } from './navigation.js';
import { state } from './state.js';
import {
  $,
  $$,
  api,
  esc,
  formatDecimalValue,
  gradeColor,
  icon,
  parseDecimalInput,
  showToast
} from './ui_helpers.js';

export const PIECE_SCHEMA = {
  genshin: {
    maxLevel: 20,
    slots: [
      { key: 'flower', label: 'Flower', fixedMain: { label: 'HP', value: 4780, unit: '' } },
      { key: 'plume', label: 'Plume', fixedMain: { label: 'ATK', value: 311, unit: '' } },
      { key: 'sands', label: 'Sands', mains: ['ATK%', 'HP%', 'DEF%', 'Elemental Mastery', 'Energy Recharge%'] },
      { key: 'goblet', label: 'Goblet', mains: ['Pyro DMG%', 'Hydro DMG%', 'Electro DMG%', 'Cryo DMG%', 'Anemo DMG%', 'Geo DMG%', 'Dendro DMG%', 'Physical DMG%', 'ATK%', 'HP%', 'DEF%', 'Elemental Mastery'] },
      { key: 'circlet', label: 'Circlet', mains: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'HP%', 'DEF%', 'Elemental Mastery', 'Healing Bonus%'] }
    ],
    substats: [
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'atkPct', label: 'ATK%', unit: '%' },
      { key: 'hpPct', label: 'HP%', unit: '%' },
      { key: 'defPct', label: 'DEF%', unit: '%' },
      { key: 'er', label: 'Energy Recharge', unit: '%' },
      { key: 'em', label: 'Elemental Mastery', unit: '' },
      { key: 'atkFlat', label: 'Flat ATK', unit: '' },
      { key: 'hpFlat', label: 'Flat HP', unit: '' },
      { key: 'defFlat', label: 'Flat DEF', unit: '' }
    ]
  },
  hsr: {
    maxLevel: 15,
    slots: [
      { key: 'head', label: 'Head', fixedMain: { label: 'HP', value: 705.6, unit: '' } },
      { key: 'hands', label: 'Hands', fixedMain: { label: 'ATK', value: 352.8, unit: '' } },
      { key: 'body', label: 'Body', mains: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'HP%', 'DEF%', 'Effect Hit Rate%', 'Outgoing Healing%'] },
      { key: 'feet', label: 'Feet', mains: ['SPD', 'ATK%', 'HP%', 'DEF%'] },
      { key: 'sphere', label: 'Planar Sphere', mains: ['Physical DMG%', 'Fire DMG%', 'Ice DMG%', 'Lightning DMG%', 'Wind DMG%', 'Quantum DMG%', 'Imaginary DMG%', 'ATK%', 'HP%', 'DEF%'] },
      { key: 'rope', label: 'Link Rope', mains: ['Energy Regen Rate%', 'Break Effect%', 'ATK%', 'HP%', 'DEF%'] }
    ],
    substats: [
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'spd', label: 'SPD', unit: '' },
      { key: 'atkPct', label: 'ATK%', unit: '%' },
      { key: 'hpPct', label: 'HP%', unit: '%' },
      { key: 'defPct', label: 'DEF%', unit: '%' },
      { key: 'breakEffect', label: 'Break Effect', unit: '%' },
      { key: 'effectHitRate', label: 'Effect Hit Rate', unit: '%' },
      { key: 'effectRes', label: 'Effect RES', unit: '%' },
      { key: 'atkFlat', label: 'Flat ATK', unit: '' },
      { key: 'hpFlat', label: 'Flat HP', unit: '' },
      { key: 'defFlat', label: 'Flat DEF', unit: '' }
    ]
  },
  zzz: {
    maxLevel: 15,
    slots: [
      { key: 'disc1', label: 'Disc 1', fixedMain: { label: 'HP', value: 2200, unit: '' } },
      { key: 'disc2', label: 'Disc 2', fixedMain: { label: 'ATK', value: 316, unit: '' } },
      { key: 'disc3', label: 'Disc 3', fixedMain: { label: 'DEF', value: 184, unit: '' } },
      { key: 'disc4', label: 'Disc 4', mains: ['CRIT Rate%', 'CRIT DMG%', 'Anomaly Proficiency', 'ATK%', 'HP%', 'DEF%'] },
      { key: 'disc5', label: 'Disc 5', mains: ['Physical DMG%', 'Fire DMG%', 'Ice DMG%', 'Electric DMG%', 'Ether DMG%', 'Wind DMG%', 'PEN Ratio%', 'ATK%', 'HP%', 'DEF%'] },
      { key: 'disc6', label: 'Disc 6', mains: ['ATK%', 'HP%', 'DEF%', 'Impact%', 'Anomaly Mastery%', 'Energy Regen%'] }
    ],
    substats: [
      { key: 'critRate', label: 'CRIT Rate', unit: '%' },
      { key: 'critDmg', label: 'CRIT DMG', unit: '%' },
      { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '' },
      { key: 'atkPct', label: 'ATK%', unit: '%' },
      { key: 'hpPct', label: 'HP%', unit: '%' },
      { key: 'defPct', label: 'DEF%', unit: '%' },
      { key: 'penFlat', label: 'PEN', unit: '' },
      { key: 'atkFlat', label: 'Flat ATK', unit: '' },
      { key: 'hpFlat', label: 'Flat HP', unit: '' },
      { key: 'defFlat', label: 'Flat DEF', unit: '' }
    ]
  }
};

function createDefaultPieces(ch) {
  const schema = PIECE_SCHEMA[ch.game] || PIECE_SCHEMA.genshin;
  const d = state.draftBuild || {};
  const b = ch.build || {};
  const cleanSet = (s) => String(s || '').replace(/\s*\(\d+pc\)$/i, '').trim();
  const defaultPri = cleanSet(d.primarySet || b.sets?.[0]?.name || '');
  const defaultSec = cleanSet(d.secondarySet || b.secondarySets?.[0]?.name || '') || defaultPri;

  // Pick up to 4 sensible default substats from schema
  const defaultSubs = schema.substats.slice(0, 4).map((s) => ({
    key: s.key,
    label: s.label,
    value: 0,
    unit: s.unit,
    rolls: 1
  }));

  return schema.slots.map((sl, idx) => {
    const isSecondarySetSlot =
      (ch.game === 'hsr' && (sl.key === 'sphere' || sl.key === 'rope')) ||
      (ch.game === 'zzz' && (sl.key === 'disc5' || sl.key === 'disc6'));
    const recMain = d.mainStats?.[sl.key] || b.mainStats?.[sl.key]?.[0] || sl.mains?.[0] || '';
    const mainIsPct = recMain.includes('%') || recMain === 'CRIT Rate' || recMain === 'CRIT DMG';
    return {
      slotKey: sl.key,
      slotLabel: sl.label,
      order: idx + 1,
      setName: isSecondarySetSlot ? defaultSec : defaultPri,
      level: schema.maxLevel,
      rarity: 5,
      mainStat: sl.fixedMain
        ? { ...sl.fixedMain }
        : { label: recMain, value: 0, unit: mainIsPct ? '%' : '' },
      substats: defaultSubs.map((x) => ({ ...x }))
    };
  });
}

function renderPiecesKpiHtml(pieceRes, gearWord) {
  if (!pieceRes) return '';
  const { summary, upgradePriorities } = pieceRes;
  const topUpgrade = upgradePriorities[0] || null;
  return `
    <div class="pieces-kpi-row">
      <div class="pieces-kpi">
        <div class="pieces-kpi-label">Priority Substat Rolls</div>
        <div class="pieces-kpi-val u-text-success">${summary.usefulRolls} / ${summary.totalRolls}</div>
        <div class="pieces-kpi-sub">${summary.usefulPct}% of all rolls hit needed stats</div>
      </div>
      ${summary.wantsCrit
        ? `<div class="pieces-kpi">
            <div class="pieces-kpi-label">Total Substat CRIT Value</div>
            <div class="pieces-kpi-val u-text-star">${summary.totalCv} CV</div>
            <div class="pieces-kpi-sub">2 × CRIT Rate + CRIT DMG across ${summary.pieceCount} pieces</div>
          </div>`
        : `<div class="pieces-kpi">
            <div class="pieces-kpi-label">Effective Weighted Rolls</div>
            <div class="pieces-kpi-val u-text-info">${summary.effectiveRolls}</div>
            <div class="pieces-kpi-sub">Scored strictly on this role's non-CRIT stats</div>
          </div>`
      }
      <div class="pieces-kpi">
        <div class="pieces-kpi-label">Average Piece Grade</div>
        <div class="pieces-kpi-val grade-color" style="--grade-c:${gradeColor(summary.avgRank.grade)}">${summary.avgRank.grade} (${summary.avgScore})</div>
        <div class="pieces-kpi-sub">Across ${summary.pieceCount} equipped ${esc(gearWord.toLowerCase())}</div>
      </div>
      <div class="pieces-kpi">
        <div class="pieces-kpi-label">Biggest Upgrade Slot</div>
        <div class="pieces-kpi-val grade-color" style="--grade-c:${topUpgrade ? 'var(--warning)' : 'var(--success)'}">
          ${topUpgrade ? esc(topUpgrade.slotLabel) : 'All Solid'}
        </div>
        <div class="pieces-kpi-sub">
          ${topUpgrade ? `${topUpgrade.rank.grade} (${topUpgrade.score}) · ${topUpgrade.usefulRolls}/${topUpgrade.totalRolls} priority rolls` : 'No weak piece detected'}
        </div>
      </div>
    </div>
  `;
}

export function buildPiecesTabHtml(ch) {
  const gearWord = ch.game === 'hsr' ? 'Relics & Planars' : ch.game === 'zzz' ? 'Drive Discs' : 'Artifacts';
  const draftPieces = state.draftBuild?.pieces || [];
  const savedPieces = state.userData.builds[ch.id]?.pieces || [];
  const activePieces = draftPieces.length ? draftPieces : savedPieces;

  if (!activePieces.length && !state.piecesEditMode) {
    return `
      ${renderRoleSwitcherHtml(ch)}
      <div class="empty-state">
        <strong>No individual ${esc(gearWord)} recorded for ${esc(ch.name)} yet.</strong><br/>
        You can enter your equipped pieces and substat rolls manually, or pull them automatically via <strong>UID Import (Enka.Network)</strong>.
        <div class="btn-row u-center-mt">
          <button type="button" class="btn btn-primary btn-sm" id="initManualPiecesBtn">
            + Add ${esc(gearWord)} & Rolls Manually
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-goto-enka="${esc(ch.game)}">
            <span>Open UID Import (${esc(GAME_META[ch.game].shortName)})</span> ${icon('arrow-right')}
          </button>
        </div>
      </div>
    `;
  }

  const evalTargetBuild = { ...(state.draftBuild || state.userData.builds[ch.id] || {}), pieces: activePieces };
  const pieceRes = evaluatePieces(ch, evalTargetBuild);

  // EDIT MODE
  if (state.piecesEditMode) {
    const schema = PIECE_SCHEMA[ch.game] || PIECE_SCHEMA.genshin;
    const eq = state.equipment?.[ch.game] || { primarySets: [], secondarySets: [] };
    const allSetNames = [
      ...new Set(
        [...(eq.primarySets || []), ...(eq.secondarySets || [])]
          .map((s) => s.baseName || String(s.name || '').replace(/\s*\(\d+pc\)$/i, '').trim())
          .filter(Boolean)
      )
    ];

    const editCardsHtml = activePieces.map((p, pIdx) => {
      const slotSchema = schema.slots.find((s) => s.key === p.slotKey) || {};
      const analyzed = pieceRes?.pieces?.[pIdx];
      const rankChip = analyzed
        ? `<span class="rank-chip grade-color" data-piece-rank="${pIdx}" style="--grade-c:${gradeColor(analyzed.rank.grade)}">${analyzed.rank.grade} · ${analyzed.score}</span>`
        : '';

      const mainControl = slotSchema.fixedMain
        ? `<div class="piece-edit-input u-dim-md">${esc(slotSchema.fixedMain.label)} (Fixed)</div>`
        : `
          <div class="piece-picker-wrap">
            <button type="button" class="piece-picker-btn" data-open-picker="main-${pIdx}">
              <span>${esc(p.mainStat?.label || 'Select Main Stat')}</span>
              <span class="u-dim">▾</span>
            </button>
            <div class="piece-picker-menu hidden" id="picker-main-${pIdx}">
              ${(slotSchema.mains || []).map((m) => `
                <button type="button" class="piece-picker-opt" data-pick-main="${pIdx}" data-val="${esc(m)}">${esc(m)}</button>
              `).join('')}
            </div>
          </div>
        `;

      const subRowsHtml = (p.substats || []).map((s, sIdx) => `
        <div class="piece-sub-edit-row">
          <div class="piece-picker-wrap">
            <button type="button" class="piece-picker-btn" data-open-picker="sub-${pIdx}-${sIdx}">
              <span>${esc(s.label || 'Pick Substat')}</span>
              <span class="u-dim">▾</span>
            </button>
            <div class="piece-picker-menu hidden" id="picker-sub-${pIdx}-${sIdx}">
              ${schema.substats.map((opt) => `
                <button type="button" class="piece-picker-opt" data-pick-sub="${pIdx}:${sIdx}" data-key="${esc(opt.key)}" data-label="${esc(opt.label)}" data-unit="${esc(opt.unit)}">${esc(opt.label)}${opt.unit ? ` (${opt.unit})` : ''}</button>
              `).join('')}
            </div>
          </div>
          <input type="text" inputmode="decimal" class="piece-edit-input" data-sub-val="${pIdx}:${sIdx}" value="${esc(formatDecimalValue(s.value ?? 0))}" placeholder="e.g. 12.4" title="Total substat value${s.unit ? ` (${s.unit})` : ''}" />
          <div class="roll-stepper" title="Number of rolls (1 = base roll, 2 = +1 upgrade, etc.)">
            <button type="button" class="roll-step-btn" data-roll-delta="${pIdx}:${sIdx}:-1">−</button>
            <span class="roll-step-val" data-roll-label="${pIdx}:${sIdx}">${Number(s.rolls || 1)}r</span>
            <button type="button" class="roll-step-btn" data-roll-delta="${pIdx}:${sIdx}:1">+</button>
          </div>
          <button type="button" class="piece-sub-del" data-del-sub="${pIdx}:${sIdx}" title="Remove substat">×</button>
        </div>
      `).join('');

      return `
        <div class="piece-card">
          <div class="piece-head">
            <div class="guide-item-lead u-align-center">
              ${renderPieceSlotThumbHtml(ch.game, p.setName, p.slotKey, 'lg')}
              <div class="piece-slot-line">
                <strong>${esc(p.slotLabel)}</strong>
                <span class="muted u-text-xs">Max +${schema.maxLevel}</span>
              </div>
            </div>
            ${rankChip}
          </div>

          <div class="piece-edit-top">
            <input type="text" class="piece-edit-input" list="dl-piece-sets" data-piece-set="${pIdx}" aria-label="Set name" value="${esc(p.setName || '')}" placeholder="Set name..." />
            <input type="number" min="0" max="${schema.maxLevel}" class="piece-edit-input" data-piece-lv="${pIdx}" value="${esc(p.level ?? schema.maxLevel)}" placeholder="e.g. ${schema.maxLevel}" title="Piece level (+0 to +${schema.maxLevel})" />
          </div>

          <div class="piece-edit-main">
            ${mainControl}
            <input type="text" inputmode="decimal" class="piece-edit-input" data-piece-mainval="${pIdx}" value="${esc(formatDecimalValue(p.mainStat?.value ?? 0))}" placeholder="e.g. 46.6" title="Main stat value" />
          </div>

          <div class="piece-sub-edit-list">${subRowsHtml}</div>

          ${(p.substats || []).length < 4
            ? `<button type="button" class="btn btn-secondary btn-sm u-self-start" data-add-sub="${pIdx}">+ Add Substat</button>`
            : ''
          }
        </div>
      `;
    }).join('');

    return `
      ${renderRoleSwitcherHtml(ch)}
      <div id="piecesEditorRoot">
        <div class="pieces-toolbar">
          <div>
            <strong>Manual ${esc(gearWord)} & Roll Editor</strong>
            <div class="muted u-fav-rank-sub">Adjust substats, values, and roll counts (1r = base roll, +1 per upgrade). Metrics update live.</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" id="savePiecesBtn">Save ${esc(gearWord)} to Build</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cancelPiecesEditBtn">Cancel</button>
          </div>
        </div>

        <div id="livePiecesKpi">${renderPiecesKpiHtml(pieceRes, gearWord)}</div>
        <datalist id="dl-piece-sets">${allSetNames.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
        <div class="pieces-grid">${editCardsHtml}</div>
      </div>
    `;
  }

  // OVERVIEW / ANALYTICS MODE
  const { summary, distribution, pieces, upgradePriorities } = pieceRes;
  const maxRolls = Math.max(1, ...distribution.map((d) => d.rolls));

  const renderDistRow = (d, isUnused = false) => {
    const barPct = Math.round((d.rolls / maxRolls) * 100);
    const tagLabel = d.tier === 'priority' ? 'Priority' : d.tier === 'minor' ? 'Minor' : 'Unused';
    return `
      <div class="dist-row${isUnused ? ' is-unused' : ''}">
        <div class="dist-row-head">
          <span class="dist-row-left">
            <strong>${esc(d.label)}</strong>
            <span class="badge sub-tag-${d.tier}">${tagLabel}</span>
          </span>
          <span class="dist-row-right">
            <strong>+${d.totalValue}${esc(d.unit)}</strong>
            <span class="muted"> · ${d.rolls} roll${d.rolls === 1 ? '' : 's'} (${d.sharePct}%)</span>
          </span>
        </div>
        <div class="dist-bar-track">
          <div class="dist-bar-fill tier-${d.tier} dyn-w" style="--pct:${barPct}%"></div>
        </div>
      </div>
    `;
  };

  const usefulDist = distribution.filter((d) => d.tier !== 'dead');
  const unusedDist = distribution.filter((d) => d.tier === 'dead');
  const unusedRolls = unusedDist.reduce((sum, d) => sum + Number(d.rolls || 0), 0);

  const unusedGroupHtml = unusedDist.length
    ? `
      <details class="dist-unused-details">
        <summary class="dist-unused-summary">
          <span>Other stats (${unusedDist.length}) · ${unusedRolls} wasted roll${unusedRolls === 1 ? '' : 's'}</span>
          <span class="dist-unused-caret" aria-hidden="true">▾</span>
        </summary>
        <div class="dist-unused-list">
          ${unusedDist.map((d) => renderDistRow(d, true)).join('')}
        </div>
      </details>
    `
    : '';

  const distRowsHtml = `${usefulDist.map((d) => renderDistRow(d, false)).join('')}${unusedGroupHtml}`;

  const upgradeListHtml = upgradePriorities.length
    ? `
      <ul class="suggestion-list u-m0">
        ${upgradePriorities.map((p) => `
          <li class="suggestion-item prio-${p.mainStatus === 'off' || p.score < 64 ? 'high' : 'medium'}">
            <strong>${esc(p.slotLabel)} (${p.rank.grade} · ${p.score})</strong> — ${esc(p.advice || `Only ${p.usefulRolls}/${p.totalRolls} priority rolls.`)}
          </li>
        `).join('')}
      </ul>
    `
    : `<div class="info-callout u-m0">Every equipped piece meets high endgame substat quality — no weak pieces detected!</div>`;

  const pieceCardsHtml = pieces.map((p) => {
    const mainBadge =
      p.mainStatus === 'optimal'
        ? `<span class="badge main-check-optimal">${icon('check')} <span>Optimal</span></span>`
        : p.mainStatus === 'valid'
          ? `<span class="badge main-check-valid">${icon('check')} <span>Valid</span></span>`
          : p.mainStatus === 'off'
            ? `<span class="badge main-check-off">${icon('x')} <span>Off-stat</span></span>`
            : `<span class="badge">Fixed Slot</span>`;

    const subsHtml = (p.substats || []).map((s) => `
      <li class="piece-sub-row tier-${s.tier}">
        <span class="piece-sub-left">
          <span class="sub-dot tier-${s.tier}"></span>
          <span>${esc(s.label)}</span>
        </span>
        <span class="piece-sub-right">
          <strong>+${s.value}${esc(s.unit)}</strong>
          <span class="roll-badge" title="${s.rolls} total roll(s)">${s.rolls}r</span>
        </span>
      </li>
    `).join('');

    return `
      <div class="piece-card ${p.isUpgradeTarget ? 'upgrade-target' : ''}">
        <div class="piece-head">
          <div class="guide-item-lead u-align-center" ${p.setName ? eqTipAttrs('set', ch.game, p.setName) : ''}>
            ${renderPieceSlotThumbHtml(ch.game, p.setName, p.slotKey, 'lg')}
            <div class="piece-head-left">
              <div class="piece-slot-line">
                <strong>${esc(p.slotLabel)}</strong>
                <span class="badge">+${p.level}</span>
                ${p.isUpgradeTarget ? `<span class="cond-badge">Upgrade Target</span>` : ''}
              </div>
              <div class="piece-set-name">${esc(p.setName)}</div>
            </div>
          </div>
          <span class="rank-chip grade-color" style="--grade-c:${gradeColor(p.rank.grade)}">${p.rank.grade} · ${p.score}</span>
        </div>

        <div class="piece-main-row">
          <span><strong>${esc(p.mainStat?.label || 'Main Stat')}</strong> · ${p.mainStat?.value ?? 0}${esc(p.mainStat?.unit || '')}</span>
          ${mainBadge}
        </div>

        <ul class="piece-subs">${subsHtml}</ul>

        <div class="piece-foot">
          <div class="piece-metrics">
            <span>Priority Rolls: <strong class="u-text-primary">${p.usefulRolls}/${p.totalRolls}</strong></span>
            ${summary.wantsCrit ? `<span>CRIT Value: <strong class="u-text-star">${p.cv} CV</strong></span>` : `<span>Effective: <strong class="u-text-primary">${p.effectiveRolls}</strong></span>`}
          </div>
          ${p.advice ? `<div class="piece-advice">${esc(p.advice)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  // Group equipped pieces by set name to display active 2pc/4pc set bonuses cleanly
  const setCountsMap = new Map();
  for (const p of pieces) {
    const sn = String(p.setName || '').trim();
    if (!sn) continue;
    setCountsMap.set(sn, (setCountsMap.get(sn) || 0) + 1);
  }
  const activeSetsHtml = [...setCountsMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([setName, count]) => {
      const bonusTag = count >= 4 ? '4pc Active' : count >= 2 ? '2pc Active' : `${count}pc`;
      const isBonus = count >= 2;
      return `
        <div class="active-set-row" ${eqTipAttrs('set', ch.game, setName)}>
          <div class="active-set-lead">
            ${renderSetThumbHtml(ch.game, setName, 'sm')}
            <strong>${esc(setName)}</strong>
          </div>
          <span class="badge ${isBonus ? 'badge-curated' : ''}">${bonusTag} (${count})</span>
        </div>
      `;
    })
    .join('');

  return `
    ${renderRoleSwitcherHtml(ch)}

    <div class="pieces-toolbar">
      <div class="muted u-text-sm u-m0">
        Inspect substat roll distribution, active set bonuses, piece-by-piece grades, and priority upgrade slots.
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="editPiecesBtn">
        Edit ${esc(gearWord)} &amp; Rolls
      </button>
    </div>

    ${renderPiecesKpiHtml(pieceRes, gearWord)}

    <div class="dist-grid-wrap">
      <div class="dist-panel">
        <h3>
          <span>Substat Roll Distribution</span>
          <span class="muted u-piece-sub-meta">${summary.totalRolls} total rolls across ${summary.pieceCount} pieces</span>
        </h3>
        <div class="dist-list">${distRowsHtml}</div>
      </div>

      <div class="dist-side-col">
        ${activeSetsHtml ? `
          <div class="dist-panel">
            <h3><span>Equipped Set Breakdown</span></h3>
            <div class="active-sets-list">${activeSetsHtml}</div>
          </div>
        ` : ''}

        <div class="dist-panel">
          <h3><span>Where to Improve First</span></h3>
          ${upgradeListHtml}
          <p class="muted u-piece-footnote">
            Rolls are classified using <strong>${esc(ch.name)}</strong>'s active guide role (${esc(ch.activeBuildMeta?.roleName || ch.role || 'Standard')}). Switch roles above to compare roll efficiency for alternate builds.
          </p>
        </div>
      </div>
    </div>

    <div class="pieces-grid">${pieceCardsHtml}</div>
  `;
}

export function wirePiecesEditorEvents(ch) {
  const gearWord = ch.game === 'hsr' ? 'Relics & Planars' : ch.game === 'zzz' ? 'Drive Discs' : 'Artifacts';

  const initBtn = $('#initManualPiecesBtn');
  if (initBtn) {
    initBtn.addEventListener('click', () => {
      state.draftBuild.pieces = createDefaultPieces(ch);
      state.piecesEditMode = true;
      renderModalBody();
    });
    return;
  }

  const editBtn = $('#editPiecesBtn');
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      const src = state.draftBuild?.pieces?.length
        ? state.draftBuild.pieces
        : state.userData.builds[ch.id]?.pieces || [];
      state.draftBuild.pieces = src.length ? structuredClone(src) : createDefaultPieces(ch);
      state.piecesEditMode = true;
      renderModalBody();
    });
    return;
  }

  if (!state.piecesEditMode) return;

  const refreshLiveMetrics = () => {
    const pieceRes = evaluatePieces(ch, state.draftBuild);
    const kpiBox = $('#livePiecesKpi');
    if (kpiBox && pieceRes) kpiBox.innerHTML = renderPiecesKpiHtml(pieceRes, gearWord);
    if (pieceRes) {
      pieceRes.pieces.forEach((p, idx) => {
        const chip = $(`[data-piece-rank="${idx}"]`);
        if (chip) {
          chip.style.setProperty('--grade-c', gradeColor(p.rank.grade));
          chip.textContent = `${p.rank.grade} · ${p.score}`;
        }
      });
    }
  };

  const body = $('#piecesEditorRoot');
  if (!body) return;

  // Set name, level, main stat value, substat value live inputs
  body.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.pieceSet !== undefined) {
      const p = state.draftBuild.pieces[Number(t.dataset.pieceSet)];
      if (p) p.setName = t.value;
    } else if (t.dataset.pieceLv !== undefined) {
      const p = state.draftBuild.pieces[Number(t.dataset.pieceLv)];
      if (p) {
        p.level = Math.max(0, Number(t.value || 0));
        refreshLiveMetrics();
      }
    } else if (t.dataset.pieceMainval !== undefined) {
      const p = state.draftBuild.pieces[Number(t.dataset.pieceMainval)];
      const parsed = parseDecimalInput(t.value);
      if (p && p.mainStat) p.mainStat.value = parsed === '' ? 0 : parsed;
    } else if (t.dataset.subVal !== undefined) {
      const [pi, si] = t.dataset.subVal.split(':').map(Number);
      const sub = state.draftBuild.pieces[pi]?.substats?.[si];
      if (sub) {
        const parsed = parseDecimalInput(t.value);
        sub.value = parsed === '' ? 0 : parsed;
        refreshLiveMetrics();
      }
    }
  });

  body.addEventListener('blur', (e) => {
    const t = e.target;
    if (t.dataset.pieceMainval !== undefined || t.dataset.subVal !== undefined) {
      const parsed = parseDecimalInput(t.value);
      t.value = parsed === '' ? '0' : formatDecimalValue(parsed);
    }
  }, true);

  // Custom dark pickers, roll stepper buttons, add/remove substats
  body.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-picker]');
    if (openBtn) {
      e.stopPropagation();
      const targetId = `picker-${openBtn.dataset.openPicker}`;
      const menu = $(`#${targetId}`);
      const wasHidden = menu?.classList.contains('hidden');
      $$('.piece-picker-menu').forEach((m) => m.classList.add('hidden'));
      if (menu && wasHidden) menu.classList.remove('hidden');
      return;
    }

    const pickMain = e.target.closest('[data-pick-main]');
    if (pickMain) {
      const pi = Number(pickMain.dataset.pickMain);
      const val = pickMain.dataset.val;
      const p = state.draftBuild.pieces[pi];
      if (p) {
        const isPct = val.includes('%') || val === 'CRIT Rate' || val === 'CRIT DMG';
        p.mainStat = { ...(p.mainStat || {}), label: val, unit: isPct ? '%' : '' };
        if (state.draftBuild.mainStats && p.slotKey in state.draftBuild.mainStats) {
          state.draftBuild.mainStats[p.slotKey] = val;
        }
        renderModalBody();
      }
      return;
    }

    const pickSub = e.target.closest('[data-pick-sub]');
    if (pickSub) {
      const [pi, si] = pickSub.dataset.pickSub.split(':').map(Number);
      const sub = state.draftBuild.pieces[pi]?.substats?.[si];
      if (sub) {
        sub.key = pickSub.dataset.key;
        sub.label = pickSub.dataset.label;
        sub.unit = pickSub.dataset.unit;
        renderModalBody();
      }
      return;
    }

    const rollBtn = e.target.closest('[data-roll-delta]');
    if (rollBtn) {
      const [pi, si, delta] = rollBtn.dataset.rollDelta.split(':').map(Number);
      const sub = state.draftBuild.pieces[pi]?.substats?.[si];
      if (sub) {
        sub.rolls = Math.max(1, Math.min(6, Number(sub.rolls || 1) + delta));
        const lbl = $(`[data-roll-label="${pi}:${si}"]`);
        if (lbl) lbl.textContent = `${sub.rolls}r`;
        refreshLiveMetrics();
      }
      return;
    }

    const delBtn = e.target.closest('[data-del-sub]');
    if (delBtn) {
      const [pi, si] = delBtn.dataset.delSub.split(':').map(Number);
      const p = state.draftBuild.pieces[pi];
      if (p && Array.isArray(p.substats)) {
        p.substats.splice(si, 1);
        renderModalBody();
      }
      return;
    }

    const addBtn = e.target.closest('[data-add-sub]');
    if (addBtn) {
      const pi = Number(addBtn.dataset.addSub);
      const p = state.draftBuild.pieces[pi];
      const schema = PIECE_SCHEMA[ch.game] || PIECE_SCHEMA.genshin;
      if (p && (p.substats || []).length < 4) {
        const usedKeys = new Set((p.substats || []).map((s) => s.key));
        const nextOpt = schema.substats.find((o) => !usedKeys.has(o.key)) || schema.substats[0];
        p.substats.push({ key: nextOpt.key, label: nextOpt.label, value: 0, unit: nextOpt.unit, rolls: 1 });
        renderModalBody();
      }
      return;
    }

    if (!e.target.closest('.piece-picker-wrap')) {
      $$('.piece-picker-menu').forEach((m) => m.classList.add('hidden'));
    }
  });

  const cancelBtn = $('#cancelPiecesEditBtn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      const saved = state.userData.builds[ch.id]?.pieces || [];
      state.draftBuild.pieces = structuredClone(saved);
      state.piecesEditMode = false;
      renderModalBody();
    });
  }

  const saveBtn = $('#savePiecesBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const draftSnapshot = JSON.stringify(state.draftBuild);
      try {
        const res = await api('/api/builds', {
          method: 'POST',
          body: JSON.stringify({
            characterId: ch.id,
            build: state.draftBuild,
            addToFavorites: true
          })
        });
        markDraftSaved(draftSnapshot);
        state.userData.builds[ch.id] = res.build;
        state.userData.favorites = res.favorites;
        state.piecesEditMode = false;
        renderModalHeader(ch);
        renderModalBody();
        renderAll();
        showToast(`Saved ${ch.name}'s ${gearWord.toLowerCase()} & substat rolls!`);
      } catch (err) {
        showToast(`Error: ${err.message}`);
      }
    });
  }
}
