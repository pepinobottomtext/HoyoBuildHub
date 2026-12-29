/** Build Guide tab. */
import { GAME_META } from '/shared/scoring.js';
import { renderNotesBlockHtml, renderRoleSwitcherHtml } from './character_view.js';
import {
  eqTipAttrs,
  renderSetThumbHtml,
  renderSkillIconHtml,
  renderWeaponThumbHtml
} from './equipment_icons.js';
import { esc, icon } from './ui_helpers.js';

export function buildGuideTabHtml(ch) {
  const gm = GAME_META[ch.game];
  const b = ch.build;

  if (!ch.hasGuide || !b) {
    return `
      <div class="empty-state">
        <strong>No verified community build guide is synced for ${esc(ch.name)} yet.</strong><br/>
        Instead of showing an inaccurate generic template, you can view the live guide on
        <a href="${esc(gm.prydwenBase + (ch.prydwenSlug || ''))}" target="_blank" rel="noopener">Prydwen.gg ${icon('arrow-up-right')}</a>
        or add your own reference guide under <strong>Sync & Manage</strong>.
      </div>
    `;
  }

  const notes = b.notes || {};
  const overviewList = notes.overview || [];
  const tipsList = b.tips || [];
  const overviewHtml = (overviewList.length || tipsList.length)
    ? `
      <div class="guide-overview">
        <h3>
          <span>Build Overview & Notes</span>
          ${ch.activeBuildMeta?.lastUpdated ? `<span class="badge">Updated ${esc(ch.activeBuildMeta.lastUpdated)}</span>` : ''}
        </h3>
        ${overviewList.slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${overviewList.length > 2
          ? `<details class="note-details"><summary>Show ${overviewList.length - 2} more note(s)</summary><div class="u-mt-2">${overviewList.slice(2).map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`
          : ''
        }
        ${tipsList.length
          ? `<div class="guide-tips">${tipsList.map((t) => `
              <details class="tip-card">
                <summary>Mechanic Tip: ${esc(t.title)}</summary>
                <p>${esc(t.content)}</p>
              </details>
            `).join('')}</div>`
          : ''
        }
      </div>
    `
    : '';

  const renderGuideEntry = (item, kind = 'weapon') => `
    <li class="guide-item has-eq-tip" ${eqTipAttrs(kind, ch.game, item.name)}>
      <div class="guide-item-lead">
        ${kind === 'weapon' ? renderWeaponThumbHtml(ch.game, item.name) : renderSetThumbHtml(ch.game, item.name)}
        <div class="guide-item-text">
          <strong>${esc(item.name)}</strong>
          ${item.note ? `<div class="guide-item-note">${esc(item.note)}</div>` : ''}
        </div>
      </div>
      <span class="tier-tag tier-${esc(item.tier || 'Good')}">${esc(item.tier || 'Recommended')}</span>
    </li>
  `;

  const allWeapons = b.weapons || [];
  const primaryWeapons = allWeapons.slice(0, 5);
  const extraWeapons = allWeapons.slice(5);
  const weaponsHtml = primaryWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('');
  const extraWeaponsHtml = extraWeapons.length
    ? `
      <details class="note-details u-mt-3">
        <summary>Show ${extraWeapons.length} more recommended ${esc(gm.weaponLabel)}s</summary>
        <ul class="guide-list u-mt-2">${extraWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('')}</ul>
      </details>
    `
    : '';
  const condWeaponsHtml = (b.conditionalWeapons || []).length
    ? `
      <details class="note-details u-mt-3">
        <summary>Conditional / Situational ${esc(gm.weaponLabel)}s (${b.conditionalWeapons.length})</summary>
        <ul class="guide-list u-mt-2">${b.conditionalWeapons.map((w) => renderGuideEntry(w, 'weapon')).join('')}</ul>
      </details>
    `
    : '';

  const setsHtml = (b.sets || []).map((s) => renderGuideEntry(s, 'set')).join('');
  const condSetsHtml = (b.conditionalSets || []).length
    ? `
      <details class="note-details u-mt-3">
        <summary>Conditional / Situational Sets (${b.conditionalSets.length})</summary>
        <ul class="guide-list u-mt-2">${b.conditionalSets.map((s) => renderGuideEntry(s, 'set')).join('')}</ul>
      </details>
    `
    : '';

  const secondarySetsHtml = (b.secondarySets || []).length ? `
    <div class="guide-box">
      <h3>${esc(gm.secondarySetLabel)}</h3>
      <ul class="guide-list">
        ${b.secondarySets.map((s) => renderGuideEntry(s, 'set')).join('')}
      </ul>
    </div>
  ` : '';

  const mainStatsHtml = gm.slots.map((slot) => {
    const detailed = b.mainStatDetails?.[slot.key];
    if (Array.isArray(detailed) && detailed.length) {
      const chips = detailed.map((item) => `
        <span class="chip">
          ${esc(item.label)}
          ${item.conditional ? `<span class="cond-badge u-ml-1">Conditional</span>` : ''}
        </span>
      `).join('');
      const itemNotes = detailed.filter((item) => item.note);
      return `
        <div class="slot-card">
          <div class="slot-card-top">
            <strong>${esc(slot.label)}</strong>
            <div class="chip-list">${chips}</div>
          </div>
          ${itemNotes.length
            ? `<div class="slot-notes">${itemNotes.map((it) => `<div class="slot-note-line"><strong>${esc(it.label)}:</strong> ${esc(it.note)}</div>`).join('')}</div>`
            : ''
          }
        </div>
      `;
    }
    return `
      <div class="guide-item">
        <strong>${esc(slot.label)}</strong>
        <div class="chip-list">
          ${(b.mainStats?.[slot.key] || ['Flexible']).map((m) => `<span class="chip">${esc(m)}</span>`).join('')}
        </div>
      </div>
    `;
  }).join('');

  const targetsHtml = (b.statTargets || []).map((t) => {
    const ratioPct = t.ideal > 0 ? Math.min(92, Math.max(15, Math.round((t.min / t.ideal) * 100))) : 75;
    return `
      <div class="guide-target-card" title="Recommended endgame range: ${t.min}${esc(t.unit || '')} to ${t.ideal}${esc(t.unit || '')}">
        <div class="guide-target-top">
          <strong>${esc(t.label)}</strong>
          <span class="guide-target-range">${t.min}${esc(t.unit || '')} – <em>${t.ideal}${esc(t.unit || '')}</em></span>
        </div>
        <div class="guide-target-meter" aria-hidden="true">
          <span class="guide-target-min-bar dyn-w" style="--pct:${ratioPct}%"></span>
          <span class="guide-target-ideal-zone dyn-range" style="--left:${ratioPct}%;--pct:${100 - ratioPct}%"></span>
        </div>
        ${t.note ? `<div class="guide-item-note">${esc(t.note)}</div>` : ''}
      </div>
    `;
  }).join('');

  const substatsHtml = (b.substats || []).map((s, i) => {
    const isObj = typeof s === 'object' && s !== null;
    const label = isObj ? s.label : String(s);
    const note = isObj ? s.note : '';
    const cond = isObj ? Boolean(s.conditional) : false;
    return `
      <li class="substat-row ${i < 3 ? 'is-top-priority' : ''}">
        <div class="substat-row-top">
          <span><span class="substat-rank ${i === 0 ? 'rank-1' : i < 3 ? 'rank-top' : ''}">${i + 1}</span><strong>${esc(label)}</strong></span>
          ${cond ? `<span class="cond-badge">Conditional</span>` : i === 0 ? `<span class="badge badge-tier">Top Priority</span>` : ''}
        </div>
        ${note ? `<div class="guide-item-note u-note-indent-sm">${esc(note)}</div>` : ''}
      </li>
    `;
  }).join('');

  const skillsHtml = (b.skillPriority || []).map((s, i) => {
    const isObj = typeof s === 'object' && s !== null;
    const label = isObj ? s.label : String(s);
    const note = isObj ? s.note : '';
    const approx = isObj && s.approx;
    return `
      <li class="substat-row ${i < 2 ? 'is-top-priority' : ''}">
        <div class="substat-row-top">
          <span class="u-row-wrap">
            <span class="substat-rank ${i === 0 ? 'rank-1' : ''} u-mr-0">${i + 1}</span>
            ${renderSkillIconHtml(ch, label)}
            <strong>${esc(label)}</strong>
          </span>
          ${approx ? `<span class="badge" title="Roughly equal priority">≈ Equal</span>` : ''}
        </div>
        ${note ? `<div class="guide-item-note u-note-indent-lg">${esc(note)}</div>` : ''}
      </li>
    `;
  }).join('');

  const bisWeapon = b.weapons?.[0]?.name || '';
  const bisSet = b.sets?.[0]?.name || '';
  const topSub = b.substats?.[0] ? (typeof b.substats[0] === 'object' ? b.substats[0].label : String(b.substats[0])) : '';
  const topSkill = b.skillPriority?.[0] ? (typeof b.skillPriority[0] === 'object' ? b.skillPriority[0].label : String(b.skillPriority[0])) : '';

  const quickSummaryHtml = (bisWeapon || bisSet || topSub || topSkill) ? `
    <div class="guide-tldr-strip">
      ${bisWeapon ? `
        <div class="guide-tldr-cell" ${eqTipAttrs('weapon', ch.game, bisWeapon)}>
          ${renderWeaponThumbHtml(ch.game, bisWeapon, 'sm')}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">BiS ${esc(gm.weaponLabel)}</span>
            <strong>${esc(bisWeapon)}</strong>
          </div>
        </div>` : ''}
      ${bisSet ? `
        <div class="guide-tldr-cell" ${eqTipAttrs('set', ch.game, bisSet)}>
          ${renderSetThumbHtml(ch.game, bisSet, 'sm')}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Best Set</span>
            <strong>${esc(bisSet)}</strong>
          </div>
        </div>` : ''}
      ${topSub ? `
        <div class="guide-tldr-cell">
          <span class="guide-tldr-glyph">✦</span>
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Key Substat</span>
            <strong title="${esc(topSub)}">${esc(topSub)}</strong>
          </div>
        </div>` : ''}
      ${topSkill ? `
        <div class="guide-tldr-cell">
          ${renderSkillIconHtml(ch, topSkill)}
          <div class="guide-tldr-copy">
            <span class="guide-tldr-lbl">Max First</span>
            <strong title="${esc(topSkill)}">${esc(topSkill)}</strong>
          </div>
        </div>` : ''}
    </div>
  ` : '';

  const showFavCallout =
    ch.game === 'genshin' &&
    b.hasFavoniusHint &&
    !(b.statTargets || []).some((t) => t.key === 'critRate');

  return `
    ${renderRoleSwitcherHtml(ch)}
    ${quickSummaryHtml}
    ${overviewHtml}
    <div class="guide-columns">
      <div class="guide-col">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Recommended ${esc(gm.weaponLabel)}s</h3>
            ${allWeapons.length ? `<span class="guide-count-pill">${allWeapons.length}</span>` : ''}
          </div>
          <ul class="guide-list">${weaponsHtml || '<li class="muted">No data</li>'}</ul>
          ${extraWeaponsHtml}
          ${condWeaponsHtml}
          ${renderNotesBlockHtml(notes.weapons, 'Weapon Considerations')}
        </div>

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Skill / Talent Priority</h3>
          </div>
          <ul class="substat-list">${skillsHtml || '<li class="muted">No data</li>'}</ul>
          ${renderNotesBlockHtml(notes.talents, 'Talent Notes')}
        </div>
      </div>

      <div class="guide-col">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>${esc(gm.setLabel)}</h3>
            ${(b.sets || []).length ? `<span class="guide-count-pill">${b.sets.length}</span>` : ''}
          </div>
          <ul class="guide-list">${setsHtml || '<li class="muted">No data</li>'}</ul>
          ${condSetsHtml}
          ${renderNotesBlockHtml(notes.artifacts, 'Artifact Set Considerations')}
        </div>

        ${secondarySetsHtml}

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Main Stats by Slot</h3>
            <span class="guide-sub-hint">Primary</span>
          </div>
          <div class="guide-list">${mainStatsHtml}</div>
          ${renderNotesBlockHtml(notes.mainStats, 'Main Stat Considerations')}
        </div>
      </div>

      <div class="guide-col guide-col-stats">
        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Endgame Stat Targets</h3>
            <span class="guide-sub-hint">Build Rating</span>
          </div>
          <div class="guide-list">${targetsHtml || '<li class="muted">No specific stat threshold required for this role</li>'}</div>
          ${showFavCallout ? `<div class="fav-callout"><strong>Favonius Note:</strong> CRIT Rate is NOT required by default for this build, but if you equip a Favonius weapon, aim for ~30–40% CRIT Rate to trigger its passive consistently.</div>` : ''}
        </div>

        <div class="guide-box">
          <div class="guide-box-head">
            <h3>Priority Substats</h3>
            <span class="guide-sub-hint">Secondary</span>
          </div>
          <ul class="substat-list">${substatsHtml || '<li class="muted">No substat priority listed</li>'}</ul>
          ${renderNotesBlockHtml(notes.substats, 'Substat Considerations')}
        </div>
      </div>
    </div>
  `;
}
