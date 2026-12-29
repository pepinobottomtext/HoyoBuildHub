/** DOM shortcuts, formatting, icons, notifications, confirmation dialog and API client. */

export const $ = (sel) => document.querySelector(sel);

export const $$ = (sel) => Array.from(document.querySelectorAll(sel));

export function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function parseDecimalInput(raw) {
  const s = String(raw ?? '').trim().replace(/,/g, '.');
  if (s === '') return '';
  const n = Number(s);
  return Number.isFinite(n) ? n : '';
}

export function formatDecimalValue(val) {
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

export function gradeColor(grade) {
  const token = GRADE_VAR_MAP[String(grade || 'B').toUpperCase()] || '--grade-b';
  return `var(${token})`;
}

export function resolveGradeColor(grade) {
  const token = GRADE_VAR_MAP[String(grade || 'B').toUpperCase()] || '--grade-b';
  const val = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return val || '#94a3b8';
}

export function formatBytes(bytes) {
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

export function icon(name, cls = '') {
  const body = UI_ICON_PATHS[name];
  if (!body) return '';
  return `<svg class="ui-icon${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function formatAppVersion(ver) {
  const v = String(ver || '').trim().replace(/^v/i, '');
  if (!v || /^0+(\.0+)*$/.test(v)) return 'dev build';
  return `v${v}`;
}

export function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

export function proxyImgUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.startsWith('https://')) {
    return `/api/img?u=${encodeURIComponent(s)}`;
  }
  return s;
}

export function avatarHtml(ch, size = 48) {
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

export function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

/** Asks to confirm an action that loses data. Resolves to true only when the user accepts. */
export function confirmAction({ title, message, acceptLabel, cancelLabel = 'Cancel' }) {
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

export async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP Error ${res.status}`);
  return data;
}

export function initConfirmDialog() {
  $('#actionConfirmAcceptBtn').addEventListener('click', () => $('#actionConfirmDialog').close('accept'));

  $('#actionConfirmCancelBtn').addEventListener('click', () => $('#actionConfirmDialog').close());

  // Escape closes the dialog only, without reaching the page-level shortcut
  $('#actionConfirmDialog').addEventListener('keydown', (e) => e.stopPropagation());
}
