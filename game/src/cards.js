// The card pool: 72 cards in three suits (Tide, Ember, Prism), each with an
// upgraded form, for 144 playable forms. Effects use one shared vocabulary
// that combat.js resolves: dmg, hits, block, draw, energy, heal, scorch,
// vulnerable, weak, strength, dexterity, thorns, regen, plated, chain.
const TIDE_NAMES = [
  'Breaker Jab', 'Undertow', 'Foam Shield', 'Riptide Cut', 'Salt Spray',
  'Second Current', 'Moonpool', 'Wave Shepherd', 'Drown the Bell', 'Kelpsnare',
  'Tidal Memory', 'Glasswater Guard', 'Surge Step', 'Whirlpool Waltz',
  'Brine Blessing', 'Crash Course', 'Ebb and Answer', 'Storm Drain',
  'Pearl Diver', 'The Long Swell', 'Mistral Veil', 'Anchor Drop',
  'Song of Returning', 'Leviathan Wake',
];
const EMBER_NAMES = [
  'Coal Kiss', 'Kiln Guard', 'Cinder Toss', 'Forge Breath', 'Ashen Veil',
  'Spark Harvest', 'Burning Question', 'Slag Hammer', 'Ember Waltz',
  'Furnace Heart', 'Soot Snare', 'Glassblower', 'Wildfire Letter',
  'Coal Seam', 'Phoenix Ledger', 'Brand of Dawn', 'Smolder', 'Crucible',
  'Firefly Swarm', 'The Red Hour', 'Obsidian Edge', 'Heart of the Kiln',
  'Starfall Brand', 'World on Fire',
];
const PRISM_NAMES = [
  'Facet Strike', 'Mirror Guard', 'Light Trap', 'Shard Volley', 'Bent Rainbow',
  'Crystal Skin', 'Refraction', 'Kaleido Step', 'Prism Prison', 'Suncatcher',
  'Spectrum Guard', 'Glass Garden', 'Sevenfold Cut', 'Aurora Veil',
  'Diamond Patience', 'Lightning in Amber', 'The Ninth Colour', 'Mirror Maze',
  'Stained Glass Saint', 'Perfect Angle', 'Corona', 'Gemcutter',
  'Cathedral of Light', 'Dawn, Refracted',
];
// Effect recipes per slot: [cost, type, target, effects, rarity]
const TIDE_RECIPES = [
  [1, 'Attack', 'enemy', { dmg: 7 }, 'common'],
  [1, 'Skill', 'enemy', { weak: 2, draw: 1 }, 'common'],
  [1, 'Skill', 'self', { block: 8 }, 'common'],
  [1, 'Attack', 'enemy', { dmg: 5, draw: 1 }, 'common'],
  [0, 'Attack', 'enemy', { dmg: 4 }, 'common'],
  [1, 'Skill', 'self', { draw: 2 }, 'common'],
  [1, 'Skill', 'self', { block: 5, heal: 3 }, 'common'],
  [2, 'Attack', 'all', { dmg: 7 }, 'uncommon'],
  [2, 'Attack', 'enemy', { dmg: 11, vulnerable: 1 }, 'uncommon'],
  [1, 'Skill', 'enemy', { weak: 2, vulnerable: 1 }, 'uncommon'],
  [1, 'Power', 'self', { regen: 2 }, 'uncommon'],
  [2, 'Skill', 'self', { block: 13, draw: 1 }, 'uncommon'],
  [0, 'Skill', 'self', { energy: 1 }, 'uncommon'],
  [2, 'Attack', 'enemy', { dmg: 4, hits: 3 }, 'uncommon'],
  [1, 'Skill', 'self', { block: 6, chain: 2 }, 'uncommon'],
  [2, 'Attack', 'enemy', { dmg: 9, draw: 2 }, 'rare'],
  [1, 'Skill', 'self', { energy: 1, draw: 1 }, 'rare'],
  [3, 'Attack', 'all', { dmg: 12, weak: 1 }, 'rare'],
  [1, 'Skill', 'self', { heal: 6, draw: 1 }, 'rare'],
  [3, 'Attack', 'enemy', { dmg: 18, vulnerable: 2 }, 'rare'],
  [2, 'Power', 'self', { dexterity: 2 }, 'rare'],
  [2, 'Attack', 'enemy', { dmg: 13, chain: 2 }, 'rare'],
  [1, 'Power', 'self', { strength: 1, draw: 1 }, 'rare'],
  [3, 'Attack', 'all', { dmg: 10, hits: 2 }, 'rare'],
];
const EMBER_RECIPES = [
  [1, 'Attack', 'enemy', { dmg: 6, scorch: 2 }, 'common'],
  [1, 'Skill', 'self', { block: 7, thorns: 2 }, 'common'],
  [0, 'Attack', 'enemy', { dmg: 3, scorch: 1 }, 'common'],
  [1, 'Attack', 'enemy', { dmg: 8 }, 'common'],
  [1, 'Skill', 'self', { block: 6, chain: 1 }, 'common'],
  [1, 'Skill', 'self', { energy: 1, scorchSelf: 1 }, 'common'],
  [2, 'Attack', 'enemy', { dmg: 9, scorch: 3 }, 'uncommon'],
  [2, 'Attack', 'enemy', { dmg: 14 }, 'uncommon'],
  [1, 'Attack', 'all', { dmg: 4, scorch: 1 }, 'uncommon'],
  [2, 'Power', 'self', { strength: 2 }, 'uncommon'],
  [1, 'Skill', 'enemy', { vulnerable: 2 }, 'uncommon'],
  [1, 'Skill', 'self', { block: 9 }, 'common'],
  [2, 'Attack', 'all', { dmg: 8, scorch: 2 }, 'rare'],
  [1, 'Power', 'self', { thorns: 3 }, 'uncommon'],
  [2, 'Skill', 'self', { heal: 5, strength: 1 }, 'rare'],
  [1, 'Attack', 'enemy', { dmg: 5, hits: 2 }, 'uncommon'],
  [1, 'Skill', 'enemy', { scorch: 5 }, 'uncommon'],
  [3, 'Attack', 'enemy', { dmg: 20, scorch: 4 }, 'rare'],
  [2, 'Attack', 'all', { dmg: 3, hits: 3 }, 'rare'],
  [2, 'Power', 'self', { strength: 2, regen: 1 }, 'rare'],
  [2, 'Attack', 'enemy', { dmg: 12, vulnerable: 2 }, 'rare'],
  [3, 'Power', 'self', { strength: 3, thorns: 2 }, 'rare'],
  [1, 'Attack', 'enemy', { dmg: 7, chain: 2 }, 'rare'],
  [3, 'Attack', 'all', { dmg: 14, scorch: 5 }, 'rare'],
];
const PRISM_RECIPES = [
  [1, 'Attack', 'enemy', { dmg: 6, chain: 1 }, 'common'],
  [1, 'Skill', 'self', { block: 8 }, 'common'],
  [1, 'Skill', 'enemy', { vulnerable: 1, weak: 1 }, 'common'],
  [1, 'Attack', 'all', { dmg: 4 }, 'common'],
  [0, 'Skill', 'self', { block: 4, draw: 1 }, 'common'],
  [2, 'Power', 'self', { plated: 3 }, 'uncommon'],
  [1, 'Attack', 'enemy', { dmg: 5, block: 4 }, 'common'],
  [0, 'Skill', 'self', { chain: 2, draw: 1 }, 'uncommon'],
  [2, 'Skill', 'enemy', { weak: 3, vulnerable: 1 }, 'uncommon'],
  [1, 'Skill', 'self', { energy: 1, block: 3 }, 'uncommon'],
  [2, 'Skill', 'self', { block: 15 }, 'uncommon'],
  [1, 'Power', 'self', { regen: 1, thorns: 1 }, 'uncommon'],
  [2, 'Attack', 'enemy', { dmg: 3, hits: 4 }, 'rare'],
  [2, 'Skill', 'self', { block: 10, dexterity: 1 }, 'rare'],
  [1, 'Power', 'self', { plated: 2, block: 4 }, 'rare'],
  [2, 'Attack', 'all', { dmg: 9, vulnerable: 1 }, 'rare'],
  [3, 'Attack', 'enemy', { dmg: 16, chain: 3 }, 'rare'],
  [2, 'Skill', 'self', { draw: 3 }, 'rare'],
  [2, 'Power', 'self', { strength: 1, dexterity: 1, regen: 1 }, 'rare'],
  [1, 'Attack', 'enemy', { dmg: 8, draw: 1, chain: 1 }, 'rare'],
  [3, 'Skill', 'self', { block: 20, heal: 4 }, 'rare'],
  [1, 'Skill', 'self', { heal: 4, chain: 2 }, 'uncommon'],
  [3, 'Power', 'self', { plated: 4, thorns: 3 }, 'rare'],
  [3, 'Attack', 'all', { dmg: 11, chain: 2, draw: 1 }, 'rare'],
];
function describeFx(fx, target) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits ? ` × ${fx.hits}` : ''} damage${target === 'all' ? ' to ALL foes' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.scorch) parts.push(`Apply ${fx.scorch} Scorch.`);
  if (fx.vulnerable) parts.push(`Apply ${fx.vulnerable} Vulnerable.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak.`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal}.`);
  if (fx.strength) parts.push(`Gain ${fx.strength} Strength.`);
  if (fx.dexterity) parts.push(`Gain ${fx.dexterity} Dexterity.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regen.`);
  if (fx.plated) parts.push(`Gain ${fx.plated} Plated.`);
  if (fx.chain) parts.push(`+${fx.chain} Chain.`);
  if (fx.scorchSelf) parts.push(`Take ${fx.scorchSelf} Scorch.`);
  return parts.join(' ');
}
function upgradeFx(fx) {
  const up = { ...fx };
  if (up.dmg) up.dmg += up.hits ? 2 : 3;
  if (up.block) up.block += 3;
  if (up.scorch) up.scorch += 2;
  if (up.heal) up.heal += 3;
  if (up.draw && !up.dmg) up.draw += 1;
  if (up.strength) up.strength += 1;
  if (up.dexterity) up.dexterity += 1;
  if (up.thorns) up.thorns += 1;
  if (up.regen) up.regen += 1;
  if (up.plated) up.plated += 1;
  if (up.chain) up.chain += 1;
  if (up.vulnerable) up.vulnerable += 1;
  if (up.weak) up.weak += 1;
  return up;
}
function buildSuit(suit, names, recipes) {
  return names.map((name, i) => {
    const [cost, type, target, fx, rarity] = recipes[i];
    const upFx = upgradeFx(fx);
    return {
      id: `${suit}-${i}`, name, suit, cost, type, target, fx, rarity,
      text: describeFx(fx, target),
      up: { name: `${name}+`, cost: Math.max(0, cost - (rarity === 'rare' && cost >= 3 ? 1 : 0)), fx: upFx, text: describeFx(upFx, target) },
    };
  });
}
export const CARD_POOL = [
  ...buildSuit('tide', TIDE_NAMES, TIDE_RECIPES),
  ...buildSuit('ember', EMBER_NAMES, EMBER_RECIPES),
  ...buildSuit('prism', PRISM_NAMES, PRISM_RECIPES),
];
export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));
export const HEROES = [
  { id: 'nara', name: 'Nara, Tidecaller', suit: 'tide', hp: 72, energy: 3, glyph: 'wave',
    blurb: 'Draws the sea into plans. Chain refunds her first card each turn.',
    starter: ['tide-0', 'tide-0', 'tide-0', 'tide-0', 'tide-2', 'tide-2', 'tide-2', 'tide-2', 'tide-4', 'tide-5'] },
  { id: 'bram', name: 'Bram, Kilnwright', suit: 'ember', hp: 84, energy: 3, glyph: 'flame',
    blurb: 'Forges glass armour from reef sand. Scorch melts what blades cannot.',
    starter: ['ember-0', 'ember-0', 'ember-0', 'ember-0', 'ember-1', 'ember-1', 'ember-1', 'ember-1', 'ember-2', 'ember-3'] },
  { id: 'sef', name: 'Sef, Prism Thief', suit: 'prism', hp: 64, energy: 4, glyph: 'prism',
    blurb: 'Steals light and spends it twice. Fragile, brilliant, four Energy.',
    starter: ['prism-0', 'prism-0', 'prism-0', 'prism-0', 'prism-1', 'prism-1', 'prism-1', 'prism-1', 'prism-4', 'prism-7'] },
];
export function cardForm(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.up) return base;
  return { ...base, name: base.up.name, cost: base.up.cost, fx: base.up.fx, text: base.up.text };
}
export function rewardChoices(rng, heroSuit, floor) {
  const weighted = [];
  for (const card of CARD_POOL) {
    const w = card.rarity === 'rare' ? 2 : card.rarity === 'uncommon' ? 5 : 8;
    const suitBonus = card.suit === heroSuit ? 3 : 1;
    for (let i = 0; i < w * suitBonus; i++) weighted.push(card.id);
  }
  const chosen = new Set();
  while (chosen.size < 3) chosen.add(rng.pick(weighted));
  return [...chosen].map((id) => ({ id, up: floor >= 12 && rng.chance(0.25) }));
}
