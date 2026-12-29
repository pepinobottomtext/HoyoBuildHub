/** My Build & Ranking tab: build editor and live rating. */
import { evaluateBuild, evaluatePieces, GAME_META, RANK_TIERS } from '/shared/scoring.js';
import { exportBuildCardPng } from './build_card_export.js';
import { cloneOrEmptyBuild, getShortSetLabel, hasBuildData } from './build_evaluation.js';
import { renderModalBody, renderModalHeader, renderRoleSwitcherHtml } from './character_view.js';
import { eqTipAttrs, renderSetThumbHtml, renderWeaponThumbHtml } from './equipment_icons.js';
import { markDraftSaved, renderAll } from './navigation.js';
import { state } from './state.js';
import {
  $,
  $$,
  api,
  confirmAction,
  esc,
  formatDecimalValue,
  gradeColor,
  parseDecimalInput,
  showToast
} from './ui_helpers.js';

function getEquipmentChoicesForChar(ch) {
  const eq = state.equipment?.[ch.game] || { weapons: [], primarySets: [], secondarySets: [] };
  const charClass = (ch.equipClass || String(ch.role || '').split('·')[0] || '').trim().toLowerCase();
  const b = ch.build || {};

  // 1. Weapons: Recommended first, then Conditional, then ALL equippable weapons for this character's class
  const recWeapons = (b.weapons || []).map((w) => ({
    name: w.name,
    group: 'Recommended',
    badge: w.tier || 'Rec',
    meta: ''
  }));
  const recWepNames = new Set(recWeapons.map((w) => w.name.toLowerCase()));
  const condWeapons = (b.conditionalWeapons || [])
    .filter((w) => !recWepNames.has(w.name.toLowerCase()))
    .map((w) => {
      recWepNames.add(w.name.toLowerCase());
      return { name: w.name, group: 'Conditional Options', badge: 'Cond', meta: '' };
    });

  const allWeps = eq.weapons || [];
  const sameClass = [];
  const otherClass = [];
  for (const w of allWeps) {
    if (recWepNames.has(w.name.toLowerCase())) continue;
    const wClass = String(w.equipClass || '').toLowerCase();
    const rLabel = ch.game === 'zzz' ? (w.rarity === 5 ? 'S' : w.rarity === 4 ? 'A' : 'B') : `${w.rarity}★`;
    const entry = { name: w.name, meta: `${rLabel}${w.equipClass ? ` · ${w.equipClass}` : ''}` };
    if (!charClass || !wClass || wClass === charClass) {
      sameClass.push({ ...entry, group: ch.equipClass ? `All ${ch.equipClass} Options` : 'All Equippable' });
    } else if (ch.game === 'zzz') {
      // ZZZ allows off-specialty W-Engines as stat-sticks
      otherClass.push({ ...entry, group: 'Other Specialties (Stat-Stick)' });
    }
  }
  const weapons = [...recWeapons, ...condWeapons, ...sameClass, ...otherClass];

  // 2. Primary Sets: Recommended first, then Conditional, then ALL sets in the game
  const recPrimary = (b.sets || []).map((s) => ({
    name: s.name,
    group: 'Recommended',
    badge: s.tier || 'Rec',
    meta: ''
  }));
  const recPriNames = new Set(recPrimary.map((s) => s.name.toLowerCase()));
  const condPrimary = (b.conditionalSets || [])
    .filter((s) => !recPriNames.has(s.name.toLowerCase()))
    .map((s) => {
      recPriNames.add(s.name.toLowerCase());
      return { name: s.name, group: 'Conditional Options', badge: 'Cond', meta: '' };
    });
  const allPrimary = (eq.primarySets || [])
    .filter((s) => !recPriNames.has(s.name.toLowerCase()))
    .map((s) => ({ name: s.name, group: 'All Game Sets', meta: '' }));
  const primarySets = [...recPrimary, ...condPrimary, ...allPrimary];

  // 3. Secondary Sets: Recommended first, then ALL secondary / planar / 2pc sets in the game
  const recSecondary = (b.secondarySets || []).map((s) => ({
    name: s.name,
    group: 'Recommended',
    badge: s.tier || 'Rec',
    meta: ''
  }));
  const recSecNames = new Set(recSecondary.map((s) => s.name.toLowerCase()));
  const allSecondary = (eq.secondarySets || [])
    .filter((s) => !recSecNames.has(s.name.toLowerCase()))
    .map((s) => ({ name: s.name, group: 'All Game Sets', meta: '' }));
  const secondarySets = [...recSecondary, ...allSecondary];

  return { weapons, primarySets, secondarySets };
}

function attachComboPicker(inputId, menuId, options, onSelect, thumbFn = null, tipMeta = null) {
  const input = $(`#${inputId}`);
  const menu = $(`#${menuId}`);
  if (!input || !menu) return;

  let activeIdx = -1;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', menuId);
  input.setAttribute('aria-expanded', 'false');
  menu.setAttribute('role', 'listbox');

  const setActiveOption = (idx) => {
    const opts = Array.from(menu.querySelectorAll('.combo-opt'));
    activeIdx = opts.length && idx >= -1 ? idx % opts.length : opts.length - 1;
    opts.forEach((opt, optIdx) => {
      opt.classList.toggle('is-active', optIdx === activeIdx);
      opt.setAttribute('aria-selected', String(optIdx === activeIdx));
    });
    const activeOpt = opts[activeIdx];
    if (activeOpt) {
      input.setAttribute('aria-activedescendant', activeOpt.id);
      activeOpt.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const closeMenu = () => {
    menu.classList.add('hidden');
    input.setAttribute('aria-expanded', 'false');
    setActiveOption(-1);
  };

  const openMenu = (filterText) => {
    $$('.combo-menu').forEach((m) => m.classList.add('hidden'));
    renderMenu(filterText);
    menu.classList.remove('hidden');
    input.setAttribute('aria-expanded', 'true');
    setActiveOption(-1);
  };

  const pickOption = (opt) => {
    input.value = opt.dataset.val;
    closeMenu();
    onSelect(opt.dataset.val);
  };

  const renderMenu = (filterText = '') => {
    const q = filterText.trim().toLowerCase();
    const matches = q
      ? options.filter((o) => o.name.toLowerCase().includes(q) || (o.meta || '').toLowerCase().includes(q))
      : options;

    if (!matches.length) {
      menu.innerHTML = `<div class="combo-section">No match — press Enter or keep typing for custom entry</div>`;
      return;
    }

    let html = '';
    let lastGroup = null;
    for (const [optIdx, opt] of matches.slice(0, 120).entries()) {
      if (opt.group !== lastGroup) {
        html += `<div class="combo-section">${esc(opt.group)}</div>`;
        lastGroup = opt.group;
      }
      const tipAttr = tipMeta ? eqTipAttrs(tipMeta.kind, tipMeta.game, opt.name) : '';
      html += `
        <button type="button" class="combo-opt" role="option" aria-selected="false" tabindex="-1" id="${menuId}Option${optIdx}" data-val="${esc(opt.name)}" ${tipAttr}>
          <span class="combo-opt-lead">
            ${thumbFn ? thumbFn(opt.name) : ''}
            <span>${esc(opt.name)}</span>
          </span>
          <span class="combo-opt-meta">
            ${opt.badge ? `<span class="tier-tag tier-${esc(opt.badge)}">${esc(opt.badge)}</span>` : ''}
            ${opt.meta ? `<span>${esc(opt.meta)}</span>` : ''}
          </span>
        </button>
      `;
    }
    menu.innerHTML = html;
  };

  input.addEventListener('focus', () => openMenu(''));
  input.addEventListener('click', () => {
    if (menu.classList.contains('hidden')) openMenu('');
  });
  input.addEventListener('blur', closeMenu);
  input.addEventListener('input', () => openMenu(input.value));

  input.addEventListener('keydown', (e) => {
    const isOpen = !menu.classList.contains('hidden');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) openMenu('');
      setActiveOption(e.key === 'ArrowDown' ? activeIdx + 1 : activeIdx <= 0 ? -2 : activeIdx - 1);
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const activeOpt = menu.querySelector('.combo-opt.is-active');
      if (activeOpt) pickOption(activeOpt);
      else closeMenu();
    } else if (e.key === 'Escape' && isOpen) {
      // Close only the list: the page-level Escape shortcut would leave the field
      e.stopPropagation();
      closeMenu();
    }
  });

  menu.addEventListener('mousedown', (e) => {
    // Keep the focus on the input, otherwise its blur would close the list before the selection
    e.preventDefault();
    const opt = e.target.closest('.combo-opt');
    if (opt) pickOption(opt);
  });
}

export function buildEvaluatorTabHtml(ch) {
  const gm = GAME_META[ch.game];
  const d = state.draftBuild;
  const b = ch.build || {};
  const choices = getEquipmentChoicesForChar(ch);

  const slotInputs = gm.slots.map((slot) => {
    const rec = b.mainStats?.[slot.key] || [];
    const currentVal = d.mainStats[slot.key] || '';
    const quickPills = rec.slice(0, 3).map((r) => {
      const isSelected = currentVal.trim().toLowerCase() === r.trim().toLowerCase();
      return `<button type="button" class="ms-chip ${isSelected ? 'active' : ''}" data-quick-ms="${esc(slot.key)}" data-ms-val="${esc(r)}" title="Set ${esc(slot.label)} to ${esc(r)}">${esc(r)}</button>`;
    }).join('');
    return `
      <div class="ms-slot-card">
        <div class="ms-slot-head">
          <span class="ms-slot-title">${esc(slot.label)}</span>
          ${rec[0] ? `<span class="ms-slot-rec" title="Top recommended">BiS: ${esc(rec[0])}</span>` : ''}
        </div>
        <input type="text" class="ms-input" aria-label="${esc(slot.label)} main stat" data-mainstat="${slot.key}" value="${esc(currentVal)}" placeholder="e.g. ${esc(rec[0] || 'ATK%')}" />
        ${quickPills ? `<div class="ms-chip-row">${quickPills}</div>` : ''}
      </div>
    `;
  }).join('');

  const targetMap = new Map((b.statTargets || []).map((t) => [t.key, t]));
  const scoredFields = gm.statFields.filter((f) => targetMap.has(f.key));
  const optionalFields = gm.statFields.filter((f) => !targetMap.has(f.key));

  const OPTIONAL_STAT_EXAMPLES = {
    hp: '12000',
    atk: '2000',
    def: '900',
    spd: '134',
    critRate: '70',
    critDmg: '160',
    em: '180',
    er: '140',
    energyRegen: '119.4',
    breakEffect: '150',
    effectHitRate: '67',
    impact: '140',
    anomalyProficiency: '300',
    anomalyMastery: '150'
  };

  const renderStatCard = (f, isScored) => {
    const target = targetMap.get(f.key);
    const val = d.stats[f.key] ?? '';
    const sampleVal = target ? target.ideal : (OPTIONAL_STAT_EXAMPLES[f.key] || '0');
    return `
      <div class="stat-input-card ${isScored ? 'is-scored' : 'is-optional'}" data-stat-card="${esc(f.key)}">
        <div class="stat-input-top">
          <span class="stat-input-name">${esc(f.label)}</span>
          ${target
            ? `<span class="stat-target-badge" title="Recommended endgame target">Goal ${target.ideal}${esc(f.unit)}</span>`
            : `<span class="stat-opt-badge">Optional</span>`}
        </div>
        <div class="stat-input-wrap">
          <input type="text" inputmode="decimal" aria-label="${esc(f.label)}" data-stat="${f.key}" value="${esc(formatDecimalValue(val))}" placeholder="e.g. ${esc(sampleVal)}" />
          ${f.unit ? `<span class="stat-unit-suffix">${esc(f.unit)}</span>` : ''}
        </div>
      </div>
    `;
  };

  const scoredHtml = scoredFields.map((f) => renderStatCard(f, true)).join('');
  const optionalHtml = optionalFields.map((f) => renderStatCard(f, false)).join('');
  const hasAnyOptionalFilled = optionalFields.some((f) => d.stats[f.key] !== '' && d.stats[f.key] !== undefined && d.stats[f.key] !== null);

  return `
    ${renderRoleSwitcherHtml(ch)}
    <div class="evaluator-layout">
      <div class="eval-editor-col" id="buildEditorForm">
        <!-- 1. Compact Local OCR Toolbar -->
        <div class="eval-card ocr-card">
          <div class="ocr-bar-top">
            <div class="ocr-bar-title">
              <span class="eval-sec-dot dot-accent"></span>
              <strong>Auto-Read Stats (Local OCR)</strong>
              <span class="ocr-kbd-hint">Ctrl+V</span>
            </div>
            <div class="ocr-toolbar">
              <button type="button" class="ocr-pill-btn primary" id="ocrRegionBtn" title="Drag to capture the character stats area">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3"/><rect x="8" y="8" width="8" height="8" rx="1"/></svg>
                <span>Area</span>
              </button>
              <button type="button" class="ocr-pill-btn" id="ocrFullBtn" title="Capture entire screen">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>
                <span>Full</span>
              </button>
              <button type="button" class="ocr-pill-btn" id="ocrClipBtn" title="Read image currently in clipboard">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
                <span>Clipboard</span>
              </button>
              <label class="ocr-pill-btn" title="Upload a saved screenshot">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <span>Upload</span>
                <input type="file" id="ocrFileInput" accept="image/*" hidden />
              </label>
            </div>
          </div>
          <div id="ocrFeedback" class="ocr-feedback"></div>
        </div>

        <!-- 2. Character Progression & Equipment Loadout -->
        <div class="eval-card">
          <div class="eval-card-head">
            <span class="eval-sec-title"><span class="eval-sec-dot dot-gold"></span>Progression & Loadout</span>
            <div class="prog-mini-row">
              <label class="prog-pill">
                <span>Lv.</span>
                <input type="number" id="edLevel" value="${esc(d.level)}" min="1" max="90" placeholder="e.g. ${ch.game === 'zzz' ? '60' : ch.game === 'hsr' ? '80' : '90'}" />
              </label>
              <label class="prog-pill" title="${esc(gm.constellationLabel)}">
                <span>${esc(ch.game === 'genshin' ? 'C' : ch.game === 'hsr' ? 'E' : 'M')}</span>
                <input type="number" id="edConstellation" value="${esc(d.constellation)}" min="0" max="6" placeholder="e.g. 0" />
              </label>
              <label class="prog-pill" title="${esc(gm.refinementLabel)}">
                <span>${esc(ch.game === 'genshin' ? 'R' : ch.game === 'hsr' ? 'S' : 'O')}</span>
                <input type="number" id="edRefinement" value="${esc(d.refinement)}" min="1" max="5" placeholder="e.g. 1" />
              </label>
            </div>
          </div>

          <div class="eval-equip-stack">
            <div class="eval-equip-row">
              <div class="eval-equip-thumb" id="edWeaponThumb" ${d.weapon ? eqTipAttrs('weapon', ch.game, d.weapon) : ''}>${renderWeaponThumbHtml(ch.game, d.weapon)}</div>
              <div class="form-group u-grow">
                <label for="edWeapon">${esc(gm.weaponLabel)} <span class="muted u-text-xs">(${choices.weapons.length} options)</span></label>
                <div class="combo-wrap">
                  <input type="text" id="edWeapon" autocomplete="off" value="${esc(d.weapon)}" placeholder="Click to browse all or type to search..." />
                  <span class="combo-caret">▾</span>
                  <div class="combo-menu hidden" id="edWeaponMenu"></div>
                </div>
              </div>
            </div>

            <div class="eval-sets-grid">
              <div class="eval-equip-row">
                <div class="eval-equip-thumb" id="edPrimarySetThumb" ${d.primarySet ? eqTipAttrs('set', ch.game, d.primarySet) : ''}>${renderSetThumbHtml(ch.game, d.primarySet)}</div>
                <div class="form-group u-grow">
                  <label for="edPrimarySet">${esc(gm.setLabel)}</label>
                  <div class="combo-wrap">
                    <input type="text" id="edPrimarySet" autocomplete="off" value="${esc(d.primarySet)}" placeholder="Search any set..." />
                    <span class="combo-caret">▾</span>
                    <div class="combo-menu hidden" id="edPrimarySetMenu"></div>
                  </div>
                </div>
              </div>
              <div class="eval-equip-row">
                <div class="eval-equip-thumb" id="edSecondarySetThumb" ${d.secondarySet ? eqTipAttrs('set', ch.game, d.secondarySet) : ''}>${renderSetThumbHtml(ch.game, d.secondarySet)}</div>
                <div class="form-group u-grow">
                  <label for="edSecondarySet">${esc(gm.secondarySetLabel)}</label>
                  <div class="combo-wrap">
                    <input type="text" id="edSecondarySet" autocomplete="off" value="${esc(d.secondarySet)}" placeholder="Optional 2pc / Planar..." />
                    <span class="combo-caret">▾</span>
                    <div class="combo-menu hidden" id="edSecondarySetMenu"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Main Stats by Slot -->
        <div class="eval-card">
          <div class="eval-card-head">
            <span class="eval-sec-title"><span class="eval-sec-dot dot-cyan"></span>Main Stats by Slot</span>
            <span class="muted u-text-xs">Click a quick chip or type any stat</span>
          </div>
          <div class="ms-slots-grid ${gm.slots.length === 3 ? 'cols-3' : 'cols-2'}">
            ${slotInputs}
          </div>
        </div>

        <!-- 4. Final Character Stats -->
        <div class="eval-card">
          <div class="eval-card-head">
            <span class="eval-sec-title"><span class="eval-sec-dot dot-green"></span>Key Scored Stats</span>
            <span class="muted u-text-xs">Directly affects Target Stats score (max 35 pts)</span>
          </div>
          ${scoredFields.length
            ? `<div class="stat-cards-grid ${scoredFields.length === 2 ? 'cols-2' : 'cols-3'}">${scoredHtml}</div>`
            : `<p class="muted u-m0 u-text-sm">This role has no strict numeric stat threshold — ranking focuses on Weapon, Sets & Main Stats.</p>`}

          ${optionalFields.length ? `
            <details class="optional-stats-details" ${hasAnyOptionalFilled || !scoredFields.length ? 'open' : ''}>
              <summary>Additional / Optional Stats (${optionalFields.length})</summary>
              <div class="stat-cards-grid cols-3 u-mt-3">${optionalHtml}</div>
            </details>
          ` : ''}
        </div>

        <!-- 5. Action Bar -->
        <div class="eval-action-bar">
          <button type="button" class="btn btn-primary" id="saveBuildBtn">Save Build to Favorites</button>
          <button type="button" class="btn btn-secondary" id="fillBisDemoBtn">Simulate BiS Build</button>
          ${state.userData.builds[ch.id]
            ? `<button type="button" class="btn btn-danger" id="deleteBuildBtn">Delete Build</button>`
            : ''}
        </div>
      </div>

      <div class="rank-panel" id="liveRankPanel"></div>
    </div>
  `;
}

export function wireEvaluatorEvents(ch) {
  const applyThumbTip = (el, kind, name) => {
    if (!el) return;
    const clean = String(name || '').trim();
    if (clean) {
      el.dataset.eqTip = kind;
      el.dataset.eqGame = ch.game;
      el.dataset.eqName = clean;
    } else {
      delete el.dataset.eqTip;
      delete el.dataset.eqGame;
      delete el.dataset.eqName;
    }
  };
  const refreshEquipThumbs = () => {
    const wt = $('#edWeaponThumb');
    const pt = $('#edPrimarySetThumb');
    const st = $('#edSecondarySetThumb');
    if (wt) {
      wt.innerHTML = renderWeaponThumbHtml(ch.game, state.draftBuild.weapon);
      applyThumbTip(wt, 'weapon', state.draftBuild.weapon);
    }
    if (pt) {
      pt.innerHTML = renderSetThumbHtml(ch.game, state.draftBuild.primarySet);
      applyThumbTip(pt, 'set', state.draftBuild.primarySet);
    }
    if (st) {
      st.innerHTML = renderSetThumbHtml(ch.game, state.draftBuild.secondarySet);
      applyThumbTip(st, 'set', state.draftBuild.secondarySet);
    }
  };

  const refreshQuickMainStatChips = () => {
    $$('#buildEditorForm [data-quick-ms]').forEach((btn) => {
      const slotKey = btn.dataset.quickMs;
      const val = btn.dataset.msVal || '';
      const cur = String(state.draftBuild.mainStats?.[slotKey] || '').trim().toLowerCase();
      btn.classList.toggle('active', cur === val.trim().toLowerCase());
    });
  };

  const syncDraft = () => {
    const d = state.draftBuild;
    d.level = Number($('#edLevel').value || 0);
    d.constellation = Number($('#edConstellation').value || 0);
    d.refinement = Number($('#edRefinement').value || 1);
    d.weapon = $('#edWeapon').value;
    d.primarySet = $('#edPrimarySet').value;
    d.secondarySet = $('#edSecondarySet').value;
    $$('#buildEditorForm [data-mainstat]').forEach((inp) => {
      d.mainStats[inp.dataset.mainstat] = inp.value;
    });
    $$('#buildEditorForm [data-stat]').forEach((inp) => {
      d.stats[inp.dataset.stat] = parseDecimalInput(inp.value);
    });
    refreshEquipThumbs();
    refreshQuickMainStatChips();
    updateLiveEvaluation(ch);
  };

  $('#buildEditorForm').addEventListener('input', syncDraft);
  $('#buildEditorForm').addEventListener('blur', (e) => {
    const inp = e.target;
    if (inp?.dataset?.stat !== undefined) {
      const parsed = parseDecimalInput(inp.value);
      inp.value = parsed === '' ? '' : formatDecimalValue(parsed);
    }
  }, true);

  // Quick-pick main stat chips
  $('#buildEditorForm').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-quick-ms]');
    if (!chip) return;
    const slotKey = chip.dataset.quickMs;
    const val = chip.dataset.msVal || '';
    const inp = $(`#buildEditorForm [data-mainstat="${slotKey}"]`);
    if (inp) inp.value = val;
    state.draftBuild.mainStats[slotKey] = val;
    refreshQuickMainStatChips();
    updateLiveEvaluation(ch);
  });

  const choices = getEquipmentChoicesForChar(ch);
  attachComboPicker('edWeapon', 'edWeaponMenu', choices.weapons, (val) => {
    state.draftBuild.weapon = val;
    refreshEquipThumbs();
    updateLiveEvaluation(ch);
  }, (name) => renderWeaponThumbHtml(ch.game, name, 'sm'), { game: ch.game, kind: 'weapon' });
  attachComboPicker('edPrimarySet', 'edPrimarySetMenu', choices.primarySets, (val) => {
    state.draftBuild.primarySet = val;
    refreshEquipThumbs();
    updateLiveEvaluation(ch);
  }, (name) => renderSetThumbHtml(ch.game, name, 'sm'), { game: ch.game, kind: 'set' });
  attachComboPicker('edSecondarySet', 'edSecondarySetMenu', choices.secondarySets, (val) => {
    state.draftBuild.secondarySet = val;
    refreshEquipThumbs();
    updateLiveEvaluation(ch);
  }, (name) => renderSetThumbHtml(ch.game, name, 'sm'), { game: ch.game, kind: 'set' });

  const applyOcrResult = (res) => {
    const fb = $('#ocrFeedback');
    const detected = res.stats || {};
    const keys = Object.keys(detected);
    if (res.level && Number.isFinite(res.level)) {
      state.draftBuild.level = res.level;
      const lvInp = $('#edLevel');
      if (lvInp) lvInp.value = res.level;
    }
    for (const [k, v] of Object.entries(detected)) {
      state.draftBuild.stats[k] = v;
      const inp = $(`#buildEditorForm [data-stat="${k}"]`);
      if (inp) inp.value = v;
    }
    updateLiveEvaluation(ch);

    const gm = GAME_META[ch.game];
    const labelMap = Object.fromEntries(gm.statFields.map((f) => [f.key, `${f.label}${f.unit ? ` (${f.unit})` : ''}`]));

    if (keys.length) {
      const chips = keys.map((k) => `<span class="badge badge-curated">${esc(labelMap[k] || k)}: ${esc(detected[k])}</span>`).join(' ');
      fb.innerHTML = `
        <div><strong>Detected ${keys.length} stats${res.level ? ` + Lv.${res.level}` : ''}:</strong></div>
        <div class="badge-row u-mt-2">${chips}</div>
        ${res.rawLines?.length ? `<details><summary class="u-clickable-muted">Show raw OCR text</summary><pre>${esc(res.rawLines.join('\n'))}</pre></details>` : ''}
      `;
      showToast(`OCR complete: ${keys.length} stats filled!`);
    } else {
      fb.innerHTML = `
        <div class="suggestion-item prio-medium">
          No stats detected in the image. Try cropping tighter around the Stats panel with readable labels and values.
        </div>
        ${res.rawLines?.length ? `<details><summary class="u-clickable-muted">Show raw OCR text</summary><pre>${esc(res.rawLines.join('\n'))}</pre></details>` : ''}
      `;
    }
  };

  const runCapture = async (mode, btnEl, busyLabel) => {
    const fb = $('#ocrFeedback');
    const orig = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = busyLabel;
    fb.innerHTML = `<span class="muted">${mode === 'region' ? 'Drag to select the character Stats area on screen...' : 'Running local OCR...'}</span>`;
    try {
      const res = await api('/api/ocr/capture', {
        method: 'POST',
        body: JSON.stringify({ game: ch.game, mode })
      });
      applyOcrResult(res);
    } catch (err) {
      fb.innerHTML = `<div class="suggestion-item prio-high">${esc(err.message)}</div>`;
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = orig;
    }
  };

  const runImageBlob = async (fileOrBlob) => {
    const fb = $('#ocrFeedback');
    fb.innerHTML = `<span class="muted">Reading stats from screenshot...</span>`;
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(fileOrBlob);
      });
      const res = await api('/api/ocr/image', {
        method: 'POST',
        body: JSON.stringify({ game: ch.game, imageBase64: dataUrl })
      });
      applyOcrResult(res);
    } catch (err) {
      fb.innerHTML = `<div class="suggestion-item prio-high">${esc(err.message)}</div>`;
    }
  };

  $('#ocrRegionBtn').addEventListener('click', (e) => runCapture('region', e.currentTarget, 'Selecting...'));
  $('#ocrFullBtn').addEventListener('click', (e) => runCapture('fullscreen', e.currentTarget, 'Capturing...'));
  $('#ocrClipBtn').addEventListener('click', (e) => runCapture('clipboard', e.currentTarget, 'Reading...'));
  $('#ocrFileInput').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) runImageBlob(f);
    e.target.value = '';
  });
  state._activeOcrImageHandler = runImageBlob;

  $('#fillBisDemoBtn').addEventListener('click', () => {
    const b = ch.build || {};
    const gm = GAME_META[ch.game];
    state.draftBuild.weapon = b.weapons?.[0]?.name || '';
    state.draftBuild.primarySet = b.sets?.[0]?.name || '';
    state.draftBuild.secondarySet = b.secondarySets?.[0]?.name || '';
    for (const s of gm.slots) {
      state.draftBuild.mainStats[s.key] = b.mainStats?.[s.key]?.[0] || '';
    }
    for (const t of b.statTargets || []) {
      state.draftBuild.stats[t.key] = t.ideal;
    }
    renderModalBody();
    showToast('BiS reference build filled (not saved yet)');
  });

  $('#saveBuildBtn').addEventListener('click', async () => {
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
      renderModalHeader(ch);
      renderAll();
      showToast(`Saved ${ch.name}'s build! Rank: ${res.evaluation.rank.grade} (${res.evaluation.score})`);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  });

  const delBtn = $('#deleteBuildBtn');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      const isAccepted = await confirmAction({
        title: `Delete ${ch.name}'s build?`,
        message: 'The saved build, stats, and gear pieces will be permanently removed.',
        acceptLabel: 'Delete Build'
      });
      if (!isAccepted) return;
      try {
        await api(`/api/builds/${encodeURIComponent(ch.id)}`, { method: 'DELETE' });
        delete state.userData.builds[ch.id];
        state.draftBuild = cloneOrEmptyBuild(ch, null);
        markDraftSaved();
        renderModalHeader(ch);
        renderAll();
        showToast(`Deleted ${ch.name}'s build.`);
      } catch (err) {
        showToast(`Error: ${err.message}`);
      }
    });
  }
}

const RANK_SCALE_STEPS = RANK_TIERS.map((tier) => tier.grade).reverse();

export function updateLiveEvaluation(ch) {
  const panel = $('#liveRankPanel');
  if (!panel) return;
  const d = state.draftBuild || {};
  const gm = GAME_META[ch.game];
  const isUnrated = !hasBuildData(d);
  const ev = evaluateBuild(ch, d);
  const pillars = [ev.breakdown.weapon, ev.breakdown.sets, ev.breakdown.mainStats, ev.breakdown.stats];

  // Reflect live stat status on the left stat input cards (keep neutral when unrated)
  const statusByKey = new Map(ev.statComparisons.map((sc) => [sc.key, sc.status]));
  $$('#buildEditorForm [data-stat-card]').forEach((card) => {
    card.classList.remove('st-ideal', 'st-good', 'st-low', 'st-overcap');
    if (isUnrated) return;
    const st = statusByKey.get(card.dataset.statCard);
    if (st) card.classList.add(`st-${st}`);
  });

  // Circular SVG score gauge
  const ringR = 42;
  const ringCirc = 2 * Math.PI * ringR;
  const ringPct = isUnrated ? 0 : Math.max(0, Math.min(100, Number(ev.score) || 0));
  const ringOffset = ringCirc * (1 - ringPct / 100);

  const statusLabels = {
    ideal: 'Ideal',
    good: 'Good',
    low: 'Low',
    overcap: 'Overcap',
    missing: 'Empty'
  };

  const loadoutPills = [
    d.weapon ? `<span class="rank-loadout-pill" ${eqTipAttrs('weapon', ch.game, d.weapon)}>${renderWeaponThumbHtml(ch.game, d.weapon, 'xs')}<span>${esc(d.weapon)}</span></span>` : '',
    d.primarySet ? `<span class="rank-loadout-pill" ${eqTipAttrs('set', ch.game, d.primarySet)}>${renderSetThumbHtml(ch.game, d.primarySet, 'xs')}<span>${esc(d.primarySet)}</span></span>` : '',
    d.secondarySet ? `<span class="rank-loadout-pill" ${eqTipAttrs('set', ch.game, d.secondarySet)}>${renderSetThumbHtml(ch.game, d.secondarySet, 'xs')}<span>${esc(d.secondarySet)}</span></span>` : ''
  ].filter(Boolean).join('');

  const rankColorVar = isUnrated ? 'var(--border-strong)' : gradeColor(ev.rank.grade);
  const activeScaleIdx = isUnrated ? -1 : RANK_SCALE_STEPS.indexOf(ev.rank.grade);
  const scaleHtml = RANK_SCALE_STEPS.map((g, idx) => {
    const cls = isUnrated
      ? ''
      : idx === activeScaleIdx
        ? 'is-active'
        : idx < activeScaleIdx
          ? 'is-passed'
          : '';
    return `<span class="rank-scale-step ${cls}" style="${!isUnrated && idx === activeScaleIdx ? `--step-c:${rankColorVar}` : ''}">${g}</span>`;
  }).join('');

  const weakStats = isUnrated
    ? []
    : (ev.statComparisons || [])
        .filter((sc) => sc.status === 'low' || sc.status === 'overcap' || sc.status === 'missing')
        .map((sc) => sc.label);
  const pieceEvalForSummary = !isUnrated && Array.isArray(d.pieces) && d.pieces.length ? evaluatePieces(ch, d) : null;
  const weakSlots = (pieceEvalForSummary?.upgradePriorities || []).slice(0, 3).map((p) => p.slotLabel);
  const growthParts = [];
  if (weakStats.length) growthParts.push(weakStats.join(', '));
  if (weakSlots.length) growthParts.push(weakSlots.join(', '));
  const growthSummaryHtml = growthParts.length
    ? `<div class="rank-growth-line"><span class="rank-growth-lbl">Room to improve:</span> ${esc(growthParts.join(' · '))}</div>`
    : '';

  const unratedSubtitle = `Add your ${gm.weaponLabel} or ${getShortSetLabel(ch.game)} to start the evaluation`;

  panel.innerHTML = `
    <div class="rank-hero-modern ${isUnrated ? 'is-unrated' : ''}" style="--rank-accent:${rankColorVar}">
      <div class="rank-ring-wrap">
        <svg class="rank-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="rank-ring-bg ${isUnrated ? 'is-unrated' : ''}" cx="50" cy="50" r="${ringR}" />
          ${!isUnrated ? `
            <circle class="rank-ring-fg grade-stroke" cx="50" cy="50" r="${ringR}" style="--grade-c:${rankColorVar}"
              stroke-dasharray="${ringCirc.toFixed(1)}"
              stroke-dashoffset="${ringOffset.toFixed(1)}" />
          ` : ''}
        </svg>
        <div class="rank-ring-center">
          ${isUnrated
            ? `<span class="rank-ring-grade is-unrated">—</span><span class="rank-ring-sub is-unrated">Unrated</span>`
            : `<span class="rank-ring-grade grade-color" style="--grade-c:${rankColorVar}">${ev.rank.grade}</span><span class="rank-ring-sub">${ev.score}<small>/100</small></span>`
          }
        </div>
      </div>

      <div class="rank-hero-meta">
        <div class="rank-eyebrow">Live Build Rating</div>
        <div class="rank-verdict ${isUnrated ? 'is-unrated' : ''}">${isUnrated ? 'Not rated yet' : esc(ev.rank.label)}</div>
        ${isUnrated ? `<div class="rank-unrated-hint">${esc(unratedSubtitle)}</div>` : growthSummaryHtml}
        <div class="rank-hero-badges">
          ${!isUnrated && ev.breakdown.stats.bonus > 0 ? `<span class="badge badge-curated">+${ev.breakdown.stats.bonus} Excellence Bonus</span>` : ''}
          ${isUnrated ? `<span class="badge badge-unrated">Unrated</span>` : ''}
          <span class="badge">Lv.${esc(d.level || 1)} · ${esc(ch.game === 'genshin' ? `C${d.constellation || 0}` : ch.game === 'hsr' ? `E${d.constellation || 0}` : `M${d.constellation || 0}`)}</span>
        </div>
      </div>
    </div>

    <div class="rank-scale-bar ${isUnrated ? 'is-unrated' : ''}" aria-label="Rank scale from B to SSS+">${scaleHtml}</div>

    ${loadoutPills ? `<div class="rank-loadout-strip">${loadoutPills}</div>` : ''}

    <div class="pillar-grid">
      ${pillars.map((p) => {
        if (isUnrated) {
          return `
            <div class="pillar-card is-unrated">
              <div class="pillar-head">
                <span class="pillar-name">${esc(p.label)}</span>
                <span class="pillar-nums">
                  <strong class="pillar-score muted">—<span class="muted">/${p.max}</span></strong>
                  <span class="pillar-pct">—</span>
                </span>
              </div>
              <div class="bar-track pillar-track"><div class="bar-fill status-neutral dyn-w" style="--pct:0%"></div></div>
              <div class="pillar-detail">Not set yet</div>
            </div>
          `;
        }
        const pct = Math.min(100, Math.round((p.score / Math.max(1, p.max)) * 100));
        const stClass = pct >= 90 ? 'status-ideal' : pct >= 65 ? 'status-good' : 'status-low';
        return `
          <div class="pillar-card">
            <div class="pillar-head">
              <span class="pillar-name">${esc(p.label)}</span>
              <span class="pillar-nums">
                <strong class="pillar-score">${p.score}<span class="muted">/${p.max}</span></strong>
                <span class="pillar-pct">${pct}%</span>
              </span>
            </div>
            <div class="bar-track pillar-track"><div class="bar-fill ${stClass} dyn-w" style="--pct:${pct}%"></div></div>
            <div class="pillar-detail" title="${esc(p.detail)}">${esc(p.detail)}</div>
          </div>
        `;
      }).join('')}
    </div>

    ${ev.statComparisons.length ? `
      <div class="rank-section">
        <div class="rank-section-head">
          <div class="rank-section-title">Stats vs Endgame Targets</div>
          ${!isUnrated ? `
            <div class="stat-legend" aria-label="Stat bar legend">
              <span class="stat-legend-item" title="Below recommended minimum"><span class="stat-legend-dot is-low"></span>Low</span>
              <span class="stat-legend-item" title="Inside recommended min–ideal range"><span class="stat-legend-dot is-good"></span>Good</span>
              <span class="stat-legend-item" title="Meets or exceeds ideal target"><span class="stat-legend-dot is-ideal"></span>Ideal</span>
              ${ev.statComparisons.some((sc) => sc.status === 'overcap') ? `<span class="stat-legend-item" title="Above effective stat cap"><span class="stat-legend-dot is-overcap"></span>Overcap</span>` : ''}
              ${ev.statComparisons.some((sc) => sc.min > 0 && sc.ideal > sc.min) ? `<span class="stat-legend-item" title="Vertical tick marks the minimum recommended threshold"><span class="stat-legend-tick"></span>Min</span>` : ''}
            </div>
          ` : ''}
        </div>
        <div class="target-compare-list">
          ${ev.statComparisons.map((sc) => {
            const hasRange = sc.min > 0 && sc.ideal > sc.min;
            const minMarkerPct = hasRange ? Math.min(92, Math.max(8, Math.round((sc.min / sc.ideal) * 100))) : 0;
            const effStatus = isUnrated ? 'missing' : sc.status;
            const badgeText = isUnrated ? 'Not set' : (statusLabels[sc.status] || sc.status);
            const statusTooltip = isUnrated
              ? 'Enter this stat to evaluate'
              : sc.status === 'ideal'
                ? `Meets or exceeds ideal target (${sc.ideal}${sc.unit})`
                : sc.status === 'good'
                  ? `Within recommended range (${sc.min}–${sc.ideal}${sc.unit})`
                  : sc.status === 'low'
                    ? `Below minimum target (${sc.min}${sc.unit})`
                    : sc.status === 'overcap'
                      ? 'Exceeds effective cap — excess rolls may be wasted'
                      : 'Stat not entered yet';
            const deltaVal = !isUnrated && sc.actual !== null && Number.isFinite(sc.actual) ? Math.round((sc.actual - sc.ideal) * 10) / 10 : null;
            const deltaStr = deltaVal !== null && deltaVal !== 0
              ? `<span class="target-delta st-${esc(sc.status)}" title="Difference vs ideal target (${sc.ideal}${esc(sc.unit)})">${deltaVal > 0 ? '+' : ''}${deltaVal}${esc(sc.unit)}</span>`
              : '';
            const barPct = isUnrated ? 0 : Math.min(100, sc.pct);
            return `
              <div class="target-compare-row">
                <div class="target-compare-head">
                  <span class="target-compare-name">
                    ${esc(sc.label)}
                    <span class="stat-status-pill st-${esc(effStatus)}" title="${esc(statusTooltip)}">${esc(badgeText)}</span>
                  </span>
                  <span class="target-compare-vals">
                    <strong>${!isUnrated && sc.actual !== null ? `${sc.actual}${esc(sc.unit)}` : '—'}</strong>
                    <span class="muted"> / ${hasRange ? `${sc.min}–${sc.ideal}` : sc.ideal}${esc(sc.unit)}</span>
                    ${deltaStr}
                  </span>
                </div>
                <div class="bar-track target-track" title="${esc(statusTooltip)}">
                  <div class="bar-fill status-${esc(effStatus)} dyn-w" style="--pct:${barPct}%"></div>
                  ${minMarkerPct ? `<span class="target-min-tick dyn-left" style="--left:${minMarkerPct}%" title="Minimum recommended: ${sc.min}${esc(sc.unit)}"></span>` : ''}
                </div>
                ${sc.note ? `<div class="target-compare-note">${esc(sc.note)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : ''}

    ${isUnrated ? '' : (ev.suggestions.length ? `
      <div class="rank-section">
        <div class="rank-section-title">Areas to Improve</div>
        <ul class="suggestion-list u-mt-2">
          ${ev.suggestions.map((s) => `<li class="suggestion-item prio-${esc(s.priority)}">${esc(s.text)}</li>`).join('')}
        </ul>
      </div>
    ` : `<div class="rank-perfect-callout">✦ Outstanding build — all key parameters meet or exceed recommended endgame targets!</div>`)}

    <div class="rank-export-row">
      <button type="button" class="btn btn-secondary btn-sm rank-export-btn" id="exportBuildCardBtn" ${isUnrated ? 'disabled title="Add build data before exporting a summary card"' : 'title="Download a shareable PNG summary card of this build"'}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <span>Export Build Summary Card (PNG)</span>
      </button>
    </div>

    ${(() => {
      const n = ch.build?.notes || {};
      const keyNotes = [
        ...(n.mainStats || []),
        ...(n.substats || []),
        ...(n.weapons || []),
        ...(n.overview || []).slice(0, 1)
      ].filter(Boolean);
      const uniqueNotes = [...new Set(keyNotes)];
      if (!uniqueNotes.length) return '';
      return `
        <details class="note-details u-mt-1">
          <summary>Guide Notes &amp; Considerations (${uniqueNotes.length})</summary>
          <div class="note-box">
            ${uniqueNotes.map((line) => `<p>• ${esc(line)}</p>`).join('')}
          </div>
        </details>
      `;
    })()}
  `;

  $('#exportBuildCardBtn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      await exportBuildCardPng(ch);
    } finally {
      btn.disabled = false;
    }
  });
}
