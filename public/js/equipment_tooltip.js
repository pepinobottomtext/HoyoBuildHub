/** Hover tooltip with equipment details. */
import { GAME_META } from '/shared/scoring.js';
import { findSingleSetMeta, findWeaponMeta } from './equipment_icons.js';
import { $, api, esc, initials, proxyImgUrl } from './ui_helpers.js';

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

export function initEquipmentTooltip() {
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
