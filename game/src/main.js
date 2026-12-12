// Lumen Ledger — a roguelike deckbuilder. Climb the observatory tower, build your deck
// room by room, read enemy intents, and face The Unwritten Index in the dome.
import { CARDS, RELICS, STARTER_DECK, cardStats, rollReward, cardPrice } from './cards.js';
import { ENEMIES, encounterFor, intentLabel } from './enemies.js';
import { generateMap, reachableNodes, nodeAt, KIND_INFO, MAP_ROWS } from './map.js';
import { cardElement, creatureSvg, iconSvg, statusChips, floaterAt, NODE_ICONS, esc } from './render.js';
import { sfx, setSound, soundOn } from './audio.js';

const stage = document.getElementById('stage');
const statsEl = document.getElementById('run-stats');
const overlay = document.getElementById('overlay');
const params = new URLSearchParams(location.search);

// Seeded RNG so a run (and the maker's screenshots) can be reproduced with ?seed=
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(Number(params.get('seed')) || (Date.now() % 100000));
const rand = (n) => Math.floor(rng() * n);
const pick = (list) => list[rand(list.length)];
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let uid = 1;
const inst = (id, up = false) => ({ uid: uid++, id, up });

const G = { screen: 'title', run: null, combat: null, busy: false };

function newRun() {
  G.run = {
    hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((id) => inst(id)),
    relics: [], map: generateMap(rng), pos: null,
    battlesWon: 0, cardsPlayed: 0, goldEarned: 0,
  };
  G.combat = null;
}
const hasRelic = (id) => G.run.relics.includes(id);

function renderStats() {
  if (!G.run) { statsEl.innerHTML = ''; return; }
  const r = G.run;
  const floor = r.pos ? r.pos.row + 1 : 0;
  statsEl.innerHTML = `
    <span class="stat-chip" title="Health">${iconSvg('heart', '#ff7a8a')} ${r.hp}/${r.maxHp}
      <span class="hpbar"><span class="hpfill" style="width:${Math.max(0, (r.hp / r.maxHp) * 100)}%"></span></span></span>
    <span class="stat-chip" title="Gold">${iconSvg('coin', '#f4c95d')} <b>${r.gold}</b> gold</span>
    <span class="stat-chip" title="Cards in your deck">${iconSvg('cards', '#b79cff')} Deck <b>${r.deck.length}</b></span>
    <span class="stat-chip" title="Tower floor">${iconSvg('floor', '#4fd8c4')} Floor <b>${floor}/${MAP_ROWS + 1}</b></span>
    ${r.relics.map((id) => `<span class="stat-chip relic-chip" title="${esc(RELICS[id].text)}">${esc(RELICS[id].name)}</span>`).join('')}`;
  statsEl.querySelectorAll('svg').forEach((s) => { s.style.width = '16px'; s.style.height = '16px'; });
}

// ------------------------------------------------------------------ title
function renderTitle() {
  G.screen = 'title';
  renderStats();
  stage.innerHTML = `
    <div class="title-wrap">
      <svg class="title-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L24.5 15.5 L38 20 L24.5 24.5 L20 38 L15.5 24.5 L2 20 L15.5 15.5 Z" fill="#f4c95d"/><circle cx="20" cy="20" r="3.6" fill="#1b2340"/></svg>
      <div class="title-name">LUMEN LEDGER</div>
      <p class="title-tag">You are the tower's last cartographer. Climb eight floors of haunted stacks,
      build a deck of star-charts and ink, and rewrite the book that erases — <b>The Unwritten Index</b>.</p>
      <div class="title-rules">
        <div class="rule-card"><h3>READ THE INTENT</h3>Every enemy shows what it will do next — attack, block, buff or curse. Spend your 3 Energy to answer it before it lands.</div>
        <div class="rule-card"><h3>BUILD THE DECK</h3>Win a fight, draft 1 of 3 cards. Rest to upgrade, shop to prune, hunt elites for relics. No two climbs draft alike.</div>
        <div class="rule-card"><h3>CHOOSE THE ROAD</h3>The map branches: safe rests, rich elites, strange events. Your HP carries between rooms — the dome is waiting.</div>
      </div>
      <button class="big-btn" id="btn-start" type="button">Begin the climb</button>
      <p class="title-foot">Mouse or keys 1–9 to play cards · E ends your turn · a full run takes about 10 minutes</p>
    </div>`;
  document.getElementById('btn-start').addEventListener('click', () => {
    sfx.coin(); newRun(); renderMap();
  });
}

// ------------------------------------------------------------------ map
function renderMap() {
  G.screen = 'map';
  renderStats();
  const { map, pos } = G.run;
  const reach = new Set(reachableNodes(map, pos).map((n) => `${n.row},${n.col}`));
  const all = [...map.rows.flat(), map.boss];
  let edges = '';
  for (const node of all) {
    if (node.kind === 'boss') continue;
    for (const col of node.next) {
      const to = nodeAt(map, node.row + 1, col);
      const hot = pos && node.row === pos.row && node.col === pos.col;
      edges += `<line x1="${node.x}%" y1="${node.y}%" x2="${to.x}%" y2="${to.y}%"
        stroke="${hot ? '#f4c95d' : '#43508a'}" stroke-width="${hot ? 3 : 2}" stroke-dasharray="5 5" opacity=".85"/>`;
    }
  }
  const nodesHtml = all.map((node) => {
    const key = `${node.row},${node.col}`;
    const isCurrent = pos && node.row === pos.row && node.col === pos.col;
    const cls = ['map-node', node.kind === 'boss' ? 'boss-node' : '',
      reach.has(key) ? 'reachable' : '', node.visited ? 'visited' : '', isCurrent ? 'current' : ''].join(' ');
    return `<button type="button" class="${cls}" style="left:${node.x}%;top:${node.y}%"
      data-row="${node.row}" data-col="${node.col}" ${reach.has(key) ? '' : 'disabled'}
      title="${KIND_INFO[node.kind].label} — ${KIND_INFO[node.kind].blurb}">
      <span class="node-ico">${iconSvg(NODE_ICONS[node.kind], node.kind === 'boss' ? '#ff7a8a' : node.kind === 'elite' ? '#f4c95d' : '#cfe0ff')}</span>
      <span class="node-lbl">${KIND_INFO[node.kind].label}</span></button>`;
  }).join('');
  stage.innerHTML = `
    <h2 class="screen-title">The Observatory Tower</h2>
    <p class="screen-sub">${pos ? 'Choose your next room — the glowing doors are within reach.' : 'Eight floors of stacks, then the dome. Choose a door to begin.'}</p>
    <div class="map-wrap">
      <div class="map-board"><svg class="edges" aria-hidden="true">${edges}</svg>${nodesHtml}</div>
      <aside class="side-panel">
        <h3>Your climb</h3>
        <p>HP <b>${G.run.hp}/${G.run.maxHp}</b> · Gold <b>${G.run.gold}</b> · Deck <b>${G.run.deck.length} cards</b></p>
        <p style="margin:8px 0">${G.run.relics.length ? 'Relics: ' + G.run.relics.map((id) => esc(RELICS[id].name)).join(', ') : 'No relics yet — elites carry them.'}</p>
        <h3 style="margin-top:14px">Rooms</h3>
        ${Object.entries(KIND_INFO).map(([kind, info]) => `
          <div class="legend-row">${iconSvg(NODE_ICONS[kind], '#cfe0ff')}<span><b>${info.label}</b> — ${info.blurb}</span></div>`).join('')}
        <h3 style="margin-top:14px">Cartographer's tip</h3>
        <p>Block fades at the start of your turn, Poison does not. A thin deck draws its best cards far more often — the shop will happily burn your weakest page.</p>
      </aside>
    </div>`;
  stage.querySelectorAll('.map-node.reachable').forEach((el) => {
    el.addEventListener('click', () => enterNode(Number(el.dataset.row), Number(el.dataset.col)));
  });
}

function enterNode(row, col) {
  const node = nodeAt(G.run.map, row, col);
  node.visited = true;
  G.run.pos = { row, col };
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node);
  else if (node.kind === 'rest') renderRest();
  else if (node.kind === 'shop') renderShop();
  else renderEvent();
}

// ------------------------------------------------------------------ combat
function makeEnemy(id, row) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + rand(def.hp[1] - def.hp[0] + 1) + (def.boss ? 0 : Math.floor(row / 3) * 3);
  return {
    uid: uid++, id, def, hp, maxHp: hp, block: 0,
    status: { vuln: 0, weak: 0, poison: 0, strength: 0 },
    intentIdx: rand(def.pattern.length),
  };
}
const enemyIntent = (e) => e.def.pattern[e.intentIdx % e.def.pattern.length];

function startCombat(node) {
  const ids = encounterFor(node.row, rng, node.kind);
  G.combat = {
    node, kind: node.kind, turn: 0, busy: false, selected: null,
    enemies: ids.map((id) => makeEnemy(id, node.row)),
    drawPile: shuffle(G.run.deck), hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, block: 0,
    status: { vuln: 0, weak: 0, poison: 0, strength: hasRelic('ironQuill') ? 1 : 0 },
    powers: { blockPerTurn: 0, energyPerTurn: 0 },
    log: [],
  };
  if (hasRelic('brassKey')) G.combat.block += 6;
  log(`<span class="log-turn">${node.kind === 'boss' ? 'The dome. The Unwritten Index opens itself.' : node.kind === 'elite' ? 'An elite guards these shelves!' : 'A fight among the stacks!'}</span>`);
  beginPlayerTurn(true);
  renderCombat();
}

function log(html) {
  G.combat.log.push(html);
  if (G.combat.log.length > 40) G.combat.log.shift();
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
      log('You reshuffle your discard into a fresh deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  c.block = first && hasRelic('brassKey') ? c.block : 0;
  if (c.powers.blockPerTurn) c.block += c.powers.blockPerTurn;
  c.maxEnergy = 3 + c.powers.energyPerTurn;
  c.energy = c.maxEnergy + (first && hasRelic('cometCharm') ? 1 : 0);
  // Poison ticks at the start of your turn, then fades by one.
  if (c.status.poison > 0) {
    hurtPlayer(c.status.poison, true);
    log(`<span class="log-bad">Poison bites you for ${c.status.poison}.</span>`);
    c.status.poison--;
    if (G.run.hp <= 0) return;
  }
  drawCards(5 + (first && hasRelic('wideLens') ? 1 : 0));
  log(`<span class="log-turn">— Turn ${c.turn} · Energy ${c.energy} —</span>`);
}

function hurtPlayer(amount, ignoreBlock = false) {
  const c = G.combat;
  let left = amount;
  if (!ignoreBlock && c.block > 0) {
    const absorbed = Math.min(c.block, left);
    c.block -= absorbed; left -= absorbed;
    if (absorbed > 0) floaterAt(document.getElementById('hero-card'), `Blocked ${absorbed}`, 'blocked');
  }
  if (left > 0) {
    G.run.hp -= left;
    floaterAt(document.getElementById('hero-card'), `-${left} HP`, 'dmg');
    document.getElementById('hero-card')?.classList.add('shake');
    sfx.hurt();
  }
  renderStats();
  return left;
}

function damageEnemy(enemy, base, sourceName) {
  const c = G.combat;
  let dmg = base + c.status.strength;
  if (c.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  let left = dmg;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, left);
    enemy.block -= absorbed; left -= absorbed;
  }
  enemy.hp -= left;
  const el = document.querySelector(`[data-enemy="${enemy.uid}"]`);
  floaterAt(el, left > 0 ? `-${left}` : 'Blocked', left > 0 ? 'dmg' : 'blocked');
  el?.classList.add('shake');
  sfx.hit();
  log(`${esc(sourceName)} hits <b>${esc(enemy.def.name)}</b> for ${left}${dmg !== left ? ` (${dmg - left} blocked)` : ''}.`);
  if (enemy.hp <= 0) log(`<span class="log-good">${esc(enemy.def.name)} is shelved for good.</span>`);
}

const aliveEnemies = () => G.combat.enemies.filter((e) => e.hp > 0);
const needsTarget = (s) => !s.all && (s.dmg || s.vuln || s.weak || s.poison);

function playCard(handIdx, target) {
  const c = G.combat;
  if (c.busy) return;
  const card = c.hand[handIdx];
  if (!card) return;
  const s = cardStats(card);
  if (s.cost > c.energy) return;
  if (needsTarget(s) && aliveEnemies().length > 1 && !target) {
    c.selected = c.selected === handIdx ? null : handIdx;
    renderCombat();
    return;
  }
  const foe = target || aliveEnemies()[0];
  c.selected = null;
  c.energy -= s.cost;
  c.hand.splice(handIdx, 1);
  G.run.cardsPlayed++;
  sfx.play();
  log(`You play <b>${esc(s.name)}${card.up ? '+' : ''}</b>.`);
  if (s.block) { c.block += s.block; floaterAt(document.getElementById('hero-card'), `+${s.block} Block`, 'blocked'); sfx.block(); }
  if (s.heal) {
    const healed = Math.min(s.heal, G.run.maxHp - G.run.hp);
    G.run.hp += healed;
    floaterAt(document.getElementById('hero-card'), `+${healed} HP`, 'heal');
  }
  if (s.strength) { c.status.strength += s.strength; floaterAt(document.getElementById('hero-card'), `+${s.strength} Strength`, 'buff'); }
  if (s.blockPerTurn) c.powers.blockPerTurn += s.blockPerTurn;
  if (s.energyPerTurn) { c.powers.energyPerTurn += s.energyPerTurn; c.energy += s.energyPerTurn; }
  if (s.energy) c.energy += s.energy;
  const targets = s.all ? aliveEnemies() : (foe ? [foe] : []);
  for (const t of targets) {
    if (s.vuln) t.status.vuln += s.vuln;
    if (s.weak) t.status.weak += s.weak;
    if (s.poison) t.status.poison += s.poison;
    if (s.dmg) for (let h = 0; h < (s.hits || 1); h++) if (t.hp > 0) damageEnemy(t, s.dmg, s.name);
  }
  if (s.draw) { drawCards(s.draw); sfx.draw(); }
  if (s.exhaust || s.type === 'power') c.exhausted.push(card);
  else c.discard.push(card);
  renderStats();
  if (aliveEnemies().length === 0) return victory();
  renderCombat();
}

async function endTurn() {
  const c = G.combat;
  if (c.busy) return;
  c.busy = true;
  c.selected = null;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.status.weak > 0) c.status.weak--;
  if (c.status.vuln > 0) c.status.vuln--;
  renderCombat();
  await sleep(420);
  for (const enemy of aliveEnemies()) {
    if (G.run.hp <= 0) break;
    // Enemy poison ticks before it acts.
    if (enemy.status.poison > 0) {
      enemy.hp -= enemy.status.poison;
      floaterAt(document.querySelector(`[data-enemy="${enemy.uid}"]`), `Poison -${enemy.status.poison}`, 'dmg');
      log(`Poison eats <b>${esc(enemy.def.name)}</b> for ${enemy.status.poison}.`);
      enemy.status.poison--;
      renderCombat();
      await sleep(480);
      if (enemy.hp <= 0) { log(`<span class="log-good">${esc(enemy.def.name)} dissolves.</span>`); continue; }
    }
    enemy.block = 0;
    const intent = enemyIntent(enemy);
    enemy.intentIdx++;
    if (intent.kind === 'atk') {
      for (let h = 0; h < (intent.hits || 1); h++) {
        let dmg = intent.dmg + enemy.status.strength;
        if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
        const taken = hurtPlayer(Math.max(0, dmg));
        log(`<b>${esc(enemy.def.name)}</b> attacks for ${dmg}${taken < dmg ? ` — you take ${taken}` : ''}.`);
        renderCombat();
        await sleep(520);
        if (G.run.hp <= 0) break;
      }
    } else if (intent.kind === 'blk') {
      enemy.block += intent.block;
      floaterAt(document.querySelector(`[data-enemy="${enemy.uid}"]`), `+${intent.block} Block`, 'blocked');
      log(`<b>${esc(enemy.def.name)}</b> braces behind ${intent.block} Block.`);
      sfx.block();
    } else if (intent.kind === 'buff') {
      enemy.status.strength += intent.strength || 0;
      floaterAt(document.querySelector(`[data-enemy="${enemy.uid}"]`), intent.label, 'buff');
      log(`<b>${esc(enemy.def.name)}</b> grows stronger (${intent.label}).`);
    } else if (intent.kind === 'debuff') {
      if (intent.weak) c.status.weak += intent.weak;
      if (intent.vuln) c.status.vuln += intent.vuln;
      if (intent.poison) c.status.poison += intent.poison;
      floaterAt(document.getElementById('hero-card'), intent.label, 'dmg');
      log(`<b>${esc(enemy.def.name)}</b> curses you: ${intent.label}.`);
    }
    if (enemy.status.weak > 0) enemy.status.weak--;
    if (enemy.status.vuln > 0) enemy.status.vuln--;
    renderCombat();
    await sleep(460);
  }
  if (G.run.hp <= 0) return defeat();
  if (aliveEnemies().length === 0) return victory();
  c.busy = false;
  beginPlayerTurn();
  if (G.run.hp <= 0) return defeat();
  renderCombat();
}

function victory() {
  const c = G.combat;
  G.run.battlesWon++;
  sfx.win();
  if (hasRelic('archivistTea')) G.run.hp = Math.min(G.run.maxHp, G.run.hp + 4);
  if (c.kind === 'boss') return renderEnd(true);
  let gold = c.kind === 'elite' ? 55 + rand(30) : 18 + rand(18) + c.node.row * 2;
  if (hasRelic('gildedIndex')) gold = Math.round(gold * 1.4);
  G.run.gold += gold;
  G.run.goldEarned += gold;
  const choices = [];
  const nChoices = hasRelic('starCompass') ? 4 : 3;
  while (choices.length < nChoices) {
    const id = rollReward(rng, c.kind === 'elite');
    if (!choices.includes(id)) choices.push(id);
  }
  let relicOffer = null;
  if (c.kind === 'elite') {
    const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
    if (unowned.length) relicOffer = pick(unowned);
  }
  renderReward(gold, choices, relicOffer);
}

function defeat() {
  sfx.lose();
  renderEnd(false);
}

function renderCombat() {
  G.screen = 'combat';
  renderStats();
  const c = G.combat;
  const enemies = c.enemies.map((e) => {
    const intent = enemyIntent(e);
    const icon = intent.kind === 'atk' ? 'sword' : intent.kind === 'blk' ? 'shield' : intent.kind === 'buff' ? 'buff' : 'debuff';
    const targetable = c.selected !== null && e.hp > 0;
    return `
    <div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-enemy="${e.uid}" ${targetable ? 'role="button" tabindex="0"' : ''}>
      ${e.hp > 0 ? `<div><span class="intent ${intent.kind}" title="Next move">${iconSvg(icon)} ${intentLabel(intent, e.status.strength)}</span></div>` : '<div><span class="intent blk">Shelved</span></div>'}
      <div class="art">${creatureSvg(e.def.art, e.def.color)}</div>
      <h3>${esc(e.def.name)}</h3>
      <div class="kind">${esc(e.def.kind)}</div>
      <div class="hp-line"><span>${Math.max(0, e.hp)}/${e.maxHp}</span>
        <span class="hp-track"><span class="hp-fill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></span></span>
        ${e.block > 0 ? `<span class="block-badge">${iconSvg('shield', '#bfe9ff')}${e.block}</span>` : ''}</div>
      ${statusChips(e.status)}
    </div>`;
  }).join('');
  const handHtml = c.hand.map((card, i) => {
    const s = cardStats(card);
    return `<span data-hand="${i}"></span>`;
  }).join('');
  stage.innerHTML = `
    <div class="combat-top">
      <div class="fighter" id="hero-card">
        <div><span class="intent blk">${iconSvg('shield')} Block ${c.block}</span></div>
        <div class="art">${creatureSvg('hero', '#2f7d70')}</div>
        <h3>The Cartographer</h3>
        <div class="kind">that's you</div>
        <div class="hp-line"><span>${Math.max(0, G.run.hp)}/${G.run.maxHp}</span>
          <span class="hp-track"><span class="hp-fill player" style="width:${Math.max(0, (G.run.hp / G.run.maxHp) * 100)}%"></span></span>
          ${c.block > 0 ? `<span class="block-badge">${iconSvg('shield', '#bfe9ff')}${c.block}</span>` : ''}</div>
        ${statusChips(c.status)}
      </div>
      <div class="arena-mid">
        <div class="versus">Floor <b>${c.node.row + 1}</b> · Turn <b>${c.turn}</b> · ${c.kind === 'boss' ? 'the dome' : c.kind}</div>
        <div id="combat-log">${c.log.map((l) => `<div>${l}</div>`).join('')}</div>
      </div>
      <div class="fighter" style="display:flex;flex-direction:column;justify-content:center;gap:6px">
        <div class="kind">enemy intent</div>
        <p style="color:var(--muted);font-size:13.5px;line-height:1.55">The badge above each foe is its next move.
        <b style="color:#ffb3bc">Red</b> hits you, <b style="color:#9fe8c9">teal</b> blocks,
        <b style="color:#ffe2a0">gold</b> buffs, <b style="color:#d8ccff">violet</b> curses.</p>
        <p style="color:var(--muted);font-size:13.5px;line-height:1.55">Vulnerable: +50% damage taken.<br>Weak: −25% damage dealt.<br>Poison: ticks each turn.</p>
      </div>
    </div>
    <div class="enemy-row n${Math.min(3, c.enemies.length)}" style="margin-top:14px">${enemies}</div>
    <div class="hand-zone">
      <div>
        <div class="energy-orb" title="Energy"><span class="e-num">${c.energy}/${c.maxEnergy}</span><span class="e-lbl">ENERGY</span></div>
        <div class="pile-box">Draw pile <b>${c.drawPile.length}</b></div>
      </div>
      <div>
        <div id="hand">${handHtml}</div>
        <div class="hand-hint">${c.selected !== null
          ? '<b>Choose a target</b> — click a glowing enemy (Esc to cancel).'
          : c.busy ? 'The enemy is moving…' : 'Click a card to play it · keys 1–9 work too'}</div>
      </div>
      <div>
        <button class="big-btn end-turn" id="btn-end" type="button" ${c.busy ? 'disabled' : ''}>End Turn</button>
        <div class="pile-box">Discard <b>${c.discard.length}</b> · Exhaust <b>${c.exhausted.length}</b></div>
      </div>
    </div>`;
  const handEl = document.getElementById('hand');
  handEl.innerHTML = '';
  c.hand.forEach((card, i) => {
    const s = cardStats(card);
    handEl.appendChild(cardElement(card, {
      disabled: c.busy || s.cost > c.energy,
      selected: c.selected === i,
      keyHint: i + 1,
      onClick: () => playCard(i),
    }));
  });
  if (c.hand.length === 0) handEl.innerHTML = '<p style="color:var(--muted);align-self:center">No cards in hand — end your turn.</p>';
  stage.querySelectorAll('.fighter.targetable').forEach((el) => {
    el.addEventListener('click', () => {
      const enemy = c.enemies.find((e) => String(e.uid) === el.dataset.enemy);
      if (c.selected !== null && enemy) playCard(c.selected, enemy);
    });
  });
  document.getElementById('btn-end').addEventListener('click', endTurn);
  const logEl = document.getElementById('combat-log');
  logEl.scrollTop = logEl.scrollHeight;
}

// ------------------------------------------------------------------ reward / rest / shop / event
function renderReward(gold, choices, relicOffer) {
  G.screen = 'reward';
  renderStats();
  stage.innerHTML = `
    <h2 class="screen-title">Victory — the shelf is yours</h2>
    <p class="loot-line">You found <b>${gold} gold</b>${relicOffer ? ` and a relic: <b>${esc(RELICS[relicOffer].name)}</b> (${esc(RELICS[relicOffer].text)})` : ''}.</p>
    <p class="screen-sub">Draft one card into your deck, or skip to keep it lean.</p>
    <div class="pick-row" id="reward-row"></div>
    <div class="center-row"><button class="ghost-btn" id="btn-skip" type="button">Skip — take no card</button></div>`;
  const row = document.getElementById('reward-row');
  choices.forEach((id) => {
    const wrap = document.createElement('div');
    wrap.appendChild(cardElement(inst(id), {
      onClick: () => {
        G.run.deck.push(inst(id));
        if (relicOffer) gainRelic(relicOffer);
        sfx.coin(); renderMap();
      },
    }));
    row.appendChild(wrap);
  });
  document.getElementById('btn-skip').addEventListener('click', () => {
    if (relicOffer) gainRelic(relicOffer);
    renderMap();
  });
}

function gainRelic(id) {
  if (hasRelic(id)) return;
  G.run.relics.push(id);
  if (id === 'paperHeart') { G.run.maxHp += 12; G.run.hp += 12; }
  renderStats();
}

function renderRest() {
  G.screen = 'rest';
  renderStats();
  const healAmt = Math.floor(G.run.maxHp * 0.3);
  stage.innerHTML = `
    <h2 class="screen-title">A Reading Nook</h2>
    <p class="screen-sub">Lamplight, a kettle, and a moment to breathe before the next floor. Choose one:</p>
    <div class="choice-col">
      <button class="choice-btn" id="rest-heal" type="button">Rest and recover<small>Heal ${healAmt} HP (30% of max). You are at ${G.run.hp}/${G.run.maxHp}.</small></button>
      <button class="choice-btn" id="rest-upgrade" type="button">Annotate a card<small>Upgrade one card in your deck — permanently stronger.</small></button>
    </div>`;
  document.getElementById('rest-heal').addEventListener('click', () => {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + healAmt);
    sfx.win(); renderMap();
  });
  document.getElementById('rest-upgrade').addEventListener('click', () => renderDeckPicker('Upgrade which card?', (card) => {
    card.up = true; sfx.coin(); renderMap();
  }, (card) => !card.up));
}

function renderDeckPicker(title, onPick, filterFn) {
  G.screen = 'picker';
  renderStats();
  stage.innerHTML = `
    <h2 class="screen-title">${esc(title)}</h2>
    <p class="screen-sub">Your deck has ${G.run.deck.length} cards. Click one.</p>
    <div class="deck-grid" id="picker-grid"></div>
    <div class="center-row"><button class="ghost-btn" id="picker-back" type="button">Back</button></div>`;
  const grid = document.getElementById('picker-grid');
  G.run.deck.forEach((card) => {
    const ok = !filterFn || filterFn(card);
    grid.appendChild(cardElement(card, { disabled: !ok, onClick: () => onPick(card) }));
  });
  document.getElementById('picker-back').addEventListener('click', renderMap);
}

function renderShop() {
  G.screen = 'shop';
  renderStats();
  if (!G.shop || G.shop.floor !== G.run.pos.row) {
    const cards = [];
    while (cards.length < 3) {
      const id = rollReward(rng, false);
      if (!cards.includes(id)) cards.push(id);
    }
    const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
    G.shop = { floor: G.run.pos.row, cards, relic: unowned.length ? pick(unowned) : null, removed: false };
  }
  const shop = G.shop;
  stage.innerHTML = `
    <h2 class="screen-title">The Marginalia Market</h2>
    <p class="screen-sub">"Fine pages, fair prices, no refunds." You carry <b style="color:var(--gold)">${G.run.gold} gold</b>.</p>
    <div class="pick-row" id="shop-row"></div>
    <div class="choice-col">
      ${shop.relic ? `<button class="choice-btn" id="shop-relic" type="button" ${G.run.gold < 140 ? 'disabled' : ''}>
        Relic: ${esc(RELICS[shop.relic].name)} — 140 gold<small>${esc(RELICS[shop.relic].text)}</small></button>` : ''}
      <button class="choice-btn" id="shop-remove" type="button" ${shop.removed || G.run.gold < 75 ? 'disabled' : ''}>
        Burn a page — 75 gold<small>Remove one card from your deck for good. ${shop.removed ? '(already used here)' : ''}</small></button>
      <button class="choice-btn" id="shop-leave" type="button">Leave the market<small>Back to the tower map.</small></button>
    </div>`;
  const row = document.getElementById('shop-row');
  shop.cards.forEach((id, i) => {
    const price = cardPrice(id);
    const wrap = document.createElement('div');
    if (id) {
      wrap.appendChild(cardElement(inst(id), {
        disabled: G.run.gold < price,
        onClick: () => {
          G.run.gold -= price;
          G.run.deck.push(inst(id));
          shop.cards[i] = null;
          sfx.coin(); renderShop();
        },
      }));
      const tag = document.createElement('div');
      tag.className = 'price-tag';
      tag.textContent = `${price} gold`;
      wrap.appendChild(tag);
    } else {
      wrap.innerHTML = '<div class="price-tag" style="padding:110px 30px">SOLD</div>';
    }
    row.appendChild(wrap);
  });
  document.getElementById('shop-relic')?.addEventListener('click', () => {
    G.run.gold -= 140; gainRelic(shop.relic); shop.relic = null; sfx.coin(); renderShop();
  });
  document.getElementById('shop-remove').addEventListener('click', () => {
    renderDeckPicker('Burn which page?', (card) => {
      G.run.gold -= 75;
      G.run.deck = G.run.deck.filter((c) => c.uid !== card.uid);
      shop.removed = true;
      sfx.hit(); renderShop();
    });
  });
  document.getElementById('shop-leave').addEventListener('click', () => { G.shop = null; renderMap(); });
}

const EVENTS = [
  {
    title: 'The Whispering Globe',
    body: 'A brass globe turns by itself, continents rearranging into a map of somewhere that does not exist yet.',
    choices: [
      { label: 'Study the new coastline', small: 'Gain a random uncommon card.', apply: () => { const id = rollReward(rng, true); G.run.deck.push(inst(id)); return `You copy a page: ${CARDS[id].name} joins your deck.`; } },
      { label: 'Spin it hard and walk away', small: 'Gain 45 gold from the coin slot beneath it.', apply: () => { G.run.gold += 45; return 'The globe rattles. 45 gold spills out.'; } },
    ],
  },
  {
    title: 'A Fountain of Ink',
    body: 'Black ink wells up in a marble basin. It smells faintly of rain and old letters.',
    choices: [
      { label: 'Drink deeply', small: 'Heal 14 HP, but the ink stains: lose 20 gold to the basin keeper.', apply: () => { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 14); G.run.gold = Math.max(0, G.run.gold - 20); return 'Bitter, then strangely restful. +14 HP.'; } },
      { label: 'Dip your quill', small: 'Upgrade a random card in your deck.', apply: () => { const c = pick(G.run.deck.filter((x) => !x.up)) || pick(G.run.deck); c.up = true; return `${CARDS[c.id].name} is now upgraded.`; } },
      { label: 'Leave it be', small: 'Nothing happens. Probably.', apply: () => 'You back away slowly. The ink settles.' },
    ],
  },
  {
    title: 'The Locked Cabinet',
    body: 'Behind glass: a relic, a purse, and a note reading "break glass only if certain."',
    choices: [
      { label: 'Break the glass', small: 'Take 8 damage, gain a random relic.', apply: () => { G.run.hp -= 8; const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id)); if (unowned.length) { const id = pick(unowned); gainRelic(id); return `Shards everywhere. You claim the ${RELICS[id].name}.`; } return 'Empty. Just shards and regret.'; } },
      { label: 'Pick the lock', small: 'Gain 60 gold, no damage.', apply: () => { G.run.gold += 60; return 'Click. 60 gold, cleanly taken.'; } },
    ],
  },
];

function renderEvent() {
  G.screen = 'event';
  renderStats();
  const ev = pick(EVENTS);
  stage.innerHTML = `
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="screen-sub">${esc(ev.body)}</p>
    <div class="choice-col" id="event-choices"></div>
    <p class="screen-sub" id="event-result"></p>`;
  const col = document.getElementById('event-choices');
  ev.choices.forEach((choice) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.innerHTML = `${esc(choice.label)}<small>${esc(choice.small)}</small>`;
    btn.addEventListener('click', () => {
      const result = choice.apply();
      renderStats();
      if (G.run.hp <= 0) return defeat();
      col.innerHTML = '';
      document.getElementById('event-result').textContent = result;
      const cont = document.createElement('button');
      cont.type = 'button';
      cont.className = 'big-btn';
      cont.textContent = 'Continue climbing';
      cont.addEventListener('click', renderMap);
      col.appendChild(cont);
      sfx.coin();
    });
    col.appendChild(btn);
  });
}

// ------------------------------------------------------------------ end screens
function renderEnd(won) {
  G.screen = 'end';
  renderStats();
  const r = G.run;
  stage.innerHTML = `
    <div class="end-wrap">
      <h2 class="screen-title" style="color:${won ? 'var(--gold)' : 'var(--rose)'}">${won ? 'The Index Is Rewritten' : 'Your Story Ends Here'}</h2>
      <p class="screen-sub">${won
        ? 'Dawn breaks over the observatory. Every erased name returns to the ledger — including, at last, your own.'
        : 'The stacks close over another cartographer. But the tower keeps your maps, and the next climb starts wiser.'}</p>
      <div class="run-summary">
        <div class="summary-chip"><div class="v">${r.battlesWon}</div><div class="k">Battles won</div></div>
        <div class="summary-chip"><div class="v">${r.deck.length}</div><div class="k">Cards drafted</div></div>
        <div class="summary-chip"><div class="v">${r.relics.length}</div><div class="k">Relics found</div></div>
        <div class="summary-chip"><div class="v">${r.goldEarned}</div><div class="k">Gold earned</div></div>
        <div class="summary-chip"><div class="v">${r.cardsPlayed}</div><div class="k">Cards played</div></div>
      </div>
      <button class="big-btn" id="btn-again" type="button">${won ? 'Climb again' : 'Try another climb'}</button>
    </div>`;
  document.getElementById('btn-again').addEventListener('click', () => {
    rng = mulberry32(Date.now() % 100000);
    newRun(); renderMap();
  });
}

// ------------------------------------------------------------------ overlays + keys
function showOverlay(html) {
  overlay.innerHTML = `<div class="overlay-box">${html}
    <div class="center-row"><button class="big-btn" id="overlay-close" type="button">Close</button></div></div>`;
  overlay.hidden = false;
  document.getElementById('overlay-close').addEventListener('click', () => { overlay.hidden = true; });
}
overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.hidden = true; });

document.getElementById('btn-deck').addEventListener('click', () => {
  if (!G.run) return showOverlay('<h2>No run yet</h2><p>Begin a climb and your deck will appear here.</p>');
  showOverlay(`<h2>Your deck (${G.run.deck.length} cards)</h2><div class="deck-grid" id="overlay-deck"></div>`);
  const grid = document.getElementById('overlay-deck');
  [...G.run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name))
    .forEach((card) => grid.appendChild(cardElement(card, { disabled: true })));
});
document.getElementById('btn-help').addEventListener('click', () => showOverlay(`
  <h2>How to play Lumen Ledger</h2>
  <p>Climb the tower map room by room. In battle you draw 5 cards a turn and have 3 Energy to spend.
  Enemies telegraph their next move with an intent badge — plan around it.</p>
  <ul>
    <li><b>Attacks</b> deal damage (click an enemy to target when several are present).</li>
    <li><b>Skills</b> grant Block, draw cards, and apply Vulnerable, Weak or Poison.</li>
    <li><b>Powers</b> stay in effect for the whole fight.</li>
    <li>Block absorbs damage, then fades at the start of your turn.</li>
    <li>Win to draft 1 of 3 cards. Elites also drop a relic. Rest heals or upgrades; the shop sells and removes cards.</li>
    <li>Beat The Unwritten Index on the top floor to win the run. HP carries between rooms — choose your road.</li>
  </ul>
  <p>Keys: 1–9 play a card, E or Space ends the turn, Esc cancels targeting.</p>`));
const soundBtn = document.getElementById('btn-sound');
soundBtn.addEventListener('click', () => {
  setSound(!soundOn());
  soundBtn.textContent = `Sound: ${soundOn() ? 'on' : 'off'}`;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    overlay.hidden = true;
    if (G.combat && G.combat.selected !== null) { G.combat.selected = null; renderCombat(); }
    return;
  }
  if (G.screen !== 'combat' || !overlay.hidden) return;
  if (e.key >= '1' && e.key <= '9') playCard(Number(e.key) - 1);
  else if (e.key.toLowerCase() === 'e' || e.key === ' ') { e.preventDefault(); endTurn(); }
});

// ------------------------------------------------------------------ screenshot staging
// ?shot=combat|map|reward|boss stages a real mid-run state so the maker's screenshots
// show the game exactly as it plays, deterministically with ?seed=.
function stageShot(kind) {
  newRun();
  const r = G.run;
  r.hp = 63; r.gold = 142;
  r.deck = ['inkSlash', 'inkSlash', 'marginGuard', 'marginGuard', 'starChart', 'cometTail',
    'venomInk', 'paperStorm', 'heavyTome', 'ironBookmark', 'inkWell', 'constellation']
    .map((id, i) => inst(id, i === 8));
  r.relics = ['brassKey', 'ironQuill'];
  r.pos = { row: 3, col: 1 };
  for (let row = 0; row <= 3; row++) r.map.rows[row][1].visited = true;
  if (kind === 'map') return renderMap();
  if (kind === 'reward') {
    r.battlesWon = 4;
    return renderReward(38, ['meteorIndex', 'grandOrrery', 'quillFlurry'], null);
  }
  const boss = kind === 'boss';
  const node = boss ? r.map.boss : r.map.rows[3][1];
  if (boss) { r.pos = { row: 8, col: 1 }; r.hp = 71; }
  G.combat = {
    node, kind: boss ? 'boss' : 'battle', turn: boss ? 4 : 2, busy: false, selected: null,
    enemies: boss
      ? [{ ...makeEnemy('unwritten', 8), uid: 900, hp: 96, status: { vuln: 2, weak: 0, poison: 4, strength: 3 }, intentIdx: 3 }]
      : [
          { ...makeEnemy('brassSentinel', 3), uid: 901, hp: 31, block: 0, status: { vuln: 1, weak: 0, poison: 0, strength: 0 }, intentIdx: 1 },
          { ...makeEnemy('paleScribe', 3), uid: 902, hp: 24, status: { vuln: 0, weak: 1, poison: 3, strength: 0 }, intentIdx: 1 },
        ],
    drawPile: r.deck.slice(0, 7), discard: r.deck.slice(7, 10), exhausted: [],
    hand: (boss
      ? ['finalChapter', 'aegisArchive', 'cometTail', 'starChart', 'footnote']
      : ['heavyTome', 'cometTail', 'marginGuard', 'venomInk', 'constellation'])
      .map((id, i) => inst(id, boss && i === 0)),
    energy: 3, maxEnergy: 3, block: boss ? 9 : 5,
    status: { vuln: 0, weak: 0, poison: 0, strength: boss ? 3 : 2 },
    powers: { blockPerTurn: 3, energyPerTurn: 0 },
    log: boss
      ? ['<span class="log-turn">— Turn 4 · Energy 3 —</span>',
         'You play <b>Exposed Spine</b>. Exposed Spine hits <b>The Unwritten Index</b> for 12.',
         'Poison eats <b>The Unwritten Index</b> for 4.',
         '<span class="log-bad">It is winding up a 24-damage erasure. Block, or finish it.</span>']
      : ['<span class="log-turn">— Turn 2 · Energy 3 —</span>',
         'You play <b>Star Chart</b>. The Brass Sentinel is Vulnerable.',
         '<b>Pale Scribe</b> curses you: Vulnerable 2.',
         'Poison eats <b>Pale Scribe</b> for 3. Read the intents, then spend your Energy.'],
  };
  renderCombat();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else renderTitle();
