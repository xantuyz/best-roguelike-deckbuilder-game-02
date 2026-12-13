// Boot, input and screen flow. One delegated click handler routes every
// data-action; keyboard mirrors the mouse (1-9 cards, E end turn, D deck,
// M mute). ?shot=cover|map|reward|boss stages deterministic scenes through
// the real run/combat constructors for screenshots.
import { createRng, seedFromText } from './rng.js';
import { HEROES, CARD_BY_ID } from './cards.js';
import { RELICS, POTIONS, EVENTS } from './foes.js';
import { generateMap, findNode } from './mapgen.js';
import {
  newRun, startCombat, playCard, endTurn, usePotion, claimReward,
  gainRelic, randomRelic, makeInstance, pushLog, hasRelic,
} from './engine.js';
import {
  titleHtml, mapHtml, combatHtml, rewardHtml, shopHtml, restHtml,
  eventHtml, treasureHtml, deckHtml, compendiumHtml, endHtml,
} from './render.js';
import { sfx, startMusic } from './audio.js';

const stage = document.getElementById('stage');
const toast = document.getElementById('toast');
let run = null;
let overlay = null; // 'deck' | 'upgrade' | 'remove' | 'compendium'
let best = null;
try { best = JSON.parse(localStorage.getItem('kaleidotite-best') || 'null'); } catch { best = null; }

function saveBest() {
  if (!run) return;
  const entry = { floor: run.floor, foes: run.stats.foesSlain, seed: run.seed };
  if (!best || entry.floor > best.floor) {
    best = entry;
    try { localStorage.setItem('kaleidotite-best', JSON.stringify(best)); } catch { /* private mode */ }
  }
}
function draw() {
  let html;
  if (!run) html = titleHtml(best);
  else if (run.screen === 'map') html = mapHtml(run);
  else if (run.screen === 'combat') html = combatHtml(run);
  else if (run.screen === 'reward') html = rewardHtml(run);
  else if (run.screen === 'shop') html = shopHtml(run);
  else if (run.screen === 'rest') html = restHtml(run);
  else if (run.screen === 'event') html = eventHtml(run);
  else if (run.screen === 'treasure') html = treasureHtml(run);
  else if (run.screen === 'victory') html = endHtml(run, true);
  else html = endHtml(run, false);
  if (overlay === 'compendium') html += compendiumHtml();
  else if (overlay && run) html += deckHtml(run, overlay);
  stage.innerHTML = html;
  if (run) {
    run.floaters = run.floaters.filter((f) => performance.now() - f.born < 3000);
    run.shake = 0;
    if (run.combat) run.combat.foes.forEach((f) => { f.flash = 0; });
  }
}
function beginRun(heroIndex, seed) {
  const rng = createRng(seed);
  run = newRun(HEROES[heroIndex], rng, seed);
  run.map = generateMap(rng);
  overlay = null;
  pushLog(run, `${run.hero.name} dives. Eighteen floors to the Glass Leviathan.`);
  draw();
}
function enterNode(node) {
  run.floor = node.floor;
  run.currentNode = node.id;
  node.done = true;
  run.message = '';
  if (hasRelic(run, 'Firefly Jar')) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
  } else if (node.kind === 'rest') run.screen = 'rest';
  else if (node.kind === 'shop') { makeShop(); run.screen = 'shop'; }
  else if (node.kind === 'event') { makeEvent(); run.screen = 'event'; }
  else if (node.kind === 'treasure') {
    const count = hasRelic(run, 'Sunken Key') ? 2 : 1;
    run.treasure = [];
    for (let i = 0; i < count; i++) {
      const relic = randomRelic(run);
      if (relic && !run.treasure.includes(relic)) run.treasure.push(relic);
    }
    if (!run.treasure.length) { run.gold += 60; run.screen = 'map'; }
    else run.screen = 'treasure';
  }
  saveBest();
  draw();
}
function makeShop() {
  const rng = run.rng;
  const pool = Object.values(CARD_BY_ID).filter((c) => c.suit === run.hero.suit || rng.chance(0.5));
  run.shop = {
    cards: rng.sample(pool, 3).map((card) => ({
      instance: makeInstance(card.id, rng.chance(0.2)),
      price: card.rarity === 'rare' ? 160 : card.rarity === 'uncommon' ? 95 : 55,
      sold: false,
    })),
    relic: randomRelic(run), relicSold: false,
    potion: rng.pick(POTIONS), potionSold: false, removed: false,
  };
}
function shopPrice(base) {
  return Math.round(base * (hasRelic(run, 'Pearl Abacus') ? 0.8 : 1));
}
function makeEvent() {
  const base = run.rng.pick(EVENTS);
  const kinds = run.rng.sample(['gold', 'heal', 'relic', 'card', 'upgrade', 'potion'], 2);
  const describe = {
    gold: ['Take the gold', 'Gain ◆ 70 gold.'],
    heal: ['Drink the light', 'Heal 16 HP.'],
    relic: ['Claim the relic', 'Gain a random relic.'],
    card: ['Learn the card', 'Add a rare card to your deck.'],
    upgrade: ['Forge in the deep', 'Upgrade a random card.'],
    potion: ['Bottle the glow', 'Gain a random potion.'],
  };
  run.event = {
    ...base, result: null,
    a: { kind: kinds[0], label: describe[kinds[0]][0], detail: describe[kinds[0]][1] },
    b: { kind: kinds[1], label: describe[kinds[1]][0], detail: describe[kinds[1]][1] },
  };
}
function resolveEvent(choice) {
  const e = run.event;
  if (choice.kind === 'gold') { run.gold += 70; e.result = '◆ 70 gold, cold and bright.'; }
  if (choice.kind === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 16); e.result = 'Warmth spreads. +16 HP.'; }
  if (choice.kind === 'relic') {
    const relic = randomRelic(run);
    if (relic) { gainRelic(run, relic); e.result = `Relic gained: ${relic.name} — ${relic.text}`; }
    else { run.gold += 80; e.result = 'No relic remains — ◆ 80 gold instead.'; }
  }
  if (choice.kind === 'card') {
    const rares = Object.values(CARD_BY_ID).filter((c) => c.rarity === 'rare');
    const card = run.rng.pick(rares);
    run.deck.push(makeInstance(card.id));
    e.result = `${card.name} joins your deck (${run.deck.length} cards).`;
  }
  if (choice.kind === 'upgrade') {
    const plain = run.deck.filter((c) => !c.up);
    if (plain.length) {
      const target = run.rng.pick(plain);
      target.up = true;
      e.result = `${CARD_BY_ID[target.id].name} is reforged into its stronger form.`;
    } else { run.gold += 50; e.result = 'Every card already shines — ◆ 50 gold.'; }
  }
  if (choice.kind === 'potion') {
    if (run.potions.length < 3) {
      const potion = run.rng.pick(POTIONS);
      run.potions.push({ ...potion });
      e.result = `${potion.name} bottled.`;
    } else { run.gold += 40; e.result = 'Your belt is full — ◆ 40 gold instead.'; }
  }
  sfx.coin();
}
function tryPlay(instanceUid, targetKey) {
  const before = run.combat ? run.combat.foes.filter((f) => f.alive).length : 0;
  if (playCard(run, instanceUid, targetKey)) {
    const after = run.combat.foes.filter((f) => f.alive).length;
    if (after < before) sfx.win(); else sfx.card();
    setTimeout(sfx.hit, 60);
  } else if (run.message) {
    toast.textContent = run.message;
    setTimeout(() => { toast.textContent = ''; }, 1600);
  }
  draw();
}
stage.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  startMusic();
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  const index = Number(button.dataset.index);
  if (action === 'hero') { sfx.click(); beginRun(index, (Date.now() % 100000000) + index * 7919); return; }
  if (action === 'restart') { run = null; overlay = null; draw(); return; }
  if (!run) return;
  if (action === 'mute') { toast.textContent = sfx.toggleMute() ? 'Sound off' : 'Sound on'; setTimeout(() => { toast.textContent = ''; }, 1200); return; }
  if (action === 'deck') { overlay = 'deck'; draw(); return; }
  if (action === 'compendium') { overlay = 'compendium'; draw(); return; }
  if (action === 'close-overlay') { overlay = null; draw(); return; }
  if (action === 'noop') return;
  if (action === 'node') {
    const node = findNode(run.map, button.dataset.id);
    if (node && !node.done) { sfx.click(); enterNode(node); }
    return;
  }
  if (action === 'card') {
    const uidValue = Number(button.dataset.uid);
    const instance = run.combat.hand.find((c) => c.uid === uidValue);
    if (!instance) return;
    const card = CARD_BY_ID[instance.id];
    if (card.target === 'enemy' && run.combat.foes.filter((f) => f.alive).length > 1) {
      run.selectedCard = run.selectedCard === uidValue ? null : uidValue;
      draw();
    } else tryPlay(uidValue, null);
    return;
  }
  if (action === 'foe') {
    if (run.selectedCard) tryPlay(run.selectedCard, button.dataset.id);
    return;
  }
  if (action === 'end-turn') {
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) sfx.hurt(); else sfx.block();
    if (run.screen === 'defeat' || run.screen === 'victory') { saveBest(); sfx.lose(); }
    draw();
    return;
  }
  if (action === 'potion') { if (usePotion(run, index)) sfx.heal(); draw(); return; }
  if (action === 'reward-card') { claimReward(run, index); sfx.coin(); draw(); return; }
  if (action === 'reward-skip') { claimReward(run, -1); draw(); return; }
  if (action === 'leave') { run.screen = 'map'; draw(); return; }
  if (action === 'shop-card') {
    const item = run.shop.cards[index];
    const price = shopPrice(item.price);
    if (!item.sold && run.gold >= price) {
      run.gold -= price; item.sold = true;
      run.deck.push(item.instance);
      sfx.coin();
    }
    draw(); return;
  }
  if (action === 'shop-relic') {
    const price = shopPrice(150);
    if (!run.shop.relicSold && run.shop.relic && run.gold >= price) {
      run.gold -= price; run.shop.relicSold = true;
      gainRelic(run, run.shop.relic); sfx.coin();
    }
    draw(); return;
  }
  if (action === 'shop-potion') {
    const price = shopPrice(50);
    if (!run.shop.potionSold && run.gold >= price && run.potions.length < 3) {
      run.gold -= price; run.shop.potionSold = true;
      run.potions.push({ ...run.shop.potion }); sfx.coin();
    }
    draw(); return;
  }
  if (action === 'shop-remove') { overlay = 'remove'; draw(); return; }
  if (action === 'remove-card') {
    const price = shopPrice(75);
    const uidValue = Number(button.dataset.uid);
    if (run.gold >= price && run.deck.length > 5) {
      run.gold -= price;
      run.deck = run.deck.filter((c) => c.uid !== uidValue);
      if (run.shop) run.shop.removed = true;
      overlay = null; sfx.coin();
    }
    draw(); return;
  }
  if (action === 'rest-heal') {
    const heal = Math.round(run.maxHp * 0.3) + (hasRelic(run, 'Moonpool Cup') ? 12 : 0);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    run.screen = 'map'; sfx.heal(); draw(); return;
  }
  if (action === 'rest-upgrade') { overlay = 'upgrade'; draw(); return; }
  if (action === 'upgrade-card') {
    const uidValue = Number(button.dataset.uid);
    const target = run.deck.find((c) => c.uid === uidValue);
    if (target && !target.up) {
      target.up = true;
      if (hasRelic(run, 'Forge Anvil')) run.hp = Math.min(run.maxHp, run.hp + 5);
      overlay = null;
      run.screen = 'map';
      sfx.heal();
    }
    draw(); return;
  }
  if (action === 'event-a') { resolveEvent(run.event.a); draw(); return; }
  if (action === 'event-b') { resolveEvent(run.event.b); draw(); return; }
  if (action === 'treasure') {
    gainRelic(run, run.treasure[index]);
    run.treasure = null;
    run.screen = 'map'; sfx.coin(); draw(); return;
  }
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') { sfx.toggleMute(); return; }
  if (!run) return;
  if (event.key === 'd' || event.key === 'D') { overlay = overlay === 'deck' ? null : 'deck'; draw(); return; }
  if (run.screen !== 'combat') return;
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    endTurn(run);
    draw();
    return;
  }
  const n = Number(event.key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) {
    const instance = run.combat.hand[n - 1];
    const card = CARD_BY_ID[instance.id];
    if (card.target === 'enemy' && run.combat.foes.filter((f) => f.alive).length > 1) {
      run.selectedCard = instance.uid;
      draw();
    } else tryPlay(instance.uid, null);
  }
});
// ---- Screenshot staging: real constructors, deterministic seeds ----
function stageCover() {
  beginRun(0, 20261213);
  run.floor = 9; run.hp = 54; run.maxHp = 72; run.gold = 187;
  run.deck = ['tide-0', 'tide-2', 'tide-3', 'tide-5', 'tide-7', 'tide-9', 'tide-13', 'tide-15',
    'ember-6', 'ember-8', 'prism-2', 'prism-6', 'tide-10', 'tide-16', 'ember-12', 'prism-12',
    'tide-19', 'prism-5'].map((id, i) => makeInstance(id, i % 5 === 0));
  run.relics = [RELICS[0], RELICS[3], RELICS[8], RELICS[17]];
  run.potions = [{ ...POTIONS[0] }, { ...POTIONS[2] }];
  startCombat(run, 'fight');
  const c = run.combat;
  c.foes = [
    { key: 'foe-0', name: 'Obsidian Ray', kind: 'ray', cycle: [{ k: 'multi', n: 6, hits: 2 }, { k: 'attack', n: 13 }], step: 0, hp: 31, maxHp: 44, block: 0, strength: 0, scorch: 3, vulnerable: 1, weak: 0, alive: true, flash: 0 },
    { key: 'foe-1', name: 'Cinder Witch', kind: 'witch', cycle: [{ k: 'attack', n: 12 }, { k: 'debuff', s: 'vulnerable', n: 2 }], step: 0, hp: 38, maxHp: 42, block: 6, strength: 1, scorch: 0, vulnerable: 0, weak: 0, alive: true, flash: 0 },
  ];
  c.hand = ['tide-19', 'tide-7', 'prism-10', 'ember-6', 'tide-16'].map((id, i) => makeInstance(id, i === 0));
  c.drawPile = Array.from({ length: 9 }, (_, i) => makeInstance(run.deck[i % run.deck.length].id));
  c.discard = Array.from({ length: 6 }, (_, i) => makeInstance(run.deck[(i + 4) % run.deck.length].id));
  c.energy = 3; c.maxEnergy = 3; c.block = 11; c.chain = 3; c.turn = 3; c.strength = 1;
  run.selectedCard = c.hand[0].uid;
  run.floaters = [{ text: '-14', target: 'foe-0', tone: 'hurt', born: performance.now() }];
  run.log = ['Played Whirlpool Waltz. Chain 3 — attacks +2.', 'Cinder Witch braces behind 6 Block.', 'Obsidian Ray is Scorched and Vulnerable.'];
  draw();
}
function stageMap() {
  beginRun(2, 777001);
  run.floor = 8; run.hp = 47; run.gold = 203;
  run.deck = [...run.deck, ...['prism-12', 'prism-16', 'tide-15', 'ember-18', 'prism-5', 'prism-19'].map((id) => makeInstance(id))];
  run.relics = [RELICS[5], RELICS[13], RELICS[20]];
  let node = run.map[0][1] || run.map[0][0];
  for (let f = 0; f < 8; f++) {
    node.done = true;
    run.currentNode = node.id;
    const options = node.next.map((id) => findNode(run.map, id)).filter(Boolean);
    node = options.sort((a, b) => b.next.length - a.next.length)[0] || node;
  }
  run.screen = 'map';
  draw();
}
function stageReward() {
  beginRun(1, 424242);
  run.floor = 12; run.hp = 61; run.maxHp = 84; run.gold = 264;
  run.deck = [...run.deck, ...['ember-6', 'ember-9', 'ember-12', 'tide-15', 'prism-10', 'ember-17', 'ember-13'].map((id, i) => makeInstance(id, i === 2))];
  run.relics = [RELICS[2], RELICS[6], RELICS[9], RELICS[21], RELICS[27]];
  run.reward = {
    gold: 90, boss: true,
    choices: [makeInstance('ember-23'), makeInstance('tide-17', true), makeInstance('prism-23')],
    relic: RELICS[31], potion: POTIONS[6],
  };
  run.screen = 'reward';
  draw();
}
function stageBoss() {
  beginRun(2, 909090);
  run.floor = 18; run.hp = 31; run.maxHp = 64; run.gold = 312;
  run.deck = [...run.deck, ...['prism-12', 'prism-16', 'prism-18', 'tide-23', 'ember-23', 'prism-22', 'tide-17', 'ember-12', 'prism-13', 'tide-20'].map((id, i) => makeInstance(id, i % 3 === 0))];
  run.relics = [RELICS[5], RELICS[8], RELICS[17], RELICS[24], RELICS[28], RELICS[31]];
  run.potions = [{ ...POTIONS[0] }, { ...POTIONS[5] }, { ...POTIONS[2] }];
  startCombat(run, 'boss');
  const c = run.combat;
  c.foes[0].hp = 138; c.foes[0].maxHp = 195; c.foes[0].step = 0; c.foes[0].scorch = 6; c.foes[0].vulnerable = 2;
  c.hand = ['prism-23', 'prism-12', 'tide-23', 'prism-20', 'ember-18'].map((id, i) => makeInstance(id, i === 0));
  c.drawPile = Array.from({ length: 11 }, (_, i) => makeInstance(run.deck[i % run.deck.length].id));
  c.discard = Array.from({ length: 8 }, (_, i) => makeInstance(run.deck[(i + 6) % run.deck.length].id));
  c.energy = 4; c.maxEnergy = 4; c.block = 14; c.chain = 5; c.turn = 6; c.strength = 2; c.dexterity = 1;
  run.floaters = [{ text: '-22', target: 'foe-0', tone: 'hurt', born: performance.now() }];
  run.log = ['CHAIN ×5 — attacks +3. The Leviathan cracks.', 'THE GLASS LEVIATHAN gathers a 24-damage strike.', 'Scorch 6 and Vulnerable 2 eat at the glass.'];
  draw();
}
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'cover') stageCover();
else if (shot === 'map') stageMap();
else if (shot === 'reward') stageReward();
else if (shot === 'boss') stageBoss();
else if (params.get('seed')) beginRun(0, seedFromText(params.get('seed')));
else draw();
requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
