import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CACHE_DIR } from './store.js';

const IMG_CACHE_DIR = path.join(CACHE_DIR, 'images');
const ALLOWED_HOSTS = new Set([
  'gi.yatta.moe',
  'raw.githubusercontent.com',
  'enka.network'
]);

const MAX_CONCURRENT = 24;
let activeFetches = 0;
const waitQueue = [];
const inFlight = new Map();
let dirReady = false;

async function ensureImgDir() {
  if (dirReady) return;
  await fs.mkdir(IMG_CACHE_DIR, { recursive: true });
  dirReady = true;
}

function acquireSlot() {
  if (activeFetches < MAX_CONCURRENT) {
    activeFetches++;
    return Promise.resolve();
  }
  return new Promise((resolve) => waitQueue.push(resolve));
}

function releaseSlot() {
  const next = waitQueue.shift();
  if (next) {
    next();
  } else {
    activeFetches = Math.max(0, activeFetches - 1);
  }
}

// SVG is excluded on purpose: it can carry scripts that would run on the app's own origin
const RASTER_EXTENSIONS = ['.png', '.webp', '.jpg', '.jpeg'];

function isRasterContentType(contentType) {
  return contentType === 'application/octet-stream' || /^image\/(?!svg)/.test(contentType);
}

function guessContentType(ext) {
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return 'image/png';
}

async function fetchUpstream(urlStr) {
  await acquireSlot();
  try {
    let lastErr;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(urlStr, {
          headers: {
            'User-Agent': 'HoYoBuildHub/1.0 (+https://enka.network)',
            Accept: 'image/webp,image/png,image/*;q=0.8'
          },
          signal: AbortSignal.timeout(12000)
        });
        if (!res.ok) {
          if (res.status === 404 || res.status === 403 || res.status === 400) {
            return { ok: false, status: res.status };
          }
          throw new Error(`HTTP ${res.status}`);
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (!buf.length) throw new Error('Empty image body');
        const contentType = (res.headers.get('content-type') || 'image/png').split(';')[0].trim().toLowerCase();
        if (!isRasterContentType(contentType)) return { ok: false, status: 415 };
        return { ok: true, status: 200, buf };
      } catch (err) {
        lastErr = err;
        if (attempt === 0) await new Promise((r) => setTimeout(r, 220));
      }
    }
    throw lastErr || new Error('Image fetch failed');
  } finally {
    releaseSlot();
  }
}

export async function serveCachedImage(res, rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || ''));
  } catch {
    res.writeHead(400);
    res.end('Invalid URL');
    return;
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    res.writeHead(403);
    res.end('Host not allowed');
    return;
  }

  const extMatch = path.extname(parsed.pathname).toLowerCase();
  if (extMatch === '.svg') {
    res.writeHead(415);
    res.end('Unsupported image type');
    return;
  }
  const ext = RASTER_EXTENSIONS.includes(extMatch) ? extMatch : '.png';
  const hash = crypto.createHash('sha1').update(parsed.href).digest('hex');
  const cachePath = path.join(IMG_CACHE_DIR, `${hash}${ext}`);

  await ensureImgDir();

  // 1. Fast disk cache hit
  try {
    const cached = await fs.readFile(cachePath);
    if (cached.length > 0) {
      res.writeHead(200, {
        'Content-Type': guessContentType(ext),
        'Content-Length': cached.length,
        'Cache-Control': 'public, max-age=2592000, immutable'
      });
      res.end(cached);
      return;
    }
  } catch {
    // cache miss
  }

  // 2. Deduplicated upstream fetch
  let promise = inFlight.get(parsed.href);
  if (!promise) {
    promise = (async () => {
      try {
        const result = await fetchUpstream(parsed.href);
        if (result.ok && result.buf?.length) {
          const tmp = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
          try {
            await fs.writeFile(tmp, result.buf);
            await fs.rename(tmp, cachePath);
          } catch {
            await fs.unlink(tmp).catch(() => {});
          }
        }
        return result;
      } finally {
        inFlight.delete(parsed.href);
      }
    })();
    inFlight.set(parsed.href, promise);
  }

  try {
    const result = await promise;
    if (!result.ok) {
      res.writeHead(result.status || 404, { 'Cache-Control': 'no-store' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': guessContentType(ext),
      'Content-Length': result.buf.length,
      'Cache-Control': 'public, max-age=2592000, immutable'
    });
    res.end(result.buf);
  } catch {
    res.writeHead(502, { 'Cache-Control': 'no-store' });
    res.end('Upstream error');
  }
}
