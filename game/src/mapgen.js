// The run map: 18 floors in 3 acts, a branching lattice of rooms that
// always ends at the act boss. Node kinds carry their own icon and label
// so the road ahead reads at a glance.
export const NODE_META = {
  fight: { icon: '⚔', label: 'Fight' },
  elite: { icon: '★', label: 'Elite' },
  rest: { icon: '♥', label: 'Rest' },
  shop: { icon: '◆', label: 'Shop' },
  event: { icon: '?', label: 'Event' },
  treasure: { icon: '✦', label: 'Treasure' },
  boss: { icon: '♛', label: 'BOSS' },
};
export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= 18; floor++) {
    const actEnd = floor % 6 === 0;
    const width = actEnd ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < width; col++) {
      let kind = 'fight';
      if (actEnd) kind = 'boss';
      else if (floor === 1) kind = 'fight';
      else if (floor === 5 || floor === 11 || floor === 17) kind = col === 0 ? 'rest' : rng.pick(['rest', 'shop', 'fight']);
      else {
        const roll = rng.float();
        kind = roll < 0.46 ? 'fight' : roll < 0.58 ? 'elite' : roll < 0.70 ? 'event'
          : roll < 0.80 ? 'shop' : roll < 0.90 ? 'rest' : 'treasure';
      }
      nodes.push({ id: `f${floor}c${col}`, floor, col, kind, next: [], done: false });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < 17; f++) {
    const here = floors[f]; const above = floors[f + 1];
    here.forEach((node, i) => {
      const targets = new Set();
      const centre = Math.round((i / Math.max(1, here.length - 1)) * (above.length - 1));
      targets.add(Math.min(above.length - 1, Math.max(0, centre)));
      if (rng.chance(0.65)) targets.add(Math.min(above.length - 1, Math.max(0, centre + rng.pick([-1, 1]))));
      node.next = [...targets].map((c) => above[c].id);
    });
    // Guarantee every room above is reachable from somewhere below.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => {
          const ax = here.length === 1 ? 1.5 : a.col * (3 / (here.length - 1));
          const bx = here.length === 1 ? 1.5 : b.col * (3 / (here.length - 1));
          const tx = above.length === 1 ? 1.5 : target.col * (3 / (above.length - 1));
          return Math.abs(ax - tx) - Math.abs(bx - tx);
        })[0];
        nearest.next.push(target.id);
      }
    }
  }
  return floors;
}
export function findNode(floors, id) {
  for (const row of floors) for (const node of row) if (node.id === id) return node;
  return null;
}
export function actName(floor) {
  return floor <= 6 ? 'ACT I — THE SHALLOWS' : floor <= 12 ? 'ACT II — THE KILN DEEP' : 'ACT III — THE GLASS HEART';
}
