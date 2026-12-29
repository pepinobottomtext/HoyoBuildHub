import { GAME_META, RANK_TIERS, evaluateBuild, evaluatePieces, scoreToRank } from '/shared/scoring.js';
import {
  buildGuideFromForm,
  fillBlankFormValues,
  findCharacterByName,
  guideToFormValues
} from '/shared/guide_form.js';

const GAME_CARDS_INFO = [
  {
    id: 'hsr',
    tag: 'Astral Express · Turn-Based RPG',
    themeLabel: 'Astral Tech',
    desc: 'Light Cones, Cavern Relics, Planar Ornaments, SPD breakpoints, and endgame teams.',
    banner: '/banners/hsr.webp',
    featuredIds: ['hsr-acheron', 'hsr-castorice', 'hsr-the-herta', 'hsr-feixiao', 'hsr-sunday'],
    accent: '#8b5cf6',
    accentSecondary: '#60a5fa',
    glow: 'rgba(139, 92, 246, 0.28)'
  },
  {
    id: 'zzz',
    tag: 'New Eridu · Action RPG',
    themeLabel: 'Urban Street',
    desc: 'W-Engines, 4pc + 2pc Drive Discs, Anomaly / Impact / DEF / CRIT targets, and squad comps.',
    banner: '/banners/zzz.webp',
    featuredIds: ['zzz-miyabi', 'zzz-sunbringer', 'zzz-astra-yao', 'zzz-jane-doe', 'zzz-yixuan'],
    accent: '#ff6b1a',
    accentSecondary: '#f59e0b',
    glow: 'rgba(255, 107, 26, 0.28)'
  },
  {
    id: 'genshin',
    tag: 'Teyvat · Open World RPG',
    themeLabel: 'Celestial Fantasy',
    desc: '5★ & 4★ Weapons, Artifact Sets, multi-role builds, ER/EM thresholds, and Abyss teams.',
    banner: '/banners/genshin.webp',
    featuredIds: ['gi-arlecchino', 'gi-furina', 'gi-mavuika', 'gi-neuvillette', 'gi-citlali'],
    accent: '#22d3ee',
    accentSecondary: '#2dd4bf',
    glow: 'rgba(34, 211, 238, 0.28)'
  }
];

function getGameThemeInfo(gameId) {
  return GAME_CARDS_INFO.find((g) => g.id === gameId) || null;
}

function getGameAccent(gameId) {
  return getGameThemeInfo(gameId)?.accent || GAME_META[gameId]?.accent || '#6366f1';
}

function applyActiveGameTheme(gameId) {
  const root = document.documentElement;
  const chip = $('#activeGameChip');
  if (gameId && GAME_META[gameId]) {
    root.dataset.gameTheme = gameId;
    if (chip) {
      chip.textContent = GAME_META[gameId].shortName;
      chip.className = `active-game-chip badge-${gameId}`;
    }
  } else {
    delete root.dataset.gameTheme;
    if (chip) {
      chip.textContent = '';
      chip.className = 'active-game-chip hidden';
    }
  }
  $$('[data-sidebar-game]').forEach((btn) => {
    btn.classList.toggle('active', Boolean(gameId && btn.dataset.sidebarGame === gameId));
  });
}

const state = {
  characters: [],
  equipment: {
    genshin: { weapons: [], primarySets: [], secondarySets: [] },
    hsr: { weapons: [], primarySets: [], secondarySets: [] },
    zzz: { weapons: [], primarySets: [], secondarySets: [] }
  },
  userData: { favorites: [], builds: {}, customGuides: {}, lastUid: {} },
  syncMeta: { updatedAt: null, sources: [], syncedCount: 0 },
  stats: { cacheFiles: 0, cacheSizeKB: 0, memoryMB: 0 },
  activeView: 'home',
  selectedGame: null,
  catalogFilter: { search: '', rarity: 'all', element: 'all', curatedOnly: false, sort: 'default' },
  favFilter: { game: 'all', sort: 'score-desc', search: '' },
  homeFilter: { ratedGame: 'all', recentGame: 'all' },
  enkaGame: 'genshin',
  modalCharId: null,
  modalTab: 'guide',
  modalBuildIdx: 0,
  charReturnView: 'home',
  charReturnScrollY: 0,
  charHistory: [],
  draftBuild: null,
  savedDraftSnapshot: '',
  editedGuideId: null,
  piecesEditMode: false,
  enkaResponse: null,
  recoveryNotified: false,
  _homeDirty: true,
  update: {
    state: 'idle',
    currentVersion: '1.3.2',
    latestVersion: null,
    assetSize: 0,
    downloadedBytes: 0,
    progressPct: 0,
    speedKBps: 0,
    canAutoInstall: false,
    platformMode: 'linux-local',
    dismissed: false,
    notifiedReady: false,
    manualCheck: false,
    pollTimer: null
  }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function parseDecimalInput(raw) {
  const s = String(raw ?? '').trim().replace(/,/g, '.');
  if (s === '') return '';
  const n = Number(s);
  return Number.isFinite(n) ? n : '';
}

function formatDecimalValue(val) {
  if (val === '' || val === null || val === undefined) return '';
  return String(val).replace(/,/g, '.');
}

const GRADE_VAR_MAP = {
  'SSS+': '--grade-sssplus',
  'SSS': '--grade-sss',
  'SS+': '--grade-ssplus',
  'SS': '--grade-ss',
  'S+': '--grade-splus',
  'S': '--grade-s',
  'A+': '--grade-aplus',
  'A': '--grade-a',
  'B+': '--grade-bplus',
  'B': '--grade-b'
};

function gradeColor(grade) {
  const token = GRADE_VAR_MAP[String(grade || 'B').toUpperCase()] || '--grade-b';
  return `var(${token})`;
}

function resolveGradeColor(grade) {
  const token = GRADE_VAR_MAP[String(grade || 'B').toUpperCase()] || '--grade-b';
  const val = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return val || '#94a3b8';
}

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const UI_ICON_PATHS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  'star-filled': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'
};

function icon(name, cls = '') {
  const body = UI_ICON_PATHS[name];
  if (!body) return '';
  return `<svg class="ui-icon${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function formatAppVersion(ver) {
  const v = String(ver || '').trim().replace(/^v/i, '');
  if (!v || /^0+(\.0+)*$/.test(v)) return 'dev build';
  return `v${v}`;
}

function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

function proxyImgUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.startsWith('https://')) {
    return `/api/img?u=${encodeURIComponent(s)}`;
  }
  return s;
}

function avatarHtml(ch, size = 48) {
  const mono = esc(initials(ch.name));
  const szCls = size !== 48 ? ' avatar-sized' : '';
  const style = size !== 48 ? `style="--sz:${size}px"` : '';
  if (ch.icon) {
    return `
      <div class="char-avatar rarity-${ch.rarity || 5}${szCls}" ${style}>
        <span class="char-avatar-fb">${mono}</span>
        <img src="${esc(proxyImgUrl(ch.icon))}" alt="${esc(ch.name)}" width="${size}" height="${size}" decoding="async" onload="this.previousElementSibling?.remove()" onerror="this.remove()" />
      </div>
    `;
  }
  return `<div class="char-avatar rarity-${ch.rarity || 5}${szCls}" ${style}><span class="char-avatar-fb">${mono}</span></div>`;
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

/** Asks to confirm an action that loses data. Resolves to true only when the user accepts. */
function confirmAction({ title, message, acceptLabel, cancelLabel = 'Cancel' }) {
  const dialog = $('#actionConfirmDialog');
  if (dialog.open) return Promise.resolve(false);
  $('#actionConfirmTitle').textContent = title;
  $('#actionConfirmMessage').textContent = message;
  $('#actionConfirmAcceptBtn').textContent = acceptLabel;
  $('#actionConfirmCancelBtn').textContent = cancelLabel;
  dialog.returnValue = '';
  dialog.showModal();
  $('#actionConfirmCancelBtn').focus();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'accept'), { once: true });
  });
}

function markDraftSaved(snapshot = JSON.stringify(state.draftBuild)) {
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

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP Error ${res.status}`);
  return data;
}

const _evalCache = new WeakMap();
function hasBuildData(build) {
  if (!build || typeof build !== 'object') return false;
  if (String(build.weapon || '').trim()) return true;
  if (String(build.primarySet || '').trim()) return true;
  if (String(build.secondarySet || '').trim()) return true;
  if (build.mainStats && typeof build.mainStats === 'object') {
    for (const v of Object.values(build.mainStats)) {
      if (String(v || '').trim()) return true;
    }
  }
  if (build.stats && typeof build.stats === 'object') {
    for (const v of Object.values(build.stats)) {
      if (v !== null && v !== undefined && String(v).trim() !== '' && Number.isFinite(Number(String(v).replace(',', '.')))) {
        return true;
      }
    }
  }
  return false;
}

function getShortSetLabel(game) {
  if (game === 'hsr') return 'Relic Set';
  if (game === 'zzz') return 'Drive Disc Set';
  return 'Artifact Set';
}

function getCachedEval(ch, build) {
  if (!ch || !hasBuildData(build)) return null;
  let byChar = _evalCache.get(build);
  if (!byChar) {
    byChar = new Map();
    _evalCache.set(build, byChar);
  }
  const key = `${ch.id}:${ch.role || ''}`;
  if (byChar.has(key)) return byChar.get(key);
  const res = evaluateBuild(ch, build);
  byChar.set(key, res);
  return res;
}

function syncWorkspaceLayoutMode() {
  const isChar = state.activeView === 'character';
  const isDense = isChar && (state.modalTab === 'mybuild' || state.modalTab === 'pieces');
  $('.main-content')?.classList.toggle('is-wide-view', isDense);
  $('#updateBanner')?.classList.toggle('is-wide-view', isDense);
  $('#view-character')?.classList.toggle('is-mybuild-tab', isChar && state.modalTab === 'mybuild');
}

function switchView(viewName) {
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

function openGameCatalog(gameId) {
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

const iconLookups = {
  genshin: { weapons: new Map(), sets: new Map() },
  hsr: { weapons: new Map(), sets: new Map() },
  zzz: { weapons: new Map(), sets: new Map() }
};

function normIconKey(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function buildIconLookups() {
  for (const game of ['genshin', 'hsr', 'zzz']) {
    const wMap = new Map();
    const sMap = new Map();
    const eq = state.equipment?.[game] || {};
    for (const w of eq.weapons || []) {
      if (w?.name) wMap.set(normIconKey(w.name), w);
    }
    for (const s of [...(eq.primarySets || []), ...(eq.secondarySets || [])]) {
      const base = s.baseName || String(s.name || '').replace(/\s*\(\d+pc\)$/i, '').trim();
      if (base && !sMap.has(normIconKey(base))) sMap.set(normIconKey(base), s);
      if (s.name && !sMap.has(normIconKey(s.name))) sMap.set(normIconKey(s.name), s);
    }
    iconLookups[game] = { weapons: wMap, sets: sMap };
  }
}

function findWeaponMeta(game, name) {
  const m = iconLookups[game]?.weapons;
  if (!m || !name) return null;
  const k = normIconKey(name);
  if (m.has(k)) return m.get(k);
  for (const [mk, val] of m.entries()) {
    if (k.length >= 5 && (mk.includes(k) || k.includes(mk))) return val;
  }
  return null;
}

function findSingleSetMeta(game, rawName) {
  const m = iconLookups[game]?.sets;
  if (!m || !rawName) return null;
  const clean = String(rawName)
    .replace(/\s*\(\d+pc\)/gi, '')
    .replace(/^Choose\s+2pc\s*\+\s*2pc:\s*/i, '')
    .trim();
  const k = normIconKey(clean);
  if (m.has(k)) return m.get(k);
  for (const [mk, val] of m.entries()) {
    if (k.length >= 5 && (mk.includes(k) || k.includes(mk))) return val;
  }
  return null;
}

function eqTipAttrs(kind, game, name) {
  const clean = String(name || '').trim();
  if (!clean || !game) return '';
  if (/^(?:any\b|none\b|optional\b|see guide\b|weapon not set\b|set not set\b)/i.test(clean)) return '';
  return `data-eq-tip="${esc(kind)}" data-eq-game="${esc(game)}" data-eq-name="${esc(clean)}"`;
}

function renderItemThumbHtml({ icon = '', fallback = '✦', rarity = 0, size = '', alt = '', fallbackIcon = '' }) {
  const szClass = size ? `item-thumb-${size}` : '';
  const rarClass = rarity >= 3 ? `rarity-${Math.min(5, rarity)}` : '';
  if (icon) {
    const proxied = proxyImgUrl(icon);
    const proxiedFb = fallbackIcon ? proxyImgUrl(fallbackIcon) : '';
    const onErr = proxiedFb
      ? `if(!this.dataset.fb){this.dataset.fb='1';this.src='${esc(proxiedFb)}';}else{this.remove();}`
      : `this.remove();`;
    return `
      <span class="item-thumb ${szClass} ${rarClass}">
        <span class="item-thumb-fb">${esc(fallback)}</span>
        <img src="${esc(proxied)}" alt="${esc(alt)}" decoding="async" onload="this.previousElementSibling?.remove()" onerror="${onErr}" />
      </span>
    `;
  }
  return `<span class="item-thumb ${szClass} ${rarClass}">${esc(fallback)}</span>`;
}

function renderWeaponThumbHtml(game, name, size = '') {
  if (!String(name || '').trim()) {
    return `<span class="item-thumb ${size ? `item-thumb-${size}` : ''} item-thumb-empty" title="None equipped">—</span>`;
  }
  const meta = findWeaponMeta(game, name);
  return renderItemThumbHtml({
    icon: meta?.icon || '',
    fallback: initials(name),
    rarity: meta?.rarity || 4,
    size,
    alt: name
  });
}

function renderSetThumbHtml(game, rawName, size = '') {
  const str = String(rawName || '').trim();
  if (!str) {
    return `<span class="item-thumb ${size ? `item-thumb-${size}` : ''} item-thumb-empty" title="Optional / None">—</span>`;
  }
  // Handle 2pc + 2pc combinations with dual stacked thumbnails
  if (str.includes('+') && !str.startsWith('Choose ')) {
    const parts = str.split('+').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2 && !size) {
      const m1 = findSingleSetMeta(game, parts[0]);
      const m2 = findSingleSetMeta(game, parts[1]);
      if (m1?.icon && m2?.icon) {
        return `
          <span class="item-thumb-pair" title="${esc(str)}">
            ${renderItemThumbHtml({ icon: m1.icon, fallback: initials(parts[0]), rarity: m1.rarity || 5, alt: parts[0] })}
            ${renderItemThumbHtml({ icon: m2.icon, fallback: initials(parts[1]), rarity: m2.rarity || 5, alt: parts[1] })}
          </span>
        `;
      }
    }
  }
  const firstPart = str.includes('/') ? str.split('/')[0] : str.includes('+') ? str.split('+')[0] : str;
  const meta = findSingleSetMeta(game, firstPart);
  return renderItemThumbHtml({
    icon: meta?.icon || '',
    fallback: initials(firstPart),
    rarity: meta?.rarity || 5,
    size,
    alt: str
  });
}

function renderPieceSlotThumbHtml(game, setName, slotKey, size = 'lg') {
  const meta = findSingleSetMeta(game, setName);
  const baseIcon = meta?.icon || '';
  let slotIcon = baseIcon;
  let fallbackIcon = baseIcon;

  if (game === 'genshin' && baseIcon) {
    const giSuffix = { flower: '_4', plume: '_2', sands: '_5', goblet: '_1', circlet: '_3' }[slotKey];
    if (giSuffix) slotIcon = baseIcon.replace(/_\d+\.png$/, `${giSuffix}.png`);
  } else if (game === 'hsr' && meta?.id) {
    const hsrIdx = { head: 0, hands: 1, body: 2, feet: 3, sphere: 0, rope: 1 }[slotKey];
    if (hsrIdx !== undefined) {
      slotIcon = `https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/icon/relic/${meta.id}_${hsrIdx}.png`;
      fallbackIcon = baseIcon;
    }
  }

  return renderItemThumbHtml({
    icon: slotIcon,
    fallbackIcon: slotIcon !== fallbackIcon ? fallbackIcon : '',
    fallback: initials(setName || slotKey),
    rarity: meta?.rarity || 5,
    size,
    alt: `${setName} (${slotKey})`
  });
}

function getFallbackSkillSvg(label, game) {
  const s = String(label || '').toLowerCase();
  const color = game === 'zzz' ? '#ff853d' : game === 'hsr' ? '#a78bfa' : '#22d3ee';
  if (s.includes('core')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 19 12 12 22 5 12 12 2"/><circle cx="12" cy="12" r="2.5" fill="${color}"/></svg>`;
  }
  if (s.includes('burst') || s.includes('ultimate')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.6 6.6L21 11l-6.4 2.4L12 20l-2.6-6.6L3 11l6.4-2.4L12 2z"/></svg>`;
  }
  if (s.includes('special') || s.includes('skill')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  }
  if (s.includes('chain')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
  }
  if (s.includes('dodge')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>`;
  }
  if (s.includes('assist') || s.includes('talent')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  }
  // Basic / Normal Attack
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/></svg>`;
}

function renderSkillIconHtml(ch, skillLabel) {
  const icons = ch.skillIcons || {};
  const s = String(skillLabel || '').toLowerCase();
  let url = '';
  if (ch.game === 'genshin') {
    if (s.includes('normal') || s.includes('attack')) url = icons.normal || '';
    else if (s.includes('burst')) url = icons.burst || '';
    else if (s.includes('skill')) url = icons.skill || '';
  } else if (ch.game === 'hsr') {
    if (s.includes('basic')) url = icons.basic || '';
    else if (s.includes('ultimate')) url = icons.ultimate || '';
    else if (s.includes('talent')) url = icons.talent || '';
    else if (s.includes('memo')) url = icons.memosprite || '';
    else if (s.includes('elation')) url = icons.elation || '';
    else if (s.includes('skill')) url = icons.skill || '';
  }

  if (url) {
    return `
      <span class="skill-thumb" title="${esc(skillLabel)}">
        <span class="item-thumb-fb">${getFallbackSkillSvg(skillLabel, ch.game)}</span>
        <img src="${esc(proxyImgUrl(url))}" alt="${esc(skillLabel)}" decoding="async" onload="this.previousElementSibling?.remove()" onerror="this.remove()" />
      </span>
    `;
  }
  return `<span class="skill-thumb" title="${esc(skillLabel)}">${getFallbackSkillSvg(skillLabel, ch.game)}</span>`;
}

async function bootstrap() {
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

function syncEnkaUidInput() {
  const inp = $('#enkaUid');
  if (inp) inp.value = state.userData.lastUid?.[state.enkaGame] || '';
}

function selectEnkaGame(gameId, { focusInput = false, preserveUid = false } = {}) {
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

function renderAll() {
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

function renderEnkaSupportedGames() {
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

function renderEnkaRecentImports() {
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

function recordRecentChar(charId) {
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

// =========================================================================
// VIEW 1: GAME SELECTOR HOME (COMMAND CENTER + RECENT + TOP BUILDS)
// =========================================================================
function renderHome() {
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

// =========================================================================
// VIEW 2: SINGLE-GAME CATALOG VIEW
// =========================================================================
function closeElementDropdown() {
  $('#elementDropdownMenu').classList.add('hidden');
  $('#elementDropdown').classList.remove('open');
  $('#elementDropdownBtn').setAttribute('aria-expanded', 'false');
}

function populateElementDropdown() {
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

function renderCatalog() {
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

// =========================================================================
// VIEW 3: FAVORITES & RANKING
// =========================================================================
function renderFavorites() {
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

// =========================================================================
// VIEW 5: DEDICATED CHARACTER PAGE (GUIDE / TEAMS / MY BUILD / ROLL MAP)
// =========================================================================
function getBackButtonLabel() {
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

function openModal(charId, tab = 'guide', { isBack = false } = {}) {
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

function getActiveCharVariant(ch) {
  if (!ch) return ch;
  const alts = ch.altBuilds || [];
  if (alts.length > 1 && alts[state.modalBuildIdx]) {
    const picked = alts[state.modalBuildIdx];
    return {
      ...ch,
      role: `${ch.equipClass ? `${ch.equipClass} · ` : ''}${picked.roleName}`,
      build: picked.build,
      activeBuildMeta: picked
    };
  }
  return ch;
}

function renderRoleSwitcherHtml(ch) {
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

function renderNotesBlockHtml(notesArr, title = 'Additional Considerations') {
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

function closeModal() {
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

function cloneOrEmptyBuild(ch, existing) {
  const gm = GAME_META[ch.game];
  const mainStats = {};
  for (const s of gm.slots) mainStats[s.key] = existing?.mainStats?.[s.key] || '';
  const stats = {};
  for (const f of gm.statFields) stats[f.key] = existing?.stats?.[f.key] ?? '';
  return {
    level: existing?.level ?? (ch.game === 'zzz' ? 60 : ch.game === 'hsr' ? 80 : 90),
    constellation: existing?.constellation ?? 0,
    weapon: existing?.weapon || '',
    refinement: existing?.refinement ?? 1,
    primarySet: existing?.primarySet || '',
    secondarySet: existing?.secondarySet || '',
    mainStats,
    pieces: Array.isArray(existing?.pieces) ? existing.pieces : [],
    stats,
    note: existing?.note || ''
  };
}

function getGearTabLabel(game) {
  if (game === 'hsr') return 'Relics & Substat Roll Map';
  if (game === 'zzz') return 'Drive Discs & Substat Roll Map';
  return 'Artifacts & Substat Roll Map';
}

function renderModalHeader(ch) {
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

function updateModalTabButtons() {
  $$('#modalTabs .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.modalTab);
  });
}

function renderModalBody() {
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

const PIECE_SCHEMA = {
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

function buildPiecesTabHtml(ch) {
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

function wirePiecesEditorEvents(ch) {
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

function buildGuideTabHtml(ch) {
  const gm = GAME_META[ch.game];
  const b = ch.build;

  if (!ch.hasGuide || !b) {
    return `
      <div class="empty-state">
        <strong>No verified community build guide is synced for ${esc(ch.name)} yet.</strong><br/>
        Instead of showing an inaccurate generic template, you can view the live guide on
        <a href="${esc(gm.prydwenBase + (ch.prydwenSlug || ''))}" target="_blank" rel="noopener">Prydwen.gg ${icon('arrow-up-right')}</a>
        or add your own reference guide under <strong>Sync & Manage</strong>.
      </div>
    `;
  }

  const notes = b.notes || {};
  const overviewList = notes.overview || [];
  const tipsList = b.tips || [];
  const overviewHtml = (overviewList.length || tipsList.length)
    ? `
      <div class="guide-overview">
        <h3>
          <span>Build Overview & Notes</span>
          ${ch.activeBuildMeta?.lastUpdated ? `<span class="badge">Updated ${esc(ch.activeBuildMeta.lastUpdated)}</span>` : ''}
        </h3>
        ${overviewList.slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${overviewList.length > 2
          ? `<details class="note-details"><summary>Show ${overviewList.length - 2} more note(s)</summary><div class="u-mt-2">${overviewList.slice(2).map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`
          : ''
        }
        ${tipsList.length
          ? `<div class="guide-tips">${tipsList.map((t) => `
              <details class="tip-card">
                <summary>Mechanic Tip: ${esc(t.title)}</summary>
                <p>${esc(t.content)}</p>
              </details>
            `).join('')}</div>`
          : ''
        }
      </div>
    `
    : '';

  const renderGuideEntry = (item, kind = 'weapon') => `
    <li class="guide-item has-eq-tip" ${eqTipAttrs(kind, ch.game, item.name)}>
      <div class="guide-item-lead">
        ${kind === 'weapon' ? renderWeaponThumbHtml(ch.game, item.name) : renderSetThumbHtml(ch.game, item.name)}
        <div class="guide-item-text">
          <strong>${esc(item.name)}</strong>
          ${item.note ? `<div class="guide-item-note">${esc(item.note)}</div>` : ''}
        </div>
      </div>
      <span class="tier-tag tier-${esc(item.tier || 'Good')}">${esc(item.tier || 'Recommended')}</span>
    </li>
  `;

  const allWeapons = b.weapons || [];
  const primaryWeapons = allWeapons.slice(0, 5);
  const extraWeapons = allWeapons.slice(5);
  const weaponsHtml = primaryWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('');
  const extraWeaponsHtml = extraWeapons.length
    ? `
      <details class="note-details u-mt-3">
        <summary>Show ${extraWeapons.length} more recommended ${esc(gm.weaponLabel)}s</summary>
        <ul class="guide-list u-mt-2">${extraWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('')}</ul>
      </details>
    `
    : '';
  const condWeaponsHtml = (b.conditionalWeapons || []).length
    ? `
      <details class="note-details u-mt-3">
        <summary>Conditional / Situational ${esc(gm.weaponLabel)}s (${b.conditionalWeapons.length})</summary>
        <ul class="guide-list u-mt-2">${b.conditionalWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('')}</ul>
      </details>
    `
    : '';

  const setsHtml = (b.sets || []).map((s) => renderGuideEntry(s, 'set')).join('');
  const condSetsHtml = (b.conditionalSets || []).length
    ? `
      <details class="note-details u-mt-3">
        <summary>Conditional / Situational Sets (${b.conditionalSets.length})</summary>
        <ul class="guide-list u-mt-2">${b.conditionalSets.map((s) => renderGuideEntry(s, 'set')).join('')}</ul>
      </details>
    `
    : '';

  const secondarySetsHtml = (b.secondarySets || []).length ? `
    <div class="guide-box">
      <h3>${esc(gm.secondarySetLabel)}</h3>
      <ul class="guide-list">
        ${b.secondarySets.map((s) => renderGuideEntry(s, 'set')).join('')}
      </ul>
    </div>
  ` : '';

  const mainStatsHtml = gm.slots.map((slot) => {
    const detailed = b.mainStatDetails?.[slot.key];
    if (Array.isArray(detailed) && detailed.length) {
      const chips = detailed.map((item) => `
        <span class="chip">
          ${esc(item.label)}
          ${item.conditional ? `<span class="cond-badge u-ml-1">Conditional</span>` : ''}
        </span>
      `).join('');
      const itemNotes = detailed.filter((item) => item.note);
      return `
        <div class="slot-card">
          <div class="slot-card-top">
            <strong>${esc(slot.label)}</strong>
            <div class="chip-list">${chips}</div>
          </div>
          ${itemNotes.length
            ? `<div class="slot-notes">${itemNotes.map((it) => `<div class="slot-note-line"><strong>${esc(it.label)}:</strong> ${esc(it.note)}</div>`).join('')}</div>`
            : ''
          }
        </div>
      `;
    }
    return `
      <div class="guide-item">
        <strong>${esc(slot.label)}</strong>
        <div class="chip-list">
          ${(b.mainStats?.[slot.key] || ['Flexible']).map((m) => `<span class="chip">${esc(m)}</span>`).join('')}
        </div>
      </div>
    `;
  }).join('');

  const targetsHtml = (b.statTargets || []).map((t) => {
    const ratioPct = t.ideal > 0 ? Math.min(92, Math.max(15, Math.round((t.min / t.ideal) * 100))) : 75;
    return `
      <div class="guide-target-card" title="Recommended endgame range: ${t.min}${esc(t.unit || '')} to ${t.ideal}${esc(t.unit || '')}">
        <div class="guide-target-top">
          <strong>${esc(t.label)}</strong>
          <span class="guide-target-range">${t.min}${esc(t.unit || '')} – <em>${t.ideal}${esc(t.unit || '')}</em></span>
        </div>
        <div class="guide-target-meter" aria-hidden="true">
          <span class="guide-target-min-bar dyn-w" style="--pct:${ratioPct}%"></span>
          <span class="guide-target-ideal-zone dyn-range" style="--left:${ratioPct}%;--pct:${100 - ratioPct}%"></span>
        </div>
        ${t.note ? `<div class="guide-item-note">${esc(t.note)}</div>` : ''}
      </div>
    `;
  }).join('');

  const substatsHtml = (b.substats || []).map((s, i) => {
    const isObj = typeof s === 'object' && s !== null;
    const label = isObj ? s.label : String(s);
    const note = isObj ? s.note : '';
    const cond = isObj ? Boolean(s.conditional) : false;
    return `
      <li class="substat-row ${i < 3 ? 'is-top-priority' : ''}">
        <div class="substat-row-top">
          <span><span class="substat-rank ${i === 0 ? 'rank-1' : i < 3 ? 'rank-top' : ''}">${i + 1}</span><strong>${esc(label)}</strong></span>
          ${cond ? `<span class="cond-badge">Conditional</span>` : i === 0 ? `<span class="badge badge-tier">Top Priority</span>` : ''}
        </div>
        ${note ? `<div class="guide-item-note u-note-indent-sm">${esc(note)}</div>` : ''}
      </li>
    `;
  }).join('');

  const skillsHtml = (b.skillPriority || []).map((s, i) => {
    const isObj = typeof s === 'object' && s !== null;
    const label = isObj ? s.label : String(s);
    const note = isObj ? s.note : '';
    const approx = isObj && s.approx;
    return `
      <li class="substat-row ${i < 2 ? 'is-top-priority' : ''}">
        <div class="substat-row-top">
          <span class="u-row-wrap">
            <span class="substat-rank ${i === 0 ? 'rank-1' : ''} u-mr-0">${i + 1}</span>
            ${renderSkillIconHtml(ch, label)}
            <strong>${esc(label)}</strong>
          </span>
          ${approx ? `<span class="badge" title="Roughly equal priority">≈ Equal</span>` : ''}
        </div>
        ${note ? `<div class="guide-item-note u-note-indent-lg">${esc(note)}</div>` : ''}
      </li>
    `;
  }).join('');

  const bisWeapon = b.weapons?.[0]?.name || '';
  const bisSet = b.sets?.[0]?.name || '';
  const topSub = b.substats?.[0] ? (typeof b.substats[0] === 'object' ? b.substats[0].label : String(b.substats[0])) : '';
  const topSkill = b.skillPriority?.[0] ? (typeof b.skillPriority[0] === 'object' ? b.skillPriority[0].label : String(b.skillPriority[0])) : '';

  const quickSummaryHtml = (bisWeapon || bisSet || topSub || topSkill) ? `
    <div class="guide-tldr-strip">
      ${bisWeapon ? `
        <div class="guide-tldr-cell" ${eqTipAttrs('weapon', ch.game, bisWeapon)}>
          ${renderWeaponThumbHtml(ch.game, bisWeapon, 'sm')}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">BiS ${esc(gm.weaponLabel)}</span>
            <strong>${esc(bisWeapon)}</strong>
          </div>
        </div>` : ''}
      ${bisSet ? `
        <div class="guide-tldr-cell" ${eqTipAttrs('set', ch.game, bisSet)}>
          ${renderSetThumbHtml(ch.game, bisSet, 'sm')}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Best Set</span>
            <strong>${esc(bisSet)}</strong>
          </div>
        </div>` : ''}
      ${topSub ? `
        <div class="guide-tldr-cell">
          <span class="guide-tldr-glyph">✦</span>
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Key Substat</span>
            <strong title="${esc(topSub)}">${esc(topSub)}</strong>
          </div>
        </div>` : ''}
      ${topSkill ? `
        <div class="guide-tldr-cell">
          ${renderSkillIconHtml(ch, topSkill)}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Max First</span>
            <strong title="${esc(topSkill)}">${esc(topSkill)}</strong>
          </div>
        </div>` : ''}
    </div>
  ` : '';

  const showFavCallout =
    ch.game === 'genshin' &&
    b.hasFavoniusHint &&
    !(b.statTargets || []).some((t) => t.key === 'critRate');

  return `
    ${renderRoleSwitcherHtml(ch)}
    ${quickSummaryHtml}
    ${overviewHtml}
    <div class="guide-columns">
      <div class="guide-col">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Recommended ${esc(gm.weaponLabel)}s</h3>
            ${allWeapons.length ? `<span class="guide-count-pill">${allWeapons.length}</span>` : ''}
          </div>
          <ul class="guide-list">${weaponsHtml || '<li class="muted">No data</li>'}</ul>
          ${extraWeaponsHtml}
          ${condWeaponsHtml}
          ${renderNotesBlockHtml(notes.weapons, 'Weapon Considerations')}
        </div>

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Skill / Talent Priority</h3>
          </div>
          <ul class="substat-list">${skillsHtml || '<li class="muted">No data</li>'}</ul>
          ${renderNotesBlockHtml(notes.talents, 'Talent Notes')}
        </div>
      </div>

      <div class="guide-col">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>${esc(gm.setLabel)}</h3>
            ${(b.sets || []).length ? `<span class="guide-count-pill">${b.sets.length}</span>` : ''}
          </div>
          <ul class="guide-list">${setsHtml || '<li class="muted">No data</li>'}</ul>
          ${condSetsHtml}
          ${renderNotesBlockHtml(notes.artifacts, 'Artifact Set Considerations')}
        </div>

        ${secondarySetsHtml}

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Main Stats by Slot</h3>
            <span class="guide-sub-hint">Primary</span>
          </div>
          <div class="guide-list">${mainStatsHtml}</div>
          ${renderNotesBlockHtml(notes.mainStats, 'Main Stat Considerations')}
        </div>
      </div>

      <div class="guide-col guide-col-stats">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Endgame Stat Targets</h3>
            <span class="guide-sub-hint">Build Rating</span>
          </div>
          <div class="guide-list">${targetsHtml || '<li class="muted">No specific stat threshold required for this role</li>'}</div>
          ${showFavCallout ? `<div class="fav-callout"><strong>Favonius Note:</strong> CRIT Rate is NOT required by default for this build, but if you equip a Favonius weapon, aim for ~30–40% CRIT Rate to trigger its passive consistently.</div>` : ''}
        </div>

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Priority Substats</h3>
            <span class="guide-sub-hint">Secondary</span>
          </div>
          <ul class="substat-list">${substatsHtml || '<li class="muted">No substat priority listed</li>'}</ul>
          ${renderNotesBlockHtml(notes.substats, 'Substat Considerations')}
        </div>
      </div>
    </div>
  `;
}

const MEMBER_LINK_ALIASES = {
  genshin: {
    kazuha: 'kaedeharakazuha',
    ayaka: 'kamisatoayaka',
    ayato: 'kamisatoayato',
    kokomi: 'sangonomiyakokomi',
    itto: 'aratakiitto',
    sara: 'kujousara',
    heizou: 'shikanoinheizou',
    mizuki: 'yumemizukimizuki',
    raiden: 'raidenshogun',
    kuki: 'kukishinobu',
    shinobu: 'kukishinobu',
    yae: 'yaemiko',
    childe: 'tartaglia'
  },
  hsr: {
    harmonytrailblazer: 'trailblazerharmony',
    trailblazerharmonystelle: 'trailblazerharmony',
    trailblazerharmonycaelus: 'trailblazerharmony',
    remembrancetrailblazer: 'trailblazerremembrance',
    trailblazerremembrancestelle: 'trailblazerremembrance',
    trailblazerremembrancecaelus: 'trailblazerremembrance',
    elationtrailblazer: 'trailblazerelation',
    trailblazerelationstelle: 'trailblazerelation',
    trailblazerelationcaelus: 'trailblazerelation',
    destructiontrailblazer: 'trailblazerdestruction',
    trailblazerdestructionstelle: 'trailblazerdestruction',
    trailblazerdestructioncaelus: 'trailblazerdestruction',
    preservationtrailblazer: 'trailblazerpreservation',
    trailblazerpreservationstelle: 'trailblazerpreservation',
    trailblazerpreservationcaelus: 'trailblazerpreservation',
    march7thhunt: 'march7ththehunt',
    topaz: 'topaznumby',
    dhil: 'danhengimbibitorlunae',
    imbibitorlunae: 'danhengimbibitorlunae'
  },
  zzz: {
    vonlycaon: 'lycaon',
    nicole: 'nicoledemara',
    miyabi: 'hoshimimiyabi',
    yanagi: 'tsukishiroyanagi',
    caesar: 'caesarking',
    jane: 'janedoe',
    ellen: 'ellenjoe',
    zhu: 'zhuyuan',
    orphie: 'orphiemagus',
    s0anby: 'soldier0anby',
    silveranby: 'soldier0anby'
  }
};

function findCharByMemberName(game, memberName) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const raw = norm(memberName);
  if (!raw) return null;
  const canonical = MEMBER_LINK_ALIASES[game]?.[raw] || raw;
  const sameGame = state.characters.filter((c) => c.game === game);
  return sameGame.find((c) => norm(c.name) === canonical) || null;
}

function renderMiniCharAvatarHtml(ch, fallbackName, size = 34) {
  const mono = esc(initials(ch?.name || fallbackName));
  const rar = ch?.rarity ? `rarity-${ch.rarity}` : '';
  if (ch?.icon) {
    return `
      <span class="team-char-avatar avatar-sized ${rar}" style="--sz:${size}px">
        <span class="team-char-avatar-fb">${mono}</span>
        <img src="${esc(proxyImgUrl(ch.icon))}" alt="${esc(ch.name)}" width="${size}" height="${size}" decoding="async" onload="this.previousElementSibling?.remove()" onerror="this.remove()" />
      </span>
    `;
  }
  return `<span class="team-char-avatar avatar-sized ${rar}" style="--sz:${size}px"><span class="team-char-avatar-fb">${mono}</span></span>`;
}

function buildTeamsTabHtml(ch) {
  const teams = ch.teams || [];
  const gm = GAME_META[ch.game];
  if (!teams.length) {
    return `
      <div class="empty-state">
        No teams configured yet for <strong>${esc(ch.name)}</strong>.<br/>
        You can add one under <strong>Sync & Manage</strong> or check live comps on
        <a href="${esc(gm.prydwenBase + (ch.prydwenSlug || ''))}" target="_blank" rel="noopener">Prydwen.gg ${icon('arrow-up-right')}</a>.
      </div>
    `;
  }

  const colsClass = ch.game === 'zzz' ? 'cols-3' : 'cols-4';

  return `
    <div class="team-grid">
      ${teams.map((t, tIdx) => {
        const tagClass = t.type === 'F2P' ? 'F2P' : t.type === 'Archetype' ? 'Great' : 'BiS';
        const members = t.members || [];
        const subsMap = t.substitutes || {};

        const slotEntries = members.map((m, sIdx) => {
          const linked = findCharByMemberName(ch.game, m);
          const isCurrent = Boolean(linked && linked.id === ch.id);
          const subNames = (subsMap[m] || []).filter(Boolean);
          const subChars = subNames.map((sn) => ({
            name: sn,
            char: findCharByMemberName(ch.game, sn)
          }));
          return { raw: m, linked, isCurrent, subChars, sIdx };
        });

        const subSlotsCount = slotEntries.filter((s) => !s.isCurrent && s.subChars.length > 0).length;
        const hasAnySubs = subSlotsCount > 0;
        const typeKey = String(t.type || 'meta').toLowerCase().includes('f2p')
          ? 'f2p'
          : String(t.type || '').toLowerCase().includes('archetype')
            ? 'archetype'
            : String(t.type || '').toLowerCase().includes('custom')
              ? 'custom'
              : 'meta';

        const slotsHtml = slotEntries.map((slot) => {
          const displayName = slot.linked?.name || slot.raw;
          const elText = slot.linked?.element || '';
          const shortRole = slot.linked?.role
            ? String(slot.linked.role).split('·').pop().trim()
            : '';
          const metaLine = [elText, shortRole].filter(Boolean).join(' · ');
          const builtRec = slot.linked && hasBuildData(state.userData.builds[slot.linked.id])
            ? evaluateBuild(slot.linked, state.userData.builds[slot.linked.id])
            : null;

          const topContent = `
            ${renderMiniCharAvatarHtml(slot.linked, displayName, 48)}
            <div class="team-slot-info">
              <div class="team-slot-name-row">
                <span class="team-slot-name" title="${esc(displayName)}">${esc(displayName)}</span>
                ${builtRec ? `<span class="team-slot-rank grade-color" style="--grade-c:${gradeColor(builtRec.rank.grade)}" title="Your saved build: ${builtRec.rank.grade} (${builtRec.score})">${builtRec.rank.grade}</span>` : ''}
              </div>
              <div class="team-slot-meta">
                ${slot.isCurrent
                  ? `<span class="team-slot-current-tag">${icon('star-filled')} <span>${esc(shortRole || 'Selected')}</span></span>`
                  : `<span class="team-slot-role-txt" title="${esc(metaLine)}">${esc(metaLine)}</span><span class="team-slot-arrow">${icon('arrow-up-right')}</span>`}
              </div>
            </div>
          `;

          const mainEl = !slot.isCurrent && slot.linked
            ? `<button type="button" class="team-slot-main clickable" data-jump-char="${esc(slot.linked.id)}" title="Open ${esc(displayName)} build guide">${topContent}</button>`
            : `<div class="team-slot-main">${topContent}</div>`;

          let subTriggerHtml = '';
          if (!slot.isCurrent && slot.subChars.length) {
            const firstSub = slot.subChars[0];
            const extraCount = slot.subChars.length - 1;
            const miniStack = slot.subChars.slice(0, 3).map((sc) =>
              renderMiniCharAvatarHtml(sc.char, sc.name, 18)
            ).join('');
            const label = extraCount > 0 ? `${firstSub.name} +${extraCount}` : firstSub.name;
            subTriggerHtml = `
              <button
                type="button"
                class="team-slot-sub-btn"
                data-toggle-slot-sub="${tIdx}:${slot.sIdx}"
                title="View substitutes for ${esc(displayName)}"
                aria-expanded="false"
              >
                <span class="team-sub-stack">${miniStack}</span>
                <span class="team-sub-preview">⇄ ${esc(label)}</span>
                <span class="team-sub-caret">▾</span>
              </button>
            `;
          } else if (slot.isCurrent) {
            subTriggerHtml = `<div class="team-slot-sub-placeholder">✦ Active Unit</div>`;
          }

          return `
            <div class="team-slot ${slot.isCurrent ? 'is-current' : ''}" data-slot-card="${tIdx}:${slot.sIdx}">
              ${mainEl}
              ${subTriggerHtml}
            </div>
          `;
        }).join('');

        // Pre-render the expandable substitute rows (one per teammate slot) so toggling is instant & flicker-free
        const subRowsHtml = slotEntries
          .filter((s) => !s.isCurrent && s.subChars.length)
          .map((slot) => {
            const targetName = slot.linked?.name || slot.raw;
            const chipsHtml = slot.subChars.map((sc) => {
              const avatar = renderMiniCharAvatarHtml(sc.char, sc.name, 26);
              const meta = sc.char?.element ? `<span class="team-sub-el">${esc(sc.char.element)}</span>` : '';
              if (sc.char) {
                return `
                  <button type="button" class="team-sub-chip" data-jump-char="${esc(sc.char.id)}" title="Open ${esc(sc.char.name)} build guide">
                    ${avatar}
                    <span class="team-sub-chip-name">${esc(sc.char.name)}</span>
                    ${meta}
                    <span class="team-slot-arrow">${icon('arrow-up-right')}</span>
                  </button>
                `;
              }
              return `<span class="team-sub-chip">${avatar}<span class="team-sub-chip-name">${esc(sc.name)}</span></span>`;
            }).join('');

            return `
              <div class="team-sub-row hidden" data-sub-row="${tIdx}:${slot.sIdx}">
                <div class="team-sub-row-label">
                  <span class="team-sub-row-icon">⇄</span>
                  <span>Instead of <strong>${esc(targetName)}</strong></span>
                </div>
                <div class="team-sub-chips">${chipsHtml}</div>
              </div>
            `;
          }).join('');

        return `
        <div class="team-card team-type-${typeKey}" data-team-card="${tIdx}">
          <div class="team-card-head">
            <div class="team-card-title-wrap">
              <span class="team-index-badge">#${tIdx + 1}</span>
              <h3 class="team-card-title">${esc(t.name)}</h3>
            </div>
            <div class="team-card-actions">
              ${hasAnySubs ? `
                <button type="button" class="team-subs-all-btn" data-toggle-all-subs="${tIdx}" aria-expanded="false">
                  ⇄ Substitutes (${subSlotsCount})
                </button>
              ` : ''}
              <span class="tier-tag tier-${tagClass}">${esc(t.type || 'Team')}</span>
            </div>
          </div>
          <div class="team-slots-grid ${colsClass}">
            ${slotsHtml}
          </div>
          ${hasAnySubs ? `<div class="team-subs-drawer hidden" data-subs-drawer="${tIdx}">${subRowsHtml}</div>` : ''}
          ${t.note ? `<div class="team-card-note"><span class="team-note-ico" aria-hidden="true">✦</span><span>${esc(t.note)}</span></div>` : ''}
        </div>
      `;
      }).join('')}
    </div>
  `;
}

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

function buildEvaluatorTabHtml(ch) {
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

function wireEvaluatorEvents(ch) {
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

function loadImgSafe(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = url;
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawTruncText(ctx, text, x, y, maxW) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxW) {
    ctx.fillText(s, x, y);
    return;
  }
  let out = s;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxW) {
    out = out.slice(0, -1);
  }
  ctx.fillText(`${out}…`, x, y);
}

async function generateBuildSummaryCardDataUrl(ch, build, ev) {
  const gm = GAME_META[ch.game];
  const themeMap = {
    genshin: { bg1: '#081116', bg2: '#102029', card: 'rgba(14, 27, 36, 0.88)', accent: '#22d3ee', accent2: '#2dd4bf', text: '#eef8fa', muted: '#86a6b0', banner: '/banners/genshin.webp' },
    hsr: { bg1: '#090b16', bg2: '#141930', card: 'rgba(18, 22, 46, 0.88)', accent: '#8b5cf6', accent2: '#60a5fa', text: '#f1f4ff', muted: '#8f9bc2', banner: '/banners/hsr.webp' },
    zzz: { bg1: '#0c0d10', bg2: '#181b21', card: 'rgba(20, 22, 28, 0.9)', accent: '#ff6b1a', accent2: '#f59e0b', text: '#f8fafc', muted: '#979eaa', banner: '/banners/zzz.webp' }
  };
  const th = themeMap[ch.game] || themeMap.genshin;

  const W = 1200;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Preload same-origin cached images in parallel
  const wepMeta = build.weapon ? findWeaponMeta(ch.game, build.weapon) : null;
  const priMeta = build.primarySet ? findSingleSetMeta(ch.game, build.primarySet) : null;
  const secMeta = build.secondarySet ? findSingleSetMeta(ch.game, build.secondarySet) : null;

  const [bannerImg, charImg, wepImg, priImg, secImg] = await Promise.all([
    loadImgSafe(th.banner),
    loadImgSafe(ch.icon ? proxyImgUrl(ch.icon) : ''),
    loadImgSafe(wepMeta?.icon ? proxyImgUrl(wepMeta.icon) : ''),
    loadImgSafe(priMeta?.icon ? proxyImgUrl(priMeta.icon) : ''),
    loadImgSafe(secMeta?.icon ? proxyImgUrl(secMeta.icon) : '')
  ]);

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, th.bg1);
  bgGrad.addColorStop(1, th.bg2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle banner backdrop
  if (bannerImg) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    const scale = Math.max(W / bannerImg.width, H / bannerImg.height);
    const bw = bannerImg.width * scale;
    const bh = bannerImg.height * scale;
    ctx.drawImage(bannerImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
    ctx.restore();
  }

  // Directional dark overlay for crisp readability
  const scrim = ctx.createLinearGradient(0, 0, W, H);
  scrim.addColorStop(0, 'rgba(8, 11, 20, 0.82)');
  scrim.addColorStop(0.55, 'rgba(8, 11, 20, 0.72)');
  scrim.addColorStop(1, 'rgba(8, 11, 20, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Top game accent strip
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, th.accent);
  topGrad.addColorStop(0.6, th.accent2);
  topGrad.addColorStop(1, th.accent);
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 6);

  // Subtle outer frame border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 7, W - 2, H - 8);

  const fontSans = 'Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif';

  // ---- HEADER: Portrait + Character Identity ----
  const px = 42, py = 36, pSize = 112;
  ctx.save();
  drawRoundedRectPath(ctx, px - 3, py - 3, pSize + 6, pSize + 6, 20);
  const frameGrad = ctx.createLinearGradient(px, py, px + pSize, py + pSize);
  frameGrad.addColorStop(0, th.accent);
  frameGrad.addColorStop(1, th.accent2);
  ctx.fillStyle = frameGrad;
  ctx.fill();

  drawRoundedRectPath(ctx, px, py, pSize, pSize, 17);
  ctx.clip();
  ctx.fillStyle = '#141a2b';
  ctx.fillRect(px, py, pSize, pSize);
  if (charImg) {
    ctx.drawImage(charImg, px, py, pSize, pSize);
  } else {
    ctx.fillStyle = th.text;
    ctx.font = `800 36px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(ch.name), px + pSize / 2, py + pSize / 2);
  }
  ctx.restore();

  // Character Name & Badges
  const ix = 176;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = th.text;
  ctx.font = `900 38px ${fontSans}`;
  drawTruncText(ctx, ch.name, ix, 78, 560);

  const consPrefix = ch.game === 'genshin' ? 'C' : ch.game === 'hsr' ? 'E' : 'M';
  const refPrefix = ch.game === 'genshin' ? 'R' : ch.game === 'hsr' ? 'S' : 'O';
  const rarityText = ch.game === 'zzz' ? (ch.rarity === 5 ? 'S-Rank' : 'A-Rank') : `${ch.rarity || 5}★`;
  const subLine = `${gm.name}  ·  ${rarityText}  ·  ${ch.element}  ·  Lv.${build.level || 1}  ${consPrefix}${build.constellation || 0}  ${refPrefix}${build.refinement || 1}`;
  ctx.fillStyle = th.accent;
  ctx.font = `700 17px ${fontSans}`;
  drawTruncText(ctx, subLine, ix, 108, 590);

  ctx.fillStyle = th.muted;
  ctx.font = `500 15px ${fontSans}`;
  drawTruncText(ctx, ch.role || 'Build Summary', ix, 134, 590);

  // ---- RIGHT HERO PANEL: Rank Gauge + 4 Pillars ----
  const rx = 815, ry = 34, rw = 345, rh = 556;
  ctx.save();
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 20);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Rank Ring
  const cx = rx + rw / 2;
  const cy = ry + 112;
  const r = 68;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 11;
  ctx.stroke();

  const pct = Math.max(0, Math.min(100, Number(ev.score) || 0)) / 100;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
  const rankColor = resolveGradeColor(ev.rank.grade);
  ctx.strokeStyle = rankColor || th.accent;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rankColor || th.accent;
  ctx.font = `800 40px ${fontSans}`;
  ctx.fillText(ev.rank.grade, cx, cy - 8);
  ctx.fillStyle = th.text;
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText(`${ev.score} / 100`, cx, cy + 28);

  ctx.fillStyle = th.text;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText(ev.rank.label, cx, ry + 206);
  ctx.fillStyle = th.muted;
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText('OVERALL BUILD RATING (B → SSS+)', cx, ry + 228);

  // Pillar Breakdown inside Right Panel
  const pillars = [ev.breakdown.weapon, ev.breakdown.sets, ev.breakdown.mainStats, ev.breakdown.stats];
  let pyOff = ry + 258;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const p of pillars) {
    const pPct = Math.min(1, p.score / Math.max(1, p.max));
    ctx.fillStyle = th.text;
    ctx.font = `700 14px ${fontSans}`;
    ctx.fillText(p.label, rx + 24, pyOff);

    ctx.textAlign = 'right';
    ctx.fillStyle = th.accent;
    ctx.font = `800 14px ${fontSans}`;
    ctx.fillText(`${p.score} / ${p.max}`, rx + rw - 24, pyOff);

    ctx.textAlign = 'left';
    const bx = rx + 24, by = pyOff + 9, bw = rw - 48, bh = 8;
    drawRoundedRectPath(ctx, bx, by, bw, bh, 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fill();
    if (pPct > 0) {
      drawRoundedRectPath(ctx, bx, by, Math.max(8, bw * pPct), bh, 4);
      ctx.fillStyle = pPct >= 0.9 ? '#22c55e' : pPct >= 0.65 ? '#eab308' : '#f43f5e';
      ctx.fill();
    }

    ctx.fillStyle = th.muted;
    ctx.font = `500 12px ${fontSans}`;
    drawTruncText(ctx, p.detail, rx + 24, pyOff + 34, rw - 48);
    pyOff += 66;
  }

  // ---- LEFT CONTENT: Equipment Loadout + Main Stats + Key Stats ----
  const lx = 42, lw = 746;

  // Equipment Row (Weapon + Sets)
  const eqY = 174, eqH = 104, eqGap = 14;
  const eqW = (lw - eqGap) / 2;

  const drawEquipCard = (x, y, w, h, title, val, imgObj, secondaryVal = '', secImgObj = null) => {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, 14);
    ctx.fillStyle = th.card;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = th.muted;
    ctx.font = `700 11px ${fontSans}`;
    ctx.fillText(title.toUpperCase(), x + 16, y + 24);

    const iconX = x + 16, iconY = y + 36, iconS = 50;
    ctx.save();
    drawRoundedRectPath(ctx, iconX, iconY, iconS, iconS, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.clip();
    if (imgObj) ctx.drawImage(imgObj, iconX, iconY, iconS, iconS);
    ctx.restore();

    let textX = iconX + iconS + 12;
    if (secImgObj && secondaryVal) {
      const s2x = iconX + iconS + 6;
      ctx.save();
      drawRoundedRectPath(ctx, s2x, iconY, iconS, iconS, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(secImgObj, s2x, iconY, iconS, iconS);
      ctx.restore();
      textX = s2x + iconS + 12;
    }

    ctx.fillStyle = th.text;
    ctx.font = `700 16px ${fontSans}`;
    drawTruncText(ctx, val || 'Not equipped', textX, y + (secondaryVal ? 57 : 67), x + w - textX - 14);
    if (secondaryVal) {
      ctx.fillStyle = th.muted;
      ctx.font = `600 13px ${fontSans}`;
      drawTruncText(ctx, `+ ${secondaryVal}`, textX, y + 79, x + w - textX - 14);
    }
  };

  drawEquipCard(lx, eqY, eqW, eqH, gm.weaponLabel, build.weapon, wepImg);
  drawEquipCard(lx + eqW + eqGap, eqY, eqW, eqH, 'Equipped Sets', build.primarySet, priImg, build.secondarySet, secImg);

  // Main Stats Row
  const msY = 294, msH = 74;
  ctx.save();
  drawRoundedRectPath(ctx, lx, msY, lw, msH, 14);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = th.muted;
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText('MAIN STATS BY SLOT', lx + 16, msY + 23);

  const slots = gm.slots || [];
  const slotW = (lw - 32 - Math.max(0, slots.length - 1) * 10) / Math.max(1, slots.length);
  slots.forEach((sl, idx) => {
    const sx = lx + 16 + idx * (slotW + 10);
    const val = build.mainStats?.[sl.key] || '—';
    ctx.fillStyle = th.muted;
    ctx.font = `600 12px ${fontSans}`;
    drawTruncText(ctx, sl.label, sx, msY + 44, slotW);
    ctx.fillStyle = th.text;
    ctx.font = `800 14px ${fontSans}`;
    drawTruncText(ctx, val, sx, msY + 62, slotW);
  });

  // Key Stats vs Targets Grid
  const stY = 384, stH = 206;
  ctx.save();
  drawRoundedRectPath(ctx, lx, stY, lw, stH, 14);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = th.muted;
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText('KEY STATS VS ENDGAME TARGETS', lx + 16, stY + 25);

  const comps = ev.statComparisons || [];
  if (comps.length) {
    const cols = Math.min(3, Math.max(2, comps.length));
    const cellGap = 12;
    const cellW = (lw - 32 - (cols - 1) * cellGap) / cols;
    const cellH = comps.length > 3 ? 72 : 146;
    const statusCol = { ideal: '#22c55e', good: '#eab308', low: '#f43f5e', overcap: '#fb923c', missing: '#64748b' };

    comps.slice(0, 6).forEach((sc, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx0 = lx + 16 + col * (cellW + cellGap);
      const cy0 = stY + 38 + row * (cellH + 10);
      const colHex = statusCol[sc.status] || th.accent;

      drawRoundedRectPath(ctx, cx0, cy0, cellW, cellH, 10);
      ctx.fillStyle = 'rgba(8, 11, 20, 0.56)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.stroke();

      ctx.fillStyle = th.muted;
      ctx.font = `700 12px ${fontSans}`;
      drawTruncText(ctx, sc.label, cx0 + 12, cy0 + 22, cellW - 24);

      ctx.fillStyle = th.text;
      ctx.font = `900 ${comps.length > 3 ? 20 : 26}px ${fontSans}`;
      const actualTxt = sc.actual !== null ? `${sc.actual}${sc.unit}` : '—';
      ctx.fillText(actualTxt, cx0 + 12, cy0 + (comps.length > 3 ? 46 : 62));

      ctx.fillStyle = colHex;
      ctx.font = `700 12px ${fontSans}`;
      drawTruncText(ctx, `Target ${sc.min}–${sc.ideal}${sc.unit}`, cx0 + 12, cy0 + (comps.length > 3 ? 63 : 86), cellW - 24);

      const barY = cy0 + cellH - 12;
      drawRoundedRectPath(ctx, cx0 + 12, barY, cellW - 24, 5, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      const fillW = Math.max(4, ((cellW - 24) * Math.min(100, sc.pct || 0)) / 100);
      drawRoundedRectPath(ctx, cx0 + 12, barY, fillW, 5, 3);
      ctx.fillStyle = colHex;
      ctx.fill();
    });
  } else {
    ctx.fillStyle = th.muted;
    ctx.font = `500 15px ${fontSans}`;
    ctx.fillText('Build evaluated by Weapon, Sets & Main Stats.', lx + 16, stY + 72);
  }

  // Footer Watermark
  ctx.fillStyle = th.muted;
  ctx.font = `600 12px ${fontSans}`;
  ctx.textAlign = 'left';
  ctx.fillText('✦ HoYo Build Hub · Build Summary Card', lx, H - 18);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toISOString().slice(0, 10), W - 40, H - 18);

  return canvas.toDataURL('image/png');
}

async function exportBuildCardPng(ch) {
  try {
    const ev = evaluateBuild(ch, state.draftBuild);
    const dataUrl = await generateBuildSummaryCardDataUrl(ch, state.draftBuild, ev);
    const slug = String(ch.name || 'build').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${slug}-build-card-${ev.rank.grade.toLowerCase().replace('+', 'plus')}.png`;
    a.click();
    showToast(`Exported ${ch.name}'s Build Summary Card (PNG)!`);
    return dataUrl;
  } catch (err) {
    showToast(`Export failed: ${err.message}`);
    return null;
  }
}

window.__exportActiveBuildCardDataUrl = async () => {
  const raw = state.characters.find((c) => c.id === state.modalCharId);
  if (!raw || !state.draftBuild) return null;
  const ch = getActiveCharVariant(raw);
  const ev = evaluateBuild(ch, state.draftBuild);
  return generateBuildSummaryCardDataUrl(ch, state.draftBuild, ev);
};

function updateLiveEvaluation(ch) {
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

// =========================================================================
// VIEW 4: ENKA UID IMPORT
// =========================================================================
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

// =========================================================================
// VIEW 5: SYNC & MANAGEMENT
// =========================================================================
function renderSystemStats() {
  const s = state.stats;
  const hsrCnt = state.characters.filter((c) => c.game === 'hsr').length;
  const zzzCnt = state.characters.filter((c) => c.game === 'zzz').length;
  const giCnt = state.characters.filter((c) => c.game === 'genshin').length;
  const updatedDate = state.syncMeta.updatedAt
    ? new Date(state.syncMeta.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Never';
  const updatedTime = state.syncMeta.updatedAt
    ? new Date(state.syncMeta.updatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : 'Built-in catalog only';
  const cacheStr = formatBytes(Number(s.cacheSizeKB || 0) * 1024);
  const ramStr = formatBytes(Number(s.memoryMB || 0) * 1024 * 1024);

  $('#systemStats').innerHTML = `
    <div class="sys-stat-tile">
      <span class="sys-stat-label">Catalog Units</span>
      <span class="sys-stat-value">${state.characters.length}</span>
      <span class="sys-stat-sub">HSR ${hsrCnt} · ZZZ ${zzzCnt} · GI ${giCnt}</span>
    </div>
    <div class="sys-stat-tile">
      <span class="sys-stat-label">Server Memory</span>
      <span class="sys-stat-value">${esc(ramStr)}</span>
      <span class="sys-stat-sub">Active local Node process</span>
    </div>
    <div class="sys-stat-tile">
      <span class="sys-stat-label">Disk Cache</span>
      <span class="sys-stat-value">${esc(cacheStr)}</span>
      <span class="sys-stat-sub">${Number(s.cacheFiles || 0).toLocaleString('en-US')} cached files</span>
    </div>
    <div class="sys-stat-tile">
      <span class="sys-stat-label">Last GitHub Sync</span>
      <span class="sys-stat-value">${esc(updatedDate)}</span>
      <span class="sys-stat-sub">${esc(updatedTime)}</span>
    </div>
  `;
}

// =========================================================================
// GLOBAL EVENT LISTENERS
// =========================================================================
function initEvents() {
  $('#brandHomeBtn').addEventListener('click', () => switchView('home'));

  $('#mainNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-btn');
    if (!btn) return;
    switchView(btn.dataset.view);
  });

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

  $('#enkaGamePicker').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-enka-game]');
    if (!btn) return;
    selectEnkaGame(btn.dataset.enkaGame);
  });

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

  $('#enkaForm').addEventListener('submit', handleEnkaFetch);

  $('#syncBtn').addEventListener('click', async () => {
    const btn = $('#syncBtn');
    const out = $('#syncOutput');
    btn.disabled = true;
    btn.textContent = 'Syncing...';
    out.innerHTML = `<div class="loading-state"><span class="spinner-dot" aria-hidden="true"></span><span>Fetching open-source datasets from GitHub...</span></div>`;
    try {
      const res = await api('/api/sync', { method: 'POST' });
      await bootstrap();
      out.innerHTML = `
        <div class="info-callout u-mb0">
          <strong>${res.ok ? 'Sync complete!' : 'No source reachable: existing catalog kept.'}</strong> Total catalog: ${res.totalCharacters} characters.<br/>
          ${res.sources.map((s) => `• ${esc(s.name)}: ${s.status === 'ok' ? `${s.count} loaded` : `error (${esc(s.error)})`}`).join('<br/>')}
        </div>
      `;
      showToast(res.ok ? 'Open-source dataset updated!' : 'Sync failed: check your internet connection.');
    } catch (err) {
      out.innerHTML = `<div class="error-callout">${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sync from GitHub';
    }
  });

  $('#exportBackupBtn').addEventListener('click', async () => {
    try {
      const data = await api('/api/backup/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hoyo-build-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON backup exported!');
    } catch (err) {
      showToast(`Export error: ${err.message}`);
    }
  });

  $('#importBackupInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      await api('/api/backup/import', { method: 'POST', body: JSON.stringify(json) });
      await bootstrap();
      showToast('Backup imported successfully!');
    } catch (err) {
      showToast(`Import error: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  });

  $('#actionConfirmAcceptBtn').addEventListener('click', () => $('#actionConfirmDialog').close('accept'));
  $('#actionConfirmCancelBtn').addEventListener('click', () => $('#actionConfirmDialog').close());
  // Escape closes the dialog only, without reaching the page-level shortcut
  $('#actionConfirmDialog').addEventListener('keydown', (e) => e.stopPropagation());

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

// =========================================================================
// CUSTOM GUIDE STUDIO
// =========================================================================
function selectSegValue(segId, inputId, value) {
  $(`#${inputId}`).value = value;
  $$(`#${segId} .seg-btn`).forEach((btn) => btn.classList.toggle('active', btn.dataset.val === value));
}

function renderCustomGuideList() {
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

// =========================================================================
// IN-APP SELF-UPDATER (NON-BLOCKING BANNER + BACKGROUND DOWNLOAD + CONFIRM)
// =========================================================================
function formatBytesMB(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '0 MB';
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function getPlatformModeLabel(mode) {
  if (mode === 'win-nsis') return 'Windows Installer (x64)';
  if (mode === 'linux-appimage') return 'Linux AppImage (x86_64)';
  return 'Linux Local Mode';
}

function applyUpdateState(next, { silent = false } = {}) {
  const prevState = state.update.state;
  const wasDismissed = state.update.dismissed;
  const wasNotified = state.update.notifiedReady;
  const manualCheck = state.update.manualCheck;
  const pollTimer = state.update.pollTimer;

  state.update = {
    ...state.update,
    ...next,
    dismissed: wasDismissed,
    notifiedReady: wasNotified,
    manualCheck,
    pollTimer
  };

  // Re-open banner & fire in-app notification as soon as background download finishes
  if (state.update.state === 'ready' && prevState === 'downloading') {
    state.update.dismissed = false;
    if (!state.update.notifiedReady) {
      state.update.notifiedReady = true;
      showToast(`Update v${state.update.latestVersion} downloaded and ready to install!`);
    }
  }

  // A failed download must be visible even when the update check ran silently at startup
  if (state.update.state === 'error' && prevState === 'downloading') {
    showToast(`Update error: ${state.update.error}`);
  }

  if (state.update.state === 'downloading') {
    startUpdatePolling();
  } else {
    stopUpdatePolling();
  }

  renderUpdateBanner(silent);
  renderAppUpdatePanel();
}

function startUpdatePolling() {
  if (state.update.pollTimer) return;
  state.update.pollTimer = setInterval(async () => {
    try {
      const st = await api('/api/update/status');
      applyUpdateState(st);
      if (st.state !== 'downloading') stopUpdatePolling();
    } catch {
      stopUpdatePolling();
    }
  }, 550);
}

function stopUpdatePolling() {
  if (state.update.pollTimer) {
    clearInterval(state.update.pollTimer);
    state.update.pollTimer = null;
  }
}

function renderUpdateBanner(silent = false) {
  const banner = $('#updateBanner');
  if (!banner) return;
  const u = state.update;

  // Never show banner when up-to-date, idle, checking, or silently failed on startup
  if (
    u.state === 'idle' ||
    u.state === 'checking' ||
    u.state === 'up-to-date' ||
    (u.state === 'error' && (!u.manualCheck || silent))
  ) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }

  // Respect user's "Later" dismissal for available/error/ready unless actively downloading
  if (u.dismissed && u.state !== 'downloading') {
    banner.classList.add('hidden');
    return;
  }

  banner.classList.remove('hidden', 'state-available', 'state-downloading', 'state-ready', 'state-error');

  if (u.state === 'available') {
    banner.classList.add('state-available');
    const sizeStr = u.assetSize ? ` · ${formatBytes(u.assetSize)}` : '';
    const notesToggle = u.releaseNotes
      ? `<details class="update-notes-inline"><summary>What's new</summary><pre>${esc(u.releaseNotes.slice(0, 1200))}</pre></details>`
      : '';
    banner.innerHTML = `
      <div class="update-banner-main">
        <div class="update-banner-copy">
          <span class="update-dot dot-avail"></span>
          <div>
            <strong>Update Available: ${esc(formatAppVersion(u.latestVersion))}</strong>
            <span class="muted"> · Installed ${esc(formatAppVersion(u.currentVersion))}${esc(sizeStr)} — optional, download in background while using the app.</span>
          </div>
        </div>
        <div class="update-banner-actions">
          ${u.assetUrl
            ? `<button type="button" class="btn btn-primary btn-sm" data-update-action="download">Download Update</button>`
            : `<a class="btn btn-primary btn-sm" href="${esc(u.releaseUrl)}" target="_blank" rel="noopener"><span>Open Release</span> ${icon('arrow-up-right')}</a>`}
          <button type="button" class="btn btn-secondary btn-sm" data-update-action="dismiss">Later</button>
        </div>
      </div>
      ${notesToggle}
    `;
    return;
  }

  if (u.state === 'downloading') {
    banner.classList.add('state-downloading');
    const speedStr = u.speedKBps > 0 ? `${formatBytes(u.speedKBps * 1024)}/s` : '';
    const sizeProg = u.assetSize
      ? `${formatBytes(u.downloadedBytes)} / ${formatBytes(u.assetSize)}`
      : formatBytes(u.downloadedBytes);
    banner.innerHTML = `
      <div class="update-banner-main">
        <div class="update-banner-copy u-grow">
          <span class="update-dot dot-dl"></span>
          <div class="u-grow">
            <div class="u-row-between">
              <strong>Downloading HoYo Build Hub ${esc(formatAppVersion(u.latestVersion))} in background…</strong>
              <span class="muted u-text-xs">${u.progressPct}% · ${esc(sizeProg)}${speedStr ? ` · ${esc(speedStr)}` : ''}</span>
            </div>
            <div class="update-progress-track">
              <div class="update-progress-fill dyn-w" style="--pct:${Math.max(2, u.progressPct)}%"></div>
            </div>
          </div>
        </div>
        <div class="update-banner-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-update-action="cancel">Cancel</button>
        </div>
      </div>
    `;
    return;
  }

  if (u.state === 'ready') {
    banner.classList.add('state-ready');
    banner.innerHTML = `
      <div class="update-banner-main">
        <div class="update-banner-copy">
          <span class="update-dot dot-ready"></span>
          <div>
            <strong>Update ${esc(formatAppVersion(u.latestVersion))} Ready to Install!</strong>
            <span class="muted"> · Download verified (${esc(formatBytes(u.downloadedBytes))}). Install whenever you're ready.</span>
          </div>
        </div>
        <div class="update-banner-actions">
          <button type="button" class="btn btn-primary btn-sm" data-update-action="confirm-install">Install &amp; Restart</button>
          <button type="button" class="btn btn-secondary btn-sm" data-update-action="dismiss">Later</button>
        </div>
      </div>
    `;
    return;
  }

  if (u.state === 'installing') {
    banner.classList.add('state-ready');
    banner.innerHTML = `
      <div class="update-banner-main">
        <div class="update-banner-copy">
          <span class="update-dot dot-ready"></span>
          <strong>Installing v${esc(u.latestVersion)}… HoYo Build Hub will restart shortly.</strong>
        </div>
      </div>
    `;
    return;
  }

  if (u.state === 'error') {
    banner.classList.add('state-error');
    banner.innerHTML = `
      <div class="update-banner-main">
        <div class="update-banner-copy">
          <span class="update-dot dot-err"></span>
          <span><strong>Update error:</strong> ${esc(u.error || 'Download failed')}</span>
        </div>
        <div class="update-banner-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-update-action="check">Retry</button>
          <button type="button" class="btn btn-secondary btn-sm" data-update-action="dismiss">Dismiss</button>
        </div>
      </div>
    `;
  }
}

function renderAppUpdatePanel() {
  const box = $('#appUpdatePanel');
  if (!box) return;
  const u = state.update;
  const curVerLabel = formatAppVersion(u.currentVersion);
  const latestVerLabel = formatAppVersion(u.latestVersion);

  let statusHtml = `<span class="badge">${esc(curVerLabel)}</span>`;
  let actionHtml = `<button type="button" class="btn btn-secondary btn-sm" data-update-action="check">Check for App Updates</button>`;

  if (u.state === 'checking') {
    statusHtml = `<span class="badge">Checking GitHub Releases…</span>`;
    actionHtml = `<button type="button" class="btn btn-secondary btn-sm" disabled>Checking…</button>`;
  } else if (u.state === 'up-to-date') {
    statusHtml = `<span class="badge badge-curated">Up to date (${esc(curVerLabel)})</span>`;
  } else if (u.state === 'available') {
    statusHtml = `<span class="badge badge-tier">${esc(latestVerLabel)} Available</span>`;
    actionHtml = `
      <button type="button" class="btn btn-primary btn-sm" data-update-action="download">Download ${esc(latestVerLabel)}</button>
      <button type="button" class="btn btn-secondary btn-sm" data-update-action="check">Re-check</button>
    `;
  } else if (u.state === 'downloading') {
    statusHtml = `<span class="badge badge-genshin">Downloading ${u.progressPct}%</span>`;
    actionHtml = `<button type="button" class="btn btn-secondary btn-sm" data-update-action="cancel">Cancel Download</button>`;
  } else if (u.state === 'ready') {
    statusHtml = `<span class="badge badge-zzz">${esc(latestVerLabel)} Ready</span>`;
    actionHtml = `<button type="button" class="btn btn-primary btn-sm" data-update-action="confirm-install">Install &amp; Restart</button>`;
  } else if (u.state === 'error') {
    statusHtml = `<span class="badge badge-danger">Error</span>`;
  }

  box.innerHTML = `
    <div class="app-update-head">
      <div>
        <div class="app-update-title">Application Updates</div>
        <div class="muted u-text-xs">
          Installed <strong>${esc(curVerLabel)}</strong> · ${esc(getPlatformModeLabel(u.platformMode))}
          ${u.checkedAt ? ` · Last check: ${esc(new Date(u.checkedAt).toLocaleTimeString())}` : ''}
        </div>
      </div>
      ${statusHtml}
    </div>
    ${u.state === 'error' && u.error ? `<div class="muted u-text-xs u-text-danger">${esc(u.error)}</div>` : ''}
    ${u.downloadedPath && u.platformMode === 'linux-local' ? `<div class="muted u-text-xs">Downloaded file: <code>${esc(u.downloadedPath)}</code></div>` : ''}
    <div class="btn-row u-mt-2">
      ${actionHtml}
      <a class="btn btn-secondary btn-sm" href="${esc(u.releaseUrl)}" target="_blank" rel="noopener"><span>GitHub Releases</span> ${icon('arrow-up-right')}</a>
    </div>
  `;
}

function openUpdateConfirmDialog() {
  const modal = $('#updateConfirmModal');
  const content = $('#updateConfirmContent');
  if (!modal || !content) return;
  const u = state.update;

  const platformDesc =
    u.platformMode === 'win-nsis'
      ? 'HoYo Build Hub will close and launch the downloaded Windows installer to upgrade in place. All your favorites, saved builds, and cached data in <code>%APPDATA%</code> are preserved automatically.'
      : u.platformMode === 'linux-appimage'
        ? 'HoYo Build Hub will close, atomically replace your AppImage with the new version, and relaunch automatically. All your favorites and saved builds are preserved.'
        : `The new AppImage has been downloaded and verified at <code>${esc(u.downloadedPath)}</code>. Confirm to finalize executable permissions.`;

  content.innerHTML = `
    <div class="confirm-head">
      <h3 id="updateConfirmTitle">Install HoYo Build Hub v${esc(u.latestVersion)}?</h3>
      <button type="button" class="btn btn-secondary btn-sm" data-update-action="close-confirm" aria-label="Close">${icon('x')}</button>
    </div>
    <p class="muted u-body-copy">${platformDesc}</p>
    <div class="confirm-meta">
      <span>Current: <strong>v${esc(u.currentVersion)}</strong></span>
      <span>${icon('arrow-right')}</span>
      <span>New: <strong class="u-text-success">v${esc(u.latestVersion)}</strong></span>
      ${u.downloadedBytes ? `<span class="muted">(${esc(formatBytesMB(u.downloadedBytes))})</span>` : ''}
    </div>
    ${u.releaseNotes ? `<details class="note-details"><summary>View Release Notes</summary><div class="note-box"><pre class="confirm-notes-pre">${esc(u.releaseNotes.slice(0, 1800))}</pre></div></details>` : ''}
    <div class="confirm-actions">
      <button type="button" class="btn btn-secondary" data-update-action="close-confirm">Not Now</button>
      <button type="button" class="btn btn-primary" id="confirmInstallNowBtn" data-update-action="execute-install">
        ${u.canAutoInstall ? 'Confirm &amp; Install Now' : 'Confirm'}
      </button>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeUpdateConfirmDialog() {
  $('#updateConfirmModal')?.classList.add('hidden');
}

async function runUpdateCheck({ manual = false } = {}) {
  state.update.manualCheck = manual;
  if (manual) state.update.dismissed = false;
  state.update.state = 'checking';
  renderAppUpdatePanel();
  try {
    const res = await api('/api/update/check', { method: 'POST' });
    applyUpdateState(res, { silent: !manual });
    if (manual) {
      if (res.state === 'up-to-date') showToast(`HoYo Build Hub v${res.currentVersion} is up to date!`);
      else if (res.state === 'available') showToast(`Update v${res.latestVersion} is available!`);
      else if (res.state === 'ready') showToast(`Update v${res.latestVersion} is already downloaded and ready!`);
    }
  } catch (err) {
    applyUpdateState({ state: 'error', error: err.message }, { silent: !manual });
    if (manual) showToast(`Update check failed: ${err.message}`);
  }
}

async function handleUpdateAction(action) {
  if (action === 'dismiss') {
    state.update.dismissed = true;
    renderUpdateBanner();
    return;
  }
  if (action === 'check') {
    await runUpdateCheck({ manual: true });
    return;
  }
  if (action === 'download') {
    state.update.dismissed = false;
    state.update.notifiedReady = false;
    try {
      const res = await api('/api/update/download', { method: 'POST' });
      applyUpdateState(res);
      if (res.state === 'downloading') {
        showToast(`Downloading v${res.latestVersion} in background — you can keep using the app!`);
      } else if (res.state === 'ready') {
        showToast(`Update v${res.latestVersion} is ready to install!`);
      }
    } catch (err) {
      showToast(`Download error: ${err.message}`);
    }
    return;
  }
  if (action === 'cancel') {
    try {
      const res = await api('/api/update/cancel', { method: 'POST' });
      applyUpdateState(res);
      showToast('Update download canceled.');
    } catch (err) {
      showToast(`Cancel error: ${err.message}`);
    }
    return;
  }
  if (action === 'confirm-install') {
    openUpdateConfirmDialog();
    return;
  }
  if (action === 'close-confirm') {
    closeUpdateConfirmDialog();
    return;
  }
  if (action === 'execute-install') {
    const btn = $('#confirmInstallNowBtn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Installing…';
    }
    try {
      const res = await api('/api/update/install', { method: 'POST' });
      closeUpdateConfirmDialog();
      showToast(res.message || 'Launching update installer…');
      if (res.mode === 'linux-local') {
        applyUpdateState(await api('/api/update/status'));
      } else {
        applyUpdateState({ state: 'installing' });
      }
    } catch (err) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Confirm & Install Now';
      }
      showToast(`Install error: ${err.message}`);
      const status = await api('/api/update/status').catch(() => null);
      if (status) {
        applyUpdateState(status);
        if (status.state !== 'ready') closeUpdateConfirmDialog();
      }
    }
  }
}

// =========================================================================
// EQUIPMENT HOVER TOOLTIP (WEAPONS, LIGHT CONES, W-ENGINES, SETS)
// =========================================================================
const _eqDetailCache = new Map();
const _eqDetailInFlight = new Map();

function highlightEqNums(text) {
  return esc(text).replace(/(\+?\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)*%?s?)/g, (m) => {
    if (!/\d/.test(m)) return m;
    return `<strong class="eq-tip-num">${m}</strong>`;
  });
}

function getLocalEquipmentPreview(game, kind, name) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;
  if (kind === 'weapon') {
    const m = findWeaponMeta(game, cleanName);
    if (!m) return { game, kind, name: cleanName, rarity: 4, equipClass: '', icon: '', stats: [] };
    return {
      game,
      kind,
      id: m.id || '',
      name: m.name || cleanName,
      rarity: m.rarity || 4,
      equipClass: m.equipClass || '',
      substatLabel: m.substatLabel || '',
      icon: m.icon || '',
      stats: Array.isArray(m.stats) ? m.stats : [],
      passiveName: m.passiveName || '',
      passiveDesc: m.passiveDesc || '',
      passiveRankLabel: game === 'hsr' ? 'S1' : game === 'zzz' ? 'O1' : 'R1'
    };
  }
  const m = findSingleSetMeta(game, cleanName);
  const stripped = cleanName.replace(/\s*\((?:4pc|2pc|2\+2|2pc\s*\+\s*2pc)\)\s*/gi, ' ').trim();
  if (!m) return { game, kind, name: stripped || cleanName, rarity: 5, equipClass: '', icon: '' };
  return {
    game,
    kind,
    id: m.id || '',
    name: m.baseName || stripped || cleanName,
    rarity: m.rarity || 5,
    equipClass: m.isPlanar ? 'Planar Ornament' : game === 'zzz' ? 'Drive Disc' : game === 'hsr' ? 'Cavern Relic' : 'Artifact Set',
    icon: m.icon || '',
    bonus2pc: m.bonus2pc || '',
    bonus4pc: m.bonus4pc || ''
  };
}

function isEquipmentDetailComplete(item) {
  if (!item) return false;
  if (item.isComposite) return Array.isArray(item.parts) && item.parts.length > 0;
  if (item.kind === 'weapon') {
    return Boolean(item.passiveDesc) && Array.isArray(item.stats) && item.stats.length > 0;
  }
  return Boolean(item.bonus2pc || item.bonus4pc);
}

function renderEqTooltipHtml(item, isLoading = false) {
  if (!item) return '';
  const gm = GAME_META[item.game] || {};
  const rarityText =
    item.game === 'zzz'
      ? (item.rarity >= 5 ? 'S-Rank' : item.rarity === 4 ? 'A-Rank' : 'B-Rank')
      : `${item.rarity || 5}★`;

  if (item.isComposite && Array.isArray(item.parts)) {
    return `
      <div class="eq-tip-head eq-tip-composite-head">
        <div class="eq-tip-title-wrap">
          <div class="eq-tip-name">${esc(item.name)}</div>
          <div class="eq-tip-badges">
            <span class="badge badge-${esc(item.game)}">${esc(gm.shortName || item.game)}</span>
            <span class="badge">2pc + 2pc Combo</span>
          </div>
        </div>
      </div>
      <div class="eq-tip-body">
        ${item.parts.map((part) => `
          <div class="eq-tip-combo-part">
            <div class="eq-tip-combo-part-head">
              ${part.icon ? `<img class="eq-tip-mini-ico" src="${esc(proxyImgUrl(part.icon))}" alt="" width="22" height="22" />` : ''}
              <strong>${esc(part.name)}</strong>
            </div>
            ${part.bonus2pc
              ? `<div class="eq-tip-set-row"><span class="eq-tip-pc">2pc</span><span>${highlightEqNums(part.bonus2pc)}</span></div>`
              : `<div class="eq-tip-muted">No 2pc description available.</div>`
            }
          </div>
        `).join('')}
      </div>
    `;
  }

  const kindLabel =
    item.kind === 'weapon'
      ? (item.equipClass ? `${item.equipClass} · ${gm.weaponLabel || 'Weapon'}` : (gm.weaponLabel || 'Weapon'))
      : (item.equipClass || (item.game === 'zzz' ? 'Drive Disc' : item.game === 'hsr' ? 'Relic Set' : 'Artifact Set'));

  const statsHtml = Array.isArray(item.stats) && item.stats.length
    ? `
      <div class="eq-tip-stats">
        ${item.stats.map((st) => `
          <div class="eq-tip-stat">
            <span class="eq-tip-stat-lbl">${esc(st.label)}</span>
            <strong class="eq-tip-stat-val">${esc(st.value)}</strong>
          </div>
        `).join('')}
      </div>
    `
    : (item.substatLabel ? `<div class="eq-tip-stats"><div class="eq-tip-stat"><span class="eq-tip-stat-lbl">Substat</span><strong class="eq-tip-stat-val">${esc(item.substatLabel)}</strong></div></div>` : '');

  let bodyHtml = '';
  if (item.kind === 'weapon') {
    if (item.passiveDesc) {
      const rankBadge = item.passiveRankLabel || (item.game === 'hsr' ? 'S1' : item.game === 'zzz' ? 'O1' : 'R1');
      bodyHtml = `
        <div class="eq-tip-passive">
          <div class="eq-tip-passive-head">
            ${item.passiveName ? `<strong class="eq-tip-passive-name">${esc(item.passiveName)}</strong>` : '<strong class="eq-tip-passive-name">Passive Effect</strong>'}
            <span class="eq-tip-rank-tag">${esc(rankBadge)}</span>
          </div>
          <p class="eq-tip-desc">${highlightEqNums(item.passiveDesc)}</p>
        </div>
      `;
    } else if (isLoading) {
      bodyHtml = `<div class="eq-tip-loading"><span class="spinner-dot" aria-hidden="true"></span><span>Loading stats &amp; passive…</span></div>`;
    } else {
      bodyHtml = `<div class="eq-tip-muted">Detailed passive unavailable offline — sync catalog or hover while online to cache it.</div>`;
    }
  } else {
    if (item.bonus2pc || item.bonus4pc) {
      bodyHtml = `
        <div class="eq-tip-set-bonuses">
          ${item.bonus2pc ? `<div class="eq-tip-set-row"><span class="eq-tip-pc">2pc</span><span>${highlightEqNums(item.bonus2pc)}</span></div>` : ''}
          ${item.bonus4pc ? `<div class="eq-tip-set-row"><span class="eq-tip-pc">4pc</span><span>${highlightEqNums(item.bonus4pc)}</span></div>` : ''}
        </div>
      `;
    } else if (isLoading) {
      bodyHtml = `<div class="eq-tip-loading"><span class="spinner-dot" aria-hidden="true"></span><span>Loading set bonuses…</span></div>`;
    } else {
      bodyHtml = `<div class="eq-tip-muted">Set bonus details unavailable offline — sync catalog to cache all sets.</div>`;
    }
  }

  const rarClass = item.rarity >= 5 ? 'rarity-5' : item.rarity === 4 ? 'rarity-4' : 'rarity-3';
  const iconHtml = item.icon
    ? `<div class="eq-tip-icon ${rarClass}"><img src="${esc(proxyImgUrl(item.icon))}" alt="" width="44" height="44" decoding="async" onerror="this.remove()" /></div>`
    : `<div class="eq-tip-icon ${rarClass}"><span>${esc(initials(item.name))}</span></div>`;

  return `
    <div class="eq-tip-head">
      ${iconHtml}
      <div class="eq-tip-title-wrap">
        <div class="eq-tip-name">${esc(item.name)}</div>
        <div class="eq-tip-badges">
          <span class="badge badge-rarity-${item.rarity >= 5 ? 5 : 4}">${esc(rarityText)}</span>
          <span class="badge">${esc(kindLabel)}</span>
        </div>
      </div>
    </div>
    ${statsHtml}
    <div class="eq-tip-body">${bodyHtml}</div>
  `;
}

function positionEqTooltip(tipEl, anchorEl) {
  if (!tipEl || !anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const tw = tipEl.offsetWidth || 340;
  const th = tipEl.offsetHeight || 180;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 12;
  const pad = 12;

  let left;
  let top;

  // Prefer placing beside anchor (right, then left) if space allows; otherwise below/above
  if (rect.right + gap + tw <= vw - pad) {
    left = rect.right + gap;
    top = rect.top + (rect.height - th) / 2;
  } else if (rect.left - gap - tw >= pad) {
    left = rect.left - gap - tw;
    top = rect.top + (rect.height - th) / 2;
  } else if (rect.bottom + gap + th <= vh - pad) {
    left = rect.left + (rect.width - tw) / 2;
    top = rect.bottom + gap;
  } else {
    left = rect.left + (rect.width - tw) / 2;
    top = rect.top - gap - th;
  }

  left = Math.max(pad, Math.min(vw - tw - pad, left));
  top = Math.max(pad, Math.min(vh - th - pad, top));

  tipEl.style.left = `${Math.round(left)}px`;
  tipEl.style.top = `${Math.round(top)}px`;
}

async function fetchEquipmentDetail(game, kind, name, id = '') {
  const key = `${game}:${kind}:${String(name || '').toLowerCase().trim()}`;
  if (_eqDetailCache.has(key)) return _eqDetailCache.get(key);
  if (_eqDetailInFlight.has(key)) return _eqDetailInFlight.get(key);

  const qs = new URLSearchParams({ game, kind, name });
  if (id) qs.set('id', id);

  const p = api(`/api/equipment-detail?${qs.toString()}`)
    .then((res) => {
      const item = res?.item || null;
      if (item) _eqDetailCache.set(key, item);
      return item;
    })
    .catch(() => null)
    .finally(() => {
      _eqDetailInFlight.delete(key);
    });

  _eqDetailInFlight.set(key, p);
  return p;
}

function initEquipmentTooltip() {
  const tipEl = $('#eqTooltip');
  if (!tipEl) return;

  let activeAnchor = null;
  let activeKey = '';
  let showTimer = null;
  let hideTimer = null;

  const hideNow = () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    activeAnchor = null;
    activeKey = '';
    tipEl.classList.add('hidden');
    tipEl.setAttribute('aria-hidden', 'true');
  };

  const showForAnchor = async (anchor) => {
    const kind = anchor.dataset.eqTip;
    const game = anchor.dataset.eqGame;
    const name = anchor.dataset.eqName;
    if (!kind || !game || !name) return;
    const rect = anchor.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      hideNow();
      return;
    }

    const reqKey = `${game}:${kind}:${name.toLowerCase()}`;
    activeAnchor = anchor;
    activeKey = reqKey;

    const cached = _eqDetailCache.get(reqKey);
    const localPreview = cached || getLocalEquipmentPreview(game, kind, name);
    const needsFetch = !cached && (!isEquipmentDetailComplete(localPreview) || name.includes(' + '));

    tipEl.innerHTML = renderEqTooltipHtml(localPreview, needsFetch);
    tipEl.classList.remove('hidden');
    tipEl.setAttribute('aria-hidden', 'false');
    positionEqTooltip(tipEl, anchor);

    if (needsFetch) {
      const fetched = await fetchEquipmentDetail(game, kind, name, localPreview?.id || '');
      if (activeKey !== reqKey || !activeAnchor || !document.contains(activeAnchor)) return;
      if (fetched) {
        tipEl.innerHTML = renderEqTooltipHtml(fetched, false);
        positionEqTooltip(tipEl, activeAnchor);
      } else {
        tipEl.innerHTML = renderEqTooltipHtml(localPreview, false);
        positionEqTooltip(tipEl, activeAnchor);
      }
    }
  };

  document.addEventListener('pointerover', (e) => {
    const anchor = e.target?.closest?.('[data-eq-tip]');
    if (!anchor) {
      if (activeAnchor || showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
        if (activeAnchor) {
          clearTimeout(hideTimer);
          hideTimer = setTimeout(hideNow, 50);
        }
      }
      return;
    }
    if (anchor === activeAnchor) {
      clearTimeout(hideTimer);
      return;
    }
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    const delay = tipEl.classList.contains('hidden') ? 130 : 25;
    showTimer = setTimeout(() => {
      showTimer = null;
      if (document.contains(anchor)) showForAnchor(anchor);
    }, delay);
  });

  document.addEventListener('pointerout', (e) => {
    if (!activeAnchor && !showTimer) return;
    const leaving = e.target?.closest?.('[data-eq-tip]');
    if (!leaving) return;
    const into = e.relatedTarget?.closest?.('[data-eq-tip]');
    if (into === leaving) return;
    clearTimeout(showTimer);
    showTimer = null;
    if (!into) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hideNow, 50);
    }
  });

  document.addEventListener('pointerleave', hideNow);
  window.addEventListener('blur', hideNow);
  window.addEventListener('scroll', hideNow, { passive: true, capture: true });
  document.addEventListener('mousedown', hideNow, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideNow();
  });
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
