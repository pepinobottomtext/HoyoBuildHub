/** App entry point: global listeners and startup. */
import {
  applyUpdateState,
  closeUpdateConfirmDialog,
  handleUpdateAction,
  runUpdateCheck
} from './js/app_updater.js';
import { getActiveCharVariant } from './js/build_evaluation.js';
import { closeElementDropdown, initCatalogEvents } from './js/catalog_view.js';
import { initCharacterEvents, renderModalBody, renderModalHeader } from './js/character_view.js';
import { initCustomGuideEvents } from './js/custom_guide_studio.js';
import { initEnkaEvents, selectEnkaGame } from './js/enka_view.js';
import { initEquipmentTooltip } from './js/equipment_tooltip.js';
import { initFavoritesEvents } from './js/favorites_view.js';
import { initHomeSearchEvents } from './js/home_view.js';
import { initManageEvents } from './js/manage_view.js';
import { bootstrap, closeModal, openGameCatalog, openModal, renderAll, switchView } from './js/navigation.js';
import { state } from './js/state.js';
import { $, $$, api, initConfirmDialog, showToast } from './js/ui_helpers.js';

function initNavigationEvents() {
  $('#brandHomeBtn').addEventListener('click', () => switchView('home'));

  $('#mainNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-btn');
    if (!btn) return;
    switchView(btn.dataset.view);
  });
}

function initGlobalClickEvents() {
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#elementDropdown')) {
      closeElementDropdown();
    }
    if (!e.target.closest('.combo-wrap')) {
      $$('.combo-menu').forEach((m) => m.classList.add('hidden'));
    }

    if (e.target.closest('#backToGamesBtn')) {
      switchView('home');
      return;
    }

    const gotoEnkaBtn = e.target.closest('[data-goto-enka]');
    if (gotoEnkaBtn) {
      const g = gotoEnkaBtn.dataset.gotoEnka;
      closeModal();
      if (g) {
        selectEnkaGame(g);
      }
      switchView('enka');
      return;
    }

    const roleSwitchBtn = e.target.closest('[data-build-idx]');
    if (roleSwitchBtn && state.modalCharId) {
      state.modalBuildIdx = Number(roleSwitchBtn.dataset.buildIdx || 0);
      const rawChar = state.characters.find((c) => c.id === state.modalCharId);
      if (rawChar) renderModalHeader(getActiveCharVariant(rawChar));
      renderModalBody();
      return;
    }

    const jumpCharBtn = e.target.closest('[data-jump-char]');
    if (jumpCharBtn) {
      openModal(jumpCharBtn.dataset.jumpChar, 'guide');
      return;
    }

    const slotSubBtn = e.target.closest('[data-toggle-slot-sub]');
    if (slotSubBtn) {
      const key = slotSubBtn.dataset.toggleSlotSub;
      const [tIdx] = key.split(':');
      const card = slotSubBtn.closest(`[data-team-card="${tIdx}"]`);
      if (card) {
        const drawer = card.querySelector(`[data-subs-drawer="${tIdx}"]`);
        const targetRow = card.querySelector(`[data-sub-row="${key}"]`);
        const allBtn = card.querySelector(`[data-toggle-all-subs="${tIdx}"]`);
        const wasOnlyOpen =
          drawer &&
          !drawer.classList.contains('hidden') &&
          targetRow &&
          !targetRow.classList.contains('hidden') &&
          card.querySelectorAll('[data-sub-row]:not(.hidden)').length === 1;

        card.querySelectorAll('[data-toggle-slot-sub]').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-expanded', 'false');
        });
        card.querySelectorAll('[data-slot-card]').forEach((sc) => sc.classList.remove('sub-open'));
        card.querySelectorAll('[data-sub-row]').forEach((r) => r.classList.add('hidden'));
        if (allBtn) {
          allBtn.classList.remove('active');
          allBtn.setAttribute('aria-expanded', 'false');
        }

        if (wasOnlyOpen) {
          drawer.classList.add('hidden');
        } else if (drawer && targetRow) {
          drawer.classList.remove('hidden');
          targetRow.classList.remove('hidden');
          slotSubBtn.classList.add('active');
          slotSubBtn.setAttribute('aria-expanded', 'true');
          card.querySelector(`[data-slot-card="${key}"]`)?.classList.add('sub-open');
        }
      }
      return;
    }

    const allSubsBtn = e.target.closest('[data-toggle-all-subs]');
    if (allSubsBtn) {
      const tIdx = allSubsBtn.dataset.toggleAllSubs;
      const card = allSubsBtn.closest(`[data-team-card="${tIdx}"]`);
      if (card) {
        const drawer = card.querySelector(`[data-subs-drawer="${tIdx}"]`);
        const rows = [...card.querySelectorAll('[data-sub-row]')];
        const allOpen =
          drawer &&
          !drawer.classList.contains('hidden') &&
          rows.every((r) => !r.classList.contains('hidden'));

        card.querySelectorAll('[data-toggle-slot-sub]').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-expanded', 'false');
        });
        card.querySelectorAll('[data-slot-card]').forEach((sc) => sc.classList.remove('sub-open'));

        if (allOpen) {
          drawer.classList.add('hidden');
          rows.forEach((r) => r.classList.add('hidden'));
          allSubsBtn.classList.remove('active');
          allSubsBtn.setAttribute('aria-expanded', 'false');
        } else if (drawer) {
          drawer.classList.remove('hidden');
          rows.forEach((r) => r.classList.remove('hidden'));
          allSubsBtn.classList.add('active');
          allSubsBtn.setAttribute('aria-expanded', 'true');
        }
      }
      return;
    }

    const openGameBtn = e.target.closest('[data-open-game]');
    if (openGameBtn) {
      openGameCatalog(openGameBtn.dataset.openGame);
      return;
    }

    const goViewBtn = e.target.closest('[data-go-view]');
    if (goViewBtn) {
      switchView(goViewBtn.dataset.goView);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.fav;
      try {
        const res = await api('/api/favorites/toggle', {
          method: 'POST',
          body: JSON.stringify({ characterId: id })
        });
        state.userData.favorites = res.favorites;
        const hadFocus = document.activeElement === favBtn;
        renderAll();
        // The button was re-rendered: give the focus back to keyboard users
        if (hadFocus) $(`.view.active [data-fav="${CSS.escape(id)}"]`)?.focus();
        if (state.modalCharId === id) {
          const ch = state.characters.find((c) => c.id === id);
          if (ch) renderModalHeader(ch);
        }
        showToast(res.isFavorite ? 'Added to favorites ★' : 'Removed from favorites');
      } catch (err) {
        showToast(`Error: ${err.message}`);
      }
      return;
    }

    const openBuildBtn = e.target.closest('[data-open-build]');
    if (openBuildBtn) {
      e.stopPropagation();
      openModal(openBuildBtn.dataset.openBuild, 'mybuild');
      return;
    }

    const openGuideBtn = e.target.closest('[data-open-guide]');
    if (openGuideBtn) {
      e.stopPropagation();
      openModal(openGuideBtn.dataset.openGuide, 'guide');
      return;
    }

    const card = e.target.closest('.char-card');
    if (card) {
      openModal(card.dataset.id, 'guide');
      return;
    }

    const enkaImportBtn = e.target.closest('[data-import-enka]');
    if (enkaImportBtn && state.enkaResponse) {
      const idx = Number(enkaImportBtn.dataset.importEnka);
      const ec = state.enkaResponse.characters[idx];
      if (!ec || !ec.catalogId) return;
      try {
        const saved = await api('/api/builds', {
          method: 'POST',
          body: JSON.stringify({ characterId: ec.catalogId, build: ec.build, addToFavorites: true })
        });
        state.userData.builds[ec.catalogId] = saved.build;
        state.userData.favorites = saved.favorites;
        renderAll();
        showToast(`Imported ${ec.name}! Current Rank: ${saved.evaluation.rank.grade}`);
        openModal(ec.catalogId, 'mybuild');
      } catch (err) {
        showToast(`Error: ${err.message}`);
      }
    }
  });
}

function initSearchShortcut() {
  // Global '/' shortcut focuses the active view's search bar (Home, Catalog, or Favorites)
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const target =
      state.activeView === 'home' ? $('#homeGlobalSearch')
      : state.activeView === 'catalog' ? $('#searchInput')
      : state.activeView === 'favorites' ? $('#favSearchInput')
      : null;
    if (target) {
      e.preventDefault();
      target.focus();
    }
  });
}

function initEvents() {
  initNavigationEvents();
  initCatalogEvents();
  initFavoritesEvents();
  initGlobalClickEvents();
  initHomeSearchEvents();
  initSearchShortcut();
  initCharacterEvents();
  initEnkaEvents();
  initManageEvents();
  initConfirmDialog();
  initCustomGuideEvents();
}

initEvents();

initEquipmentTooltip();

document.addEventListener('click', (e) => {
  const actBtn = e.target.closest('[data-update-action]');
  if (actBtn) {
    handleUpdateAction(actBtn.dataset.updateAction);
    return;
  }
  if (e.target.id === 'updateConfirmModal') {
    closeUpdateConfirmDialog();
  }
});

bootstrap()
  .then(async () => {
    try {
      const st = await api('/api/update/status');
      applyUpdateState(st, { silent: true });
    } catch {}
    // Non-blocking startup update check (silent if offline or already up to date)
    setTimeout(() => {
      if (state.update.state === 'idle') {
        runUpdateCheck({ manual: false });
      }
    }, 1200);
  })
  .catch((err) => {
    showToast(`Startup error: ${err.message}`);
  });
