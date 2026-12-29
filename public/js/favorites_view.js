/** Favorites & Ranking view. */
import { GAME_META, scoreToRank } from '/shared/scoring.js';
import { getCachedEval, hasBuildData } from './build_evaluation.js';
import { eqTipAttrs, renderSetThumbHtml, renderWeaponThumbHtml } from './equipment_icons.js';
import { getGameAccent, state } from './state.js';
import { $, $$, avatarHtml, esc, gradeColor, icon } from './ui_helpers.js';

export function renderFavorites() {
  const favChars = state.userData.favorites
    .map((id) => state.characters.find((c) => c.id === id))
    .filter(Boolean);

  const evaluated = favChars.map((ch) => {
    const rawBuild = state.userData.builds[ch.id];
    const b = hasBuildData(rawBuild) ? rawBuild : null;
    return { ch, build: b, evalRes: b ? getCachedEval(ch, b) : null };
  });

  const builtOnly = evaluated.filter((x) => x.evalRes);
  const avgScore = builtOnly.length
    ? Math.round((builtOnly.reduce((s, x) => s + x.evalRes.score, 0) / builtOnly.length) * 10) / 10
    : 0;
  const avgRank = builtOnly.length ? scoreToRank(avgScore) : null;
  const topBuilt = [...builtOnly].sort((a, b) => b.evalRes.score - a.evalRes.score)[0];

  $('#favKpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total Favorites</div>
      <div class="kpi-value">${favChars.length}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Rated Builds</div>
      <div class="kpi-value">${builtOnly.length} / ${favChars.length}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Account Average</div>
      ${avgRank
        ? `<div class="kpi-value grade-color" style="--grade-c:${gradeColor(avgRank.grade)}">${avgRank.grade} (${avgScore})</div>`
        : `<div class="kpi-value kpi-value-empty">—</div>`
      }
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Highest Ranked</div>
      ${topBuilt
        ? `<div class="kpi-value kpi-value-sm">${esc(topBuilt.ch.name)} <span class="grade-color" style="--grade-c:${gradeColor(topBuilt.evalRes.rank.grade)}">(${topBuilt.evalRes.rank.grade})</span></div>`
        : `<div class="kpi-value kpi-value-empty">—</div>`
      }
    </div>
  `;

  const q = String(state.favFilter.search || '').trim().toLowerCase();
  const clearBtn = $('#favSearchClearBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !q);

  let list = evaluated.filter((x) => {
    if (state.favFilter.game !== 'all' && x.ch.game !== state.favFilter.game) return false;
    if (!q) return true;
    const hay = [
      x.ch.name,
      x.ch.element,
      x.ch.role || '',
      GAME_META[x.ch.game]?.name || '',
      GAME_META[x.ch.game]?.shortName || '',
      x.build?.weapon || '',
      x.build?.primarySet || '',
      x.evalRes?.rank?.grade || ''
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
  if (state.favFilter.sort === 'score-desc') {
    list.sort((a, b) => (b.evalRes?.score ?? -1) - (a.evalRes?.score ?? -1));
  } else if (state.favFilter.sort === 'score-asc') {
    list.sort((a, b) => (a.evalRes?.score ?? 999) - (b.evalRes?.score ?? 999));
  } else {
    list.sort((a, b) => a.ch.name.localeCompare(b.ch.name));
  }

  const favMeta = $('#favMeta');
  if (favMeta) {
    const gameLabel = state.favFilter.game === 'all' ? 'all games' : GAME_META[state.favFilter.game]?.name || state.favFilter.game;
    favMeta.innerHTML = `
      <span>Showing <strong>${list.length}</strong> of ${favChars.length} favorites (${esc(gameLabel)}${q ? ` · matching "${esc(state.favFilter.search.trim())}"` : ''})</span>
      <span>Click <strong>Edit Build</strong> or <strong>Guide</strong> to inspect full details</span>
    `;
  }

  const container = $('#favoritesList');
  if (!list.length) {
    if (q || state.favFilter.game !== 'all') {
      container.innerHTML = `
        <div class="empty-state">
          No favorites matching ${q ? `<strong>"${esc(state.favFilter.search.trim())}"</strong>` : 'this filter'}.<br/>
          <button type="button" class="btn btn-secondary btn-sm u-mt-3" id="resetFavFiltersBtn">Reset Filters</button>
        </div>`;
      $('#resetFavFiltersBtn')?.addEventListener('click', () => {
        state.favFilter.search = '';
        state.favFilter.game = 'all';
        const inp = $('#favSearchInput');
        if (inp) inp.value = '';
        $$('#favGameFilters .game-pill').forEach((p) => p.classList.toggle('active', p.dataset.game === 'all'));
        renderFavorites();
      });
    } else {
      container.innerHTML = `
        <div class="empty-state">
          No favorites saved yet.<br/>
          Pick a game from Home or import your profile via <strong>UID Import (Enka.Network)</strong>!
        </div>`;
    }
    return;
  }

  container.innerHTML = list.map(({ ch, build, evalRes }) => {
    const gm = GAME_META[ch.game];
    const statPills = evalRes
      ? evalRes.statComparisons.slice(0, 4).map((sc) => `
          <div class="mini-stat">
            <span>${esc(sc.label)}:</span>
            <strong>${sc.actual !== null ? `${sc.actual}${esc(sc.unit)}` : '—'}</strong>
            <span class="u-ml-1 u-text-xs">/${sc.ideal}${esc(sc.unit)}</span>
          </div>
        `).join('')
      : '';

    return `
      <div class="fav-row ${evalRes ? '' : 'is-unrated'}" style="--game-accent:${getGameAccent(ch.game)}">
        <div class="char-identity">
          ${avatarHtml(ch, 46)}
          <div class="u-minw0">
            <div class="u-row-wrap">
              <strong class="u-text-md">${esc(ch.name)}</strong>
              <span class="badge badge-${ch.game}">${esc(gm.shortName)}</span>
              <span class="badge">${esc(ch.element)}</span>
            </div>
            <div class="fav-gear-line muted">
              ${build
                ? `<span class="fav-gear-item" ${build.weapon ? eqTipAttrs('weapon', ch.game, build.weapon) : ''}>${build.weapon ? renderWeaponThumbHtml(ch.game, build.weapon, 'xs') : ''}<span>${esc(build.weapon || 'Weapon not set')}</span></span><span class="fav-gear-sep">·</span><span class="fav-gear-item" ${build.primarySet ? eqTipAttrs('set', ch.game, build.primarySet) : ''}>${build.primarySet ? renderSetThumbHtml(ch.game, build.primarySet, 'xs') : ''}<span>${esc(build.primarySet || 'Set not set')}</span></span>`
                : `<span>${esc(ch.role || '')}</span>`
              }
            </div>
            ${!evalRes ? `<div class="fav-unrated-note">No build yet</div>` : ''}
          </div>
        </div>

        <div class="fav-summary-stats">${statPills}</div>

        <div class="u-row-end">
          ${evalRes
            ? `<div class="u-text-right">
                 <div class="rank-chip fav-rank-chip grade-color" style="--grade-c:${gradeColor(evalRes.rank.grade)}">${evalRes.rank.grade} · ${evalRes.score}</div>
                 <div class="muted u-fav-rank-sub">${esc(evalRes.rank.label)}</div>
               </div>`
            : `<span class="badge badge-unrated">Unrated</span>`
          }
          <button class="btn btn-primary btn-sm" data-open-build="${esc(ch.id)}">
            ${evalRes ? 'Edit Build' : 'Set Up Build'}
          </button>
          <button class="btn btn-secondary btn-sm" data-open-guide="${esc(ch.id)}">Guide</button>
          <button class="fav-btn active" data-fav="${esc(ch.id)}" title="Remove from favorites">${icon('star-filled')}</button>
        </div>
      </div>
    `;
  }).join('');
}

export function initFavoritesEvents() {
  const favSearchInput = $('#favSearchInput');

  const favSearchClearBtn = $('#favSearchClearBtn');

  if (favSearchInput) {
    let favSearchTimer = null;
    favSearchInput.addEventListener('input', (e) => {
      state.favFilter.search = e.target.value;
      clearTimeout(favSearchTimer);
      favSearchTimer = setTimeout(() => renderFavorites(), 60);
    });
    favSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && favSearchInput.value) {
        e.preventDefault();
        favSearchInput.value = '';
        state.favFilter.search = '';
        renderFavorites();
      }
    });
  }

  if (favSearchClearBtn) {
    favSearchClearBtn.addEventListener('click', () => {
      state.favFilter.search = '';
      if (favSearchInput) {
        favSearchInput.value = '';
        favSearchInput.focus();
      }
      renderFavorites();
    });
  }

  $('#favGameFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.game-pill');
    if (!btn) return;
    state.favFilter.game = btn.dataset.game;
    $$('#favGameFilters .game-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderFavorites();
  });

  $('#favSortGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.favFilter.sort = btn.dataset.sort;
    $$('#favSortGroup .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderFavorites();
  });
}
