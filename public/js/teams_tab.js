/** Recommended Teams tab. */
import { evaluateBuild, GAME_META } from '/shared/scoring.js';
import { hasBuildData } from './build_evaluation.js';
import { state } from './state.js';
import { esc, gradeColor, icon, initials, proxyImgUrl } from './ui_helpers.js';

const MEMBER_LINK_ALIASES = {
  genshin: {
    kazuha: 'kaedeharakazuha',
    ayaka: 'kamisatoayaka',
    ayato: 'kamisatoayato',
    kokomi: 'sangonomiyakokomi',
    itto: 'aratakiitto',
    sara: 'kujousara',
    heizou: 'shikanoinheizou',
    mizuki: 'yumemizukimizuki',
    raiden: 'raidenshogun',
    kuki: 'kukishinobu',
    shinobu: 'kukishinobu',
    yae: 'yaemiko',
    childe: 'tartaglia'
  },
  hsr: {
    harmonytrailblazer: 'trailblazerharmony',
    trailblazerharmonystelle: 'trailblazerharmony',
    trailblazerharmonycaelus: 'trailblazerharmony',
    remembrancetrailblazer: 'trailblazerremembrance',
    trailblazerremembrancestelle: 'trailblazerremembrance',
    trailblazerremembrancecaelus: 'trailblazerremembrance',
    elationtrailblazer: 'trailblazerelation',
    trailblazerelationstelle: 'trailblazerelation',
    trailblazerelationcaelus: 'trailblazerelation',
    destructiontrailblazer: 'trailblazerdestruction',
    trailblazerdestructionstelle: 'trailblazerdestruction',
    trailblazerdestructioncaelus: 'trailblazerdestruction',
    preservationtrailblazer: 'trailblazerpreservation',
    trailblazerpreservationstelle: 'trailblazerpreservation',
    trailblazerpreservationcaelus: 'trailblazerpreservation',
    march7thhunt: 'march7ththehunt',
    topaz: 'topaznumby',
    dhil: 'danhengimbibitorlunae',
    imbibitorlunae: 'danhengimbibitorlunae'
  },
  zzz: {
    vonlycaon: 'lycaon',
    nicole: 'nicoledemara',
    miyabi: 'hoshimimiyabi',
    yanagi: 'tsukishiroyanagi',
    caesar: 'caesarking',
    jane: 'janedoe',
    ellen: 'ellenjoe',
    zhu: 'zhuyuan',
    orphie: 'orphiemagus',
    s0anby: 'soldier0anby',
    silveranby: 'soldier0anby'
  }
};

function findCharByMemberName(game, memberName) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const raw = norm(memberName);
  if (!raw) return null;
  const canonical = MEMBER_LINK_ALIASES[game]?.[raw] || raw;
  const sameGame = state.characters.filter((c) => c.game === game);
  return sameGame.find((c) => norm(c.name) === canonical) || null;
}

function renderMiniCharAvatarHtml(ch, fallbackName, size = 34) {
  const mono = esc(initials(ch?.name || fallbackName));
  const rar = ch?.rarity ? `rarity-${ch.rarity}` : '';
  if (ch?.icon) {
    return `
      <span class="team-char-avatar avatar-sized ${rar}" style="--sz:${size}px">
        <span class="team-char-avatar-fb">${mono}</span>
        <img src="${esc(proxyImgUrl(ch.icon))}" alt="${esc(ch.name)}" width="${size}" height="${size}" decoding="async" onload="this.previousElementSibling?.remove()" onerror="this.remove()" />
      </span>
    `;
  }
  return `<span class="team-char-avatar avatar-sized ${rar}" style="--sz:${size}px"><span class="team-char-avatar-fb">${mono}</span></span>`;
}

export function buildTeamsTabHtml(ch) {
  const teams = ch.teams || [];
  const gm = GAME_META[ch.game];
  if (!teams.length) {
    return `
      <div class="empty-state">
        No teams configured yet for <strong>${esc(ch.name)}</strong>.<br/>
        You can add one under <strong>Sync & Manage</strong> or check live comps on
        <a href="${esc(gm.prydwenBase + (ch.prydwenSlug || ''))}" target="_blank" rel="noopener">Prydwen.gg ${icon('arrow-up-right')}</a>.
      </div>
    `;
  }

  const colsClass = ch.game === 'zzz' ? 'cols-3' : 'cols-4';

  return `
    <div class="team-grid">
      ${teams.map((t, tIdx) => {
        const tagClass = t.type === 'F2P' ? 'F2P' : t.type === 'Archetype' ? 'Great' : 'BiS';
        const members = t.members || [];
        const subsMap = t.substitutes || {};

        const slotEntries = members.map((m, sIdx) => {
          const linked = findCharByMemberName(ch.game, m);
          const isCurrent = Boolean(linked && linked.id === ch.id);
          const subNames = (subsMap[m] || []).filter(Boolean);
          const subChars = subNames.map((sn) => ({
            name: sn,
            char: findCharByMemberName(ch.game, sn)
          }));
          return { raw: m, linked, isCurrent, subChars, sIdx };
        });

        const subSlotsCount = slotEntries.filter((s) => !s.isCurrent && s.subChars.length > 0).length;
        const hasAnySubs = subSlotsCount > 0;
        const typeKey = String(t.type || 'meta').toLowerCase().includes('f2p')
          ? 'f2p'
          : String(t.type || '').toLowerCase().includes('archetype')
            ? 'archetype'
            : String(t.type || '').toLowerCase().includes('custom')
              ? 'custom'
              : 'meta';

        const slotsHtml = slotEntries.map((slot) => {
          const displayName = slot.linked?.name || slot.raw;
          const elText = slot.linked?.element || '';
          const shortRole = slot.linked?.role
            ? String(slot.linked.role).split('·').pop().trim()
            : '';
          const metaLine = [elText, shortRole].filter(Boolean).join(' · ');
          const builtRec = slot.linked && hasBuildData(state.userData.builds[slot.linked.id])
            ? evaluateBuild(slot.linked, state.userData.builds[slot.linked.id])
            : null;

          const topContent = `
            ${renderMiniCharAvatarHtml(slot.linked, displayName, 48)}
            <div class="team-slot-info">
              <div class="team-slot-name-row">
                <span class="team-slot-name" title="${esc(displayName)}">${esc(displayName)}</span>
                ${builtRec ? `<span class="team-slot-rank grade-color" style="--grade-c:${gradeColor(builtRec.rank.grade)}" title="Your saved build: ${builtRec.rank.grade} (${builtRec.score})">${builtRec.rank.grade}</span>` : ''}
              </div>
              <div class="team-slot-meta">
                ${slot.isCurrent
                  ? `<span class="team-slot-current-tag">${icon('star-filled')} <span>${esc(shortRole || 'Selected')}</span></span>`
                  : `<span class="team-slot-role-txt" title="${esc(metaLine)}">${esc(metaLine)}</span><span class="team-slot-arrow">${icon('arrow-up-right')}</span>`}
              </div>
            </div>
          `;

          const mainEl = !slot.isCurrent && slot.linked
            ? `<button type="button" class="team-slot-main clickable" data-jump-char="${esc(slot.linked.id)}" title="Open ${esc(displayName)} build guide">${topContent}</button>`
            : `<div class="team-slot-main">${topContent}</div>`;

          let subTriggerHtml = '';
          if (!slot.isCurrent && slot.subChars.length) {
            const firstSub = slot.subChars[0];
            const extraCount = slot.subChars.length - 1;
            const miniStack = slot.subChars.slice(0, 3).map((sc) =>
              renderMiniCharAvatarHtml(sc.char, sc.name, 18)
            ).join('');
            const label = extraCount > 0 ? `${firstSub.name} +${extraCount}` : firstSub.name;
            subTriggerHtml = `
              <button
                type="button"
                class="team-slot-sub-btn"
                data-toggle-slot-sub="${tIdx}:${slot.sIdx}"
                title="View substitutes for ${esc(displayName)}"
                aria-expanded="false"
              >
                <span class="team-sub-stack">${miniStack}</span>
                <span class="team-sub-preview">⇄ ${esc(label)}</span>
                <span class="team-sub-caret">▾</span>
              </button>
            `;
          } else if (slot.isCurrent) {
            subTriggerHtml = `<div class="team-slot-sub-placeholder">✦ Active Unit</div>`;
          }

          return `
            <div class="team-slot ${slot.isCurrent ? 'is-current' : ''}" data-slot-card="${tIdx}:${slot.sIdx}">
              ${mainEl}
              ${subTriggerHtml}
            </div>
          `;
        }).join('');

        // Pre-render the expandable substitute rows (one per teammate slot) so toggling is instant & flicker-free
        const subRowsHtml = slotEntries
          .filter((s) => !s.isCurrent && s.subChars.length)
          .map((slot) => {
            const targetName = slot.linked?.name || slot.raw;
            const chipsHtml = slot.subChars.map((sc) => {
              const avatar = renderMiniCharAvatarHtml(sc.char, sc.name, 26);
              const meta = sc.char?.element ? `<span class="team-sub-el">${esc(sc.char.element)}</span>` : '';
              if (sc.char) {
                return `
                  <button type="button" class="team-sub-chip" data-jump-char="${esc(sc.char.id)}" title="Open ${esc(sc.char.name)} build guide">
                    ${avatar}
                    <span class="team-sub-chip-name">${esc(sc.char.name)}</span>
                    ${meta}
                    <span class="team-slot-arrow">${icon('arrow-up-right')}</span>
                  </button>
                `;
              }
              return `<span class="team-sub-chip">${avatar}<span class="team-sub-chip-name">${esc(sc.name)}</span></span>`;
            }).join('');

            return `
              <div class="team-sub-row hidden" data-sub-row="${tIdx}:${slot.sIdx}">
                <div class="team-sub-row-label">
                  <span class="team-sub-row-icon">⇄</span>
                  <span>Instead of <strong>${esc(targetName)}</strong></span>
                </div>
                <div class="team-sub-chips">${chipsHtml}</div>
              </div>
            `;
          }).join('');

        return `
        <div class="team-card team-type-${typeKey}" data-team-card="${tIdx}">
          <div class="team-card-head">
            <div class="team-card-title-wrap">
              <span class="team-index-badge">#${tIdx + 1}</span>
              <h3 class="team-card-title">${esc(t.name)}</h3>
            </div>
            <div class="team-card-actions">
              ${hasAnySubs ? `
                <button type="button" class="team-subs-all-btn" data-toggle-all-subs="${tIdx}" aria-expanded="false">
                  ⇄ Substitutes (${subSlotsCount})
                </button>
              ` : ''}
              <span class="tier-tag tier-${tagClass}">${esc(t.type || 'Team')}</span>
            </div>
          </div>
          <div class="team-slots-grid ${colsClass}">
            ${slotsHtml}
          </div>
          ${hasAnySubs ? `<div class="team-subs-drawer hidden" data-subs-drawer="${tIdx}">${subRowsHtml}</div>` : ''}
          ${t.note ? `<div class="team-card-note"><span class="team-note-ico" aria-hidden="true">✦</span><span>${esc(t.note)}</span></div>` : ''}
        </div>
      `;
      }).join('')}
    </div>
  `;
}
