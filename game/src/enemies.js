// Enemy roster for the observatory tower. Each enemy cycles an intent pattern the player can read:
// atk (damage, maybe multi-hit), blk (gain Block), buff (Strength), debuff (Weak/Vulnerable/Poison on you).
export const ENEMIES = {
  inkImp: {
    name: 'Ink Imp', kind: 'spilled familiar', hp: [24, 30], art: 'imp', color: '#7a5fd0',
    pattern: [
      { kind: 'atk', dmg: 6 },
      { kind: 'atk', dmg: 4, hits: 2 },
      { kind: 'debuff', weak: 1, label: 'Weak 1' },
    ],
  },
  dustMoth: {
    name: 'Dust Moth', kind: 'archive pest', hp: [20, 26], art: 'moth', color: '#c9a86a',
    pattern: [
      { kind: 'atk', dmg: 5 },
      { kind: 'blk', block: 8 },
      { kind: 'atk', dmg: 8 },
    ],
  },
  marginRat: {
    name: 'Margin Rat', kind: 'page gnawer', hp: [26, 33], art: 'rat', color: '#8a9a5b',
    pattern: [
      { kind: 'atk', dmg: 7 },
      { kind: 'atk', dmg: 3, hits: 3 },
      { kind: 'buff', strength: 2, label: '+2 Strength' },
    ],
  },
  brassSentinel: {
    name: 'Brass Sentinel', kind: 'clockwork warden', hp: [38, 46], art: 'sentinel', color: '#d9a441',
    pattern: [
      { kind: 'blk', block: 10 },
      { kind: 'atk', dmg: 11 },
      { kind: 'atk', dmg: 6, hits: 2 },
    ],
  },
  paleScribe: {
    name: 'Pale Scribe', kind: 'ghost cataloguer', hp: [32, 40], art: 'scribe', color: '#b8c7e8',
    pattern: [
      { kind: 'debuff', vuln: 2, label: 'Vulnerable 2' },
      { kind: 'atk', dmg: 9 },
      { kind: 'debuff', poison: 3, label: 'Poison 3' },
      { kind: 'atk', dmg: 12 },
    ],
  },
  shelfGolem: {
    name: 'Shelf Golem', kind: 'walking bookcase', hp: [48, 58], art: 'golem', color: '#a9714b',
    pattern: [
      { kind: 'atk', dmg: 13 },
      { kind: 'blk', block: 14 },
      { kind: 'buff', strength: 3, label: '+3 Strength' },
      { kind: 'atk', dmg: 16 },
    ],
  },
  starWraith: {
    name: 'Star Wraith', kind: 'fallen constellation', hp: [42, 50], art: 'wraith', color: '#6fd3e7',
    pattern: [
      { kind: 'atk', dmg: 8, hits: 2 },
      { kind: 'debuff', weak: 2, label: 'Weak 2' },
      { kind: 'atk', dmg: 15 },
    ],
  },
  // Elites guard the richer shelves.
  indexHydra: {
    name: 'Index Hydra', kind: 'ELITE · many-headed catalogue', hp: [78, 88], art: 'hydra', color: '#4fae8a', elite: true,
    pattern: [
      { kind: 'atk', dmg: 6, hits: 3 },
      { kind: 'buff', strength: 2, label: '+2 Strength' },
      { kind: 'atk', dmg: 17 },
      { kind: 'blk', block: 16 },
    ],
  },
  vaultKeeper: {
    name: 'The Vault Keeper', kind: 'ELITE · keeper of locked stacks', hp: [92, 102], art: 'keeper', color: '#c45d7a', elite: true,
    pattern: [
      { kind: 'blk', block: 18 },
      { kind: 'atk', dmg: 14 },
      { kind: 'debuff', vuln: 2, label: 'Vulnerable 2' },
      { kind: 'atk', dmg: 9, hits: 2 },
    ],
  },
  unwritten: {
    name: 'The Unwritten Index', kind: 'BOSS · the book that erases', hp: [150, 150], art: 'boss', color: '#ff7a8a', boss: true,
    pattern: [
      { kind: 'atk', dmg: 12, hits: 2 },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Weak 2 · Vulnerable 1' },
      { kind: 'buff', strength: 3, label: '+3 Strength' },
      { kind: 'atk', dmg: 24 },
      { kind: 'blk', block: 22 },
      { kind: 'atk', dmg: 9, hits: 3 },
    ],
  },
};

// Encounter tables by depth: early floors are gentle, the top of the tower is not.
export function encounterFor(row, rng, kind) {
  const pick = (list) => list[Math.floor(rng() * list.length)];
  if (kind === 'boss') return ['unwritten'];
  if (kind === 'elite') return [pick(['indexHydra', 'vaultKeeper'])];
  if (row <= 1) return [pick([['inkImp'], ['dustMoth'], ['marginRat'], ['inkImp', 'dustMoth']])];
  if (row <= 3) return [pick([['brassSentinel'], ['paleScribe'], ['inkImp', 'marginRat'], ['dustMoth', 'dustMoth'], ['shelfGolem']])];
  if (row <= 5) return [pick([['starWraith'], ['shelfGolem', 'inkImp'], ['paleScribe', 'dustMoth'], ['brassSentinel', 'marginRat']])];
  return [pick([['starWraith', 'paleScribe'], ['shelfGolem', 'brassSentinel'], ['starWraith', 'inkImp', 'dustMoth'], ['shelfGolem', 'paleScribe']])];
}

export function intentLabel(intent, strength) {
  if (intent.kind === 'atk') {
    const each = intent.dmg + (strength || 0);
    return intent.hits ? `Attack ${each} x ${intent.hits}` : `Attack ${each}`;
  }
  if (intent.kind === 'blk') return `Block ${intent.block}`;
  return intent.label || intent.kind;
}
