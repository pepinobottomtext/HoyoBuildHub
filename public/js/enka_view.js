/** UID Import view (Enka.Network). */
import { evaluateBuild, GAME_META } from '/shared/scoring.js';
import { renderWeaponThumbHtml } from './equipment_icons.js';
import { renderAll } from './navigation.js';
import { getGameAccent, state } from './state.js';
import { $, $$, api, avatarHtml, esc, gradeColor, initials, showToast } from './ui_helpers.js';

export function syncEnkaUidInput() {
  const inp = $('#enkaUid');
  if (inp) inp.value = state.userData.lastUid?.[state.enkaGame] || '';
}

export function selectEnkaGame(gameId, { focusInput = false, preserveUid = false } = {}) {
  if (!gameId) return;
  state.enkaGame = gameId;
  $$('#enkaGamePicker .game-pill').forEach((b) => b.classList.toggle('active', b.dataset.enkaGame === gameId));
  $$('#enkaSupportedPanel .enka-supported-tile').forEach((t) => {
    const active = t.dataset.supportedGame === gameId;
    t.classList.toggle('is-selected', active);
    t.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  if (!preserveUid) syncEnkaUidInput();
  if (focusInput) $('#enkaUid')?.focus();
}

export function renderEnkaSupportedGames() {
  const host = $('#enkaSupportedPanel');
  if (!host) return;

  const defs = [
    {
      id: 'hsr',
      short: 'HSR',
      name: 'Honkai: Star Rail',
      accentVar: 'var(--hsr)',
      imports: ['Character & Eidolons', 'Light Cone', 'Relics & Planars', 'Substats & Rolls']
    },
    {
      id: 'zzz',
      short: 'ZZZ',
      name: 'Zenless Zone Zero',
      accentVar: 'var(--zzz)',
      imports: ['Agent & Mindscapes', 'W-Engine', 'Drive Discs (1–6)', 'Substats & Rolls']
    },
    {
      id: 'genshin',
      short: 'Genshin',
      name: 'Genshin Impact',
      accentVar: 'var(--genshin)',
      imports: ['Character & Constellations', 'Weapon', 'Artifact Sets', 'Substats & Rolls']
    }
  ];

  const tilesHtml = defs.map((g) => {
    const count = state.characters.filter((c) => c.game === g.id).length;
    const isSelected = state.enkaGame === g.id;
    return `
      <button type="button" class="enka-supported-tile enka-tile-${g.id} ${isSelected ? 'is-selected' : ''}" data-supported-game="${g.id}" aria-pressed="${isSelected ? 'true' : 'false'}">
        <div class="enka-supported-top">
          <span class="enka-supported-title">
            <span class="enka-supported-dot" aria-hidden="true"></span>
            <strong>${esc(g.name)}</strong>
          </span>
          <span class="enka-supported-badge">${esc(g.short)}</span>
        </div>
        <div class="enka-supported-count"><strong>${count}</strong> characters in catalog</div>
        <div class="enka-supported-imports">
          ${g.imports.map((tag) => `<span class="enka-import-chip">${esc(tag)}</span>`).join('')}
        </div>
      </button>
    `;
  }).join('');

  host.innerHTML = `
    <div class="enka-supported-head">
      <div>
        <h3>Supported Games</h3>
        <p class="muted">Click a game to select it in the Showcase importer above.</p>
      </div>
      <span class="enka-recent-count">${state.characters.length} total units</span>
    </div>
    <div class="enka-supported-grid">${tilesHtml}</div>
  `;

  $$('[data-supported-game]', host).forEach((btn) => {
    btn.addEventListener('click', () => {
      selectEnkaGame(btn.dataset.supportedGame, { focusInput: true });
    });
  });
}

export function renderEnkaRecentImports() {
  const host = $('#enkaRecentPanel');
  if (!host) return;
  const lastUid = state.userData.lastUid || {};
  const builds = state.userData.builds || {};
  const charById = new Map(state.characters.map((c) => [c.id, c]));

  const entries = ['genshin', 'hsr', 'zzz']
    .filter((gameId) => Boolean(lastUid[gameId]))
    .map((gameId) => {
      let totalBuilds = 0;
      let withPieces = 0;
      let latestMs = 0;
      for (const [charId, build] of Object.entries(builds)) {
        const ch = charById.get(charId);
        if (!ch || ch.game !== gameId) continue;
        totalBuilds += 1;
        if (Array.isArray(build?.pieces) && build.pieces.length > 0) withPieces += 1;
        if (build?.updatedAt) {
          const ms = Date.parse(build.updatedAt);
          if (Number.isFinite(ms) && ms > latestMs) latestMs = ms;
        }
      }
      return {
        gameId,
        uid: String(lastUid[gameId]),
        totalBuilds,
        withPieces,
        latestDate: latestMs ? new Date(latestMs).toLocaleDateString() : 'Saved UID'
      };
    });

  if (!entries.length) {
    host.innerHTML = `
      <div class="enka-empty-state">
        <div class="enka-empty-head">
          <div class="enka-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </div>
          <div>
            <h3>No Recent Imports Yet</h3>
            <p class="muted">Follow these three quick steps to pull your Showcase:</p>
          </div>
        </div>
        <ol class="enka-steps">
          <li><span class="enka-step-num">1</span><span>Open your profile in game</span></li>
          <li><span class="enka-step-num">2</span><span>Enable <strong>Show Character Details</strong></span></li>
          <li><span class="enka-step-num">3</span><span>Paste your UID and click <strong>Load Showcase</strong></span></li>
        </ol>
      </div>
    `;
    return;
  }

  const cardsHtml = entries.map((item) => {
    const gm = GAME_META[item.gameId];
    const countText = item.totalBuilds
      ? `${item.totalBuilds} saved ${item.totalBuilds === 1 ? 'character' : 'characters'}${item.withPieces ? ` · ${item.withPieces} with gear` : ''}`
      : 'Ready to fetch Showcase';
    return `
      <div class="enka-recent-card enka-recent-${esc(item.gameId)}">
        <div class="enka-recent-head">
          <span class="enka-recent-game">
            <span class="enka-recent-dot" aria-hidden="true"></span>
            <strong>${esc(gm.name)}</strong>
          </span>
          <span class="enka-recent-date">${esc(item.latestDate)}</span>
        </div>
        <div class="enka-recent-uid">UID ${esc(item.uid)}</div>
        <div class="enka-recent-meta">${esc(countText)}</div>
        <div class="enka-recent-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-load-recent-game="${esc(item.gameId)}" data-load-recent-uid="${esc(item.uid)}">Load Showcase</button>
        </div>
      </div>
    `;
  }).join('');

  host.innerHTML = `
    <div class="enka-recent-header">
      <div>
        <h3>Recent Imports</h3>
        <p class="muted">Saved UIDs linked to your local builds. Click any card to refresh its Showcase.</p>
      </div>
      <span class="enka-recent-count">${entries.length} ${entries.length === 1 ? 'account' : 'accounts'}</span>
    </div>
    <div class="enka-recent-grid">${cardsHtml}</div>
  `;

  $$('[data-load-recent-uid]', host).forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = btn.dataset.loadRecentGame;
      const u = btn.dataset.loadRecentUid;
      if (!g || !u) return;
      selectEnkaGame(g, { preserveUid: true });
      $('#enkaUid').value = u;
      $('#enkaForm')?.requestSubmit();
    });
  });
}

async function handleEnkaFetch(e) {
  e.preventDefault();
  const game = state.enkaGame;
  const uid = $('#enkaUid').value.trim();
  const statusEl = $('#enkaStatus');
  const resultsEl = $('#enkaResults');
  const btn = $('#enkaSubmitBtn');

  btn.disabled = true;
  btn.textContent = 'Loading...';
  statusEl.innerHTML = `<div class="loading-state"><span class="spinner-dot" aria-hidden="true"></span><span>Querying Enka.Network Showcase...</span></div>`;
  resultsEl.innerHTML = '';

  try {
    const res = await api('/api/enka', {
      method: 'POST',
      body: JSON.stringify({ game, uid })
    });
    state.enkaResponse = res;
    state.userData.lastUid[game] = res.uid;
    renderEnkaRecentImports();

    statusEl.innerHTML = `
      <div class="u-enka-status-bar">
        <div>
          <strong>${esc(res.player.nickname)}</strong> (Lv. ${res.player.level}) ·
          ${res.characters.length} Showcase characters ·
          <span class="muted">${res.fromCache ? 'From local cache' : 'Live fetch'} (TTL ${res.ttl}s)</span>
        </div>
        ${res.characters.length
          ? `<button class="btn btn-primary btn-sm" id="importAllEnkaBtn">Import All to Favorites</button>`
          : ''
        }
      </div>
    `;

    if (!res.characters.length) {
      resultsEl.innerHTML = `<div class="empty-state">Profile found, but no characters are visible in the public Showcase.</div>`;
      return;
    }

    resultsEl.innerHTML = res.characters.map((ec, idx) => {
      const match = ec.catalogId ? state.characters.find((c) => c.id === ec.catalogId) : null;
      const previewEval = match ? evaluateBuild(match, ec.build) : null;
      const gm = GAME_META[game];
      const fieldMap = Object.fromEntries(gm.statFields.map((f) => [f.key, f]));
      const targetKeys = new Set((match?.build?.statTargets || []).map((t) => t.key));
      const statEntries = Object.entries(ec.build.stats || {}).filter(([, v]) => v !== '' && v !== 0 && v !== null);
      const orderedEntries = targetKeys.size
        ? [
            ...statEntries.filter(([k]) => targetKeys.has(k)),
            ...statEntries.filter(([k]) => !targetKeys.has(k))
          ]
        : statEntries;
      const statsSummary = orderedEntries
        .slice(0, 5)
        .map(([k, v]) => {
          const fm = fieldMap[k];
          const label = fm?.label || k;
          const unit = fm?.unit || '';
          return `<span class="mini-stat"><span>${esc(label)}:</span><strong>${esc(v)}${esc(unit)}</strong></span>`;
        })
        .join('');
      const setLabel = [ec.build.primarySet, ec.build.secondarySet].filter(Boolean).join(' + ');

      return `
        <div class="fav-row" style="--game-accent:${getGameAccent(game)}">
          <div class="char-identity">
            ${match ? avatarHtml(match, 44) : `<div class="char-avatar avatar-44"><span class="char-avatar-fb">${esc(initials(ec.name))}</span></div>`}
            <div class="u-minw0">
              <div class="u-row-sm">
                <strong>${esc(ec.name)}</strong>
                <span class="badge">Lv.${ec.level}</span>
                <span class="badge">${gm.constellationLabel[0]}${ec.constellation}</span>
              </div>
              <div class="fav-gear-line muted">
                ${ec.build.weapon ? renderWeaponThumbHtml(game, ec.build.weapon, 'xs') : ''}
                <span>${esc(ec.build.weapon || 'Weapon not detected')}</span>
                <span class="fav-gear-sep">·</span>
                <span>${esc(setLabel || 'Set to complete')}</span>
              </div>
            </div>
          </div>
          <div class="fav-summary-stats">
            ${statsSummary || `<span class="muted">Partial stats: complete in editor or use OCR after importing.</span>`}
          </div>
          <div class="u-row-wrap">
            ${previewEval
              ? `<span class="rank-chip grade-color" style="--grade-c:${gradeColor(previewEval.rank.grade)}">${previewEval.rank.grade} · ${previewEval.score}</span>`
              : `<span class="badge">Not in catalog</span>`
            }
            <button class="btn btn-primary btn-sm" data-import-enka="${idx}" ${!match ? 'disabled title="Sync catalog from GitHub first"' : ''}>
              Import to Favorites
            </button>
          </div>
        </div>
      `;
    }).join('');

    const importAllBtn = $('#importAllEnkaBtn');
    if (importAllBtn) {
      importAllBtn.addEventListener('click', async () => {
        let count = 0;
        for (const ec of res.characters) {
          if (!ec.catalogId) continue;
          const saved = await api('/api/builds', {
            method: 'POST',
            body: JSON.stringify({ characterId: ec.catalogId, build: ec.build, addToFavorites: true })
          });
          state.userData.builds[ec.catalogId] = saved.build;
          state.userData.favorites = saved.favorites;
          count++;
        }
        renderAll();
        showToast(`Imported ${count} characters to Favorites!`);
      });
    }
  } catch (err) {
    statusEl.innerHTML = `<div class="error-callout">${esc(err.message)}</div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Load Showcase';
  }
}

export function initEnkaEvents() {
  $('#enkaGamePicker').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-enka-game]');
    if (!btn) return;
    selectEnkaGame(btn.dataset.enkaGame);
  });

  $('#enkaForm').addEventListener('submit', handleEnkaFetch);
}
