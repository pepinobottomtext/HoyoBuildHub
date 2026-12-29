/** Character page shell: header, role switcher and tab contents. */
import { evaluateBuild, GAME_META } from '/shared/scoring.js';
import { buildEvaluatorTabHtml, updateLiveEvaluation, wireEvaluatorEvents } from './build_editor.js';
import { getActiveCharVariant, hasBuildData } from './build_evaluation.js';
import { buildGuideTabHtml } from './guide_tab.js';
import { closeModal, getBackButtonLabel, syncWorkspaceLayoutMode } from './navigation.js';
import { buildPiecesTabHtml, wirePiecesEditorEvents } from './pieces_editor.js';
import { GAME_CARDS_INFO, state } from './state.js';
import { buildTeamsTabHtml } from './teams_tab.js';
import { $, $$, avatarHtml, esc, gradeColor, icon } from './ui_helpers.js';

export function renderRoleSwitcherHtml(ch) {
  const alts = ch.altBuilds || [];
  if (alts.length <= 1) return '';
  return `
    <div class="role-switcher" id="roleSwitcher">
      <span class="role-switcher-lbl">Build Role:</span>
      ${alts.map((ab, idx) => `
        <button type="button" class="role-pill ${idx === state.modalBuildIdx ? 'active' : ''}" data-build-idx="${idx}">
          ${esc(ab.roleName)}
          ${ab.isBest ? `<span class="tier-tag tier-BiS">Best</span>` : ''}
        </button>
      `).join('')}
    </div>
  `;
}

export function renderNotesBlockHtml(notesArr, title = 'Additional Considerations') {
  const list = (notesArr || []).filter(Boolean);
  if (!list.length) return '';
  if (list.length === 1 && list[0].length < 220) {
    return `<div class="note-box"><p>${esc(list[0])}</p></div>`;
  }
  return `
    <details class="note-details">
      <summary>${esc(title)} (${list.length})</summary>
      <div class="note-box">
        ${list.map((n) => `<p>• ${esc(n)}</p>`).join('')}
      </div>
    </details>
  `;
}

function getGearTabLabel(game) {
  if (game === 'hsr') return 'Relics & Substat Roll Map';
  if (game === 'zzz') return 'Drive Discs & Substat Roll Map';
  return 'Artifacts & Substat Roll Map';
}

export function renderModalHeader(ch) {
  const gm = GAME_META[ch.game];
  const cardInfo = GAME_CARDS_INFO.find((g) => g.id === ch.game);
  const isFav = state.userData.favorites.includes(ch.id);
  const prydwenUrl = `${gm.prydwenBase}${ch.prydwenSlug || ''}`;
  const savedBuild = state.userData.builds[ch.id];
  const savedEval = hasBuildData(savedBuild) ? evaluateBuild(ch, savedBuild) : null;
  const rarityBadge = ch.game === 'zzz' ? (ch.rarity === 5 ? 'S-Rank' : 'A-Rank') : `${ch.rarity || 5}★`;

  // Update tab counters cleanly
  const teamsTabBtn = $('#modalTabs [data-tab="teams"]');
  if (teamsTabBtn) {
    const tCount = (ch.teams || []).length;
    teamsTabBtn.innerHTML = tCount
      ? `Recommended Teams <span class="tab-count">${tCount}</span>`
      : 'Recommended Teams';
  }
  const myBuildTabBtn = $('#modalTabs [data-tab="mybuild"]');
  if (myBuildTabBtn) {
    myBuildTabBtn.innerHTML = savedEval
      ? `My Build &amp; Ranking <span class="tab-rank-pill grade-color" style="--grade-c:${gradeColor(savedEval.rank.grade)}">${savedEval.rank.grade}</span>`
      : 'My Build &amp; Ranking (B → SSS+)';
  }
  const piecesTabBtn = $('#piecesTabBtn');
  if (piecesTabBtn) {
    const pCount = state.draftBuild?.pieces?.length || savedBuild?.pieces?.length || 0;
    piecesTabBtn.innerHTML = pCount
      ? `${esc(getGearTabLabel(ch.game))} <span class="tab-count">${pCount}</span>`
      : esc(getGearTabLabel(ch.game));
  }

  const headerEl = $('#modalHeader');
  headerEl.dataset.charGame = ch.game;
  headerEl.style.setProperty('--game-accent', cardInfo?.accent || gm.accent || '#6366f1');
  headerEl.style.setProperty('--game-accent-2', cardInfo?.accentSecondary || cardInfo?.accent || '#818cf8');
  headerEl.style.setProperty('--game-glow', cardInfo?.glow || 'rgba(99, 102, 241, 0.22)');

  headerEl.innerHTML = `
    ${cardInfo?.banner ? `<div class="char-hero-backdrop banner-bg" style="--banner-url:url('${esc(cardInfo.banner)}')" aria-hidden="true"></div>` : ''}
    <div class="char-hero-scrim" aria-hidden="true"></div>

    <div class="char-page-navrow">
      <div class="char-page-nav-left">
        <button type="button" class="btn btn-secondary btn-sm char-back-btn" id="closeModalBtn">
          ${icon('arrow-left')} <span>${esc(getBackButtonLabel())}</span>
        </button>
        <div class="char-breadcrumb" aria-label="Breadcrumb">
          <button type="button" class="crumb-link" data-go-view="home">Home</button>
          <span class="crumb-sep" aria-hidden="true">›</span>
          <button type="button" class="crumb-link" data-open-game="${esc(ch.game)}">${esc(gm.name)}</button>
          <span class="crumb-sep" aria-hidden="true">›</span>
          <span class="crumb-current">${esc(ch.name)}</span>
        </div>
      </div>

      <div class="char-page-nav-right">
        ${ch.guideUrl ? `<a class="btn btn-secondary btn-sm char-ext-btn" href="${esc(ch.guideUrl)}" target="_blank" rel="noopener"><span>Helper Guide</span> ${icon('arrow-up-right')}</a>` : ''}
        <a class="btn btn-secondary btn-sm char-ext-btn" href="${esc(prydwenUrl)}" target="_blank" rel="noopener"><span>Prydwen.gg</span> ${icon('arrow-up-right')}</a>
        <button type="button" class="fav-btn char-page-fav ${isFav ? 'active' : ''}" id="modalFavBtn" data-fav="${esc(ch.id)}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${isFav ? 'true' : 'false'}">
          ${icon(isFav ? 'star-filled' : 'star')}
        </button>
      </div>
    </div>

    <div class="char-page-hero-main">
      <div class="char-page-identity">
        <div class="char-hero-portrait-frame rarity-${ch.rarity || 5}">
          ${avatarHtml(ch, 86)}
        </div>
        <div class="char-page-title-block">
          <div class="char-page-title-row">
            <h2 class="char-page-name">${esc(ch.name)}</h2>
            ${ch.metaTier ? `<span class="badge badge-tier char-meta-pill">${esc(ch.metaTier)}</span>` : ''}
          </div>
          <div class="char-page-role-line">${esc(ch.role || 'Playable Character')}</div>
          <div class="char-page-tags">
            <span class="badge badge-${ch.game}">${esc(gm.name)}</span>
            <span class="badge badge-rarity-${ch.rarity || 5}">${esc(rarityBadge)}</span>
            <span class="badge">${esc(ch.element)}</span>
            <span class="char-source-tag">Source: ${esc(ch.source || 'Local Catalog')}</span>
          </div>
        </div>
      </div>

      <div class="char-hero-rating-slot">
        ${savedEval ? `
          <button type="button" class="char-hero-rank-card" data-switch-char-tab="mybuild" title="Open My Build & Ranking" style="--rank-accent:${gradeColor(savedEval.rank.grade)}">
            <div class="char-hero-rank-left">
              <span class="char-hero-rank-grade grade-color" style="--grade-c:${gradeColor(savedEval.rank.grade)}">${savedEval.rank.grade}</span>
            </div>
            <div class="char-hero-rank-info">
              <span class="char-header-rank-lbl">Saved Build Rating</span>
              <strong>${savedEval.score} <small>/ 100 · ${esc(savedEval.rank.label)}</small></strong>
              <span class="char-hero-rank-cta"><span>Inspect &amp; Edit</span> ${icon('arrow-right')}</span>
            </div>
          </button>
        ` : `
          <button type="button" class="char-hero-rank-card is-empty" data-switch-char-tab="mybuild" title="Enter your build to get a B to SSS+ rating">
            <div class="char-hero-rank-info">
              <span class="char-header-rank-lbl">Build Evaluation</span>
              <strong>Not Rated Yet</strong>
              <span class="char-hero-rank-cta"><span>Rate Your Build (B → SSS+)</span> ${icon('arrow-right')}</span>
            </div>
          </button>
        `}
      </div>
    </div>
  `;

  $('#closeModalBtn').addEventListener('click', closeModal);
  const rankJump = headerEl.querySelector('[data-switch-char-tab]');
  if (rankJump) {
    rankJump.addEventListener('click', () => {
      state.modalTab = rankJump.dataset.switchCharTab;
      updateModalTabButtons();
      renderModalBody();
    });
  }
}

export function updateModalTabButtons() {
  $$('#modalTabs .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.modalTab);
  });
}

export function renderModalBody() {
  syncWorkspaceLayoutMode();
  const rawChar = state.characters.find((c) => c.id === state.modalCharId);
  if (!rawChar) return;
  const ch = getActiveCharVariant(rawChar);
  const body = $('#modalBody');

  if (state.modalTab === 'guide') {
    body.innerHTML = buildGuideTabHtml(ch);
  } else if (state.modalTab === 'teams') {
    body.innerHTML = buildTeamsTabHtml(ch);
  } else if (state.modalTab === 'pieces') {
    body.innerHTML = buildPiecesTabHtml(ch);
    wirePiecesEditorEvents(ch);
  } else {
    body.innerHTML = buildEvaluatorTabHtml(ch);
    wireEvaluatorEvents(ch);
    updateLiveEvaluation(ch);
  }
}

export function initCharacterEvents() {
  $('#modalTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    state.modalTab = btn.dataset.tab;
    updateModalTabButtons();
    renderModalBody();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || state.activeView !== 'character') return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      document.activeElement.blur();
      $$('.combo-menu, .piece-picker-menu').forEach((m) => m.classList.add('hidden'));
      return;
    }
    // Without this the browser would use the same key press to close the confirmation just opened
    e.preventDefault();
    closeModal();
  });

  document.addEventListener('paste', (e) => {
    if (!state.modalCharId || state.modalTab !== 'mybuild' || !state._activeOcrImageHandler) return;
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.type && it.type.startsWith('image/'));
    if (imgItem) {
      const file = imgItem.getAsFile();
      if (file) {
        e.preventDefault();
        state._activeOcrImageHandler(file);
      }
    }
  });
}
