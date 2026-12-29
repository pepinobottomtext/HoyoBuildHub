/** Equipment lookups and thumbnails (weapons, sets, gear slots, skills). */
import { state } from './state.js';
import { esc, initials, proxyImgUrl } from './ui_helpers.js';

const iconLookups = {
  genshin: { weapons: new Map(), sets: new Map() },
  hsr: { weapons: new Map(), sets: new Map() },
  zzz: { weapons: new Map(), sets: new Map() }
};

function normIconKey(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function buildIconLookups() {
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

export function findWeaponMeta(game, name) {
  const m = iconLookups[game]?.weapons;
  if (!m || !name) return null;
  const k = normIconKey(name);
  if (m.has(k)) return m.get(k);
  for (const [mk, val] of m.entries()) {
    if (k.length >= 5 && (mk.includes(k) || k.includes(mk))) return val;
  }
  return null;
}

export function findSingleSetMeta(game, rawName) {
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

export function eqTipAttrs(kind, game, name) {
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

export function renderWeaponThumbHtml(game, name, size = '') {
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

export function renderSetThumbHtml(game, rawName, size = '') {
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

export function renderPieceSlotThumbHtml(game, setName, slotKey, size = 'lg') {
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

export function renderSkillIconHtml(ch, skillLabel) {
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
