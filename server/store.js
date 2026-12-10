import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_CATALOG } from '../shared/catalog.js';
import { TEAMS_CATALOG } from './teams_catalog.js';
import { computeTeamSubstitutes } from './team_subs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.HOYO_DATA_DIR
  ? path.resolve(process.env.HOYO_DATA_DIR)
  : path.join(__dirname, '..', 'data');
export const CACHE_DIR = path.join(DATA_DIR, 'cache');
const USER_DATA_FILE = path.join(DATA_DIR, 'user-data.json');
const SYNCED_CATALOG_FILE = path.join(CACHE_DIR, 'synced-characters.json');
const SEED_CATALOG_FILE = process.env.HOYO_SEED_CACHE ? path.resolve(process.env.HOYO_SEED_CACHE) : '';

const DEFAULT_USER_DATA = {
  favorites: ['hsr-acheron', 'zzz-miyabi', 'gi-neuvillette'],
  builds: {},
  customGuides: {},
  lastUid: { hsr: '', zzz: '', genshin: '' }
};

async function ensureDirs() {
  await fs.mkdir(CACHE_DIR, { recursive: true });
}

export async function readUserData() {
  await ensureDirs();
  try {
    const raw = await fs.readFile(USER_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER_DATA,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_USER_DATA.favorites,
      builds: parsed.builds || {},
      customGuides: parsed.customGuides || {},
      lastUid: { ...DEFAULT_USER_DATA.lastUid, ...(parsed.lastUid || {}) }
    };
  } catch {
    await writeUserData(DEFAULT_USER_DATA);
    return structuredClone(DEFAULT_USER_DATA);
  }
}

export async function writeUserData(data) {
  await ensureDirs();
  const tmp = `${USER_DATA_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, USER_DATA_FILE);
}

export async function readCache(key) {
  await ensureDirs();
  const file = path.join(CACHE_DIR, `${key.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`);
  try {
    const raw = await fs.readFile(file, 'utf8');
    const entry = JSON.parse(raw);
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export async function writeCache(key, data, ttlSeconds = 3600) {
  await ensureDirs();
  const file = path.join(CACHE_DIR, `${key.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`);
  const payload = {
    updatedAt: Date.now(),
    expiresAt: Date.now() + ttlSeconds * 1000,
    data
  };
  await fs.writeFile(file, JSON.stringify(payload), 'utf8');
}

export async function readSyncedCharacters() {
  try {
    const raw = await fs.readFile(SYNCED_CATALOG_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    // On first launch of packaged desktop app, seed from bundled catalog snapshot
    if (SEED_CATALOG_FILE) {
      try {
        const raw = await fs.readFile(SEED_CATALOG_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        await ensureDirs();
        await fs.writeFile(SYNCED_CATALOG_FILE, raw, 'utf8').catch(() => {});
        return parsed;
      } catch {
        // fall through to empty default
      }
    }
    return {
      updatedAt: null,
      sources: [],
      characters: [],
      equipment: {
        genshin: { weapons: [], primarySets: [], secondarySets: [] },
        hsr: { weapons: [], primarySets: [], secondarySets: [] },
        zzz: { weapons: [], primarySets: [], secondarySets: [] }
      }
    };
  }
}

export async function writeSyncedCharacters(payload) {
  await ensureDirs();
  await fs.writeFile(SYNCED_CATALOG_FILE, JSON.stringify(payload, null, 2), 'utf8');
}

function normName(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// Explicit safe aliases (short forms & Fribbels Trailblazer variants) — prevents false cross-matches
// like "Billy" <-> "Starlight - Billy", "Anby" <-> "Soldier 0 - Anby", "Robin" <-> "Robin • Summeretto",
// "Silver Wolf" <-> "Silver Wolf LV.999", "Dan Heng" <-> "Dan Heng • Permansor Terrae", etc.
const MEMBER_ALIASES = {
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

function canonicalMemberNorm(game, rawName) {
  const n = normName(rawName);
  if (!n) return '';
  return MEMBER_ALIASES[game]?.[n] || n;
}

function memberMatchesChar(memberName, ch) {
  const m = canonicalMemberNorm(ch.game, memberName);
  const c = canonicalMemberNorm(ch.game, ch.name);
  if (!m || !c) return false;
  return m === c;
}

function enrichTeamsBidirectionally(characters) {
  // Cross-link ONLY real verified teams (curated + TEAMS_CATALOG + Fribbels benchmark/leaderboard teams)
  // across listed members using strict canonical matching (zero false variant cross-matches).
  const byGame = { hsr: [], zzz: [], genshin: [] };
  for (const ch of characters) {
    if (byGame[ch.game]) byGame[ch.game].push(ch);
  }

  for (const game of Object.keys(byGame)) {
    const list = byGame[game];
    const catalogTeams = TEAMS_CATALOG[game] || [];
    const charDefinedTeams = [];
    for (const ch of list) {
      for (const t of ch.teams || []) {
        charDefinedTeams.push(t);
      }
    }

    for (const ch of list) {
      const merged = [];
      const seenKeys = new Set();

      const addTeam = (team) => {
        const membersSig = [...(team.members || [])]
          .map((m) => canonicalMemberNorm(game, m))
          .sort()
          .join('|');
        const key = membersSig || normName(team.name);
        if (!key || seenKeys.has(key)) return;
        seenKeys.add(key);
        merged.push(team);
      };

      // 1. Character's own directly defined teams (curated / Fribbels benchmark)
      for (const t of ch.teams || []) addTeam(t);

      // 2. TEAMS_CATALOG entries where this character is the lead (member #0) or named in the team title
      const chNorm = normName(ch.name);
      for (const t of catalogTeams) {
        const members = t.members || [];
        if (
          members.length &&
          (memberMatchesChar(members[0], ch) ||
            (members.some((m) => memberMatchesChar(m, ch)) && normName(t.name).includes(chNorm)))
        ) {
          addTeam(t);
        }
      }

      // 3. Remaining TEAMS_CATALOG entries featuring this character (Meta before F2P)
      for (const t of catalogTeams) {
        if (t.type !== 'F2P' && (t.members || []).some((m) => memberMatchesChar(m, ch))) {
          addTeam(t);
        }
      }
      for (const t of catalogTeams) {
        if (t.type === 'F2P' && (t.members || []).some((m) => memberMatchesChar(m, ch))) {
          addTeam(t);
        }
      }

      // 4. Other characters' defined teams featuring this character
      for (const t of charDefinedTeams) {
        if ((t.members || []).some((m) => memberMatchesChar(m, ch))) {
          addTeam(t);
        }
      }

      // Keep UI crisp for universal supports (e.g. Bennett, Furina, Astra Yao) while preserving all primary comps
      ch.teams = merged.slice(0, 12).map((team) => ({
        ...team,
        substitutes:
          team.substitutes && Object.keys(team.substitutes).length
            ? team.substitutes
            : computeTeamSubstitutes(game, team, list, canonicalMemberNorm)
      }));
    }
  }
}

/**
 * Merge curated base catalog + synced real open-source builds (Fribbels HSR / Paimon.moe GI)
 * + user custom overrides + bidirectional cross-linking of real verified teams.
 */
export async function getFullCatalog(existingUserData = null) {
  const [userData, synced] = await Promise.all([
    existingUserData ? Promise.resolve(existingUserData) : readUserData(),
    readSyncedCharacters()
  ]);
  const byId = new Map();
  const byEnkaKey = new Map();

  for (const ch of INITIAL_CATALOG) {
    const copy = structuredClone(ch);
    copy.isCurated = true;
    copy.hasGuide = true;
    if (!copy.equipClass && copy.role) {
      copy.equipClass = String(copy.role).split('·')[0].trim();
    }
    byId.set(copy.id, copy);
    if (copy.enkaId) byEnkaKey.set(`${copy.game}:${copy.enkaId}`, copy.id);
  }

  for (const ch of synced.characters || []) {
    const existingId = (ch.enkaId && byEnkaKey.get(`${ch.game}:${ch.enkaId}`)) || (byId.has(ch.id) ? ch.id : null);
    if (!existingId) {
      const copy = structuredClone(ch);
      copy.hasGuide = Boolean(copy.hasGuide && copy.build);
      byId.set(copy.id, copy);
      if (copy.enkaId) byEnkaKey.set(`${copy.game}:${copy.enkaId}`, copy.id);
    } else {
      // Enrich curated entry with icon / enkaId / equipClass / guideUrl AND merge real synced teams + official GI Helper Team builds
      const existing = byId.get(existingId);
      if (!existing.enkaId && ch.enkaId) existing.enkaId = ch.enkaId;
      if (!existing.icon && ch.icon) existing.icon = ch.icon;
      if (!existing.equipClass && ch.equipClass) existing.equipClass = ch.equipClass;
      if (ch.skillIcons && Object.keys(ch.skillIcons).length) existing.skillIcons = ch.skillIcons;
      if (ch.guideUrl) existing.guideUrl = ch.guideUrl;
      if (ch.game === 'genshin' && ch.hasGuide && ch.build && ch.source?.includes('Helper Team')) {
        // Use official live Genshin Impact Helper Team build (weapons, sets, main stats, substats, talents, notes & alt roles)
        existing.build = ch.build;
        existing.altBuilds = ch.altBuilds || [];
        existing.source = ch.source;
        existing.role = ch.role || existing.role;
      } else if (
        (ch.game === 'zzz' || ch.game === 'hsr') &&
        ch.build?.notes?.overview?.length &&
        existing.build &&
        !existing.build.notes?.overview?.length
      ) {
        // Preserve hand-verified curated builds & teams, while enriching with real kit/breakpoint notes
        existing.build.notes = ch.build.notes;
      }
      if (Array.isArray(ch.teams) && ch.teams.length) {
        existing.teams = [...(existing.teams || []), ...ch.teams];
      }
    }
  }

  for (const [id, custom] of Object.entries(userData.customGuides || {})) {
    const base = byId.get(id) || {};
    byId.set(id, { ...base, ...custom, id, isCustom: true, isCurated: true, hasGuide: true });
  }

  const characters = Array.from(byId.values());
  enrichTeamsBidirectionally(characters);

  return {
    characters,
    equipment: synced.equipment || {
      genshin: { weapons: [], primarySets: [], secondarySets: [] },
      hsr: { weapons: [], primarySets: [], secondarySets: [] },
      zzz: { weapons: [], primarySets: [], secondarySets: [] }
    },
    syncMeta: {
      updatedAt: synced.updatedAt,
      sources: synced.sources || [],
      syncedCount: (synced.characters || []).length
    }
  };
}

export async function getCacheStats() {
  await ensureDirs();
  try {
    let cacheFiles = 0;
    let totalBytes = 0;
    const walk = async (dir) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (entry.isFile()) {
          const st = await fs.stat(full);
          cacheFiles++;
          totalBytes += st.size;
        }
      }
    };
    await walk(CACHE_DIR);
    return {
      cacheFiles,
      cacheSizeKB: Math.round((totalBytes / 1024) * 10) / 10,
      memoryMB: Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10
    };
  } catch {
    return { cacheFiles: 0, cacheSizeKB: 0, memoryMB: 0 };
  }
}
