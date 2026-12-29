/** Build Summary Card PNG export. */
import { evaluateBuild, GAME_META } from '/shared/scoring.js';
import { getActiveCharVariant } from './build_evaluation.js';
import { findSingleSetMeta, findWeaponMeta } from './equipment_icons.js';
import { state } from './state.js';
import { initials, proxyImgUrl, resolveGradeColor, showToast } from './ui_helpers.js';

function loadImgSafe(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = url;
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawTruncText(ctx, text, x, y, maxW) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxW) {
    ctx.fillText(s, x, y);
    return;
  }
  let out = s;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxW) {
    out = out.slice(0, -1);
  }
  ctx.fillText(`${out}…`, x, y);
}

async function generateBuildSummaryCardDataUrl(ch, build, ev) {
  const gm = GAME_META[ch.game];
  const themeMap = {
    genshin: { bg1: '#081116', bg2: '#102029', card: 'rgba(14, 27, 36, 0.88)', accent: '#22d3ee', accent2: '#2dd4bf', text: '#eef8fa', muted: '#86a6b0', banner: '/banners/genshin.webp' },
    hsr: { bg1: '#090b16', bg2: '#141930', card: 'rgba(18, 22, 46, 0.88)', accent: '#8b5cf6', accent2: '#60a5fa', text: '#f1f4ff', muted: '#8f9bc2', banner: '/banners/hsr.webp' },
    zzz: { bg1: '#0c0d10', bg2: '#181b21', card: 'rgba(20, 22, 28, 0.9)', accent: '#ff6b1a', accent2: '#f59e0b', text: '#f8fafc', muted: '#979eaa', banner: '/banners/zzz.webp' }
  };
  const th = themeMap[ch.game] || themeMap.genshin;

  const W = 1200;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Preload same-origin cached images in parallel
  const wepMeta = build.weapon ? findWeaponMeta(ch.game, build.weapon) : null;
  const priMeta = build.primarySet ? findSingleSetMeta(ch.game, build.primarySet) : null;
  const secMeta = build.secondarySet ? findSingleSetMeta(ch.game, build.secondarySet) : null;

  const [bannerImg, charImg, wepImg, priImg, secImg] = await Promise.all([
    loadImgSafe(th.banner),
    loadImgSafe(ch.icon ? proxyImgUrl(ch.icon) : ''),
    loadImgSafe(wepMeta?.icon ? proxyImgUrl(wepMeta.icon) : ''),
    loadImgSafe(priMeta?.icon ? proxyImgUrl(priMeta.icon) : ''),
    loadImgSafe(secMeta?.icon ? proxyImgUrl(secMeta.icon) : '')
  ]);

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, th.bg1);
  bgGrad.addColorStop(1, th.bg2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle banner backdrop
  if (bannerImg) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    const scale = Math.max(W / bannerImg.width, H / bannerImg.height);
    const bw = bannerImg.width * scale;
    const bh = bannerImg.height * scale;
    ctx.drawImage(bannerImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
    ctx.restore();
  }

  // Directional dark overlay for crisp readability
  const scrim = ctx.createLinearGradient(0, 0, W, H);
  scrim.addColorStop(0, 'rgba(8, 11, 20, 0.82)');
  scrim.addColorStop(0.55, 'rgba(8, 11, 20, 0.72)');
  scrim.addColorStop(1, 'rgba(8, 11, 20, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Top game accent strip
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, th.accent);
  topGrad.addColorStop(0.6, th.accent2);
  topGrad.addColorStop(1, th.accent);
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 6);

  // Subtle outer frame border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 7, W - 2, H - 8);

  const fontSans = 'Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif';

  // ---- HEADER: Portrait + Character Identity ----
  const px = 42, py = 36, pSize = 112;
  ctx.save();
  drawRoundedRectPath(ctx, px - 3, py - 3, pSize + 6, pSize + 6, 20);
  const frameGrad = ctx.createLinearGradient(px, py, px + pSize, py + pSize);
  frameGrad.addColorStop(0, th.accent);
  frameGrad.addColorStop(1, th.accent2);
  ctx.fillStyle = frameGrad;
  ctx.fill();

  drawRoundedRectPath(ctx, px, py, pSize, pSize, 17);
  ctx.clip();
  ctx.fillStyle = '#141a2b';
  ctx.fillRect(px, py, pSize, pSize);
  if (charImg) {
    ctx.drawImage(charImg, px, py, pSize, pSize);
  } else {
    ctx.fillStyle = th.text;
    ctx.font = `800 36px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(ch.name), px + pSize / 2, py + pSize / 2);
  }
  ctx.restore();

  // Character Name & Badges
  const ix = 176;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = th.text;
  ctx.font = `900 38px ${fontSans}`;
  drawTruncText(ctx, ch.name, ix, 78, 560);

  const consPrefix = ch.game === 'genshin' ? 'C' : ch.game === 'hsr' ? 'E' : 'M';
  const refPrefix = ch.game === 'genshin' ? 'R' : ch.game === 'hsr' ? 'S' : 'O';
  const rarityText = ch.game === 'zzz' ? (ch.rarity === 5 ? 'S-Rank' : 'A-Rank') : `${ch.rarity || 5}★`;
  const subLine = `${gm.name}  ·  ${rarityText}  ·  ${ch.element}  ·  Lv.${build.level || 1}  ${consPrefix}${build.constellation || 0}  ${refPrefix}${build.refinement || 1}`;
  ctx.fillStyle = th.accent;
  ctx.font = `700 17px ${fontSans}`;
  drawTruncText(ctx, subLine, ix, 108, 590);

  ctx.fillStyle = th.muted;
  ctx.font = `500 15px ${fontSans}`;
  drawTruncText(ctx, ch.role || 'Build Summary', ix, 134, 590);

  // ---- RIGHT HERO PANEL: Rank Gauge + 4 Pillars ----
  const rx = 815, ry = 34, rw = 345, rh = 556;
  ctx.save();
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 20);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Rank Ring
  const cx = rx + rw / 2;
  const cy = ry + 112;
  const r = 68;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 11;
  ctx.stroke();

  const pct = Math.max(0, Math.min(100, Number(ev.score) || 0)) / 100;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
  const rankColor = resolveGradeColor(ev.rank.grade);
  ctx.strokeStyle = rankColor || th.accent;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rankColor || th.accent;
  ctx.font = `800 40px ${fontSans}`;
  ctx.fillText(ev.rank.grade, cx, cy - 8);
  ctx.fillStyle = th.text;
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText(`${ev.score} / 100`, cx, cy + 28);

  ctx.fillStyle = th.text;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText(ev.rank.label, cx, ry + 206);
  ctx.fillStyle = th.muted;
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText('OVERALL BUILD RATING (B → SSS+)', cx, ry + 228);

  // Pillar Breakdown inside Right Panel
  const pillars = [ev.breakdown.weapon, ev.breakdown.sets, ev.breakdown.mainStats, ev.breakdown.stats];
  let pyOff = ry + 258;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const p of pillars) {
    const pPct = Math.min(1, p.score / Math.max(1, p.max));
    ctx.fillStyle = th.text;
    ctx.font = `700 14px ${fontSans}`;
    ctx.fillText(p.label, rx + 24, pyOff);

    ctx.textAlign = 'right';
    ctx.fillStyle = th.accent;
    ctx.font = `800 14px ${fontSans}`;
    ctx.fillText(`${p.score} / ${p.max}`, rx + rw - 24, pyOff);

    ctx.textAlign = 'left';
    const bx = rx + 24, by = pyOff + 9, bw = rw - 48, bh = 8;
    drawRoundedRectPath(ctx, bx, by, bw, bh, 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fill();
    if (pPct > 0) {
      drawRoundedRectPath(ctx, bx, by, Math.max(8, bw * pPct), bh, 4);
      ctx.fillStyle = pPct >= 0.9 ? '#22c55e' : pPct >= 0.65 ? '#eab308' : '#f43f5e';
      ctx.fill();
    }

    ctx.fillStyle = th.muted;
    ctx.font = `500 12px ${fontSans}`;
    drawTruncText(ctx, p.detail, rx + 24, pyOff + 34, rw - 48);
    pyOff += 66;
  }

  // ---- LEFT CONTENT: Equipment Loadout + Main Stats + Key Stats ----
  const lx = 42, lw = 746;

  // Equipment Row (Weapon + Sets)
  const eqY = 174, eqH = 104, eqGap = 14;
  const eqW = (lw - eqGap) / 2;

  const drawEquipCard = (x, y, w, h, title, val, imgObj, secondaryVal = '', secImgObj = null) => {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, 14);
    ctx.fillStyle = th.card;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = th.muted;
    ctx.font = `700 11px ${fontSans}`;
    ctx.fillText(title.toUpperCase(), x + 16, y + 24);

    const iconX = x + 16, iconY = y + 36, iconS = 50;
    ctx.save();
    drawRoundedRectPath(ctx, iconX, iconY, iconS, iconS, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.clip();
    if (imgObj) ctx.drawImage(imgObj, iconX, iconY, iconS, iconS);
    ctx.restore();

    let textX = iconX + iconS + 12;
    if (secImgObj && secondaryVal) {
      const s2x = iconX + iconS + 6;
      ctx.save();
      drawRoundedRectPath(ctx, s2x, iconY, iconS, iconS, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(secImgObj, s2x, iconY, iconS, iconS);
      ctx.restore();
      textX = s2x + iconS + 12;
    }

    ctx.fillStyle = th.text;
    ctx.font = `700 16px ${fontSans}`;
    drawTruncText(ctx, val || 'Not equipped', textX, y + (secondaryVal ? 57 : 67), x + w - textX - 14);
    if (secondaryVal) {
      ctx.fillStyle = th.muted;
      ctx.font = `600 13px ${fontSans}`;
      drawTruncText(ctx, `+ ${secondaryVal}`, textX, y + 79, x + w - textX - 14);
    }
  };

  drawEquipCard(lx, eqY, eqW, eqH, gm.weaponLabel, build.weapon, wepImg);
  drawEquipCard(lx + eqW + eqGap, eqY, eqW, eqH, 'Equipped Sets', build.primarySet, priImg, build.secondarySet, secImg);

  // Main Stats Row
  const msY = 294, msH = 74;
  ctx.save();
  drawRoundedRectPath(ctx, lx, msY, lw, msH, 14);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = th.muted;
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText('MAIN STATS BY SLOT', lx + 16, msY + 23);

  const slots = gm.slots || [];
  const slotW = (lw - 32 - Math.max(0, slots.length - 1) * 10) / Math.max(1, slots.length);
  slots.forEach((sl, idx) => {
    const sx = lx + 16 + idx * (slotW + 10);
    const val = build.mainStats?.[sl.key] || '—';
    ctx.fillStyle = th.muted;
    ctx.font = `600 12px ${fontSans}`;
    drawTruncText(ctx, sl.label, sx, msY + 44, slotW);
    ctx.fillStyle = th.text;
    ctx.font = `800 14px ${fontSans}`;
    drawTruncText(ctx, val, sx, msY + 62, slotW);
  });

  // Key Stats vs Targets Grid
  const stY = 384, stH = 206;
  ctx.save();
  drawRoundedRectPath(ctx, lx, stY, lw, stH, 14);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = th.muted;
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText('KEY STATS VS ENDGAME TARGETS', lx + 16, stY + 25);

  const comps = ev.statComparisons || [];
  if (comps.length) {
    const cols = Math.min(3, Math.max(2, comps.length));
    const cellGap = 12;
    const cellW = (lw - 32 - (cols - 1) * cellGap) / cols;
    const cellH = comps.length > 3 ? 72 : 146;
    const statusCol = { ideal: '#22c55e', good: '#eab308', low: '#f43f5e', overcap: '#fb923c', missing: '#64748b' };

    comps.slice(0, 6).forEach((sc, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx0 = lx + 16 + col * (cellW + cellGap);
      const cy0 = stY + 38 + row * (cellH + 10);
      const colHex = statusCol[sc.status] || th.accent;

      drawRoundedRectPath(ctx, cx0, cy0, cellW, cellH, 10);
      ctx.fillStyle = 'rgba(8, 11, 20, 0.56)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.stroke();

      ctx.fillStyle = th.muted;
      ctx.font = `700 12px ${fontSans}`;
      drawTruncText(ctx, sc.label, cx0 + 12, cy0 + 22, cellW - 24);

      ctx.fillStyle = th.text;
      ctx.font = `900 ${comps.length > 3 ? 20 : 26}px ${fontSans}`;
      const actualTxt = sc.actual !== null ? `${sc.actual}${sc.unit}` : '—';
      ctx.fillText(actualTxt, cx0 + 12, cy0 + (comps.length > 3 ? 46 : 62));

      ctx.fillStyle = colHex;
      ctx.font = `700 12px ${fontSans}`;
      drawTruncText(ctx, `Target ${sc.min}–${sc.ideal}${sc.unit}`, cx0 + 12, cy0 + (comps.length > 3 ? 63 : 86), cellW - 24);

      const barY = cy0 + cellH - 12;
      drawRoundedRectPath(ctx, cx0 + 12, barY, cellW - 24, 5, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      const fillW = Math.max(4, ((cellW - 24) * Math.min(100, sc.pct || 0)) / 100);
      drawRoundedRectPath(ctx, cx0 + 12, barY, fillW, 5, 3);
      ctx.fillStyle = colHex;
      ctx.fill();
    });
  } else {
    ctx.fillStyle = th.muted;
    ctx.font = `500 15px ${fontSans}`;
    ctx.fillText('Build evaluated by Weapon, Sets & Main Stats.', lx + 16, stY + 72);
  }

  // Footer Watermark
  ctx.fillStyle = th.muted;
  ctx.font = `600 12px ${fontSans}`;
  ctx.textAlign = 'left';
  ctx.fillText('✦ HoYo Build Hub · Build Summary Card', lx, H - 18);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toISOString().slice(0, 10), W - 40, H - 18);

  return canvas.toDataURL('image/png');
}

export async function exportBuildCardPng(ch) {
  try {
    const ev = evaluateBuild(ch, state.draftBuild);
    const dataUrl = await generateBuildSummaryCardDataUrl(ch, state.draftBuild, ev);
    const slug = String(ch.name || 'build').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${slug}-build-card-${ev.rank.grade.toLowerCase().replace('+', 'plus')}.png`;
    a.click();
    showToast(`Exported ${ch.name}'s Build Summary Card (PNG)!`);
    return dataUrl;
  } catch (err) {
    showToast(`Export failed: ${err.message}`);
    return null;
  }
}

window.__exportActiveBuildCardDataUrl = async () => {
  const raw = state.characters.find((c) => c.id === state.modalCharId);
  if (!raw || !state.draftBuild) return null;
  const ch = getActiveCharVariant(raw);
  const ev = evaluateBuild(ch, state.draftBuild);
  return generateBuildSummaryCardDataUrl(ch, state.draftBuild, ev);
};
