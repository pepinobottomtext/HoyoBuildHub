/** Sync & Manage view: dataset sync and JSON backup. */
import { bootstrap } from './navigation.js';
import { state } from './state.js';
import { $, api, esc, formatBytes, showToast } from './ui_helpers.js';

export function renderSystemStats() {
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

export function initManageEvents() {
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
}
