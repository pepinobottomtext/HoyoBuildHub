/** Shared application state and per-game theme information. */
import { GAME_META } from '/shared/scoring.js';
import { $, $$ } from './ui_helpers.js';

export const GAME_CARDS_INFO = [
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

export function getGameThemeInfo(gameId) {
  return GAME_CARDS_INFO.find((g) => g.id === gameId) || null;
}

export function getGameAccent(gameId) {
  return getGameThemeInfo(gameId)?.accent || GAME_META[gameId]?.accent || '#6366f1';
}

export function applyActiveGameTheme(gameId) {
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

export const state = {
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
