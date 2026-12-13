// 24 reef foes, 6 elites and 3 act bosses, each with a readable intent
// cycle; 36 relics; 18 events; 8 potions. Intent kinds: attack, multi,
// block, buff, debuff, summon-less special moves with exact numbers shown.
function foe(name, kind, hp, cycle, act) { return { name, kind, hp, cycle, act }; }
export const FOES = [
  foe('Glass Crab', 'crab', 26, [{ k: 'attack', n: 7 }, { k: 'block', n: 8 }, { k: 'attack', n: 9 }], 1),
  foe('Lantern Eel', 'eel', 22, [{ k: 'attack', n: 6 }, { k: 'debuff', s: 'weak', n: 1 }, { k: 'multi', n: 4, hits: 2 }], 1),
  foe('Salt Wraith', 'wraith', 24, [{ k: 'debuff', s: 'vulnerable', n: 1 }, { k: 'attack', n: 10 }, { k: 'attack', n: 7 }], 1),
  foe('Coral Brute', 'brute', 38, [{ k: 'attack', n: 11 }, { k: 'buff', n: 2 }, { k: 'attack', n: 8 }], 1),
  foe('Pearl Moth', 'moth', 20, [{ k: 'multi', n: 3, hits: 3 }, { k: 'block', n: 6 }, { k: 'attack', n: 8 }], 1),
  foe('Tide Hound', 'hound', 28, [{ k: 'attack', n: 8 }, { k: 'attack', n: 8 }, { k: 'debuff', s: 'weak', n: 2 }], 1),
  foe('Barnacle Knight', 'knight', 42, [{ k: 'block', n: 12 }, { k: 'attack', n: 12 }, { k: 'attack', n: 7 }], 1),
  foe('Fog Jelly', 'jelly', 24, [{ k: 'debuff', s: 'vulnerable', n: 2 }, { k: 'attack', n: 6 }, { k: 'block', n: 9 }], 1),
  foe('Kiln Imp', 'imp', 30, [{ k: 'attack', n: 9 }, { k: 'buff', n: 2 }, { k: 'multi', n: 5, hits: 2 }], 2),
  foe('Obsidian Ray', 'ray', 40, [{ k: 'multi', n: 6, hits: 2 }, { k: 'attack', n: 13 }, { k: 'block', n: 10 }], 2),
  foe('Drowned Cantor', 'cantor', 36, [{ k: 'debuff', s: 'weak', n: 2 }, { k: 'attack', n: 12 }, { k: 'buff', n: 3 }], 2),
  foe('Magma Turtle', 'turtle', 58, [{ k: 'block', n: 16 }, { k: 'attack', n: 14 }, { k: 'attack', n: 9 }], 2),
  foe('Shard Harpy', 'harpy', 34, [{ k: 'multi', n: 4, hits: 3 }, { k: 'attack', n: 11 }, { k: 'debuff', s: 'vulnerable', n: 1 }], 2),
  foe('Brine Golem', 'golem', 62, [{ k: 'attack', n: 15 }, { k: 'block', n: 14 }, { k: 'buff', n: 2 }], 2),
  foe('Cinder Witch', 'witch', 38, [{ k: 'debuff', s: 'vulnerable', n: 2 }, { k: 'multi', n: 7, hits: 2 }, { k: 'attack', n: 12 }], 2),
  foe('Mirror Serpent', 'serpent', 46, [{ k: 'attack', n: 12 }, { k: 'block', n: 12 }, { k: 'multi', n: 5, hits: 3 }], 2),
  foe('Void Angler', 'angler', 52, [{ k: 'attack', n: 16 }, { k: 'debuff', s: 'weak', n: 2 }, { k: 'multi', n: 8, hits: 2 }], 3),
  foe('Cathedral Crab', 'crab', 74, [{ k: 'block', n: 20 }, { k: 'attack', n: 18 }, { k: 'attack', n: 12 }], 3),
  foe('Starlight Revenant', 'wraith', 56, [{ k: 'debuff', s: 'vulnerable', n: 2 }, { k: 'multi', n: 7, hits: 3 }, { k: 'attack', n: 17 }], 3),
  foe('Prism Hydra', 'hydra', 78, [{ k: 'multi', n: 6, hits: 3 }, { k: 'buff', n: 3 }, { k: 'attack', n: 19 }], 3),
  foe('Ashen Leviathan Pup', 'leviathan', 84, [{ k: 'attack', n: 18 }, { k: 'block', n: 16 }, { k: 'multi', n: 9, hits: 2 }], 3),
  foe('Gloom Cantor Prime', 'cantor', 64, [{ k: 'debuff', s: 'weak', n: 3 }, { k: 'attack', n: 18 }, { k: 'buff', n: 4 }], 3),
  foe('Diamond Eel', 'eel', 58, [{ k: 'multi', n: 8, hits: 2 }, { k: 'attack', n: 20 }, { k: 'block', n: 14 }], 3),
  foe('The Ninth Wave', 'wave', 88, [{ k: 'attack', n: 16 }, { k: 'multi', n: 7, hits: 3 }, { k: 'debuff', s: 'vulnerable', n: 2 }], 3),
];
export const ELITES = [
  foe('Warden of the Shallows', 'knight', 78, [{ k: 'attack', n: 14 }, { k: 'block', n: 16 }, { k: 'multi', n: 7, hits: 2 }], 1),
  foe('Mother of Moths', 'moth', 70, [{ k: 'multi', n: 5, hits: 3 }, { k: 'buff', n: 3 }, { k: 'attack', n: 16 }], 1),
  foe('The Kiln Saint', 'witch', 96, [{ k: 'debuff', s: 'vulnerable', n: 2 }, { k: 'attack', n: 18 }, { k: 'multi', n: 8, hits: 2 }], 2),
  foe('General Brine', 'golem', 112, [{ k: 'attack', n: 20 }, { k: 'block', n: 20 }, { k: 'buff', n: 3 }], 2),
  foe('Archon of Refraction', 'prism', 118, [{ k: 'multi', n: 7, hits: 3 }, { k: 'debuff', s: 'weak', n: 2 }, { k: 'attack', n: 22 }], 3),
  foe('The Drowned Bell', 'bell', 132, [{ k: 'block', n: 24 }, { k: 'attack', n: 24 }, { k: 'debuff', s: 'vulnerable', n: 3 }], 3),
];
export const BOSSES = [
  foe('Queen of the Shallows', 'queen', 105, [{ k: 'attack', n: 15 }, { k: 'multi', n: 7, hits: 2 }, { k: 'buff', n: 3 }, { k: 'debuff', s: 'weak', n: 2 }], 1),
  foe('The Furnace Leviathan', 'leviathan', 150, [{ k: 'attack', n: 20 }, { k: 'block', n: 22 }, { k: 'multi', n: 9, hits: 3 }, { k: 'buff', n: 3 }], 2),
  foe('THE GLASS LEVIATHAN', 'leviathan', 195, [{ k: 'attack', n: 24 }, { k: 'multi', n: 10, hits: 3 }, { k: 'debuff', s: 'vulnerable', n: 2 }, { k: 'buff', n: 4 }, { k: 'block', n: 28 }], 3),
];
export const RELICS = [
  ['Brass Compass', 'Start each combat with 6 Block.'], ['Tide Pearl', 'Draw 1 extra card on turn 1.'],
  ['Ember Locket', 'Scorch you apply lasts 1 longer.'], ['Prism Coin', '+25% gold from foes.'],
  ['Salt Crown', 'Heal 4 after each elite.'], ['Glass Slippers', 'First card each combat costs 0.'],
  ['Kiln Gloves', '+1 Strength in boss fights.'], ['Moonpool Cup', 'Rest sites heal 12 more.'],
  ['Wick of Dawn', '+1 Energy on turn 1.'], ['Barnacle Charm', 'Gain 2 Plated each combat.'],
  ['Mothwing Fan', 'Weak you apply lasts 1 longer.'], ['Pearl Abacus', 'Shops cost 20% less.'],
  ['Storm Bottle', 'Start runs with a Storm Potion.'], ['Coral Heart', '+10 max HP now.'],
  ['Mirror Shard', 'Vulnerable you apply lasts 1 longer.'], ['Anchor Token', 'Gain 8 Block when you end a turn with Energy left.'],
  ['Firefly Jar', 'Heal 2 at the start of each floor.'], ['Obsidian Ring', 'Attacks deal +1 damage.'],
  ['Foam Pillow', 'Take 1 less damage from every hit.'], ['Kaleido Lens', 'See one extra card reward choice.'],
  ['Diver\u2019s Bell', 'Events never cost HP.'], ['Cinder Crown', 'Thorns +2 in every combat.'],
  ['Wave Ledger', 'Every 10th card played draws 2.'], ['Sunken Key', 'Treasure rooms hold 2 relics.'],
  ['Glass Harp', 'Chain 5+ grants 1 Energy once per turn.'], ['Brine Flask', 'Potions are 50% stronger.'],
  ['Star Chart', 'Map shows one extra path each floor.'], ['Phoenix Feather', 'Revive once at 30% HP.'],
  ['Tidal Crown', '+1 Energy every third turn.'], ['Forge Anvil', 'Upgrades also heal 5.'],
  ['Prism Heart', 'Block does not expire every other turn.'], ['Leviathan Tooth', 'Bosses start with 3 Vulnerable.'],
  ['Salt Prayer', 'Heal 1 whenever you play a Power.'], ['Current Boots', 'Skip a floor once per act.'],
  ['Ember Abacus', 'Gold foes drop can buy a removal free.'], ['Dawn Refracted', 'All suits count as your suit for Chain.'],
].map(([name, text], i) => ({ id: `relic-${i}`, name, text }));
export const POTIONS = [
  ['Storm Potion', 'Deal 14 damage to ALL foes.'], ['Tide Potion', 'Draw 3 cards.'],
  ['Ember Potion', 'Gain 2 Energy.'], ['Glass Potion', 'Gain 16 Block.'],
  ['Moth Potion', 'Apply 3 Weak to ALL foes.'], ['Pearl Potion', 'Heal 14 HP.'],
  ['Prism Potion', 'Gain 2 Strength and 2 Dexterity.'], ['Salt Potion', 'Apply 3 Vulnerable to ALL foes.'],
].map(([name, text], i) => ({ id: `potion-${i}`, name, text }));
export const EVENTS = [
  ['The Sunken Chapel', 'Bells ring under water. Pray, or pry the altar open?'],
  ['A Merchant of Teeth', 'She buys memories and sells sharp ones.'],
  ['The Glass Garden', 'Flowers chime when the current turns.'],
  ['Old Diver\u2019s Cache', 'A brass chest, half-buried in white sand.'],
  ['The Ninth Colour', 'A light with no name drifts closer.'],
  ['Kiln of the Deep', 'Something is being forged down here.'],
  ['The Patient Leviathan', 'An eye the size of a door opens.'],
  ['Mirror Reef', 'Your reflection plays a card you do not own.'],
  ['The Tide Library', 'Books swell and whisper in the current.'],
  ['A Wager with Crabs', 'Three crabs, three shells, one pearl.'],
  ['The Drowned Orchestra', 'Strings still tuned after a century.'],
  ['Salt Statues', 'Divers who stayed too long, still pointing up.'],
  ['The Ember Vent', 'Heat shimmers through black glass.'],
  ['Prism Falls', 'Light pours down like slow honey.'],
  ['The Ferryman\u2019s Toll', 'He accepts gold, cards, or years.'],
  ['A Door in the Reef', 'Knocking comes from the other side.'],
  ['The Moth Parliament', 'A thousand wings vote in silence.'],
  ['What the Bell Remembers', 'Ring it, and something answers.'],
].map(([title, text], i) => ({ id: `event-${i}`, title, text }));
export function foesForFloor(rng, floor, kind) {
  const act = floor <= 6 ? 1 : floor <= 12 ? 2 : 3;
  if (kind === 'boss') return [BOSSES[act - 1]];
  if (kind === 'elite') return [rng.pick(ELITES.filter((e) => e.act === act))];
  const pool = FOES.filter((f) => f.act <= act);
  const count = floor <= 2 ? 1 : rng.chance(0.62) ? 2 : 1;
  return rng.sample(pool, count);
}
export function intentLabel(intent, strength) {
  if (intent.k === 'attack') return `⚔ ${intent.n + strength}`;
  if (intent.k === 'multi') return `⚔ ${intent.n + strength}×${intent.hits}`;
  if (intent.k === 'block') return `🛡 ${intent.n}`;
  if (intent.k === 'buff') return `▲ +${intent.n} STR`;
  return `✦ ${intent.s === 'weak' ? 'WEAK' : 'VULN'} ${intent.n}`;
}
