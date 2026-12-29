/** In-app updater: banner, settings panel and install confirmation. */
import { state } from './state.js';
import { $, api, esc, formatAppVersion, formatBytes, icon, showToast } from './ui_helpers.js';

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

export function applyUpdateState(next, { silent = false } = {}) {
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

export function closeUpdateConfirmDialog() {
  $('#updateConfirmModal')?.classList.add('hidden');
}

export async function runUpdateCheck({ manual = false } = {}) {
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

export async function handleUpdateAction(action) {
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
