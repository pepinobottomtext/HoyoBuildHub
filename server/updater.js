import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { DATA_DIR } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPDATES_DIR = path.join(DATA_DIR, 'updates');
const DEFAULT_RELEASE_API = 'https://api.github.com/repos/pepinobottomtext/HoyoBuildHub/releases/latest';

let cachedPkgVersion = null;

async function getCurrentVersion() {
  if (process.env.HOYO_APP_VERSION) {
    return String(process.env.HOYO_APP_VERSION).replace(/^v/i, '').trim();
  }
  if (cachedPkgVersion) return cachedPkgVersion;
  try {
    const raw = await fs.readFile(path.join(__dirname, '..', 'package.json'), 'utf8');
    cachedPkgVersion = String(JSON.parse(raw).version || '1.0.0').replace(/^v/i, '').trim();
  } catch {
    cachedPkgVersion = '1.0.0';
  }
  return cachedPkgVersion;
}

export function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/i, '').split('-')[0].split('.').map((n) => Number(n) || 0);
  const pb = String(b || '0.0.0').replace(/^v/i, '').split('-')[0].split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

/** GitHub publishes the checksum of every release asset as "sha256:<hex>". */
function parseSha256Digest(digest) {
  return /^sha256:([0-9a-f]{64})$/i.exec(String(digest || ''))?.[1].toLowerCase() || '';
}

async function hashFile(filePath) {
  const hash = createHash('sha256');
  await pipeline(createReadStream(filePath), hash);
  return hash.digest('hex');
}

function getPlatformMode() {
  if (process.platform === 'win32') return 'win-nsis';
  if (process.platform === 'linux' && (process.env.HOYO_APPIMAGE || process.env.APPIMAGE)) {
    return 'linux-appimage';
  }
  return 'linux-local';
}

function pickReleaseAsset(assets, mode) {
  const list = Array.isArray(assets) ? assets : [];
  if (mode === 'win-nsis') {
    return (
      list.find((a) => /setup.*\.exe$/i.test(a.name || '')) ||
      list.find((a) => /\.exe$/i.test(a.name || '')) ||
      null
    );
  }
  return (
    list.find((a) => /\.AppImage$/i.test(a.name || '')) ||
    null
  );
}

const updateState = {
  state: 'idle', // idle | checking | up-to-date | available | downloading | ready | installing | error
  currentVersion: '1.0.0',
  latestVersion: null,
  releaseName: '',
  releaseNotes: '',
  releaseUrl: 'https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest',
  publishedAt: null,
  assetName: '',
  assetUrl: '',
  assetSize: 0,
  assetSha256: '',
  downloadedBytes: 0,
  progressPct: 0,
  speedKBps: 0,
  downloadedPath: '',
  platformMode: getPlatformMode(),
  canAutoInstall: getPlatformMode() === 'win-nsis' || getPlatformMode() === 'linux-appimage',
  checkedAt: null,
  error: ''
};

let activeAbort = null;

function extractVersionFromFilename(name) {
  const m = String(name || '').match(/(\d+\.\d+\.\d+)/);
  return m ? m[1] : null;
}

/**
 * Remove leftover downloaded installers/AppImages (e.g. after a successful Windows NSIS upgrade,
 * or outdated partial downloads) so updates never duplicate disk space.
 */
export async function cleanupStaleUpdates(keepFilename = '') {
  try {
    const currentVersion = await getCurrentVersion();
    const entries = await fs.readdir(UPDATES_DIR).catch(() => []);
    for (const name of entries) {
      if (keepFilename && name === keepFilename) continue;
      const full = path.join(UPDATES_DIR, name);
      if (name.endsWith('.part')) {
        if (updateState.state !== 'downloading') {
          await fs.unlink(full).catch(() => {});
        }
        continue;
      }
      const fileVer = extractVersionFromFilename(name);
      if (!fileVer || compareSemver(fileVer, currentVersion) <= 0) {
        await fs.unlink(full).catch(() => {});
      }
    }
  } catch {
    // non-fatal cleanup
  }
}

export async function getUpdateStatus() {
  updateState.currentVersion = await getCurrentVersion();
  updateState.platformMode = getPlatformMode();
  updateState.canAutoInstall =
    updateState.platformMode === 'win-nsis' || updateState.platformMode === 'linux-appimage';
  return { ...updateState };
}

export async function checkForUpdates() {
  const currentVersion = await getCurrentVersion();
  const platformMode = getPlatformMode();
  updateState.currentVersion = currentVersion;
  updateState.platformMode = platformMode;
  updateState.canAutoInstall = platformMode === 'win-nsis' || platformMode === 'linux-appimage';

  // Don't interrupt an active download or ready-to-install update
  if (updateState.state === 'downloading' || updateState.state === 'ready' || updateState.state === 'installing') {
    return { ...updateState };
  }

  updateState.state = 'checking';
  updateState.error = '';

  const apiUrl = process.env.HOYO_UPDATE_API_URL || DEFAULT_RELEASE_API;
  try {
    const res = await fetch(apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `HoYoBuildHub/${currentVersion}`
      },
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) {
      throw new Error(`GitHub Releases check failed (HTTP ${res.status})`);
    }
    const rel = await res.json();
    const latestTag = String(rel.tag_name || '').replace(/^v/i, '').trim();
    if (!latestTag) {
      throw new Error('Latest release tag not found.');
    }

    const asset = pickReleaseAsset(rel.assets, platformMode);
    updateState.latestVersion = latestTag;
    updateState.releaseName = rel.name || `HoYo Build Hub v${latestTag}`;
    updateState.releaseNotes = String(rel.body || '').trim();
    updateState.releaseUrl = rel.html_url || updateState.releaseUrl;
    updateState.publishedAt = rel.published_at || null;
    updateState.assetName = asset?.name || '';
    updateState.assetUrl = asset?.browser_download_url || '';
    updateState.assetSize = Number(asset?.size || 0);
    updateState.assetSha256 = parseSha256Digest(asset?.digest);
    updateState.checkedAt = new Date().toISOString();

    if (compareSemver(latestTag, currentVersion) > 0) {
      // Check if this exact update file was already fully downloaded
      if (asset?.name) {
        const candidatePath = path.join(UPDATES_DIR, path.basename(asset.name));
        try {
          const st = await fs.stat(candidatePath);
          if (updateState.assetSha256 && (await hashFile(candidatePath)) === updateState.assetSha256) {
            updateState.downloadedPath = candidatePath;
            updateState.downloadedBytes = st.size;
            updateState.progressPct = 100;
            updateState.state = 'ready';
            return { ...updateState };
          }
        } catch {
          // not downloaded yet
        }
      }
      updateState.downloadedBytes = 0;
      updateState.progressPct = 0;
      updateState.downloadedPath = '';
      updateState.state = 'available';
    } else {
      updateState.state = 'up-to-date';
    }
    return { ...updateState };
  } catch (err) {
    updateState.state = 'error';
    updateState.error = err.message || 'Unable to check for updates.';
    updateState.checkedAt = new Date().toISOString();
    return { ...updateState };
  }
}

export async function startUpdateDownload() {
  await getUpdateStatus();
  if (updateState.state === 'downloading' || updateState.state === 'ready') {
    return { ...updateState };
  }
  if (!updateState.assetUrl || !updateState.assetName) {
    await checkForUpdates();
  }
  if (updateState.state === 'ready') {
    return { ...updateState };
  }
  if (updateState.state !== 'available' || !updateState.assetUrl || !updateState.assetName) {
    throw new Error('No downloadable update asset available for this platform.');
  }
  if (!updateState.assetSha256) {
    throw new Error('This release has no SHA-256 checksum, so it cannot be verified. Use GitHub Releases to download it.');
  }

  await fs.mkdir(UPDATES_DIR, { recursive: true });
  const safeName = path.basename(updateState.assetName);
  // Clean up any older/stale update files before downloading a new one
  await cleanupStaleUpdates(safeName);
  const finalPath = path.join(UPDATES_DIR, safeName);
  const partPath = `${finalPath}.part`;

  const controller = new AbortController();
  activeAbort = controller;

  updateState.state = 'downloading';
  updateState.downloadedBytes = 0;
  updateState.progressPct = 0;
  updateState.speedKBps = 0;
  updateState.error = '';

  // Run download asynchronously in background so the UI stays 100% responsive
  (async () => {
    try {
      const res = await fetch(updateState.assetUrl, {
        headers: { 'User-Agent': `HoYoBuildHub/${updateState.currentVersion}` },
        redirect: 'follow',
        signal: controller.signal
      });
      if (!res.ok || !res.body) {
        throw new Error(`Download failed (HTTP ${res.status})`);
      }

      const totalBytes = Number(res.headers.get('content-length') || 0) || updateState.assetSize;
      if (totalBytes > 0) updateState.assetSize = totalBytes;

      const hash = createHash('sha256');
      const startedAt = Date.now();
      await pipeline(
        Readable.fromWeb(res.body),
        async function* trackProgress(chunks) {
          for await (const chunk of chunks) {
            hash.update(chunk);
            updateState.downloadedBytes += chunk.length;
            if (totalBytes > 0) {
              updateState.progressPct = Math.min(99, Math.round((updateState.downloadedBytes / totalBytes) * 100));
            }
            const elapsedSec = Math.max(0.2, (Date.now() - startedAt) / 1000);
            updateState.speedKBps = Math.round(updateState.downloadedBytes / 1024 / elapsedSec);
            yield chunk;
          }
        },
        createWriteStream(partPath),
        { signal: controller.signal }
      );

      if (hash.digest('hex') !== updateState.assetSha256) {
        throw new Error('The downloaded file does not match the published SHA-256 checksum and was deleted.');
      }

      await fs.rename(partPath, finalPath);
      if (process.platform !== 'win32') {
        await fs.chmod(finalPath, 0o755).catch(() => {});
      }

      updateState.downloadedPath = finalPath;
      updateState.progressPct = 100;
      updateState.state = 'ready';
    } catch (err) {
      await fs.unlink(partPath).catch(() => {});
      if (controller.signal.aborted) {
        updateState.state = 'available';
        updateState.downloadedBytes = 0;
        updateState.progressPct = 0;
        updateState.speedKBps = 0;
        updateState.error = '';
      } else {
        updateState.state = 'error';
        updateState.error = err.message || 'Download interrupted.';
      }
    } finally {
      if (activeAbort === controller) activeAbort = null;
    }
  })();

  return { ...updateState };
}

export async function cancelUpdateDownload() {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (updateState.state === 'downloading') {
    updateState.state = 'available';
    updateState.downloadedBytes = 0;
    updateState.progressPct = 0;
    updateState.speedKBps = 0;
  }
  return { ...updateState };
}

export async function installDownloadedUpdate(onRequestQuit = null) {
  if (updateState.state !== 'ready' || !updateState.downloadedPath) {
    throw new Error('No completed update ready to install.');
  }

  const filePath = updateState.downloadedPath;
  updateState.state = 'installing';
  // The file may have changed on disk since the download: check it again right before running it
  const fileSha256 = await hashFile(filePath).catch(() => '');
  if (!fileSha256 || fileSha256 !== updateState.assetSha256) {
    updateState.state = 'available';
    updateState.downloadedPath = '';
    await fs.unlink(filePath).catch(() => {});
    throw new Error('The downloaded update is missing or was modified. Please download it again.');
  }

  const mode = getPlatformMode();

  if (mode === 'win-nsis') {
    // Launch the downloaded NSIS installer detached, then exit app so it upgrades cleanly
    const child = spawn(filePath, [], {
      detached: true,
      stdio: 'ignore',
      windowsHide: false
    });
    child.unref();

    setTimeout(() => {
      if (typeof onRequestQuit === 'function') {
        onRequestQuit();
      } else {
        process.exit(0);
      }
    }, 350);

    return {
      ok: true,
      mode,
      message: 'Windows installer launched. HoYo Build Hub is closing to apply the update.'
    };
  }

  if (mode === 'linux-appimage') {
    const targetAppImage = process.env.HOYO_APPIMAGE || process.env.APPIMAGE;
    await fs.chmod(filePath, 0o755).catch(() => {});

    // Detached POSIX shell helper: wait for current PID to exit, atomically replace $APPIMAGE
    // in-place (zero duplicate files: direct mv on same filesystem, cp+mv+rm fallback across mounts),
    // and relaunch the exact same AppImage path.
    const helperScript = `
      PID="$1"
      SRC="$2"
      DST="$3"
      i=0
      while kill -0 "$PID" 2>/dev/null && [ "$i" -lt 80 ]; do
        sleep 0.15
        i=$((i + 1))
      done
      chmod +x "$SRC" 2>/dev/null || true
      if mv -f "$SRC" "$DST" 2>/dev/null; then
        nohup "$DST" >/dev/null 2>&1 &
      else
        TMP_DST="\${DST}.updating.$$"
        if cp -f "$SRC" "$TMP_DST" && chmod +x "$TMP_DST" && mv -f "$TMP_DST" "$DST"; then
          rm -f "$SRC" 2>/dev/null || true
          nohup "$DST" >/dev/null 2>&1 &
        else
          rm -f "$TMP_DST" 2>/dev/null || true
        fi
      fi
    `;

    const child = spawn('/bin/sh', ['-c', helperScript, '_', String(process.pid), filePath, targetAppImage], {
      detached: true,
      stdio: 'ignore'
    });
    child.unref();

    setTimeout(() => {
      if (typeof onRequestQuit === 'function') {
        onRequestQuit();
      } else {
        process.exit(0);
      }
    }, 350);

    return {
      ok: true,
      mode,
      message: 'Replacing AppImage and relaunching HoYo Build Hub...'
    };
  }

  // Native Linux GTK / Source mode: keep downloaded AppImage ready & executable
  await fs.chmod(filePath, 0o755).catch(() => {});
  updateState.state = 'ready';
  return {
    ok: true,
    mode: 'linux-local',
    downloadedPath: filePath,
    message: `Update downloaded and marked executable at: ${filePath}`
  };
}
