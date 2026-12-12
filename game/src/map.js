// The tower map: 8 branching floors of rooms, then the boss at the observatory dome.
// Node kinds: battle, elite, rest, shop, event, boss. Edges connect a node to nearby nodes above.
export const MAP_ROWS = 8;
export const MAP_COLS = 3;

const KIND_WEIGHTS = [
  ['battle', 46], ['event', 16], ['rest', 12], ['shop', 10], ['elite', 16],
];

function rollKind(row, rng) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return 'rest'; // a breather before the dome
  let total = 0;
  for (const [, w] of KIND_WEIGHTS) total += w;
  let roll = rng() * total;
  for (const [kind, w] of KIND_WEIGHTS) {
    roll -= w;
    if (roll <= 0) {
      if (kind === 'elite' && row < 2) return 'battle';
      return kind;
    }
  }
  return 'battle';
}

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row = [];
    for (let c = 0; c < MAP_COLS; c++) {
      row.push({
        row: r, col: c, kind: rollKind(r, rng),
        x: 18 + c * 32 + (rng() * 8 - 4), // percent across the board
        y: 91 - r * 10.4,
        next: [], visited: false,
      });
    }
    // Guarantee variety: no row is three identical non-battle rooms.
    if (row.every((n) => n.kind === row[0].kind) && row[0].kind !== 'battle' && r > 0 && r < MAP_ROWS - 1) {
      row[1].kind = 'battle';
    }
    rows.push(row);
  }
  // Edges upward to the same or neighbouring column; ensure every node is reachable from below
  // and every node can climb onward.
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    for (const node of rows[r]) {
      const targets = [node.col];
      if (node.col > 0 && rng() < 0.65) targets.push(node.col - 1);
      if (node.col < MAP_COLS - 1 && rng() < 0.65) targets.push(node.col + 1);
      node.next = [...new Set(targets)].sort();
    }
    for (let c = 0; c < MAP_COLS; c++) {
      if (!rows[r].some((n) => n.next.includes(c))) {
        rows[r][Math.min(c, MAP_COLS - 1)].next.push(c);
      }
    }
  }
  const boss = { row: MAP_ROWS, col: 1, kind: 'boss', x: 50, y: 5.5, next: [], visited: false };
  for (const node of rows[MAP_ROWS - 1]) node.next = [1];
  return { rows, boss };
}

export function nodeAt(map, row, col) {
  if (row === MAP_ROWS) return map.boss;
  return map.rows[row][col];
}

// Which nodes may the player step to next, from the current position (null = tower entrance)?
export function reachableNodes(map, pos) {
  if (!pos) return map.rows[0];
  const here = nodeAt(map, pos.row, pos.col);
  if (here.kind === 'boss') return [];
  const nextRow = pos.row + 1;
  return here.next.map((col) => nodeAt(map, nextRow, col));
}

export const KIND_INFO = {
  battle: { label: 'Battle', blurb: 'Fight for gold and a new card.' },
  elite: { label: 'Elite', blurb: 'A harder fight. Richer rewards and a relic.' },
  rest: { label: 'Rest', blurb: 'Heal, or upgrade a card in your deck.' },
  shop: { label: 'Shop', blurb: 'Spend gold on cards, a relic, or removing a card.' },
  event: { label: 'Event', blurb: 'Something strange in the stacks…' },
  boss: { label: 'Boss', blurb: 'The Unwritten Index waits in the dome.' },
};
