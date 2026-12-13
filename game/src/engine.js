// Combat and run rules, kept free of the DOM: render.js draws the state
// this module mutates, and the shot staging in main.js drives the same
// functions a player does.
import { CARD_BY_ID, cardForm, rewardChoices } from './cards.js';
import { foesForFloor, RELICS, POTIONS } from './foes.js';

let uid = 1;
export function makeInstance(id, up = false) { return { uid: uid++, id, up }; }
export function newRun(hero, rng, seed) {
  return {
    screen: 'map', hero, seed, rng,
    hp: hero.hp, maxHp: hero.hp, gold: 99, floor: 0,
    deck: hero.starter.map((id) => makeInstance(id)),
    relics: [], potions: [{ ...POTIONS[0] }], currentNode: null,
    map: null, combat: null, reward: null, shop: null, event: null,
    stats: { cardsPlayed: 0, foesSlain: 0, turns: 0, goldEarned: 0 },
    log: [], selectedCard: null, floaters: [], shake: 0, message: '',
    revived: false,
  };
}
export function hasRelic(run, name) { return run.relics.some((r) => r.name === name); }
export function startCombat(run, kind) {
  const floor = run.floor;
  const templates = foesForFloor(run.rng, floor, kind);
  const scale = 1 + (floor - 1) * 0.028;
  const foes = templates.map((t, i) => ({
    key: `foe-${i}`, name: t.name, kind: t.kind, cycle: t.cycle, step: run.rng.int(0, t.cycle.length - 1),
    hp: Math.round(t.hp * scale), maxHp: Math.round(t.hp * scale), block: 0,
    strength: 0, scorch: 0, vulnerable: 0, weak: 0, alive: true, flash: 0,
  }));
  if (kind === 'boss' && hasRelic(run, 'Leviathan Tooth')) foes.forEach((f) => { f.vulnerable = 3; });
  const combat = {
    kind, foes, turn: 1, energy: run.hero.energy, maxEnergy: run.hero.energy,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [], block: 0, chain: 0, chainPaid: false,
    strength: kind === 'boss' && hasRelic(run, 'Kiln Gloves') ? 1 : 0,
    dexterity: 0, thorns: hasRelic(run, 'Cinder Crown') ? 2 : 0,
    regen: 0, plated: hasRelic(run, 'Barnacle Charm') ? 2 : 0,
    vulnerable: 0, weak: 0, scorch: 0, over: false, won: false,
  };
  if (hasRelic(run, 'Brass Compass')) combat.block += 6;
  if (hasRelic(run, 'Wick of Dawn')) combat.energy += 1;
  run.combat = combat;
  run.screen = 'combat';
  drawCards(run, 5 + (hasRelic(run, 'Tide Pearl') ? 1 : 0));
  pushLog(run, `${templates.map((t) => t.name).join(' and ')} ${templates.length > 1 ? 'block' : 'blocks'} the way.`);
}
export function pushLog(run, text) {
  run.log.unshift(text);
  run.log = run.log.slice(0, 6);
}
export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      pushLog(run, 'Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}
function hurtFoe(run, foe, raw, source) {
  if (!foe.alive) return 0;
  let dmg = raw;
  if (foe.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  foe.flash = 1;
  run.floaters.push({ text: blocked && !dealt ? 'BLOCKED' : `-${dealt}`, target: foe.key, tone: 'hurt', born: performance.now() });
  if (foe.hp <= 0) {
    foe.hp = 0; foe.alive = false;
    run.stats.foesSlain += 1;
    pushLog(run, `${foe.name} shatters into bright sand.`);
    run.floaters.push({ text: 'SHATTERED', target: foe.key, tone: 'kill', born: performance.now() });
  }
  return dealt;
}
function hurtHero(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  if (hasRelic(run, 'Foam Pillow')) dmg = Math.max(0, dmg - 1);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  run.shake = dealt > 0 ? 1 : 0.4;
  run.floaters.push({ text: blocked && !dealt ? 'BLOCKED' : `-${dealt}`, target: 'hero', tone: 'heroHurt', born: performance.now() });
  if (run.hp <= 0) {
    if (hasRelic(run, 'Phoenix Feather') && !run.revived) {
      run.revived = true;
      run.hp = Math.round(run.maxHp * 0.3);
      pushLog(run, 'The Phoenix Feather burns — you rise at 30% HP.');
    } else {
      run.hp = 0;
      c.over = true; c.won = false;
      run.screen = 'defeat';
    }
  }
  return dealt;
}
export function playCard(run, instanceUid, targetKey) {
  const c = run.combat;
  if (!c || c.over) return false;
  const index = c.hand.findIndex((card) => card.uid === instanceUid);
  if (index < 0) return false;
  const instance = c.hand[index];
  const card = cardForm(instance);
  const freeFirst = hasRelic(run, 'Glass Slippers') && run.stats.cardsPlayed === 0;
  const cost = freeFirst ? 0 : card.cost;
  if (cost > c.energy) { run.message = 'Not enough Energy.'; return false; }
  let targets = [];
  if (card.target === 'enemy') {
    const foe = c.foes.find((f) => f.key === targetKey && f.alive) || c.foes.find((f) => f.alive);
    if (!foe) return false;
    targets = [foe];
  } else if (card.target === 'all') targets = c.foes.filter((f) => f.alive);
  c.energy -= cost;
  c.hand.splice(index, 1);
  run.stats.cardsPlayed += 1;
  const fx = card.fx;
  const chainBonus = c.chain >= 5 ? 3 : c.chain >= 3 ? 2 : 0;
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const foe of targets) {
      for (let h = 0; h < hits; h++) {
        let dmg = fx.dmg + c.strength + chainBonus;
        if (hasRelic(run, 'Obsidian Ring')) dmg += 1;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtFoe(run, foe, Math.max(0, dmg), card.name);
      }
    }
  }
  const statusBonus = 0;
  for (const foe of targets) {
    if (fx.scorch) foe.scorch += fx.scorch + (hasRelic(run, 'Ember Locket') ? 1 : 0);
    if (fx.vulnerable) foe.vulnerable += fx.vulnerable + (hasRelic(run, 'Mirror Shard') ? 1 : 0);
    if (fx.weak) foe.weak += fx.weak + (hasRelic(run, 'Mothwing Fan') ? 1 : 0);
  }
  if (fx.block) c.block += fx.block + c.dexterity;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.strength) c.strength += fx.strength;
  if (fx.dexterity) c.dexterity += fx.dexterity;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.plated) c.plated += fx.plated;
  if (fx.scorchSelf) c.scorch += fx.scorchSelf;
  if (fx.chain) c.chain += fx.chain;
  else c.chain += 1;
  if (c.chain >= 5 && hasRelic(run, 'Glass Harp') && !c.chainPaid) { c.energy += 1; c.chainPaid = true; }
  if (fx.draw) drawCards(run, fx.draw);
  if (card.type === 'Power') {
    c.exhaust.push(instance);
    if (hasRelic(run, 'Salt Prayer')) run.hp = Math.min(run.maxHp, run.hp + 1);
  } else c.discard.push(instance);
  if (run.stats.cardsPlayed % 10 === 0 && hasRelic(run, 'Wave Ledger')) drawCards(run, 2);
  pushLog(run, `Played ${card.name}${targets.length && card.target === 'enemy' ? ` on ${targets[0].name}` : ''}. Chain ${c.chain}.`);
  run.selectedCard = null;
  checkCombatEnd(run);
  return true;
}
export function usePotion(run, index) {
  const c = run.combat;
  const potion = run.potions[index];
  if (!c || !potion || c.over) return false;
  const strong = hasRelic(run, 'Brine Flask') ? 1.5 : 1;
  const n = (base) => Math.round(base * strong);
  if (potion.id === 'potion-0') c.foes.filter((f) => f.alive).forEach((f) => hurtFoe(run, f, n(14), potion.name));
  if (potion.id === 'potion-1') drawCards(run, n(3));
  if (potion.id === 'potion-2') c.energy += n(2);
  if (potion.id === 'potion-3') c.block += n(16);
  if (potion.id === 'potion-4') c.foes.forEach((f) => { f.weak += n(3); });
  if (potion.id === 'potion-5') run.hp = Math.min(run.maxHp, run.hp + n(14));
  if (potion.id === 'potion-6') { c.strength += n(2); c.dexterity += n(2); }
  if (potion.id === 'potion-7') c.foes.forEach((f) => { f.vulnerable += n(3); });
  run.potions.splice(index, 1);
  pushLog(run, `Drank ${potion.name}.`);
  checkCombatEnd(run);
  return true;
}
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (c.energy > 0 && hasRelic(run, 'Anchor Token')) c.block += 8;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const foe of c.foes) {
    if (!foe.alive || run.hp <= 0) continue;
    if (foe.scorch > 0) {
      hurtFoe(run, foe, foe.scorch, 'Scorch');
      foe.scorch = Math.max(0, foe.scorch - 1);
      if (!foe.alive) continue;
    }
    const intent = foe.cycle[foe.step % foe.cycle.length];
    foe.step += 1;
    if (intent.k === 'attack' || intent.k === 'multi') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = intent.n + foe.strength;
        if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtHero(run, Math.max(0, dmg));
        if (c.thorns > 0 && foe.alive) hurtFoe(run, foe, c.thorns, 'Thorns');
        if (run.hp <= 0) break;
      }
      pushLog(run, `${foe.name} strikes for ${intent.n + foe.strength}${hits > 1 ? ` × ${hits}` : ''}.`);
    } else if (intent.k === 'block') {
      foe.block += intent.n;
      pushLog(run, `${foe.name} braces behind ${intent.n} Block.`);
    } else if (intent.k === 'buff') {
      foe.strength += intent.n;
      pushLog(run, `${foe.name} grows stronger (+${intent.n} Strength).`);
    } else if (intent.s === 'weak') {
      c.weak += intent.n;
      pushLog(run, `${foe.name} dims your light: ${intent.n} Weak.`);
    } else {
      c.vulnerable += intent.n;
      pushLog(run, `${foe.name} cracks your guard: ${intent.n} Vulnerable.`);
    }
    foe.vulnerable = Math.max(0, foe.vulnerable - 1);
    foe.weak = Math.max(0, foe.weak - 1);
    foe.block = 0;
  }
  if (checkCombatEnd(run)) return;
  if (run.hp <= 0) return;
  c.turn += 1;
  run.stats.turns += 1;
  const keepBlock = hasRelic(run, 'Prism Heart') && c.turn % 2 === 0;
  if (!keepBlock) c.block = 0;
  c.block += c.plated;
  if (c.regen) run.hp = Math.min(run.maxHp, run.hp + c.regen);
  if (c.scorch > 0) { hurtHero(run, c.scorch); c.scorch = Math.max(0, c.scorch - 1); }
  c.vulnerable = Math.max(0, c.vulnerable - 1);
  c.weak = Math.max(0, c.weak - 1);
  c.chain = 0; c.chainPaid = false;
  c.energy = c.maxEnergy + (hasRelic(run, 'Tidal Crown') && c.turn % 3 === 0 ? 1 : 0);
  drawCards(run, 5);
}
export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return Boolean(c && c.over);
  if (c.foes.every((f) => !f.alive)) {
    c.over = true; c.won = true;
    const base = c.kind === 'boss' ? 90 : c.kind === 'elite' ? 55 : run.rng.int(16, 28);
    const gold = Math.round(base * (hasRelic(run, 'Prism Coin') ? 1.25 : 1));
    run.gold += gold;
    run.stats.goldEarned += gold;
    if (c.kind === 'elite' && hasRelic(run, 'Salt Crown')) run.hp = Math.min(run.maxHp, run.hp + 4);
    if (c.kind === 'boss') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    const extra = hasRelic(run, 'Kaleido Lens') ? 1 : 0;
    const choices = rewardChoices(run.rng, run.hero.suit, run.floor);
    if (extra) choices.push(rewardChoices(run.rng, run.hero.suit, run.floor)[0]);
    const relicChoice = (c.kind === 'elite' || c.kind === 'boss')
      ? run.rng.pick(RELICS.filter((r) => !run.relics.some((owned) => owned.id === r.id))) : null;
    const potion = run.rng.chance(0.4) && run.potions.length < 3 ? run.rng.pick(POTIONS) : null;
    run.reward = { gold, choices, relic: relicChoice, potion, boss: c.kind === 'boss' };
    run.screen = run.floor >= 18 ? 'victory' : 'reward';
    return true;
  }
  return false;
}
export function claimReward(run, choiceIndex) {
  if (!run.reward) return;
  if (choiceIndex >= 0) {
    const choice = run.reward.choices[choiceIndex];
    run.deck.push(makeInstance(choice.id, choice.up));
    pushLog(run, `Added ${CARD_BY_ID[choice.id].name} to the deck (${run.deck.length} cards).`);
  }
  if (run.reward.relic) gainRelic(run, run.reward.relic);
  if (run.reward.potion && run.potions.length < 3) run.potions.push({ ...run.reward.potion });
  run.reward = null;
  run.combat = null;
  run.screen = 'map';
}
export function gainRelic(run, relic) {
  if (!relic || run.relics.some((r) => r.id === relic.id)) return;
  run.relics.push(relic);
  if (relic.name === 'Coral Heart') { run.maxHp += 10; run.hp += 10; }
  if (relic.name === 'Storm Bottle' && run.potions.length < 3) run.potions.push({ ...POTIONS[0] });
  pushLog(run, `Relic gained: ${relic.name}.`);
}
export function randomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.some((owned) => owned.id === r.id));
  return pool.length ? run.rng.pick(pool) : null;
}
