// Rendering helpers: hand-drawn inline SVG art for cards, creatures and icons (no image files).
import { cardStats } from './cards.js';

const star = (cx, cy, r, fill) =>
  `<path d="M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z" fill="${fill}"/>`;

export function iconSvg(name, color = 'currentColor') {
  const paths = {
    sword: `<path d="M5 19 L15.5 8.5 M14 4 l6 6 -2.5 1 L13 6.5 Z M4 15 l5 5 -1.8 1.8 a2.2 2.2 0 0 1 -3.1 0 l-.1-.1 a2.2 2.2 0 0 1 0-3.1 Z" fill="${color}"/>`,
    shield: `<path d="M12 2.5 L20 5.5 V12 c0 5 -3.4 8.2 -8 9.5 C7.4 20.2 4 17 4 12 V5.5 Z" fill="${color}"/>`,
    buff: `<path d="M12 3 l3.2 7.2 L23 11 l-7.8.8 L12 19 l-3.2-7.2 L1 11 l7.8-.8 Z" fill="${color}"/>`,
    debuff: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="${color}" stroke-width="2.6"/><path d="M6 6 L18 18" stroke="${color}" stroke-width="2.6"/>`,
    heart: `<path d="M12 20.5 C5 15.5 3 11.6 3 8.2 A4.8 4.8 0 0 1 12 5.6 a4.8 4.8 0 0 1 9 2.6 c0 3.4 -2 7.3 -9 12.3Z" fill="${color}"/>`,
    coin: `<circle cx="12" cy="12" r="9" fill="${color}"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#8a6d2f" stroke-width="1.8"/>`,
    cards: `<rect x="4" y="6" width="12" height="16" rx="2" fill="${color}" transform="rotate(-8 10 14)"/><rect x="10" y="3" width="12" height="16" rx="2" fill="${color}" opacity=".65" transform="rotate(7 16 11)"/>`,
    rest: `<path d="M20 14.5 A8.5 8.5 0 1 1 9.5 4 a7 7 0 0 0 10.5 10.5Z" fill="${color}"/>`,
    shop: `<path d="M4 9 L5.5 4 h13 L20 9 a3.4 3.4 0 0 1 -6.8 0 a3.4 3.4 0 0 1 -6.7 0 A3.4 3.4 0 0 1 4 9Z M6 13.5 V20 h12 v-6.5" fill="${color}"/>`,
    event: `<path d="M9.5 8.6 A3 3 0 1 1 12 12 v2.4" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="19" r="1.9" fill="${color}"/>`,
    skull: `<path d="M12 3 a8 8 0 0 1 8 8 c0 3 -1.6 4.6 -3.4 5.6 V21 H7.4 v-4.4 C5.6 15.6 4 14 4 11 a8 8 0 0 1 8-8Z" fill="${color}"/><circle cx="8.6" cy="11.5" r="1.9" fill="#1b2340"/><circle cx="15.4" cy="11.5" r="1.9" fill="#1b2340"/>`,
    elite: `<path d="M4 18 L3 7 l6 4.5 L12 4 l3 7.5 L21 7 l-1 11 Z" fill="${color}"/>`,
    floor: `<path d="M12 3 L21 20 H3 Z" fill="none" stroke="${color}" stroke-width="2.4"/><path d="M8.5 13.5 h7 M6.8 16.8 h10.4" stroke="${color}" stroke-width="2.2"/>`,
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.buff}</svg>`;
}

export const NODE_ICONS = { battle: 'sword', elite: 'elite', rest: 'rest', shop: 'shop', event: 'event', boss: 'skull' };

// Small emblems printed on each card.
export function cardArtSvg(art) {
  const gold = '#f4c95d', cream = '#f3e9cf', teal = '#4fd8c4', rose = '#ff9aa8', violet = '#cdb9ff';
  const wrap = (inner) => `<svg viewBox="0 0 96 64" aria-hidden="true">${inner}</svg>`;
  switch (art) {
    case 'slash': return wrap(`<path d="M18 50 Q48 6 82 14 Q52 30 30 56 Z" fill="${cream}"/><path d="M14 56 Q44 20 78 20" stroke="${rose}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    case 'shield': return wrap(`<path d="M48 6 L74 15 V34 c0 14 -11 21 -26 25 C33 55 22 48 22 34 V15 Z" fill="${teal}"/>${star(48, 32, 11, '#173f4a')}`);
    case 'chart': return wrap(`<rect x="14" y="10" width="68" height="44" rx="5" fill="${cream}"/><path d="M24 42 L40 26 L56 34 L72 18" stroke="#43508a" stroke-width="2.6" fill="none"/>${star(40, 26, 6, gold)}${star(72, 18, 7, '#e9ae3c')}<circle cx="24" cy="42" r="3.4" fill="#43508a"/><circle cx="56" cy="34" r="3.4" fill="#43508a"/>`);
    case 'comet': return wrap(`${star(70, 20, 13, gold)}<path d="M60 28 L18 52 M66 32 L30 56 M56 22 L14 38" stroke="${teal}" stroke-width="4" stroke-linecap="round"/>`);
    case 'quills': return wrap([26, 48, 70].map((x, i) => `<path d="M${x} 54 Q${x - 8} 26 ${x + 8} 8 Q${x + 10} 34 ${x + 3} 54 Z" fill="${i === 1 ? cream : rose}"/>`).join(''));
    case 'binding': return wrap(`<rect x="24" y="10" width="48" height="44" rx="5" fill="${cream}"/><path d="M24 20 h48 M24 44 h48" stroke="#8a6d2f" stroke-width="6"/><circle cx="48" cy="32" r="7" fill="${gold}" stroke="#8a6d2f" stroke-width="2.5"/>`);
    case 'note': return wrap(`<rect x="26" y="8" width="44" height="48" rx="4" fill="${cream}"/><path d="M34 22 h28 M34 32 h28 M34 42 h17" stroke="#8a7a4d" stroke-width="3.4" stroke-linecap="round"/>${star(64, 48, 7, gold)}`);
    case 'lantern': return wrap(`<path d="M38 12 h20 M48 12 v6" stroke="${gold}" stroke-width="4"/><rect x="34" y="18" width="28" height="34" rx="7" fill="#2c3a6e" stroke="${gold}" stroke-width="3"/><circle cx="48" cy="35" r="7" fill="${gold}" opacity=".85"/>`);
    case 'venom': return wrap(`<path d="M48 6 C48 6 28 30 28 42 a20 15 0 0 0 40 0 C68 30 48 6 48 6Z" fill="#8ee06a"/><circle cx="41" cy="42" r="4.5" fill="#3f7a2a"/><circle cx="55" cy="47" r="3.2" fill="#3f7a2a"/>`);
    case 'storm': return wrap([0, 1, 2, 3].map((i) => `<rect x="${12 + i * 18}" y="${12 + (i % 2) * 16}" width="24" height="32" rx="3" fill="${i % 2 ? cream : rose}" transform="rotate(${-18 + i * 12} ${24 + i * 18} 30)"/>`).join(''));
    case 'breath': return wrap(`<path d="M14 24 q22 -12 40 0 q14 9 28 0 M14 40 q22 -12 40 0 q14 9 28 0" stroke="${teal}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    case 'tome': return wrap(`<rect x="20" y="10" width="56" height="46" rx="5" fill="#7a3a4a"/><rect x="27" y="16" width="42" height="34" rx="3" fill="${cream}"/>${star(48, 33, 11, '#a8434f')}`);
    case 'spine': return wrap(`<rect x="38" y="6" width="20" height="52" rx="4" fill="${rose}"/><path d="M38 18 h20 M38 32 h20 M38 46 h20" stroke="#7a2d38" stroke-width="4"/>`);
    case 'bookmark': return wrap(`<path d="M36 6 h24 v50 l-12 -10 l-12 10 Z" fill="${teal}"/>${star(48, 24, 9, '#173f4a')}`);
    case 'draft': return wrap(`<rect x="18" y="14" width="42" height="42" rx="4" fill="${cream}" opacity=".55" transform="rotate(-7 39 35)"/><rect x="36" y="8" width="42" height="42" rx="4" fill="${cream}" transform="rotate(6 57 29)"/><path d="M46 22 h22 M46 32 h22" stroke="#8a7a4d" stroke-width="3.2" stroke-linecap="round"/>`);
    case 'inkwell': return wrap(`<path d="M30 30 h36 l-5 26 H35 Z" fill="#33265e" stroke="${violet}" stroke-width="3"/><ellipse cx="48" cy="30" rx="18" ry="5" fill="#141a33"/>${star(48, 16, 9, violet)}`);
    case 'margin': return wrap(`<rect x="20" y="8" width="56" height="48" rx="4" fill="${cream}"/><path d="M36 8 v48" stroke="${rose}" stroke-width="3"/><path d="M43 20 h26 M43 31 h26 M43 42 h18" stroke="#8a7a4d" stroke-width="3.2" stroke-linecap="round"/>`);
    case 'verse': return wrap(`<circle cx="34" cy="46" r="9" fill="${rose}"/><path d="M43 46 V14 l26 -6 v32" stroke="${cream}" stroke-width="5" fill="none"/><circle cx="60" cy="40" r="9" fill="${gold}"/>`);
    case 'meteor': return wrap(`<circle cx="64" cy="40" r="16" fill="${rose}"/><circle cx="58" cy="35" r="4.5" fill="#a8434f"/><circle cx="70" cy="46" r="3.4" fill="#a8434f"/><path d="M52 28 L16 8 M58 24 L28 4 M46 34 L12 22" stroke="${gold}" stroke-width="4.5" stroke-linecap="round"/>`);
    case 'orrery': return wrap(`<circle cx="48" cy="32" r="9" fill="${gold}"/><ellipse cx="48" cy="32" rx="38" ry="14" fill="none" stroke="${violet}" stroke-width="2.6" transform="rotate(-16 48 32)"/><ellipse cx="48" cy="32" rx="30" ry="24" fill="none" stroke="${teal}" stroke-width="2.2" transform="rotate(24 48 32)"/><circle cx="82" cy="22" r="5" fill="${teal}"/><circle cx="24" cy="48" r="4.4" fill="${rose}"/>`);
    case 'chapter': return wrap(`<path d="M48 14 C38 7 24 7 14 12 V52 C24 47 38 47 48 54 C58 47 72 47 82 52 V12 C72 7 58 7 48 14Z" fill="${cream}"/><path d="M48 14 V54" stroke="#8a7a4d" stroke-width="3"/>${star(48, 30, 10, '#a8434f')}`);
    case 'constellation': return wrap(`<path d="M16 46 L34 24 L52 36 L68 14 L84 28" stroke="${violet}" stroke-width="2.4"/>${[[16,46],[34,24],[52,36],[68,14],[84,28]].map(([x,y]) => star(x, y, 7, gold)).join('')}`);
    case 'aegis': return wrap(`<path d="M48 4 L78 14 V34 c0 15 -13 23 -30 27 C31 57 18 49 18 34 V14 Z" fill="${gold}"/><path d="M48 12 L69 19 V34 c0 11 -9 17 -21 20 C36 51 27 45 27 34 V19 Z" fill="#8a6d2f"/>${star(48, 33, 10, cream)}`);
    default: return wrap(star(48, 32, 18, gold));
  }
}

// Creature portraits, drawn per enemy art key with its signature colour.
export function creatureSvg(art, color) {
  const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#141a33"/>`;
  const wrap = (inner) => `<svg viewBox="0 0 160 140" aria-hidden="true">${inner}</svg>`;
  switch (art) {
    case 'hero': return wrap(`
      <path d="M80 18 L96 52 L128 30 L104 66 L118 118 H42 L56 66 L32 30 L64 52 Z" fill="#2f7d70"/>
      <circle cx="80" cy="58" r="21" fill="#f0c8a0"/>
      <path d="M58 52 a22 22 0 0 1 44 0 l4 -16 a30 20 0 0 0 -52 0 Z" fill="#43508a"/>
      ${star(80, 30, 10, '#f4c95d')}${eye(72, 58)}${eye(88, 58)}
      <path d="M72 70 q8 6 16 0" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="52" y="86" width="56" height="36" rx="5" fill="#f3e9cf" transform="rotate(-4 80 104)"/>
      <path d="M60 98 h40 M60 108 h30" stroke="#8a7a4d" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M112 78 l22 -26" stroke="#f4c95d" stroke-width="5" stroke-linecap="round"/>${star(136, 48, 8, '#f4c95d')}`);
    case 'imp': return wrap(`
      <path d="M46 44 Q22 30 26 8 Q46 20 56 34Z M114 44 Q138 30 134 8 Q114 20 104 34Z" fill="${color}"/>
      <ellipse cx="80" cy="82" rx="42" ry="46" fill="${color}"/>
      <ellipse cx="80" cy="98" rx="25" ry="28" fill="#141a33" opacity=".28"/>
      ${eye(64, 72, 5)}${eye(96, 72, 5)}
      <path d="M62 96 q18 12 36 0 l-6 10 h-24Z" fill="#fff"/>
      <path d="M40 96 q-22 8 -16 30 M120 96 q22 8 16 30" stroke="${color}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M62 126 q4 10 -4 12 M98 126 q-4 10 4 12" stroke="#141a33" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    case 'moth': return wrap(`
      <ellipse cx="38" cy="62" rx="34" ry="46" fill="${color}" opacity=".8" transform="rotate(24 38 62)"/>
      <ellipse cx="122" cy="62" rx="34" ry="46" fill="${color}" opacity=".8" transform="rotate(-24 122 62)"/>
      <circle cx="34" cy="52" r="9" fill="#5c4a26"/><circle cx="126" cy="52" r="9" fill="#5c4a26"/>
      <ellipse cx="80" cy="84" rx="20" ry="44" fill="#8a6d42"/>
      <circle cx="80" cy="40" r="17" fill="#a9834f"/>${eye(73, 38, 4.4)}${eye(87, 38, 4.4)}
      <path d="M70 26 Q54 6 40 10 M90 26 Q106 6 120 10" stroke="#8a6d42" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    case 'rat': return wrap(`
      <path d="M118 112 q38 4 34 -26" stroke="#c99a9a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="76" cy="94" rx="50" ry="34" fill="${color}"/>
      <path d="M34 88 L8 102 L36 112Z" fill="${color}"/>
      <circle cx="52" cy="66" r="15" fill="${color}"/><circle cx="52" cy="66" r="8" fill="#e8b8c4"/>
      ${eye(44, 88, 4.6)}<circle cx="12" cy="101" r="4" fill="#e88aa0"/>
      <path d="M18 108 l-8 8 M22 112 l-4 10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M52 124 v10 M96 124 v10" stroke="#5c6b3a" stroke-width="7" stroke-linecap="round"/>`);
    case 'sentinel': return wrap(`
      <rect x="46" y="44" width="68" height="76" rx="12" fill="${color}"/>
      <rect x="56" y="16" width="48" height="36" rx="10" fill="#b9832f"/>
      <circle cx="70" cy="34" r="6" fill="#7be3ff"/><circle cx="90" cy="34" r="6" fill="#7be3ff"/>
      <path d="M66 46 h28" stroke="#5c4310" stroke-width="4" stroke-linecap="round"/>
      <circle cx="80" cy="82" r="17" fill="#8a6d2f"/><circle cx="80" cy="82" r="10" fill="#f4c95d"/>
      <path d="M46 62 L20 96 M114 62 L140 96" stroke="${color}" stroke-width="14" stroke-linecap="round"/>
      <path d="M62 120 v14 M98 120 v14" stroke="#8a6d2f" stroke-width="11" stroke-linecap="round"/>
      ${star(80, 8, 8, '#f4c95d')}`);
    case 'scribe': return wrap(`
      <path d="M80 12 a40 44 0 0 1 40 44 v62 l-14 -12 l-13 12 l-13 -12 l-13 12 l-13 -12 l-14 12 V56 a40 44 0 0 1 40 -44Z" fill="${color}" opacity=".92"/>
      <ellipse cx="64" cy="58" rx="7" ry="11" fill="#2c3a6e"/><ellipse cx="96" cy="58" rx="7" ry="11" fill="#2c3a6e"/>
      <ellipse cx="80" cy="84" rx="8" ry="12" fill="#2c3a6e"/>
      <path d="M38 92 q-20 6 -18 26 M122 92 q20 6 18 26" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="58" y="100" width="44" height="30" rx="4" fill="#f3e9cf" transform="rotate(5 80 115)"/>
      <path d="M66 110 h28 M66 119 h20" stroke="#8a7a4d" stroke-width="3" stroke-linecap="round"/>`);
    case 'golem': return wrap(`
      <rect x="34" y="34" width="92" height="92" rx="8" fill="${color}"/>
      <rect x="42" y="44" width="16" height="72" fill="#7a4a2d"/><rect x="62" y="44" width="13" height="72" fill="#4a7a6b"/>
      <rect x="79" y="44" width="15" height="72" fill="#a8434f"/><rect x="98" y="44" width="14" height="72" fill="#43508a"/>
      <circle cx="66" cy="26" r="6" fill="#ffd76a"/><circle cx="94" cy="26" r="6" fill="#ffd76a"/>
      <path d="M56 34 a26 18 0 0 1 48 0" fill="#8a5a38"/>
      <path d="M34 62 L10 104 M126 62 L150 104" stroke="${color}" stroke-width="15" stroke-linecap="round"/>
      <path d="M58 126 v10 M102 126 v10" stroke="#7a4a2d" stroke-width="12" stroke-linecap="round"/>`);
    case 'wraith': return wrap(`
      <path d="M80 8 L94 48 L134 34 L106 64 L128 100 L92 84 L84 132 L68 88 L34 108 L50 68 L18 50 L58 48Z" fill="${color}" opacity=".9"/>
      <circle cx="80" cy="66" r="24" fill="#173a4a"/>
      ${eye(71, 62, 4.6)}${eye(89, 62, 4.6)}
      <path d="M68 80 q12 -8 24 0" stroke="#bfe9ff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      ${star(34, 22, 7, '#fff')}${star(128, 16, 6, '#fff')}${star(140, 118, 7, '#f4c95d')}`);
    case 'hydra': return wrap(`
      ${[38, 80, 122].map((x, i) => `
        <path d="M${x} 128 Q${x - 6} 84 ${x} ${52 + (i === 1 ? -14 : 0)}" stroke="${color}" stroke-width="17" fill="none" stroke-linecap="round"/>
        <ellipse cx="${x}" cy="${44 + (i === 1 ? -14 : 0)}" rx="19" ry="15" fill="${color}"/>
        ${eye(x - 7, 40 + (i === 1 ? -14 : 0), 3.6)}${eye(x + 7, 40 + (i === 1 ? -14 : 0), 3.6)}
        <path d="M${x - 9} ${54 + (i === 1 ? -14 : 0)} q9 6 18 0" stroke="#173f2e" stroke-width="3" fill="none"/>`).join('')}
      <ellipse cx="80" cy="128" rx="52" ry="14" fill="#2f6b52"/>`);
    case 'keeper': return wrap(`
      <path d="M80 26 L122 118 H38Z" fill="${color}"/>
      <circle cx="80" cy="40" r="24" fill="#e8b8a0"/>
      <path d="M54 36 a26 22 0 0 1 52 0 l6 -22 a34 24 0 0 0 -64 0Z" fill="#5c2438"/>
      ${eye(71, 40, 4)}${eye(89, 40, 4)}
      <path d="M70 54 q10 6 20 0" stroke="#8a4a5a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="88" r="15" fill="none" stroke="#f4c95d" stroke-width="6"/>
      <path d="M80 103 v24 M80 118 h13 M80 127 h10" stroke="#f4c95d" stroke-width="6" stroke-linecap="round"/>`);
    case 'boss': return wrap(`
      <path d="M80 30 C62 16 34 14 16 22 V116 C34 108 62 110 80 124 C98 110 126 108 144 116 V22 C126 14 98 16 80 30Z" fill="#3a1f3e"/>
      <path d="M80 38 C64 26 42 24 26 30 V106 C42 100 64 102 80 114 C96 102 118 100 134 106 V30 C118 24 96 26 80 38Z" fill="#f3e9cf"/>
      <path d="M80 38 V114" stroke="#8a7a4d" stroke-width="3"/>
      <circle cx="52" cy="62" r="10" fill="#141a33"/><circle cx="108" cy="62" r="10" fill="#141a33"/>
      <circle cx="52" cy="62" r="4" fill="${color}"/><circle cx="108" cy="62" r="4" fill="${color}"/>
      <path d="M34 88 q18 12 36 2 M90 90 q18 10 36 -2" stroke="#7a2d38" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      ${star(80, 14, 11, color)}${star(24, 128, 7, '#f4c95d')}${star(136, 128, 7, '#f4c95d')}`);
    default: return wrap(`<circle cx="80" cy="74" r="46" fill="${color}"/>${eye(64, 66, 5)}${eye(96, 66, 5)}`);
  }
}

// A playable card element. `opts`: {disabled, selected, keyHint, onClick}
export function cardElement(inst, opts = {}) {
  const s = cardStats(inst);
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `card ${s.type} ${s.rarity}${opts.selected ? ' selected' : ''}`;
  el.disabled = !!opts.disabled;
  el.title = `${s.name} — ${s.type}, cost ${s.cost}`;
  el.innerHTML = `
    <span class="card-cost">${s.cost}</span>
    <span class="card-name">${s.name}${inst.up ? ' <span class="up-mark">+</span>' : ''}</span>
    <span class="card-type">${s.type} · ${s.rarity}</span>
    <span class="card-art">${cardArtSvg(s.art)}</span>
    <span class="card-text">${s.text}</span>
    ${opts.keyHint ? `<span class="card-key">[${opts.keyHint}]</span>` : ''}`;
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}

export function statusChips(status) {
  const defs = [
    ['vuln', 'Vulnerable', 'st-vuln'], ['weak', 'Weak', 'st-weak'],
    ['poison', 'Poison', 'st-poison'], ['strength', 'Strength', 'st-str'],
  ];
  const chips = defs
    .filter(([k]) => status && status[k] > 0)
    .map(([k, label, cls]) => `<span class="status-chip ${cls}" title="${label}">${label} ${status[k]}</span>`)
    .join('');
  return `<div class="status-row">${chips}</div>`;
}

export function floaterAt(el, text, cls) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = `floater ${cls}`;
  f.textContent = text;
  f.style.left = `${r.left + r.width / 2 + (Math.random() * 36 - 18)}px`;
  f.style.top = `${r.top + r.height * 0.32}px`;
  document.getElementById('floaters').appendChild(f);
  setTimeout(() => f.remove(), 1100);
}

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
