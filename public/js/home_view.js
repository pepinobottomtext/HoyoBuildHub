/** Home view: game selector, recent characters, top builds and global search. */
import { GAME_META, scoreToRank } from '/shared/scoring.js';
import { getCachedEval, hasBuildData } from './build_evaluation.js';
import { eqTipAttrs, renderWeaponThumbHtml } from './equipment_icons.js';
import { renderFavorites } from './favorites_view.js';
import { openModal, switchView } from './navigation.js';
import { GAME_CARDS_INFO, getGameAccent, state } from './state.js';
import { $, $$, avatarHtml, esc, gradeColor, icon, proxyImgUrl } from './ui_helpers.js';

const RECENT_CHARS_STORAGE_KEY = 'hoyo_build_hub_recent_v1';

function getRecentCharIds() {
  try {
    const raw = localStorage.getItem(RECENT_CHARS_STORAGE_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function recordRecentChar(charId) {
  if (!charId) return;
  try {
    const prev = getRecentCharIds().filter((id) => id !== charId);
    const next = [charId, ...prev].slice(0, 12);
    localStorage.setItem(RECENT_CHARS_STORAGE_KEY, JSON.stringify(next));
    state._homeDirty = true;
  } catch {
    // Ignore storage quota errors
  }
}

function clearRecentChars() {
  try {
    localStorage.removeItem(RECENT_CHARS_STORAGE_KEY);
    state._homeDirty = true;
  } catch {
    // Ignore
  }
}

export function renderHome() {
  state._homeDirty = false;
  const ratedEntries = state.characters
    .filter((c) => hasBuildData(state.userData.builds[c.id]))
    .map((ch) => ({ ch, build: state.userData.builds[ch.id], evalRes: getCachedEval(ch, state.userData.builds[ch.id]) }))
    .filter((e) => Boolean(e.evalRes))
    .sort((a, b) => b.evalRes.score - a.evalRes.score);

  const totalChars = state.characters.length;
  const totalBuilt = ratedEntries.length;
  const totalFavs = state.userData.favorites.length;
  const avgScore = totalBuilt
    ? Math.round((ratedEntries.reduce((s, e) => s + e.evalRes.score, 0) / totalBuilt) * 10) / 10
    : 0;
  const avgRank = totalBuilt ? scoreToRank(avgScore) : null;

  const metricsEl = $('#homeHeroMetrics');
  if (metricsEl) {
    metricsEl.innerHTML = `
      <span class="hero-metric-pill"><strong>${totalChars}</strong> Roster Units</span>
      <span class="hero-metric-pill"><strong>${totalFavs}</strong> Favorites</span>
      <span class="hero-metric-pill"><strong>${totalBuilt}</strong> Rated Builds</span>
      ${avgRank ? `<span class="hero-metric-pill hero-metric-rank" style="--metric-color:${gradeColor(avgRank.grade)}">Avg <strong class="grade-color" style="--grade-c:${gradeColor(avgRank.grade)}">${avgRank.grade}</strong> · ${avgScore}</span>` : ''}
    `;
  }

  const grid = $('#gameHubGrid');
  grid.innerHTML = GAME_CARDS_INFO.map((info) => {
    const gm = GAME_META[info.id];
    const chars = state.characters.filter((c) => c.game === info.id);
    const curatedCount = chars.filter((c) => c.hasGuide).length;
    const favChars = chars.filter((c) => state.userData.favorites.includes(c.id));
    const builtChars = chars.filter((c) => hasBuildData(state.userData.builds[c.id]));
    const gameRated = ratedEntries.filter((e) => e.ch.game === info.id);
    const gameAvgScore = gameRated.length
      ? Math.round((gameRated.reduce((s, e) => s + e.evalRes.score, 0) / gameRated.length) * 10) / 10
      : 0;
    const gameAvgRank = gameRated.length ? scoreToRank(gameAvgScore) : null;

    // Showcase 5 portraits per game: user's built/favorite units first, then iconic T0 roster icons
    const showcase = [];
    const seen = new Set();
    const pushChar = (c) => {
      if (!c || !c.icon || seen.has(c.id) || showcase.length >= 5) return;
      seen.add(c.id);
      showcase.push(c);
    };
    for (const c of builtChars) pushChar(c);
    for (const c of favChars) pushChar(c);
    for (const fid of info.featuredIds || []) {
      pushChar(chars.find((c) => c.id === fid));
    }
    for (const c of chars) {
      if (c.rarity === 5) pushChar(c);
    }

    const avatarStripHtml = showcase.map((c) => `
      <span class="hub-roster-avatar rarity-${c.rarity || 5}" title="${esc(c.name)}">
        <img src="${esc(proxyImgUrl(c.icon))}" alt="${esc(c.name)}" width="36" height="36" decoding="async" onerror="this.remove()" />
      </span>
    `).join('');

    return `
      <button type="button" class="game-hub-card" data-card-game="${info.id}" data-open-game="${info.id}" style="--game-accent:${info.accent};--game-accent-2:${info.accentSecondary || info.accent};--game-glow:${info.glow}">
        <div class="hub-banner">
          <img class="hub-banner-img" src="${esc(info.banner)}" alt="${esc(gm.name)}" decoding="async" />
          <div class="hub-banner-overlay"></div>
          <span class="hub-badge">✦ ${esc(info.tag)}</span>
          ${gameAvgRank ? `<span class="hub-avg-pill" title="Average rating across ${gameRated.length} built ${esc(gm.shortName)} units">Avg <strong class="grade-color" style="--grade-c:${gradeColor(gameAvgRank.grade)}">${gameAvgRank.grade}</strong></span>` : ''}
          <div class="hub-roster-strip">${avatarStripHtml}</div>
        </div>

        <div class="hub-body">
          <div class="hub-title-row">
            <h3 class="hub-title">${esc(gm.name)}</h3>
            <span class="hub-theme-tag">${esc(info.themeLabel || '')}</span>
          </div>
          <p class="hub-desc">${esc(info.desc)}</p>

          <div class="hub-stats">
            <div class="hub-stat-cell">
              <div class="hub-stat-num">${chars.length}</div>
              <div class="hub-stat-lbl">Roster</div>
            </div>
            <div class="hub-stat-cell">
              <div class="hub-stat-num">${curatedCount}</div>
              <div class="hub-stat-lbl">Guides</div>
            </div>
            <div class="hub-stat-cell">
              <div class="hub-stat-num">${builtChars.length || favChars.length}</div>
              <div class="hub-stat-lbl">${builtChars.length ? 'Rated' : 'Favorites'}</div>
            </div>
          </div>

          <div class="hub-cta">
            <span>Explore ${esc(gm.shortName)} roster</span>
            <span class="hub-cta-arrow" aria-hidden="true">${icon('arrow-right')}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');

  renderHomeLower(ratedEntries);
}

function renderHomeGamePillsHtml(attrName, activeGame, counts) {
  const opts = [
    { id: 'all', label: 'All', cls: '' },
    { id: 'hsr', label: 'HSR', cls: 'game-hsr' },
    { id: 'zzz', label: 'ZZZ', cls: 'game-zzz' },
    { id: 'genshin', label: 'Genshin', cls: 'game-genshin' }
  ];
  return `
    <div class="home-game-pills" role="group" aria-label="Filter by game">
      ${opts.map((o) => {
        const cnt = counts[o.id] ?? 0;
        const isActive = activeGame === o.id;
        return `
          <button type="button" class="game-pill home-filter-pill ${o.cls} ${isActive ? 'active' : ''}" ${attrName}="${o.id}" aria-pressed="${isActive ? 'true' : 'false'}">
            <span>${o.label}</span>
            <span class="home-pill-cnt">${cnt}</span>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderHomeLower(precomputedRated = null) {
  const ratedEntries = precomputedRated || state.characters
    .filter((c) => hasBuildData(state.userData.builds[c.id]))
    .map((ch) => ({ ch, build: state.userData.builds[ch.id], evalRes: getCachedEval(ch, state.userData.builds[ch.id]) }))
    .filter((e) => Boolean(e.evalRes))
    .sort((a, b) => b.evalRes.score - a.evalRes.score);

  const totalChars = state.characters.length;
  const totalBuilt = ratedEntries.length;
  const totalFavs = state.userData.favorites.length;

  // ---- 1. RECENTLY VIEWED (with per-game filter) ----
  const allRecentChars = getRecentCharIds()
    .map((id) => state.characters.find((c) => c.id === id))
    .filter(Boolean);

  const recentCounts = { all: allRecentChars.length, hsr: 0, zzz: 0, genshin: 0 };
  for (const ch of allRecentChars) {
    if (recentCounts[ch.game] !== undefined) recentCounts[ch.game]++;
  }

  const recentGame = state.homeFilter.recentGame || 'all';
  const filteredRecent = recentGame === 'all'
    ? allRecentChars.slice(0, 6)
    : allRecentChars.filter((c) => c.game === recentGame).slice(0, 6);

  const recentStripHtml = allRecentChars.length
    ? `
      <div class="home-recent-panel">
        <div class="home-panel-head">
          <div class="home-panel-title">
            <span class="eval-sec-dot dot-accent"></span>
            <strong>Recently Viewed</strong>
            <span class="muted u-text-xs">${recentGame === 'all' ? 'Jump right back where you left off' : `${filteredRecent.length} in ${GAME_META[recentGame]?.name || recentGame}`}</span>
          </div>
          <div class="home-panel-head-right">
            ${renderHomeGamePillsHtml('data-home-recent-game', recentGame, recentCounts)}
            <button type="button" class="home-link-btn muted" id="clearRecentCharsBtn">Clear</button>
          </div>
        </div>
        ${filteredRecent.length ? `
          <div class="home-recent-rail">
            ${filteredRecent.map((ch) => {
              const gm = GAME_META[ch.game];
              const ub = state.userData.builds[ch.id];
              const ev = ub ? getCachedEval(ch, ub) : null;
              return `
                <button type="button" class="home-recent-chip" data-jump-char="${esc(ch.id)}" style="--game-accent:${getGameAccent(ch.game)}">
                  ${avatarHtml(ch, 30)}
                  <span class="home-recent-meta">
                    <strong>${esc(ch.name)}</strong>
                    <span>${esc(gm.shortName)} · ${esc(ch.element)}</span>
                  </span>
                  ${ev ? `<span class="home-recent-grade grade-color" style="--grade-c:${gradeColor(ev.rank.grade)}">${ev.rank.grade}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="home-inline-empty">
            <span>No recently viewed <strong>${esc(GAME_META[recentGame]?.name || recentGame)}</strong> characters yet.</span>
            <button type="button" class="home-link-btn" data-home-recent-game="all">Show All</button>
          </div>
        `}
      </div>
    `
    : '';

  // ---- 2. SAVED BUILDS SUMMARY & TOP RATED (with per-game filter) ----
  const ratedCounts = { all: ratedEntries.length, hsr: 0, zzz: 0, genshin: 0 };
  for (const e of ratedEntries) {
    if (ratedCounts[e.ch.game] !== undefined) ratedCounts[e.ch.game]++;
  }

  const ratedGame = state.homeFilter.ratedGame || 'all';
  const visibleRated = ratedGame === 'all'
    ? ratedEntries
    : ratedEntries.filter((e) => e.ch.game === ratedGame);

  const hasAnyRated = ratedEntries.length > 0;
  const hasVisibleRated = visibleRated.length > 0;

  // Featured meta roster used when the user has no rated builds yet
  const featuredChars = !hasAnyRated
    ? [
        'hsr-acheron',
        'hsr-castorice',
        'zzz-miyabi',
        'zzz-astra-yao',
        'gi-arlecchino',
        'gi-neuvillette'
      ]
        .map((id) => state.characters.find((c) => c.id === id))
        .filter(Boolean)
    : [];
  const featuredCounts = { all: featuredChars.length, hsr: 0, zzz: 0, genshin: 0 };
  for (const ch of featuredChars) {
    if (featuredCounts[ch.game] !== undefined) featuredCounts[ch.game]++;
  }
  const visibleFeatured = ratedGame === 'all'
    ? featuredChars
    : featuredChars.filter((ch) => ch.game === ratedGame);

  const tierCounts = { sss: 0, ss: 0, s: 0, other: 0 };
  for (const e of visibleRated) {
    const g = e.evalRes.rank.grade;
    if (g.startsWith('SSS')) tierCounts.sss++;
    else if (g.startsWith('SS')) tierCounts.ss++;
    else if (g.startsWith('S')) tierCounts.s++;
    else tierCounts.other++;
  }

  const visibleAvgScore = hasVisibleRated
    ? Math.round((visibleRated.reduce((s, e) => s + e.evalRes.score, 0) / visibleRated.length) * 10) / 10
    : 0;
  const visibleAvgRank = hasVisibleRated ? scoreToRank(visibleAvgScore) : null;

  const tierPillsHtml = hasVisibleRated
    ? `
      <div class="home-tier-summary">
        ${tierCounts.sss ? `<span class="tier-mini-pill tier-sss"><strong>${tierCounts.sss}</strong> SSS / SSS+</span>` : ''}
        ${tierCounts.ss ? `<span class="tier-mini-pill tier-ss"><strong>${tierCounts.ss}</strong> SS / SS+</span>` : ''}
        ${tierCounts.s ? `<span class="tier-mini-pill tier-s"><strong>${tierCounts.s}</strong> S / S+</span>` : ''}
        ${tierCounts.other ? `<span class="tier-mini-pill tier-other"><strong>${tierCounts.other}</strong> ≤ A+</span>` : ''}
      </div>
    `
    : '';

  const gameMetaForRated = ratedGame !== 'all' ? GAME_META[ratedGame] : null;
  const ratedSubtitle = hasVisibleRated
    ? (gameMetaForRated
        ? `${visibleRated.length} rated in ${gameMetaForRated.name} · Avg ${visibleAvgRank.grade} (${visibleAvgScore})`
        : `${totalBuilt} rated across all games`)
    : hasAnyRated
      ? `No rated builds in ${gameMetaForRated?.name || ratedGame} yet`
      : (gameMetaForRated
          ? `${visibleFeatured.length} featured in ${gameMetaForRated.name} · Click any character to inspect their guide`
          : 'Click any character to inspect their guide');

  let spotlightBodyHtml = '';
  if (hasVisibleRated) {
    const cards = visibleRated.slice(0, 6).map(({ ch, build, evalRes }) => {
      const gm = GAME_META[ch.game];
      const barPct = Math.min(100, Math.max(8, Math.round(evalRes.score)));
      return `
        <button type="button" class="home-spot-card" data-open-build="${esc(ch.id)}" style="--game-accent:${getGameAccent(ch.game)}">
          ${avatarHtml(ch, 46)}
          <div class="home-spot-info">
            <div class="home-spot-top">
              <strong class="home-spot-name">${esc(ch.name)}</strong>
              <span class="home-spot-game">${esc(gm.shortName)}</span>
            </div>
            <div class="home-spot-gear" ${build.weapon ? eqTipAttrs('weapon', ch.game, build.weapon) : ''}>
              ${build.weapon ? renderWeaponThumbHtml(ch.game, build.weapon, 'xs') : ''}
              <span>${esc(build.weapon || ch.role || '')}</span>
            </div>
          </div>
          <div class="home-spot-rank">
            <span class="home-spot-grade grade-color" style="--grade-c:${gradeColor(evalRes.rank.grade)}">${evalRes.rank.grade}</span>
            <span class="home-spot-score">${evalRes.score}</span>
            <span class="home-spot-minibar" aria-hidden="true"><span class="dyn-w grade-bg" style="--pct:${barPct}%;--grade-c:${gradeColor(evalRes.rank.grade)}"></span></span>
          </div>
        </button>
      `;
    }).join('');
    spotlightBodyHtml = `<div class="home-spot-grid">${cards}</div>`;
  } else if (hasAnyRated && gameMetaForRated) {
    spotlightBodyHtml = `
      <div class="home-inline-empty">
        <span>No saved builds for <strong>${esc(gameMetaForRated.name)}</strong> yet — add one manually or import your Showcase.</span>
        <div class="home-inline-empty-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-open-game="${esc(ratedGame)}">Explore ${esc(gameMetaForRated.shortName)}</button>
          <button type="button" class="btn btn-primary btn-sm" data-goto-enka="${esc(ratedGame)}">Import via Enka</button>
        </div>
      </div>
    `;
  } else {
    const cards = visibleFeatured.map((ch) => {
      const gm = GAME_META[ch.game];
      const bisWep = ch.build?.weapons?.[0]?.name || '';
      return `
        <button type="button" class="home-spot-card" data-open-guide="${esc(ch.id)}" style="--game-accent:${getGameAccent(ch.game)}">
          ${avatarHtml(ch, 44)}
          <div class="home-spot-info">
            <div class="home-spot-top">
              <strong class="home-spot-name">${esc(ch.name)}</strong>
              <span class="home-spot-game">${esc(gm.shortName)}</span>
            </div>
            <div class="home-spot-gear" ${bisWep ? eqTipAttrs('weapon', ch.game, bisWep) : ''}>
              ${bisWep ? renderWeaponThumbHtml(ch.game, bisWep, 'xs') : ''}
              <span>${esc(bisWep || ch.role || '')}</span>
            </div>
          </div>
          <div class="home-spot-rank">
            <span class="badge badge-tier">${esc(ch.metaTier || 'Meta')}</span>
          </div>
        </button>
      `;
    }).join('');
    spotlightBodyHtml = `<div class="home-spot-grid">${cards}</div>`;
  }

  const favBtnLabel = gameMetaForRated
    ? `View ${gameMetaForRated.shortName} in Favorites (${visibleRated.length})`
    : `View all Favorites (${totalFavs})`;

  const spotlightPillCounts = hasAnyRated ? ratedCounts : featuredCounts;

  $('#homeQuickStrip').innerHTML = `
    ${recentStripHtml}

    <div class="home-spotlight-panel">
      <div class="home-panel-head">
        <div class="home-panel-title">
          <span class="eval-sec-dot dot-gold"></span>
          <strong>${hasAnyRated ? 'Saved Builds Summary & Top Rated' : 'Featured Meta Characters'}</strong>
          <span class="muted u-text-xs">${esc(ratedSubtitle)}</span>
        </div>
        ${hasAnyRated ? `<button type="button" class="home-link-btn" id="homeOpenFavFilteredBtn"><span>${esc(favBtnLabel)}</span> ${icon('arrow-right')}</button>` : ''}
      </div>

      <div class="home-panel-toolbar">
        ${renderHomeGamePillsHtml('data-home-rated-game', ratedGame, spotlightPillCounts)}
        ${tierPillsHtml}
      </div>

      ${spotlightBodyHtml}
    </div>

    <div class="home-actions-dock">
      <button type="button" class="home-action-tile" data-go-view="enka">
        <span class="home-action-ico ico-enka">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </span>
        <div class="home-action-copy">
          <strong>Import via Enka UID</strong>
          <span>Auto-pull Showcase stats &amp; substat rolls</span>
        </div>
        <span class="home-action-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </button>

      <button type="button" class="home-action-tile" data-go-view="favorites">
        <span class="home-action-ico ico-fav">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </span>
        <div class="home-action-copy">
          <strong>Favorites &amp; Ranking</strong>
          <span>${totalFavs} saved · ${totalBuilt} rated (B → SSS+)</span>
        </div>
        <span class="home-action-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </button>

      <button type="button" class="home-action-tile" data-go-view="manage">
        <span class="home-action-ico ico-sync">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
        </span>
        <div class="home-action-copy">
          <strong>Sync, Guides &amp; Backup</strong>
          <span>${totalChars} units · ${state.stats.memoryMB} MB RAM</span>
        </div>
        <span class="home-action-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </button>
    </div>
  `;

  $('#clearRecentCharsBtn')?.addEventListener('click', () => {
    clearRecentChars();
    state.homeFilter.recentGame = 'all';
    renderHomeLower(ratedEntries);
  });

  $('#homeOpenFavFilteredBtn')?.addEventListener('click', () => {
    const g = state.homeFilter.ratedGame || 'all';
    state.favFilter.game = g;
    $$('#favGameFilters .game-pill').forEach((p) => p.classList.toggle('active', p.dataset.game === g));
    renderFavorites();
    switchView('favorites');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  $$('#homeQuickStrip [data-home-rated-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.homeFilter.ratedGame = btn.dataset.homeRatedGame || 'all';
      renderHomeLower(ratedEntries);
    });
  });

  $$('#homeQuickStrip [data-home-recent-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.homeFilter.recentGame = btn.dataset.homeRecentGame || 'all';
      renderHomeLower(ratedEntries);
    });
  });
}

function renderHomeSearchResults(query) {
  const box = $('#homeSearchResults');
  if (!box) return;
  const q = String(query || '').trim().toLowerCase();
  if (!q) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  const matches = state.characters
    .filter((c) => {
      const hay = `${c.name} ${c.element} ${c.role || ''} ${GAME_META[c.game]?.name || ''}`.toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return (b.rarity || 0) - (a.rarity || 0) || a.name.localeCompare(b.name);
    })
    .slice(0, 8);

  if (!matches.length) {
    box.innerHTML = `<div class="home-search-empty">No character found for "${esc(query)}"</div>`;
    box.classList.remove('hidden');
    return;
  }

  box.innerHTML = matches.map((ch) => {
    const gm = GAME_META[ch.game];
    const ub = state.userData.builds[ch.id];
    const ev = hasBuildData(ub) ? getCachedEval(ch, ub) : null;
    return `
      <button type="button" class="home-search-item" data-jump-char="${esc(ch.id)}">
        ${avatarHtml(ch, 34)}
        <div class="home-search-item-info">
          <strong>${esc(ch.name)}</strong>
          <span class="muted">${esc(gm.shortName)} · ${esc(ch.element)}${ch.role ? ` · ${esc(ch.role)}` : ''}</span>
        </div>
        ${ev ? `<span class="rank-pill grade-color" style="--grade-c:${gradeColor(ev.rank.grade)}">${ev.rank.grade}</span>` : `<span class="muted">Guide ${icon('arrow-up-right')}</span>`}
      </button>
    `;
  }).join('');
  box.classList.remove('hidden');
}

export function initHomeSearchEvents() {
  const homeSearchInput = $('#homeGlobalSearch');

  const homeSearchResults = $('#homeSearchResults');

  const homeSearchClearBtn = $('#homeSearchClearBtn');

  const homeSearchKbd = $('#homeSearchKbd');

  const syncHomeSearchChrome = () => {
    const hasVal = Boolean(homeSearchInput?.value?.trim());
    if (homeSearchClearBtn) homeSearchClearBtn.classList.toggle('hidden', !hasVal);
    if (homeSearchKbd) homeSearchKbd.classList.toggle('hidden', hasVal);
  };

  if (homeSearchInput && homeSearchResults) {
    homeSearchInput.addEventListener('input', () => {
      syncHomeSearchChrome();
      renderHomeSearchResults(homeSearchInput.value);
    });
    homeSearchInput.addEventListener('focus', () => {
      if (homeSearchInput.value.trim()) renderHomeSearchResults(homeSearchInput.value);
    });
    homeSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = homeSearchResults.querySelector('[data-jump-char]');
        if (first) {
          e.preventDefault();
          openModal(first.dataset.jumpChar, 'guide');
          homeSearchResults.classList.add('hidden');
          homeSearchInput.value = '';
          syncHomeSearchChrome();
        }
      } else if (e.key === 'Escape') {
        homeSearchResults.classList.add('hidden');
        homeSearchInput.value = '';
        syncHomeSearchChrome();
        homeSearchInput.blur();
      }
    });
    homeSearchClearBtn?.addEventListener('click', () => {
      homeSearchInput.value = '';
      homeSearchResults.classList.add('hidden');
      syncHomeSearchChrome();
      homeSearchInput.focus();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.home-search-wrap')) {
        homeSearchResults.classList.add('hidden');
      }
    });
    homeSearchResults.addEventListener('click', (e) => {
      if (e.target.closest('[data-jump-char]')) {
        homeSearchResults.classList.add('hidden');
        homeSearchInput.value = '';
        syncHomeSearchChrome();
      }
    });
  }
}
