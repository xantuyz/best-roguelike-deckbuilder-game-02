// Procedural SVG art: every foe, hero and card glyph is drawn from shapes
// here, so the game ships no image files and every silhouette is original.
const PALETTES = {
  tide: ['#37d5e8', '#1668b4', '#b8fbff'], ember: ['#ffb347', '#e64a19', '#ffe3a3'],
  prism: ['#d98cff', '#6a3df0', '#ffd6ff'], foe: ['#8f7bff', '#3b2a7a', '#e6deff'],
  boss: ['#ffd166', '#8a2be2', '#fff3c4'],
};
export function suitGlyph(suit) {
  if (suit === 'tide') return '≈';
  if (suit === 'ember') return '♨';
  return '◆';
}
export function cardArtSvg(card) {
  const [light, deep, pale] = PALETTES[card.suit];
  const seed = [...card.id].reduce((a, ch) => a + ch.codePointAt(0), 0);
  const rays = Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * Math.PI * 2 + (seed % 10) / 10;
    const x = 60 + Math.cos(angle) * 38; const y = 42 + Math.sin(angle) * 30;
    return `<line x1="60" y1="42" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${pale}" stroke-opacity=".45" stroke-width="2"/>`;
  }).join('');
  const shape = card.type === 'Attack'
    ? `<path d="M60 8 L76 44 L60 76 L44 44 Z" fill="${light}"/><circle cx="60" cy="42" r="10" fill="${pale}"/>`
    : card.type === 'Power'
      ? `<path d="M60 6 L88 42 L60 78 L32 42 Z" fill="none" stroke="${light}" stroke-width="5"/><circle cx="60" cy="42" r="13" fill="${light}"/>`
      : `<path d="M60 8 Q92 20 88 46 Q84 70 60 78 Q36 70 32 46 Q28 20 60 8Z" fill="${deep}" stroke="${light}" stroke-width="4"/><path d="M60 22 L72 46 L60 64 L48 46Z" fill="${pale}"/>`;
  return `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" class="card-art" aria-hidden="true"><defs><radialGradient id="g-${card.id}" cx="50%" cy="38%"><stop offset="0%" stop-color="${deep}"/><stop offset="100%" stop-color="#0b1026"/></radialGradient></defs><rect width="120" height="84" fill="url(#g-${card.id})"/>${rays}${shape}</svg>`;
}
function eyes(x1, x2, y, r, colour) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${colour}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${colour}"/>`;
}
export function foeSvg(foe, isBoss) {
  const [light, deep, pale] = PALETTES[isBoss ? 'boss' : 'foe'];
  const bodies = {
    crab: `<ellipse cx="100" cy="105" rx="62" ry="40" fill="${deep}"/><path d="M45 78 Q8 55 22 30 Q48 38 58 66Z M155 78 Q192 55 178 30 Q152 38 142 66Z" fill="${light}"/><path d="M55 140 L30 162 M75 146 L62 168 M145 140 L170 162 M125 146 L138 168" stroke="${light}" stroke-width="7" stroke-linecap="round"/>`,
    eel: `<path d="M25 145 Q70 70 105 105 Q145 145 178 55" fill="none" stroke="${deep}" stroke-width="30" stroke-linecap="round"/><path d="M25 145 Q70 70 105 105 Q145 145 178 55" fill="none" stroke="${light}" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 14"/><circle cx="178" cy="52" r="17" fill="${deep}"/>`,
    wraith: `<path d="M100 18 Q152 45 146 108 L128 150 L108 122 L92 152 L74 120 L54 148 Q46 50 100 18Z" fill="${deep}" fill-opacity=".92"/><path d="M62 70 Q100 48 138 70" stroke="${light}" stroke-width="5" fill="none"/>`,
    brute: `<rect x="52" y="52" width="96" height="96" rx="26" fill="${deep}"/><path d="M52 82 L18 118 M148 82 L182 118" stroke="${light}" stroke-width="18" stroke-linecap="round"/><path d="M70 52 L86 26 L102 52 L118 24 L132 52Z" fill="${light}"/>`,
    moth: `<ellipse cx="55" cy="80" rx="48" ry="30" fill="${light}" fill-opacity=".75" transform="rotate(-24 55 80)"/><ellipse cx="145" cy="80" rx="48" ry="30" fill="${light}" fill-opacity=".75" transform="rotate(24 145 80)"/><ellipse cx="100" cy="102" rx="20" ry="48" fill="${deep}"/><path d="M92 58 Q72 30 52 28 M108 58 Q128 30 148 28" stroke="${pale}" stroke-width="4" fill="none"/>`,
    hound: `<ellipse cx="102" cy="108" rx="58" ry="34" fill="${deep}"/><circle cx="160" cy="82" r="26" fill="${deep}"/><path d="M146 62 L138 34 L162 52 M168 60 L176 34 L184 62Z" fill="${light}"/><path d="M48 96 Q14 84 22 58" stroke="${light}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M72 138 L66 166 M132 138 L140 166" stroke="${deep}" stroke-width="11" stroke-linecap="round"/>`,
    knight: `<path d="M100 16 L146 40 V104 Q146 142 100 164 Q54 142 54 104 V40Z" fill="${deep}" stroke="${light}" stroke-width="5"/><path d="M100 34 V146 M66 78 H134" stroke="${pale}" stroke-width="5" stroke-opacity=".7"/>`,
    jelly: `<path d="M42 92 Q46 30 100 28 Q154 30 158 92 Q128 76 100 92 Q72 76 42 92Z" fill="${light}" fill-opacity=".8"/><path d="M60 94 Q50 130 64 158 M88 96 Q82 134 94 162 M116 96 Q122 134 110 162 M140 94 Q150 128 138 156" stroke="${deep}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    imp: `<circle cx="100" cy="96" r="46" fill="${deep}"/><path d="M66 62 L44 24 L82 44 M134 62 L156 24 L118 44Z" fill="${light}"/><path d="M72 128 Q100 146 128 128" stroke="${pale}" stroke-width="6" fill="none"/>`,
    ray: `<path d="M100 30 Q184 66 194 104 Q146 140 100 124 Q54 140 6 104 Q16 66 100 30Z" fill="${deep}"/><path d="M100 46 Q150 72 168 100 Q132 122 100 112 Q68 122 32 100 Q50 72 100 46Z" fill="${light}" fill-opacity=".35"/><circle cx="62" cy="84" r="6" fill="${pale}"/><circle cx="138" cy="84" r="6" fill="${pale}"/><circle cx="100" cy="66" r="5" fill="${pale}"/><path d="M78 108 Q100 120 122 108" stroke="${pale}" stroke-width="5" fill="none"/><path d="M100 124 Q108 156 142 170" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    cantor: `<path d="M100 20 Q140 52 134 150 L66 150 Q60 52 100 20Z" fill="${deep}"/><circle cx="100" cy="66" r="24" fill="${pale}"/><path d="M58 118 Q100 96 142 118" stroke="${light}" stroke-width="6" fill="none"/>`,
    turtle: `<ellipse cx="100" cy="104" rx="70" ry="46" fill="${deep}"/><path d="M55 84 L100 62 L145 84 L132 126 L68 126Z" fill="none" stroke="${light}" stroke-width="5"/><circle cx="172" cy="96" r="18" fill="${deep}"/>`,
    harpy: `<path d="M100 58 Q40 20 16 66 Q54 82 82 96 M100 58 Q160 20 184 66 Q146 82 118 96" fill="${light}" fill-opacity=".8"/><ellipse cx="100" cy="108" rx="26" ry="44" fill="${deep}"/><circle cx="100" cy="56" r="20" fill="${deep}"/>`,
    golem: `<rect x="48" y="44" width="104" height="104" rx="14" fill="${deep}"/><path d="M48 84 H152 M82 44 V148 M122 44 V148" stroke="${light}" stroke-width="4" stroke-opacity=".6"/><circle cx="100" cy="66" r="9" fill="${pale}"/>`,
    witch: `<path d="M100 6 L148 74 H52Z" fill="${deep}"/><path d="M100 6 L118 74 H82Z" fill="${light}" fill-opacity=".5"/><ellipse cx="100" cy="78" rx="66" ry="13" fill="${light}"/><circle cx="100" cy="98" r="21" fill="${pale}"/><path d="M79 92 Q72 130 60 148 M121 92 Q128 130 140 148" stroke="${deep}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M76 116 Q100 104 124 116 L140 162 H60Z" fill="${deep}"/><path d="M140 162 L162 84" stroke="${pale}" stroke-width="6" stroke-linecap="round"/><circle cx="164" cy="76" r="11" fill="${light}"/>`,
    serpent: `<path d="M28 152 Q76 96 118 128 Q160 158 168 82 Q172 42 138 34" fill="none" stroke="${deep}" stroke-width="28" stroke-linecap="round"/><path d="M138 34 L118 14 M146 40 L152 14" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`,
    angler: `<ellipse cx="96" cy="104" rx="66" ry="44" fill="${deep}"/><path d="M92 64 Q118 22 152 34" stroke="${light}" stroke-width="5" fill="none"/><circle cx="156" cy="36" r="13" fill="${pale}"/><path d="M132 112 L146 96 L152 116 L164 100" stroke="${pale}" stroke-width="5" fill="none"/>`,
    hydra: `<path d="M100 156 V96 M100 110 Q58 96 44 54 M100 104 Q142 92 156 50 M100 96 Q100 58 100 34" stroke="${deep}" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="42" cy="48" r="18" fill="${deep}"/><circle cx="158" cy="44" r="18" fill="${deep}"/><circle cx="100" cy="28" r="20" fill="${deep}"/>`,
    leviathan: `<path d="M6 138 Q34 84 84 78 Q60 52 92 34 Q128 14 158 44 L196 30 L182 66 Q198 96 168 122 Q120 158 56 152 Q18 148 6 138Z" fill="${deep}"/><path d="M52 84 L66 44 L84 78 M104 52 L126 16 L138 56 M150 58 L176 30 L178 72" fill="${light}"/><path d="M34 128 Q92 106 158 118" stroke="${light}" stroke-width="6" fill="none" stroke-opacity=".7"/><path d="M132 122 L144 104 L152 124 L164 106 L170 126" stroke="${pale}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M118 82 L150 74" stroke="${pale}" stroke-width="7" stroke-linecap="round"/><circle cx="136" cy="92" r="8" fill="${pale}"/><path d="M24 140 Q8 116 22 96" stroke="${light}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    wave: `<path d="M14 150 Q30 62 92 44 Q158 26 172 84 Q118 66 96 104 Q150 92 188 126 L188 156Z" fill="${deep}"/><path d="M42 132 Q84 88 142 104" stroke="${light}" stroke-width="7" fill="none"/>`,
    queen: `<path d="M100 30 L122 8 L136 38 L158 18 L154 58 H46 L42 18 L64 38 L78 8Z" fill="${light}"/><path d="M62 66 Q100 50 138 66 L150 156 H50Z" fill="${deep}"/><circle cx="100" cy="104" r="17" fill="${pale}"/>`,
    prism: `<path d="M100 10 L158 84 L100 166 L42 84Z" fill="${deep}" stroke="${light}" stroke-width="5"/><path d="M42 84 H158 M100 10 V166" stroke="${pale}" stroke-width="4" stroke-opacity=".7"/>`,
    bell: `<path d="M100 22 Q146 34 146 96 L158 126 H42 L54 96 Q54 34 100 22Z" fill="${deep}" stroke="${light}" stroke-width="5"/><circle cx="100" cy="142" r="15" fill="${light}"/>`,
  };
  const body = bodies[foe.kind] || bodies.wraith;
  const ownEyes = ['leviathan', 'witch', 'ray', 'prism', 'bell', 'jelly', 'golem'].includes(foe.kind);
  const face = ownEyes ? '' : eyes(84, 116, 86, 6, pale);
  return `<svg viewBox="0 0 200 180" class="foe-art" aria-hidden="true"><ellipse cx="100" cy="164" rx="66" ry="10" fill="#000" fill-opacity=".35"/>${body}${face}</svg>`;
}
export function heroSvg(hero) {
  const [light, deep, pale] = PALETTES[hero.suit];
  return `<svg viewBox="0 0 200 220" class="hero-art" aria-hidden="true">
    <ellipse cx="100" cy="204" rx="58" ry="10" fill="#000" fill-opacity=".4"/>
    <path d="M100 34 Q142 58 138 118 L150 196 H50 L62 118 Q58 58 100 34Z" fill="${deep}"/>
    <path d="M62 118 Q100 96 138 118 L146 178 H54Z" fill="${light}" fill-opacity=".32"/>
    <circle cx="100" cy="58" r="27" fill="${pale}"/>
    <path d="M73 52 Q100 20 127 52 Q112 38 100 40 Q88 38 73 52Z" fill="${light}"/>
    ${eyes(90, 110, 58, 4, '#10142e')}
    <path d="M136 104 L172 70" stroke="${pale}" stroke-width="7" stroke-linecap="round"/>
    <path d="M172 44 L188 70 L172 96 L156 70Z" fill="${light}"/>
    <circle cx="172" cy="70" r="9" fill="${pale}"/>
    <path d="M64 108 L36 138" stroke="${deep}" stroke-width="13" stroke-linecap="round"/>
  </svg>`;
}
