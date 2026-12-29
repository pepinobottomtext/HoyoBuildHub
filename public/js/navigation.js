/** View switching, character page opening/closing and unsaved draft protection. */
import { GAME_META } from '/shared/scoring.js';
import { cloneOrEmptyBuild } from './build_evaluation.js';
import { populateElementDropdown, renderCatalog } from './catalog_view.js';
import { renderModalBody, renderModalHeader, updateModalTabButtons } from './character_view.js';
import { renderCustomGuideList } from './custom_guide_studio.js';
import { renderEnkaRecentImports, renderEnkaSupportedGames, syncEnkaUidInput } from './enka_view.js';
import { buildIconLookups } from './equipment_icons.js';
import { renderFavorites } from './favorites_view.js';
import { recordRecentChar, renderHome } from './home_view.js';
import { renderSystemStats } from './manage_view.js';
import { applyActiveGameTheme, state } from './state.js';
import { $, $$, api, confirmAction, showToast } from './ui_helpers.js';

export function markDraftSaved(snapshot = JSON.stringify(state.draftBuild)) {
  state.savedDraftSnapshot = snapshot;
}

/**
 * Stops a navigation that would lose unsaved build edits and asks for confirmation first.
 * Returns true when the caller must stop: `navigate` runs later if the user accepts.
 */
function deferForUnsavedDraft(navigate) {
  const hasUnsavedChanges =
    state.activeView === 'character' &&
    state.draftBuild &&
    JSON.stringify(state.draftBuild) !== state.savedDraftSnapshot;
  if (!hasUnsavedChanges) return false;
  const ch = state.characters.find((c) => c.id === state.modalCharId);
  confirmAction({
    title: 'Discard unsaved changes?',
    message: `Your latest edits to ${ch?.name || 'this character'}'s build have not been saved.`,
    acceptLabel: 'Discard Changes',
    cancelLabel: 'Keep Editing'
  }).then((isAccepted) => {
    if (!isAccepted) return;
    markDraftSaved();
    navigate();
  });
  return true;
}

export function syncWorkspaceLayoutMode() {
  const isChar = state.activeView === 'character';
  const isDense = isChar && (state.modalTab === 'mybuild' || state.modalTab === 'pieces');
  $('.main-content')?.classList.toggle('is-wide-view', isDense);
  $('#updateBanner')?.classList.toggle('is-wide-view', isDense);
  $('#view-character')?.classList.toggle('is-mybuild-tab', isChar && state.modalTab === 'mybuild');
}

export function switchView(viewName) {
  if (viewName !== 'character' && deferForUnsavedDraft(() => switchView(viewName))) return;
  const eqTip = $('#eqTooltip');
  if (eqTip) {
    eqTip.classList.add('hidden');
    eqTip.setAttribute('aria-hidden', 'true');
  }
  if (viewName !== 'character' && state.activeView === 'character') {
    state.modalCharId = null;
    state.draftBuild = null;
    state.piecesEditMode = false;
    state.charHistory = [];
  }
  state.activeView = viewName;
  if (viewName === 'catalog' && state.selectedGame) {
    applyActiveGameTheme(state.selectedGame);
  } else if (viewName === 'character' && state.modalCharId) {
    const ch = state.characters.find((c) => c.id === state.modalCharId);
    applyActiveGameTheme(ch?.game || null);
  } else {
    applyActiveGameTheme(null);
  }
  if (viewName === 'home' && state._homeDirty && state.characters.length) {
    renderHome();
  }
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
  $$('#mainNav .nav-btn').forEach((b) => {
    const isMatch = viewName !== 'character' && viewName !== 'catalog' && b.dataset.view === viewName;
    b.classList.toggle('active', isMatch);
  });
  syncWorkspaceLayoutMode();
}

export function openGameCatalog(gameId) {
  if (deferForUnsavedDraft(() => openGameCatalog(gameId))) return;
  state.selectedGame = gameId;
  state.catalogFilter = { search: '', rarity: 'all', element: 'all', curatedOnly: false, sort: 'default' };
  $('#searchInput').value = '';
  $('#catalogSearchClearBtn')?.classList.add('hidden');
  $('#curatedOnlyBtn').classList.remove('active');
  $$('#raritySegGroup .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.rarity === 'all'));
  $$('#catalogSortGroup .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.csort === 'default'));

  $('#rarity5Btn').textContent = gameId === 'zzz' ? 'S-Rank' : '5★';
  $('#rarity4Btn').textContent = gameId === 'zzz' ? 'A-Rank' : '4★';

  populateElementDropdown();
  renderCatalog();
  switchView('catalog');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export async function bootstrap() {
  const data = await api('/api/bootstrap');
  state.characters = data.characters || [];
  if (data.equipment) state.equipment = data.equipment;
  buildIconLookups();
  state.userData = data.userData || state.userData;
  state.syncMeta = data.syncMeta || state.syncMeta;
  state.stats = data.stats || state.stats;
  syncEnkaUidInput();
  renderAll();
  if (data.recoveredBackupFile && !state.recoveryNotified) {
    state.recoveryNotified = true;
    showToast(`Some saved data was unreadable. The original file was kept as ${data.recoveredBackupFile}`);
  }
}

export function renderAll() {
  $('#favCountBadge').textContent = state.userData.favorites.length;
  state._homeDirty = true;
  if (state.activeView === 'home' || !$('#gameHubGrid').children.length) {
    renderHome();
  }
  if (state.selectedGame) {
    populateElementDropdown();
    renderCatalog();
  }
  renderFavorites();
  renderEnkaRecentImports();
  renderEnkaSupportedGames();
  renderSystemStats();
  renderCustomGuideList();
  if (state.modalCharId) renderModalBody();
}

export function getBackButtonLabel() {
  if (state.charHistory.length > 0) {
    const prev = state.charHistory[state.charHistory.length - 1];
    const prevCh = state.characters.find((c) => c.id === prev.charId);
    if (prevCh) return `Back to ${prevCh.name}`;
  }
  if (state.charReturnView === 'catalog' && state.selectedGame) {
    return `Back to ${GAME_META[state.selectedGame]?.name || 'Catalog'}`;
  }
  if (state.charReturnView === 'favorites') return 'Back to Favorites';
  if (state.charReturnView === 'enka') return 'Back to UID Import';
  if (state.charReturnView === 'manage') return 'Back to Sync & Manage';
  return 'Back to Home';
}

export function openModal(charId, tab = 'guide', { isBack = false } = {}) {
  const ch = state.characters.find((c) => c.id === charId);
  if (!ch) return;
  if (deferForUnsavedDraft(() => openModal(charId, tab, { isBack }))) return;

  if (state.activeView !== 'character') {
    state.charReturnView = state.activeView || 'home';
    state.charReturnScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    state.charHistory = [];
  } else if (!isBack && state.modalCharId && state.modalCharId !== charId) {
    state.charHistory.push({ charId: state.modalCharId, tab: state.modalTab });
    if (state.charHistory.length > 12) state.charHistory.shift();
  }

  state.modalCharId = charId;
  state.modalTab = tab;
  state.modalBuildIdx = 0;
  state.piecesEditMode = false;
  state.draftBuild = cloneOrEmptyBuild(ch, state.userData.builds[charId]);
  markDraftSaved();
  recordRecentChar(charId);

  renderModalHeader(ch);
  updateModalTabButtons();
  renderModalBody();
  switchView('character');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function closeModal() {
  if (deferForUnsavedDraft(closeModal)) return;
  if (state.charHistory.length > 0) {
    const prev = state.charHistory.pop();
    openModal(prev.charId, prev.tab || 'guide', { isBack: true });
    return;
  }
  const returnView =
    state.charReturnView === 'catalog' && !state.selectedGame
      ? 'home'
      : state.charReturnView || 'home';
  const savedY = state.charReturnScrollY || 0;
  switchView(returnView);
  window.scrollTo({ top: savedY, behavior: 'instant' });
}
