import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getFullCatalog,
  readUserData,
  updateUserData,
  getRecoveredBackupFile,
  getCacheStats,
  readSyncedCharacters
} from './store.js';
import { fetchEnkaProfile } from './enka.js';
import { syncOpenSourceCatalog } from './sync.js';
import { captureAndOcr, ocrFromBase64 } from './ocr.js';
import { serveCachedImage } from './img_cache.js';
import { getEquipmentDetail } from './equipment_info.js';
import {
  getUpdateStatus,
  checkForUpdates,
  startUpdateDownload,
  cancelUpdateDownload,
  installDownloadedUpdate,
  cleanupStaleUpdates
} from './updater.js';
import { isTrustedLocalRequest } from './request_guard.js';
import {
  isPlainObject,
  isValidCharacterId,
  normalizeBuild,
  normalizeGuide,
  normalizeUserData
} from './user_data_schema.js';
import { evaluateBuild } from '../shared/scoring.js';
import { findCharacterByName } from '../shared/guide_form.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SHARED_DIR = path.join(__dirname, '..', 'shared');
const PORT = Number(process.env.PORT || 3456);
let appQuitCallback = null;

const CATALOG_ID_PREFIX = { hsr: 'hsr', zzz: 'zzz', genshin: 'gi' };

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function readBody(req, maxBytes = 2 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw new HttpError(413, 'Payload too large');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON body');
  }
  if (!isPlainObject(body)) throw new HttpError(400, 'JSON body must be an object');
  return body;
}

function decodePathId(pathname, prefix) {
  try {
    return decodeURIComponent(pathname.slice(prefix.length));
  } catch {
    throw new HttpError(400, 'Invalid id');
  }
}

async function serveStatic(res, rootDir, relPath) {
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(rootDir, safePath);
  if (!fullPath.startsWith(rootDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache'
    });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
  if (!isTrustedLocalRequest(req)) {
    return sendJson(res, 403, { error: 'Request origin not allowed' });
  }

  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host}`);
  } catch {
    return sendJson(res, 400, { error: 'Invalid URL' });
  }
  const pathname = url.pathname;

  try {
    // --- Local Disk-Cached Image Proxy ---
    if (pathname === '/api/img' && req.method === 'GET') {
      const targetUrl = url.searchParams.get('u');
      return await serveCachedImage(res, targetUrl);
    }

    // --- REST API ---
    if (pathname === '/api/bootstrap' && req.method === 'GET') {
      const userData = await readUserData();
      const [{ characters, equipment, syncMeta }, stats] = await Promise.all([
        getFullCatalog(userData),
        getCacheStats()
      ]);
      return sendJson(res, 200, {
        characters,
        equipment,
        syncMeta,
        userData,
        stats,
        recoveredBackupFile: getRecoveredBackupFile()
      });
    }

    if (pathname === '/api/equipment-detail' && req.method === 'GET') {
      const game = String(url.searchParams.get('game') || '').trim().toLowerCase();
      const kind = String(url.searchParams.get('kind') || '').trim().toLowerCase();
      const name = String(url.searchParams.get('name') || '').trim();
      const id = String(url.searchParams.get('id') || '').trim();
      if (!game || !kind || (!name && !id)) {
        return sendJson(res, 400, { error: 'game, kind, and name or id are required' });
      }
      const { equipment } = await getFullCatalog();
      const item = await getEquipmentDetail({ game, kind, name, id, equipmentCatalog: equipment });
      return sendJson(res, 200, { ok: true, item });
    }

    if (pathname === '/api/favorites/toggle' && req.method === 'POST') {
      const { characterId } = await readBody(req);
      if (!isValidCharacterId(characterId)) {
        return sendJson(res, 400, { error: 'A valid characterId is required' });
      }
      const { favorites } = await updateUserData((userData) => {
        const idx = userData.favorites.indexOf(characterId);
        if (idx === -1) userData.favorites.push(characterId);
        else userData.favorites.splice(idx, 1);
      });
      return sendJson(res, 200, { isFavorite: favorites.includes(characterId), favorites });
    }

    if (pathname === '/api/builds' && req.method === 'POST') {
      const { characterId, build, addToFavorites = true } = await readBody(req);
      const normalizedBuild = normalizeBuild(build);
      if (!isValidCharacterId(characterId) || !normalizedBuild) {
        return sendJson(res, 400, { error: 'A valid characterId and build are required' });
      }
      const userData = await updateUserData((current) => {
        current.builds[characterId] = { ...normalizedBuild, updatedAt: new Date().toISOString() };
        if (addToFavorites && !current.favorites.includes(characterId)) {
          current.favorites.push(characterId);
        }
      });
      const { characters } = await getFullCatalog();
      const ch = characters.find((c) => c.id === characterId);
      const evaluation = ch ? evaluateBuild(ch, userData.builds[characterId]) : null;
      return sendJson(res, 200, {
        ok: true,
        build: userData.builds[characterId],
        favorites: userData.favorites,
        evaluation
      });
    }

    if (pathname.startsWith('/api/builds/') && req.method === 'DELETE') {
      const characterId = decodePathId(pathname, '/api/builds/');
      await updateUserData((userData) => {
        delete userData.builds[characterId];
      });
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/guides' && req.method === 'POST') {
      const body = await readBody(req);
      const guide = normalizeGuide(body.guide);
      if (!guide) {
        return sendJson(res, 400, { error: 'A name and a supported game are required' });
      }
      const slug = guide.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const { characters } = await getFullCatalog();
      // Reuse the id of a character already in the catalog: a different one would duplicate it
      const existing = findCharacterByName(characters, guide.game, guide.name);
      const id = guide.id || existing?.id || (slug && `${CATALOG_ID_PREFIX[guide.game]}-${slug}`);
      if (!isValidCharacterId(id)) {
        return sendJson(res, 400, { error: 'The character name must contain Latin letters or digits' });
      }
      const userData = await updateUserData((current) => {
        current.customGuides[id] = {
          ...guide,
          id,
          prydwenSlug: guide.prydwenSlug || slug,
          source: guide.source || 'Custom Guide'
        };
      });
      return sendJson(res, 200, { ok: true, id, guide: userData.customGuides[id] });
    }

    if (pathname.startsWith('/api/guides/') && req.method === 'DELETE') {
      const id = decodePathId(pathname, '/api/guides/');
      await updateUserData((userData) => {
        delete userData.customGuides[id];
      });
      const { characters } = await getFullCatalog();
      const isStillInCatalog = characters.some((character) => character.id === id);
      const { favorites } = await updateUserData((userData) => {
        if (!isStillInCatalog) userData.favorites = userData.favorites.filter((favoriteId) => favoriteId !== id);
      });
      return sendJson(res, 200, { ok: true, favorites, isStillInCatalog });
    }

    if (pathname === '/api/enka' && req.method === 'POST') {
      const { game, uid } = await readBody(req);
      const { characters } = await getFullCatalog();
      const result = await fetchEnkaProfile(game, uid, characters);
      // Save last UID used for convenience
      await updateUserData((userData) => {
        userData.lastUid[game] = result.uid;
      });
      return sendJson(res, 200, result);
    }

    if (pathname === '/api/sync' && req.method === 'POST') {
      const synced = await syncOpenSourceCatalog();
      const [{ characters, syncMeta }, stats] = await Promise.all([
        getFullCatalog(),
        getCacheStats()
      ]);
      return sendJson(res, 200, {
        ok: synced.sources.some((source) => source.status === 'ok'),
        sources: synced.sources,
        totalCharacters: characters.length,
        syncMeta,
        stats
      });
    }

    if (pathname === '/api/ocr/capture' && req.method === 'POST') {
      const { game = 'hsr', mode = 'region' } = await readBody(req);
      const result = await captureAndOcr(game, mode);
      return sendJson(res, 200, result);
    }

    if (pathname === '/api/ocr/image' && req.method === 'POST') {
      const { game = 'hsr', imageBase64 } = await readBody(req, 16 * 1024 * 1024);
      const result = await ocrFromBase64(game, imageBase64);
      return sendJson(res, 200, result);
    }

    // --- IN-APP SELF-UPDATER (GitHub Releases) ---
    if (pathname === '/api/update/status' && req.method === 'GET') {
      return sendJson(res, 200, await getUpdateStatus());
    }

    if (pathname === '/api/update/check' && req.method === 'POST') {
      return sendJson(res, 200, await checkForUpdates());
    }

    if (pathname === '/api/update/download' && req.method === 'POST') {
      return sendJson(res, 200, await startUpdateDownload());
    }

    if (pathname === '/api/update/cancel' && req.method === 'POST') {
      return sendJson(res, 200, await cancelUpdateDownload());
    }

    if (pathname === '/api/update/install' && req.method === 'POST') {
      const result = await installDownloadedUpdate(appQuitCallback);
      return sendJson(res, 200, result);
    }

    if (pathname === '/api/backup/export' && req.method === 'GET') {
      const userData = await readUserData();
      return sendJson(res, 200, userData);
    }

    if (pathname === '/api/backup/import' && req.method === 'POST') {
      const incoming = await readBody(req);
      const { data: backup, issues } = normalizeUserData(incoming);
      if (issues.length) {
        return sendJson(res, 400, { error: `Invalid backup, nothing was imported: ${issues.slice(0, 3).join('; ')}` });
      }
      if (!['favorites', 'builds', 'customGuides', 'lastUid'].some((section) => section in incoming)) {
        return sendJson(res, 400, { error: 'This file is not a HoYo Build Hub backup' });
      }
      const userData = await updateUserData((current) => {
        if (incoming.favorites) current.favorites = backup.favorites;
        Object.assign(current.builds, backup.builds);
        Object.assign(current.customGuides, backup.customGuides);
        for (const game of Object.keys(incoming.lastUid || {})) {
          if (game in current.lastUid) current.lastUid[game] = backup.lastUid[game];
        }
      });
      return sendJson(res, 200, { ok: true, userData });
    }

    // --- Shared ESM modules for browser ---
    if (pathname.startsWith('/shared/')) {
      return serveStatic(res, SHARED_DIR, pathname.slice('/shared/'.length));
    }

    // --- Frontend Static Files ---
    const target = pathname === '/' ? 'index.html' : pathname.slice(1);
    return serveStatic(res, PUBLIC_DIR, target);
  } catch (err) {
    return sendJson(res, err.status || 500, { error: err.message || 'Internal server error' });
  }
});

export function startServer(port = PORT, host = '127.0.0.1', options = {}) {
  if (typeof options?.onRequestQuit === 'function') {
    appQuitCallback = options.onRequestQuit;
  }
  return new Promise((resolve, reject) => {
    const onError = (err) => reject(err);
    server.once('error', onError);
    server.listen(port, host, () => {
      server.off('error', onError);
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      const memMB = Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10;
      console.log(`HoYo Build Hub running on http://${host}:${actualPort} (RAM: ${memMB} MB)`);

      // Clean up any already-applied installer/AppImage files from previous updates
      cleanupStaleUpdates().catch(() => {});

      // Auto-sync silently in background if cache is missing or older than 24 hours
      readSyncedCharacters()
        .then((synced) => {
          const ageMs = synced.updatedAt ? Date.now() - Date.parse(synced.updatedAt) : Infinity;
          if (!synced.characters?.length || ageMs > 24 * 60 * 60 * 1000) {
            syncOpenSourceCatalog().catch(() => {});
          }
        })
        .catch(() => {});

      resolve({ server, port: actualPort, url: `http://${host}:${actualPort}` });
    });
  });
}

const isDirectEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  startServer(PORT, '127.0.0.1').catch((err) => {
    console.error('Failed to start HoYo Build Hub server:', err);
    process.exit(1);
  });
}
