// All screens as HTML strings: title and hero choice, the branching map,
// combat with hand and intents, reward, shop, rest, event, treasure, the
// deck viewer, the compendium, victory and defeat.
import { CARD_POOL, HEROES, cardForm } from './cards.js';
import { FOES, ELITES, BOSSES, RELICS, EVENTS, intentLabel } from './foes.js';
import { NODE_META, actName } from './mapgen.js';
import { cardArtSvg, foeSvg, heroSvg, suitGlyph } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
export function cardHtml(instance, opts = {}) {
  const card = cardForm(instance);
  const playable = opts.playable !== false;
  const classes = ['card', `suit-${card.suit}`, `rarity-${card.rarity}`, playable ? '' : 'unplayable',
    opts.selected ? 'selected' : '', opts.big ? 'big' : ''].join(' ');
  return `<button type="button" class="${classes}" data-action="${opts.action || 'card'}" data-uid="${instance.uid ?? ''}"
    data-id="${card.id}" ${opts.index !== undefined ? `data-index="${opts.index}"` : ''}
    aria-label="${esc(card.name)}, cost ${card.cost}. ${esc(card.text)}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    ${cardArtSvg(card)}
    <span class="card-type">${suitGlyph(card.suit)} ${card.suit.toUpperCase()} · ${card.type.toUpperCase()}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${instance.up ? '<span class="card-up">UPGRADED</span>' : ''}
  </button>`;
}
function topBar(run) {
  return `<header class="topbar">
    <span class="brand">◆ KALEIDOTIDE</span>
    <span class="stat hp-stat">♥ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold-stat">◆ ${run.gold} gold</span>
    <span class="stat">🂡 Deck ${run.deck.length}</span>
    <span class="stat floor-stat">FLOOR ${Math.max(1, run.floor)}/18 · ${actName(Math.max(1, run.floor))}</span>
    <span class="relic-strip" title="${esc(run.relics.map((r) => `${r.name}: ${r.text}`).join(' | ') || 'No relics yet')}">
      ${run.relics.map((r) => `<span class="relic-chip" title="${esc(r.name)}: ${esc(r.text)}">✦</span>`).join('') || '<span class="dim">no relics</span>'}
    </span>
    <button type="button" class="mini-btn" data-action="deck">DECK</button>
    <button type="button" class="mini-btn" data-action="compendium">COMPENDIUM</button>
    <button type="button" class="mini-btn" data-action="mute">SOUND</button>
  </header>`;
}
export function titleHtml(best) {
  return `<section class="screen title-screen">
    <div class="title-kicker">A ROGUELIKE DECKBUILDER · 18 FLOORS · 3 ACTS · ONE GLASS LEVIATHAN</div>
    <h1 class="game-title">KALEIDO<span>TIDE</span></h1>
    <p class="tagline">Deck of the Glass Leviathan — build a deck of tide, ember and prism,
      read every enemy intent, chain your suits, and climb the reef that ends every run.</p>
    <div class="content-counts">
      <span><b>72</b> cards · 144 upgraded forms</span><span><b>36</b> relics</span>
      <span><b>33</b> foes · 6 elites · 3 bosses</span><span><b>18</b> events</span><span><b>3</b> heroes</span>
    </div>
    <div class="hero-row">
      ${HEROES.map((hero, i) => `<button type="button" class="hero-card suit-${hero.suit}" data-action="hero" data-index="${i}">
        ${heroSvg(hero)}
        <span class="hero-name">${esc(hero.name)}</span>
        <span class="hero-meta">♥ ${hero.hp} HP · ⚡ ${hero.energy} ENERGY · ${hero.suit.toUpperCase()}</span>
        <span class="hero-blurb">${esc(hero.blurb)}</span>
        <span class="hero-start">START RUN ▸</span>
      </button>`).join('')}
    </div>
    <p class="howto">Click a card, then a foe. <b>Chain</b>: every card you play raises Chain; at Chain 3 your
      attacks hit +2, at Chain 5 +3. Enemy intents show exact numbers — block what you cannot kill.
      Keys: 1–9 play cards · E end turn · D deck · M mute.</p>
    ${best ? `<p class="best-line">Best run: floor ${best.floor}/18 · ${best.foes} foes shattered · seed ${esc(best.seed)}</p>` : ''}
  </section>`;
}
export function mapHtml(run) {
  const reachable = new Set();
  if (!run.currentNode) run.map[0].forEach((n) => reachable.add(n.id));
  else {
    const current = run.map.flat().find((n) => n.id === run.currentNode);
    if (current) current.next.forEach((id) => reachable.add(id));
  }
  const pos = (node) => {
    const width = run.map[node.floor - 1].length;
    const col = width === 1 ? 1.5 : node.col * (3 / (width - 1));
    return { x: ((col + 0.5) / 4) * 100, y: ((18 - node.floor + 0.5) / 18) * 100 };
  };
  const lines = run.map.flat().flatMap((node) => node.next.map((nextId) => {
    const target = run.map.flat().find((n) => n.id === nextId);
    if (!target) return '';
    const a = pos(node); const b = pos(target);
    const travelled = node.done && target.done;
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${travelled ? 'travelled' : ''}"/>`;
  })).join('');
  const rows = [...run.map].reverse().map((row) => `<div class="map-row">
    <span class="map-floor">${row[0].floor}</span>
    ${row.map((node) => {
      const meta = NODE_META[node.kind];
      const state = node.done ? 'done' : reachable.has(node.id) ? 'open' : 'locked';
      const width = row.length;
      const col = width === 1 ? 1.5 : node.col * (3 / (width - 1));
      return `<button type="button" class="map-node kind-${node.kind} ${state}" data-action="node" data-id="${node.id}"
        style="left:${((col + 0.5) / 4) * 100}%"
        ${state === 'open' ? '' : 'disabled'} title="Floor ${node.floor}: ${meta.label}">
        <span class="node-icon">${meta.icon}</span><span class="node-label">${meta.label}</span>
      </button>`;
    }).join('')}
  </div>`).join('');
  return `<section class="screen map-screen">${topBar(run)}
    <h2 class="screen-title">CHOOSE YOUR PATH — FLOOR ${run.floor + 1}/18</h2>
    <p class="screen-sub">${actName(run.floor + 1)} · every road ends at the boss ♛ · elites ★ pay relics · rest ♥ heals or upgrades</p>
    <div class="map-board"><svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${rows}</div>
    <div class="map-legend">${Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('')}</div>
  </section>`;
}
function statusChips(entity, isHero) {
  const chips = [];
  if (entity.block) chips.push(`<span class="chip block-chip">🛡 ${entity.block}</span>`);
  if (entity.strength) chips.push(`<span class="chip buff-chip">▲ STR ${entity.strength}</span>`);
  if (entity.dexterity) chips.push(`<span class="chip buff-chip">▲ DEX ${entity.dexterity}</span>`);
  if (entity.thorns) chips.push(`<span class="chip buff-chip">✸ THORNS ${entity.thorns}</span>`);
  if (entity.regen) chips.push(`<span class="chip buff-chip">♥ REGEN ${entity.regen}</span>`);
  if (entity.plated) chips.push(`<span class="chip buff-chip">▦ PLATED ${entity.plated}</span>`);
  if (entity.scorch) chips.push(`<span class="chip debuff-chip">♨ SCORCH ${entity.scorch}</span>`);
  if (entity.vulnerable) chips.push(`<span class="chip debuff-chip">◇ VULN ${entity.vulnerable}</span>`);
  if (entity.weak) chips.push(`<span class="chip debuff-chip">▽ WEAK ${entity.weak}</span>`);
  return chips.length ? `<div class="chips ${isHero ? 'hero-chips' : ''}">${chips.join('')}</div>` : '';
}
function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}
export function combatHtml(run) {
  const c = run.combat;
  const foes = c.foes.map((foe) => {
    const intent = foe.cycle[foe.step % foe.cycle.length];
    const label = foe.alive ? intentLabel(intent, foe.strength) : 'SHATTERED';
    return `<button type="button" class="foe ${foe.alive ? '' : 'dead'} ${foe.flash ? 'flash' : ''}"
      data-action="foe" data-id="${foe.key}" ${foe.alive ? '' : 'disabled'}>
      <span class="intent intent-${intent.k}">${label}</span>
      ${foeSvg(foe, c.kind === 'boss')}
      <span class="foe-name">${esc(foe.name)}</span>
      ${hpBar(foe.hp, foe.maxHp, 'foe-hp')}
      ${statusChips(foe)}
      ${run.floaters.filter((f) => f.target === foe.key).map((f) => `<span class="floater ${f.tone}">${esc(f.text)}</span>`).join('')}
    </button>`;
  }).join('');
  const hand = c.hand.map((instance, i) => {
    const card = cardForm(instance);
    return `<div class="hand-slot" style="--i:${i};--n:${c.hand.length}">
      ${cardHtml(instance, { playable: card.cost <= c.energy, selected: run.selectedCard === instance.uid })}
      <span class="key-hint">${i + 1}</span>
    </div>`;
  }).join('');
  return `<section class="screen combat-screen ${run.shake ? 'shake' : ''}">${topBar(run)}
    <div class="combat-head">
      <span class="turn-banner">TURN ${c.turn} · ${c.kind.toUpperCase()} — FLOOR ${run.floor}/18</span>
      <span class="chain-meter ${c.chain >= 3 ? 'hot' : ''}">CHAIN ×${c.chain}${c.chain >= 5 ? ' · ATTACKS +3' : c.chain >= 3 ? ' · ATTACKS +2' : ' · 3 = +2 DMG'}</span>
      <span class="potion-row">${run.potions.map((p, i) => `<button type="button" class="potion" data-action="potion" data-index="${i}" title="${esc(p.name)}: ${esc(p.text)}">⚗ ${esc(p.name.replace(' Potion', ''))}</button>`).join('') || '<span class="dim">no potions</span>'}</span>
    </div>
    <div class="battlefield">
      <div class="hero-side">
        ${heroSvg(run.hero)}
        <div class="hero-name-plate">${esc(run.hero.name)}</div>
        ${hpBar(run.hp, run.maxHp, 'hero-hp')}
        ${statusChips(c, true)}
        ${run.floaters.filter((f) => f.target === 'hero').map((f) => `<span class="floater ${f.tone}">${esc(f.text)}</span>`).join('')}
      </div>
      <div class="foe-side">${foes}</div>
    </div>
    <div class="combat-log">${run.selectedCard ? '<div class="log-hint">▸ Choose a foe to strike</div>' : ''}${run.log.slice(0, 3).map((line) => `<div>${esc(line)}</div>`).join('')}</div>
    <div class="hand-row">
      <div class="pile draw-pile" title="Cards left to draw"><span class="pile-count">${c.drawPile.length}</span><span>DRAW</span></div>
      <div class="energy-orb"><span class="energy-num">${c.energy}</span><span class="energy-max">/ ${c.maxEnergy}</span><span class="energy-label">ENERGY</span></div>
      <div class="hand">${hand || '<div class="empty-hand">Hand empty — end the turn.</div>'}</div>
      <div class="pile discard-pile" title="Discarded cards"><span class="pile-count">${c.discard.length}</span><span>DISCARD</span></div>
      <button type="button" class="end-turn" data-action="end-turn">END<br>TURN ▸</button>
    </div>
    ${run.message ? `<div class="combat-message">${esc(run.message)}</div>` : ''}
  </section>`;
}
export function rewardHtml(run) {
  const r = run.reward;
  return `<section class="screen reward-screen">${topBar(run)}
    <h2 class="screen-title victory-title">VICTORY — FLOOR ${run.floor}/18 CLEARED</h2>
    <p class="screen-sub">+${r.gold} gold${r.relic ? ` · relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}${r.potion ? ` · potion: <b>${esc(r.potion.name)}</b>` : ''}</p>
    <h3 class="choose-line">CHOOSE A CARD FOR YOUR DECK (${run.deck.length} cards)</h3>
    <div class="choice-row">${r.choices.map((choice, i) => cardHtml(choice, { action: 'reward-card', index: i, big: true })).join('')}</div>
    <button type="button" class="wide-btn" data-action="reward-skip">SKIP — keep the deck thin ▸</button>
    <div class="reward-foot">
      <span>Deck suits: ≈ Tide ${run.deck.filter((c) => c.id.startsWith('tide')).length} ·
        ♨ Ember ${run.deck.filter((c) => c.id.startsWith('ember')).length} ·
        ◆ Prism ${run.deck.filter((c) => c.id.startsWith('prism')).length}</span>
      <span>Upgraded ${run.deck.filter((c) => c.up).length}/${run.deck.length}</span>
      <span>Relics ${run.relics.length}/36</span>
      <span>Next: floor ${run.floor + 1}/18 — the reef deepens</span>
    </div>
  </section>`;
}
export function shopHtml(run) {
  const s = run.shop;
  const price = (base) => Math.round(base * (run.relics.some((r) => r.name === 'Pearl Abacus') ? 0.8 : 1));
  return `<section class="screen shop-screen">${topBar(run)}
    <h2 class="screen-title">◆ THE SUNKEN MARKET — FLOOR ${run.floor}/18</h2>
    <p class="screen-sub">You carry ◆ ${run.gold} gold. Cards, a relic, a potion — or pay to forget a card forever.</p>
    <div class="choice-row">${s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.instance, { action: 'shop-card', index: i, big: true, playable: run.gold >= price(item.price) && !item.sold })}
      <span class="price">${item.sold ? 'SOLD' : `◆ ${price(item.price)}`}</span></div>`).join('')}
    </div>
    <div class="shop-row">
      <button type="button" class="wide-btn" data-action="shop-relic" ${s.relicSold || run.gold < price(150) ? 'disabled' : ''}>
        ✦ ${s.relic ? `${esc(s.relic.name)} — ${esc(s.relic.text)}` : 'No relic'} · ◆ ${price(150)}${s.relicSold ? ' · SOLD' : ''}</button>
      <button type="button" class="wide-btn" data-action="shop-potion" ${s.potionSold || run.gold < price(50) ? 'disabled' : ''}>
        ⚗ ${esc(s.potion.name)} — ${esc(s.potion.text)} · ◆ ${price(50)}${s.potionSold ? ' · SOLD' : ''}</button>
      <button type="button" class="wide-btn" data-action="shop-remove" ${s.removed || run.gold < price(75) ? 'disabled' : ''}>
        ✂ Remove a card from your deck · ◆ ${price(75)}${s.removed ? ' · DONE' : ''}</button>
      <button type="button" class="wide-btn primary" data-action="leave">LEAVE THE MARKET ▸</button>
    </div>
  </section>`;
}
export function restHtml(run) {
  const heal = Math.round(run.maxHp * 0.3) + (run.relics.some((r) => r.name === 'Moonpool Cup') ? 12 : 0);
  return `<section class="screen rest-screen">${topBar(run)}
    <h2 class="screen-title">♥ MOONPOOL REST — FLOOR ${run.floor}/18</h2>
    <p class="screen-sub">Warm water, quiet light. Heal, or forge one card into its stronger form.</p>
    <div class="choice-row two">
      <button type="button" class="big-choice" data-action="rest-heal"><span class="big-icon">♥</span>
        <b>REST</b><span>Heal ${heal} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + heal)})</span></button>
      <button type="button" class="big-choice" data-action="rest-upgrade"><span class="big-icon">⚒</span>
        <b>FORGE</b><span>Upgrade a card in your deck (${run.deck.filter((c) => c.up).length}/${run.deck.length} upgraded)</span></button>
    </div>
  </section>`;
}
export function eventHtml(run) {
  const e = run.event;
  return `<section class="screen event-screen">${topBar(run)}
    <h2 class="screen-title">? ${esc(e.title.toUpperCase())} — FLOOR ${run.floor}/18</h2>
    <p class="event-text">${esc(e.text)}</p>
    ${e.result ? `<p class="event-result">${esc(e.result)}</p>
      <button type="button" class="wide-btn primary" data-action="leave">DIVE ON ▸</button>`
    : `<div class="choice-row two">
      <button type="button" class="big-choice" data-action="event-a"><b>${esc(e.a.label)}</b><span>${esc(e.a.detail)}</span></button>
      <button type="button" class="big-choice" data-action="event-b"><b>${esc(e.b.label)}</b><span>${esc(e.b.detail)}</span></button>
    </div>`}
  </section>`;
}
export function treasureHtml(run) {
  return `<section class="screen treasure-screen">${topBar(run)}
    <h2 class="screen-title">✦ TREASURE OF THE REEF — FLOOR ${run.floor}/18</h2>
    <p class="screen-sub">A chest of black glass, warm to the touch.</p>
    <div class="choice-row">${run.treasure.map((relic, i) => `<button type="button" class="big-choice relic-choice" data-action="treasure" data-index="${i}">
      <span class="big-icon">✦</span><b>${esc(relic.name)}</b><span>${esc(relic.text)}</span></button>`).join('')}
    </div>
  </section>`;
}
export function deckHtml(run, mode) {
  const title = mode === 'upgrade' ? '⚒ CHOOSE A CARD TO UPGRADE' : mode === 'remove' ? '✂ CHOOSE A CARD TO REMOVE' : `🂡 YOUR DECK — ${run.deck.length} CARDS`;
  const sorted = [...run.deck].sort((a, b) => cardForm(a).name.localeCompare(cardForm(b).name));
  return `<section class="overlay"><div class="overlay-panel">
    <h2 class="screen-title">${title}</h2>
    <div class="deck-grid">${sorted.map((instance) => cardHtml(instance, {
      action: mode === 'upgrade' ? 'upgrade-card' : mode === 'remove' ? 'remove-card' : 'noop',
      playable: mode !== 'upgrade' || !instance.up,
    })).join('')}</div>
    <button type="button" class="wide-btn primary" data-action="close-overlay">CLOSE ▸</button>
  </div></section>`;
}
export function compendiumHtml() {
  const bySuit = (suit) => CARD_POOL.filter((c) => c.suit === suit);
  return `<section class="overlay"><div class="overlay-panel">
    <h2 class="screen-title">◆ COMPENDIUM — 72 CARDS · 36 RELICS · 33 FOES · 18 EVENTS</h2>
    ${['tide', 'ember', 'prism'].map((suit) => `<h3 class="suit-head suit-${suit}">${suitGlyph(suit)} ${suit.toUpperCase()} — 24 cards, each upgradeable</h3>
      <p class="compendium-line">${bySuit(suit).map((c) => `${esc(c.name)} (${c.cost})`).join(' · ')}</p>`).join('')}
    <h3 class="suit-head">✦ RELICS — 36</h3>
    <p class="compendium-line">${RELICS.map((r) => esc(r.name)).join(' · ')}</p>
    <h3 class="suit-head">⚔ FOES — 24 + 6 ELITES + 3 BOSSES</h3>
    <p class="compendium-line">${[...FOES, ...ELITES, ...BOSSES].map((f) => esc(f.name)).join(' · ')}</p>
    <h3 class="suit-head">? EVENTS — 18</h3>
    <p class="compendium-line">${EVENTS.map((e) => esc(e.title)).join(' · ')}</p>
    <button type="button" class="wide-btn primary" data-action="close-overlay">CLOSE ▸</button>
  </div></section>`;
}
export function endHtml(run, won) {
  const s = run.stats;
  return `<section class="screen end-screen">
    <div class="title-kicker">${won ? 'THE LEVIATHAN SHATTERS INTO DAWN' : 'THE REEF KEEPS ANOTHER DIVER'}</div>
    <h1 class="game-title small">${won ? 'RUN <span>COMPLETE</span>' : 'RUN <span>ENDED</span>'}</h1>
    <p class="tagline">${won
      ? 'Eighteen floors, three bosses, one deck that became a weapon of light. The Glass Leviathan is sand and sunrise.'
      : `You fell on floor ${run.floor}/18. The deck you built (${run.deck.length} cards) drifts down, waiting for the next diver.`}</p>
    <div class="content-counts">
      <span>Floor <b>${run.floor}/18</b></span><span>Foes shattered <b>${s.foesSlain}</b></span>
      <span>Cards played <b>${s.cardsPlayed}</b></span><span>Deck <b>${run.deck.length} cards</b></span>
      <span>Relics <b>${run.relics.length}</b></span><span>Gold earned <b>◆ ${s.goldEarned}</b></span>
    </div>
    <button type="button" class="wide-btn primary huge" data-action="restart">↻ NEW RUN — NEW SEED, NEW REEF</button>
  </section>`;
}
