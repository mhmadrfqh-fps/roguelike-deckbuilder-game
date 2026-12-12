// Card pool for Lumen Ledger: every card is data, the combat engine reads these fields.
// dmg/hits: attack damage. block: gain Block. draw, energy, heal, strength: self effects.
// vuln/weak/poison: status applied to the target. all: hits every enemy. exhaust: leaves the fight.
export const CARDS = {
  inkSlash:    { name: 'Ink Slash',       type: 'attack', rarity: 'starter', cost: 1, dmg: 6,  art: 'slash',
                 text: 'Deal <b>6</b> damage.', up: { dmg: 9, text: 'Deal <b>9</b> damage.' } },
  marginGuard: { name: 'Margin Guard',    type: 'skill',  rarity: 'starter', cost: 1, block: 5, art: 'shield',
                 text: 'Gain <b>5</b> Block.', up: { block: 8, text: 'Gain <b>8</b> Block.' } },
  starChart:   { name: 'Star Chart',      type: 'skill',  rarity: 'starter', cost: 1, draw: 2, vuln: 1, art: 'chart',
                 text: 'Draw <b>2</b> cards. Apply <b>1</b> Vulnerable.', up: { draw: 3, text: 'Draw <b>3</b> cards. Apply <b>1</b> Vulnerable.' } },
  cometTail:   { name: 'Comet Tail',      type: 'attack', rarity: 'common', cost: 1, dmg: 4, hits: 2, art: 'comet',
                 text: 'Deal <b>4</b> damage <b>twice</b>.', up: { dmg: 6, text: 'Deal <b>6</b> damage <b>twice</b>.' } },
  quillFlurry: { name: 'Quill Flurry',    type: 'attack', rarity: 'common', cost: 1, dmg: 3, hits: 3, art: 'quills',
                 text: 'Deal <b>3</b> damage <b>3 times</b>.', up: { dmg: 4, text: 'Deal <b>4</b> damage <b>3 times</b>.' } },
  brassBinding:{ name: 'Brass Binding',   type: 'skill',  rarity: 'common', cost: 1, block: 7, art: 'binding',
                 text: 'Gain <b>7</b> Block.', up: { block: 10, text: 'Gain <b>10</b> Block.' } },
  footnote:    { name: 'Footnote',        type: 'skill',  rarity: 'common', cost: 0, draw: 1, art: 'note',
                 text: 'Draw <b>1</b> card.', up: { draw: 2, text: 'Draw <b>2</b> cards.' } },
  dimLantern:  { name: 'Dim the Lantern', type: 'skill',  rarity: 'common', cost: 1, weak: 2, block: 4, art: 'lantern',
                 text: 'Apply <b>2</b> Weak. Gain <b>4</b> Block.', up: { weak: 3, block: 6, text: 'Apply <b>3</b> Weak. Gain <b>6</b> Block.' } },
  venomInk:    { name: 'Venom Ink',       type: 'attack', rarity: 'common', cost: 1, dmg: 4, poison: 3, art: 'venom',
                 text: 'Deal <b>4</b> damage. Apply <b>3</b> Poison.', up: { dmg: 6, poison: 5, text: 'Deal <b>6</b> damage. Apply <b>5</b> Poison.' } },
  paperStorm:  { name: 'Paper Storm',     type: 'attack', rarity: 'common', cost: 1, dmg: 5, all: true, art: 'storm',
                 text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.', up: { dmg: 8, text: 'Deal <b>8</b> damage to <b>ALL</b> enemies.' } },
  deepBreath:  { name: 'Deep Breath',     type: 'skill',  rarity: 'common', cost: 1, energy: 1, draw: 1, exhaust: true, art: 'breath',
                 text: 'Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.', up: { energy: 2, text: 'Gain <b>2</b> Energy. Draw <b>1</b> card. Exhaust.' } },
  heavyTome:   { name: 'Heavy Tome',      type: 'attack', rarity: 'uncommon', cost: 2, dmg: 14, art: 'tome',
                 text: 'Deal <b>14</b> damage.', up: { dmg: 19, text: 'Deal <b>19</b> damage.' } },
  exposedSpine:{ name: 'Exposed Spine',   type: 'attack', rarity: 'uncommon', cost: 1, dmg: 7, vuln: 2, art: 'spine',
                 text: 'Deal <b>7</b> damage. Apply <b>2</b> Vulnerable.', up: { dmg: 10, vuln: 3, text: 'Deal <b>10</b> damage. Apply <b>3</b> Vulnerable.' } },
  ironBookmark:{ name: 'Iron Bookmark',   type: 'skill',  rarity: 'uncommon', cost: 2, block: 13, draw: 1, art: 'bookmark',
                 text: 'Gain <b>13</b> Block. Draw <b>1</b> card.', up: { block: 17, draw: 2, text: 'Gain <b>17</b> Block. Draw <b>2</b> cards.' } },
  secondDraft: { name: 'Second Draft',    type: 'skill',  rarity: 'uncommon', cost: 1, draw: 3, exhaust: true, art: 'draft',
                 text: 'Draw <b>3</b> cards. Exhaust.', up: { cost: 0, text: 'Draw <b>3</b> cards. Exhaust.' } },
  inkWell:     { name: 'Bottomless Inkwell', type: 'power', rarity: 'uncommon', cost: 1, strength: 2, art: 'inkwell',
                 text: 'Gain <b>2</b> Strength for this fight.', up: { strength: 3, text: 'Gain <b>3</b> Strength for this fight.' } },
  marginalia:  { name: 'Marginalia',      type: 'power',  rarity: 'uncommon', cost: 1, blockPerTurn: 3, art: 'margin',
                 text: 'At the start of your turn, gain <b>3</b> Block.', up: { blockPerTurn: 5, text: 'At the start of your turn, gain <b>5</b> Block.' } },
  slowPoison:  { name: 'Slow Venom',      type: 'skill',  rarity: 'uncommon', cost: 1, poison: 7, art: 'venom',
                 text: 'Apply <b>7</b> Poison.', up: { poison: 10, text: 'Apply <b>10</b> Poison.' } },
  rallyingVerse:{ name: 'Rallying Verse', type: 'skill',  rarity: 'uncommon', cost: 1, heal: 6, block: 5, exhaust: true, art: 'verse',
                 text: 'Heal <b>6</b> HP. Gain <b>5</b> Block. Exhaust.', up: { heal: 10, block: 8, text: 'Heal <b>10</b> HP. Gain <b>8</b> Block. Exhaust.' } },
  meteorIndex: { name: 'Meteor Index',    type: 'attack', rarity: 'rare', cost: 2, dmg: 10, all: true, vuln: 1, art: 'meteor',
                 text: 'Deal <b>10</b> damage to <b>ALL</b> enemies. Apply <b>1</b> Vulnerable to each.',
                 up: { dmg: 14, text: 'Deal <b>14</b> damage to <b>ALL</b> enemies. Apply <b>1</b> Vulnerable to each.' } },
  grandOrrery: { name: 'Grand Orrery',    type: 'power',  rarity: 'rare', cost: 2, energyPerTurn: 1, art: 'orrery',
                 text: 'Gain <b>1</b> extra Energy every turn.', up: { cost: 1, text: 'Gain <b>1</b> extra Energy every turn.' } },
  finalChapter:{ name: 'Final Chapter',   type: 'attack', rarity: 'rare', cost: 3, dmg: 26, art: 'chapter',
                 text: 'Deal <b>26</b> damage.', up: { dmg: 34, text: 'Deal <b>34</b> damage.' } },
  constellation:{ name: 'Constellation',  type: 'skill',  rarity: 'rare', cost: 1, draw: 2, energy: 1, art: 'constellation',
                 text: 'Draw <b>2</b> cards. Gain <b>1</b> Energy.', up: { draw: 3, text: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.' } },
  aegisArchive:{ name: 'Aegis Archive',   type: 'skill',  rarity: 'rare', cost: 2, block: 16, strength: 1, art: 'aegis',
                 text: 'Gain <b>16</b> Block and <b>1</b> Strength.', up: { block: 20, strength: 2, text: 'Gain <b>20</b> Block and <b>2</b> Strength.' } },
};

export const STARTER_DECK = [
  'inkSlash', 'inkSlash', 'inkSlash', 'inkSlash', 'inkSlash',
  'marginGuard', 'marginGuard', 'marginGuard', 'marginGuard',
  'starChart',
];

export const RELICS = {
  brassKey:    { name: 'Brass Key',      text: 'Start each fight with 6 Block.' },
  cometCharm:  { name: 'Comet Charm',    text: 'Gain 1 Energy on your first turn of each fight.' },
  archivistTea:{ name: "Archivist's Tea", text: 'Heal 4 HP after every victory.' },
  ironQuill:   { name: 'Iron Quill',     text: 'Start each fight with 1 Strength.' },
  wideLens:    { name: 'Wide Lens',      text: 'Draw 1 extra card on your first turn of each fight.' },
  gildedIndex: { name: 'Gilded Index',   text: 'Earn 40% more gold from battles.' },
  paperHeart:  { name: 'Paper Heart',    text: 'Gain 12 Max HP and heal 12 HP.' },
  starCompass: { name: 'Star Compass',   text: 'Card rewards offer a 4th choice.' },
};

export function cardDef(id) { return CARDS[id]; }

// Effective numbers for a card instance, applying its upgrade when present.
export function cardStats(inst) {
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return base;
  return { ...base, ...base.up };
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}

// Weighted rarity roll: commons mostly, rares feel like a prize.
export function rollReward(rng, elite) {
  const pool = rewardPool();
  const roll = rng();
  const want = elite
    ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
    : (roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common');
  const ofRarity = pool.filter((id) => CARDS[id].rarity === want);
  return ofRarity[Math.floor(rng() * ofRarity.length)];
}

export function cardPrice(id) {
  const r = CARDS[id].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 95 : 55;
}
