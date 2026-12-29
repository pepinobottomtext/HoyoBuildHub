/** Custom Guide Studio form and list. */
import {
  buildGuideFromForm,
  fillBlankFormValues,
  findCharacterByName,
  guideToFormValues
} from '/shared/guide_form.js';
import { GAME_META } from '/shared/scoring.js';
import { bootstrap } from './navigation.js';
import { PIECE_SCHEMA } from './pieces_editor.js';
import { state } from './state.js';
import { $, $$, api, confirmAction, esc, showToast } from './ui_helpers.js';

export function initCustomGuideEvents() {
  $('#customGameSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    selectSegValue('customGameSeg', 'customGameInput', btn.dataset.val);
    renderCustomGuideStatFields(btn.dataset.val);
    updateCustomGuideHint();
  });

  $('#customRaritySeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    selectSegValue('customRaritySeg', 'customRarityInput', btn.dataset.val);
  });

  renderCustomGuideStatFields($('#customGameInput').value);

  $('#customGuideForm').addEventListener('submit', saveCustomGuide);

  $('#customGuideName').addEventListener('input', updateCustomGuideHint);

  $('#cancelGuideEditBtn').addEventListener('click', resetCustomGuideForm);

  $('#customGuideHint').addEventListener('click', (e) => {
    const loadBtn = e.target.closest('[data-load-guide]');
    if (loadBtn) loadGuideIntoForm(loadBtn.dataset.loadGuide);
  });

  $('#customGuideList').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-guide]');
    const deleteBtn = e.target.closest('[data-delete-guide]');
    if (editBtn) loadGuideIntoForm(editBtn.dataset.editGuide);
    else if (deleteBtn) deleteCustomGuide(deleteBtn.dataset.deleteGuide);
  });
}

function selectSegValue(segId, inputId, value) {
  $(`#${inputId}`).value = value;
  $$(`#${segId} .seg-btn`).forEach((btn) => btn.classList.toggle('active', btn.dataset.val === value));
}

export function renderCustomGuideList() {
  $('#customGuideList').innerHTML = Object.entries(state.userData.customGuides)
    .map(([id, guide]) => `
      <div class="custom-guide-list-row">
        <span class="u-row-sm">
          <span class="badge badge-${esc(guide.game)}">${esc(GAME_META[guide.game].shortName)}</span>
          <strong>${esc(guide.name)}</strong>
        </span>
        <span class="u-row-sm">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-guide="${esc(id)}" aria-label="Edit ${esc(guide.name)}'s guide">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-delete-guide="${esc(id)}" aria-label="Delete ${esc(guide.name)}'s guide">Delete</button>
        </span>
      </div>
    `)
    .join('');
}

function renderCustomGuideStatFields(game, values = { mainStats: {}, statTargets: {} }) {
  const gm = GAME_META[game];
  $('#customGuideMainStats').innerHTML = gm.slots.map((slot) => {
    const examples = PIECE_SCHEMA[game].slots.find((s) => s.key === slot.key).mains.slice(0, 2).join(', ');
    return `
      <div class="form-group">
        <label for="customGuideMain-${slot.key}">${esc(slot.label)} main stats (comma-separated)</label>
        <input type="text" id="customGuideMain-${slot.key}" data-guide-main="${slot.key}" value="${esc(values.mainStats[slot.key] || '')}" placeholder="e.g. ${esc(examples)}" />
      </div>
    `;
  }).join('');
  $('#customGuideTargets').innerHTML = gm.statFields.map((field) => {
    const target = values.statTargets[field.key] || {};
    const label = `${field.label}${field.unit ? ` (${field.unit})` : ''}`;
    return `
      <div class="form-group" role="group" aria-label="${esc(label)}" data-guide-target="${field.key}">
        <span class="form-label">${esc(label)}</span>
        <div class="custom-guide-target-inputs">
          <input type="text" inputmode="decimal" data-target-min aria-label="Minimum ${esc(label)}" value="${esc(target.min || '')}" placeholder="Min" />
          <input type="text" inputmode="decimal" data-target-ideal aria-label="Ideal ${esc(label)}" value="${esc(target.ideal || '')}" placeholder="Ideal" />
        </div>
      </div>
    `;
  }).join('');
}

function readCustomGuideForm() {
  const values = Object.fromEntries(
    Array.from(new FormData($('#customGuideForm')), ([key, value]) => [key, String(value).trim()])
  );
  values.mainStats = Object.fromEntries(
    $$('[data-guide-main]').map((input) => [input.dataset.guideMain, input.value.trim()])
  );
  values.statTargets = Object.fromEntries(
    $$('[data-guide-target]').map((row) => [
      row.dataset.guideTarget,
      {
        min: row.querySelector('[data-target-min]').value.trim(),
        ideal: row.querySelector('[data-target-ideal]').value.trim()
      }
    ])
  );
  return values;
}

function setEditedGuide(guideId) {
  state.editedGuideId = guideId;
  $('#cancelGuideEditBtn').classList.toggle('hidden', !guideId);
  $('#saveGuideBtn').textContent = guideId ? 'Save Changes' : 'Save Guide to Catalog';
  // The id is bound to its game: changing it would move the guide to another roster
  $$('#customGameSeg .seg-btn').forEach((btn) => {
    btn.disabled = Boolean(guideId);
  });
  updateCustomGuideHint();
}

function loadGuideIntoForm(characterId) {
  const guide = state.characters.find((c) => c.id === characterId);
  if (!guide) return;
  const values = guideToFormValues(guide);
  const form = $('#customGuideForm');
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'string') form.elements[key].value = value;
  }
  selectSegValue('customGameSeg', 'customGameInput', values.game);
  selectSegValue('customRaritySeg', 'customRarityInput', values.rarity);
  renderCustomGuideStatFields(values.game, values);
  setEditedGuide(characterId);
  form.scrollIntoView({ block: 'start' });
  $('#customGuideName').focus({ preventScroll: true });
}

function resetCustomGuideForm() {
  const game = $('#customGameInput').value;
  $('#customGuideForm').reset();
  selectSegValue('customGameSeg', 'customGameInput', game);
  selectSegValue('customRaritySeg', 'customRarityInput', '5');
  renderCustomGuideStatFields(game);
  setEditedGuide(null);
}

function updateCustomGuideHint() {
  const hint = $('#customGuideHint');
  const existing = state.editedGuideId
    ? null
    : findCharacterByName(state.characters, $('#customGameInput').value, $('#customGuideName').value);
  hint.classList.toggle('hidden', !existing);
  hint.innerHTML = existing
    ? `<strong>${esc(existing.name)}</strong> is already in the catalog: blank fields will keep the current guide.
       <button type="button" class="btn btn-secondary btn-sm" data-load-guide="${esc(existing.id)}">Load Current Guide</button>`
    : '';
}

async function saveCustomGuide(e) {
  e.preventDefault();
  try {
    let values = readCustomGuideForm();
    let existing = state.characters.find((c) => c.id === state.editedGuideId) || null;
    if (!existing) {
      existing = findCharacterByName(state.characters, values.game, values.name);
      if (existing) {
        values = fillBlankFormValues(values, guideToFormValues(existing));
        values.name = existing.name;
        values.rarity = String(existing.rarity);
      }
    }
    const guide = buildGuideFromForm(values, existing);
    await api('/api/guides', { method: 'POST', body: JSON.stringify({ guide }) });
    resetCustomGuideForm();
    await bootstrap();
    showToast(`Saved ${guide.name}'s guide to catalog!`);
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function deleteCustomGuide(guideId) {
  const { name } = state.userData.customGuides[guideId];
  const isAccepted = await confirmAction({
    title: `Delete ${name}'s custom guide?`,
    message: 'If the character has a standard guide, that one will be used again. Your saved build is not affected.',
    acceptLabel: 'Delete Guide'
  });
  if (!isAccepted) return;
  try {
    await api(`/api/guides/${encodeURIComponent(guideId)}`, { method: 'DELETE' });
    if (state.editedGuideId === guideId) resetCustomGuideForm();
    await bootstrap();
    showToast(`Deleted ${name}'s custom guide.`);
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}
