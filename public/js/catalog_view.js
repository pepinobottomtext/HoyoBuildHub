/** Single-game catalog view and its filters. */
import { GAME_META } from '/shared/scoring.js';
import { getCachedEval, hasBuildData } from './build_evaluation.js';
import { eqTipAttrs, renderSetThumbHtml, renderWeaponThumbHtml } from './equipment_icons.js';
import { openGameCatalog } from './navigation.js';
import { getGameAccent, getGameThemeInfo, state } from './state.js';
import { $, $$, avatarHtml, esc, gradeColor, icon } from './ui_helpers.js';

export function closeElementDropdown() {
  $('#elementDropdownMenu').classList.add('hidden');
  $('#elementDropdown').classList.remove('open');
  $('#elementDropdownBtn').setAttribute('aria-expanded', 'false');
}

export function populateElementDropdown() {
  const gameChars = state.characters.filter((c) => c.game === state.selectedGame);
  const elements = [...new Set(gameChars.map((c) => c.element).filter(Boolean))].sort();

  if (state.catalogFilter.element !== 'all' && !elements.includes(state.catalogFilter.element)) {
    state.catalogFilter.element = 'all';
  }

  $('#elementDropdownLabel').textContent =
    state.catalogFilter.element === 'all'
      ? 'Element: All'
      : `Element: ${state.catalogFilter.element}`;

  const menu = $('#elementDropdownMenu');
  menu.innerHTML = [
    `<button type="button" class="dropdown-item ${state.catalogFilter.element === 'all' ? 'active' : ''}" role="option" aria-selected="${state.catalogFilter.element === 'all'}" data-el-opt="all"><span>All Elements</span><span class="muted">${gameChars.length}</span></button>`,
    ...elements.map((el) => {
      const cnt = gameChars.filter((c) => c.element === el).length;
      return `<button type="button" class="dropdown-item ${state.catalogFilter.element === el ? 'active' : ''}" role="option" aria-selected="${state.catalogFilter.element === el}" data-el-opt="${esc(el)}"><span>${esc(el)}</span><span class="muted">${cnt}</span></button>`;
    })
  ].join('');
}

export function renderCatalog() {
  const gameId = state.selectedGame;
  if (!gameId) return;
  const gm = GAME_META[gameId];
  const themeInfo = getGameThemeInfo(gameId);
  const { search, rarity, element, curatedOnly, sort } = state.catalogFilter;
  const q = search.trim().toLowerCase();
  $('#catalogSearchClearBtn')?.classList.toggle('hidden', !q);

  const gameChars = state.characters.filter((c) => c.game === gameId);
  const ratedInGame = gameChars.filter((c) => hasBuildData(state.userData.builds[c.id])).length;

  const headerEl = $('#catalogHeader');
  headerEl.style.setProperty('--game-accent', getGameAccent(gameId));
  headerEl.innerHTML = `
    ${themeInfo?.banner ? `<div class="catalog-header-bg banner-bg" style="--banner-url:url('${esc(themeInfo.banner)}')" aria-hidden="true"></div>` : ''}
    <div class="catalog-header-left">
      <button type="button" class="btn btn-secondary btn-sm" id="backToGamesBtn">${icon('arrow-left')} <span>Switch Game</span></button>
      <div>
        <h2>${esc(gm.name)}</h2>
        <div class="muted u-m0 u-text-sm">${gameChars.length} characters · ${ratedInGame} rated builds</div>
      </div>
    </div>
    <div class="game-filters" id="quickGameSwitch">
      <button type="button" class="game-pill game-hsr ${gameId === 'hsr' ? 'active' : ''}" data-open-game="hsr">HSR</button>
      <button type="button" class="game-pill game-zzz ${gameId === 'zzz' ? 'active' : ''}" data-open-game="zzz">ZZZ</button>
      <button type="button" class="game-pill game-genshin ${gameId === 'genshin' ? 'active' : ''}" data-open-game="genshin">Genshin</button>
    </div>
  `;

  const filtered = gameChars.filter((c) => {
    if (rarity !== 'all' && String(c.rarity) !== rarity) return false;
    if (element !== 'all' && c.element !== element) return false;
    if (curatedOnly && !c.hasGuide) return false;
    if (q) {
      const hay = [
        c.name,
        c.role,
        c.element,
        ...(c.build?.weapons || []).map((w) => w.name),
        ...(c.build?.sets || []).map((s) => s.name)
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (sort === 'rarity') {
      if (b.rarity !== a.rarity) return b.rarity - a.rarity;
      return a.name.localeCompare(b.name);
    }
    const aBuilt = hasBuildData(state.userData.builds[a.id]) ? 0 : 1;
    const bBuilt = hasBuildData(state.userData.builds[b.id]) ? 0 : 1;
    if (aBuilt !== bBuilt) return aBuilt - bBuilt;
    const aGuide = a.hasGuide ? 0 : 1;
    const bGuide = b.hasGuide ? 0 : 1;
    if (aGuide !== bGuide) return aGuide - bGuide;
    if (b.rarity !== a.rarity) return b.rarity - a.rarity;
    return a.name.localeCompare(b.name);
  });

  $('#catalogMeta').innerHTML = `
    <span>Showing <strong>${filtered.length}</strong> of ${gameChars.length} characters in ${esc(gm.name)}</span>
    <span>Click any card to view builds, teams, and rate your build from <strong>B to SSS+</strong></span>
  `;

  const grid = $('#catalogGrid');
  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state u-span-all">
        No characters match the current filters.<br/>
        <button type="button" class="btn btn-secondary btn-sm u-mt-3" id="resetCatalogFiltersBtn">Reset Filters</button>
      </div>`;
    $('#resetCatalogFiltersBtn')?.addEventListener('click', () => openGameCatalog(gameId));
    return;
  }

  grid.innerHTML = filtered.map((ch) => {
    const isFav = state.userData.favorites.includes(ch.id);
    const savedBuild = state.userData.builds[ch.id];
    const evalRes = savedBuild ? getCachedEval(ch, savedBuild) : null;
    const bisWeapon = ch.build?.weapons?.[0]?.name || null;
    const bisSet = ch.build?.sets?.[0]?.name || null;

    return `
      <article class="char-card" data-id="${esc(ch.id)}" style="--game-accent:${getGameAccent(ch.game)}">
        <div class="card-top">
          <div class="char-identity">
            ${avatarHtml(ch, 48)}
            <div class="u-minw0">
              <h3 class="char-title"><button type="button" class="char-title-btn" data-open-guide="${esc(ch.id)}">${esc(ch.name)}</button></h3>
              <p class="char-role">${esc(ch.role || '')}</p>
            </div>
          </div>
          <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${esc(ch.id)}" title="Toggle favorite" aria-label="Favorite ${esc(ch.name)}" aria-pressed="${isFav}">
            ${icon(isFav ? 'star-filled' : 'star')}
          </button>
        </div>

        <div class="badge-row">
          <span class="badge badge-rarity-${ch.rarity}">${ch.game === 'zzz' ? (ch.rarity === 5 ? 'S-Rank' : 'A-Rank') : `${ch.rarity}★`}</span>
          <span class="badge">${esc(ch.element)}</span>
          ${ch.metaTier ? `<span class="badge badge-tier">${esc(ch.metaTier)}</span>` : ''}
          ${ch.isCustom ? `<span class="badge badge-tier">Custom Guide</span>` : ch.hasGuide ? `<span class="badge badge-curated">Verified Guide</span>` : `<span class="badge">Roster Only</span>`}
        </div>

        <div class="card-preview">
          ${ch.hasGuide
            ? `<div class="card-preview-line" ${bisWeapon ? eqTipAttrs('weapon', ch.game, bisWeapon) : ''}>
                 ${bisWeapon ? renderWeaponThumbHtml(ch.game, bisWeapon, 'xs') : ''}
                 <span><strong>${esc(gm.weaponLabel)}:</strong> ${esc(bisWeapon || 'See guide')}</span>
               </div>
               <div class="card-preview-line" ${bisSet ? eqTipAttrs('set', ch.game, bisSet) : ''}>
                 ${bisSet ? renderSetThumbHtml(ch.game, bisSet, 'xs') : ''}
                 <span><strong>Set:</strong> ${esc(bisSet || 'See guide')}</span>
               </div>`
            : `<div class="muted u-m0">No verified build synced yet · Open Prydwen.gg or add custom guide</div>`
          }
        </div>

        <div class="card-footer">
          ${evalRes
            ? `<span class="rank-chip grade-color" style="--grade-c:${gradeColor(evalRes.rank.grade)}">${evalRes.rank.grade} · ${evalRes.score}</span>`
            : `<span class="muted u-text-xs u-m0">No saved build</span>`
          }
          <button class="btn btn-secondary btn-sm" data-open-build="${esc(ch.id)}">
            ${evalRes ? 'Rate / Edit' : 'Add Build'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

export function initCatalogEvents() {
  let searchTimer = null;

  $('#searchInput').addEventListener('input', (e) => {
    state.catalogFilter.search = e.target.value;
    $('#catalogSearchClearBtn')?.classList.toggle('hidden', !e.target.value.trim());
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderCatalog(), 90);
  });

  $('#searchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#searchInput').value) {
      e.preventDefault();
      $('#searchInput').value = '';
      state.catalogFilter.search = '';
      $('#catalogSearchClearBtn')?.classList.add('hidden');
      renderCatalog();
    }
  });

  $('#catalogSearchClearBtn')?.addEventListener('click', () => {
    $('#searchInput').value = '';
    state.catalogFilter.search = '';
    $('#catalogSearchClearBtn')?.classList.add('hidden');
    $('#searchInput').focus();
    renderCatalog();
  });

  $('#catalogSortGroup')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.catalogFilter.sort = btn.dataset.csort || 'default';
    $$('#catalogSortGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderCatalog();
  });

  $('#raritySegGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.catalogFilter.rarity = btn.dataset.rarity;
    $$('#raritySegGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderCatalog();
  });

  $('#curatedOnlyBtn').addEventListener('click', () => {
    state.catalogFilter.curatedOnly = !state.catalogFilter.curatedOnly;
    $('#curatedOnlyBtn').classList.toggle('active', state.catalogFilter.curatedOnly);
    renderCatalog();
  });

  $('#elementDropdownBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const wrap = $('#elementDropdown');
    const menu = $('#elementDropdownMenu');
    const isOpen = !menu.classList.contains('hidden');
    menu.classList.toggle('hidden', isOpen);
    wrap.classList.toggle('open', !isOpen);
    $('#elementDropdownBtn').setAttribute('aria-expanded', String(!isOpen));
    if (!isOpen) (menu.querySelector('.active') || menu.firstElementChild)?.focus();
  });

  $('#elementDropdownMenu').addEventListener('keydown', (e) => {
    const items = $$('#elementDropdownMenu [data-el-opt]');
    const currentIdx = items.indexOf(document.activeElement);
    const nextIdx = { ArrowDown: currentIdx + 1, ArrowUp: currentIdx - 1, Home: 0, End: items.length - 1 }[e.key];
    if (nextIdx !== undefined) {
      e.preventDefault();
      items[(nextIdx + items.length) % items.length].focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      closeElementDropdown();
      if (e.key === 'Escape') $('#elementDropdownBtn').focus();
    }
  });

  $('#elementDropdownMenu').addEventListener('click', (e) => {
    const item = e.target.closest('[data-el-opt]');
    if (!item) return;
    state.catalogFilter.element = item.dataset.elOpt;
    closeElementDropdown();
    $('#elementDropdownBtn').focus();
    populateElementDropdown();
    renderCatalog();
  });
}
