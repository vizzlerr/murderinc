'use strict';
/* ============ MURDER INC. — engine ============ */

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const APP = () => $('#app');

/* ---------- pixel sprites ---------- */
const sprCache = {};
function spr(key, pal) {
  const ck = key + '|' + JSON.stringify(pal || {});
  if (sprCache[ck]) return sprCache[ck];
  const rows = SPR[key] || ICO[key] || ICO.skull;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d');
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    const c2 = (pal && pal[ch]) || ch;
    x.fillStyle = PAL[c2] || c2; x.fillRect(i, j, 1, 1);
  }));
  return (sprCache[ck] = { url: cv.toDataURL(), w, h });
}
function img(key, scale, pal, cls = '', id = '') {
  const s = spr(key, pal);
  return `<img ${id ? `id="${id}"` : ''} class="px ${cls}" src="${s.url}" width="${Math.round(s.w * scale)}" height="${Math.round(s.h * scale)}" alt="">`;
}
function brickTile(base, mortar, hi) {
  const S = 4, cv = document.createElement('canvas'); cv.width = 16 * S; cv.height = 16 * S;
  const x = cv.getContext('2d');
  x.fillStyle = mortar; x.fillRect(0, 0, 64, 64);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 4 : 0;
    for (let col = -1; col < 3; col++) {
      const bx = col * 8 + off, by = row * 4;
      x.fillStyle = base; x.fillRect((bx + 1) * S, (by + 1) * S, 7 * S, 3 * S);
      x.fillStyle = hi; x.fillRect((bx + 1) * S, (by + 1) * S, 7 * S, S);
    }
  }
  x.fillStyle = mortar;
  for (let i = 0; i < 5; i++) x.fillRect(rnd(0, 15) * S, rnd(0, 15) * S, S, S);
  return cv.toDataURL();
}

/* ---------- sound ---------- */
let AC = null;
function getAC() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC; }
function sfx(t) {
  if (META.muted) return;
  try {
    getAC();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
    const P = { hit: ['square', 220, 60, .12], block: ['triangle', 520, 300, .1], card: ['square', 660, 880, .05],
      coin: ['square', 988, 1318, .12], die: ['sawtooth', 300, 40, .4], buy: ['triangle', 660, 1320, .15],
      bad: ['sawtooth', 160, 90, .25], boss: ['sawtooth', 90, 60, .6], heal: ['sine', 440, 880, .25] }[t] || ['square', 440, 440, .05];
    o.type = P[0]; o.frequency.setValueAtTime(P[1], n); o.frequency.exponentialRampToValueAtTime(P[2], n + P[3]);
    g.gain.setValueAtTime(.08, n); g.gain.exponentialRampToValueAtTime(.001, n + P[3]);
    o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + P[3] + .02);
  } catch (e) { }
}

/* ---------- persistence ---------- */
const META_KEY = 'murderinc_meta_v1', RUN_KEY = 'murderinc_run_v1';
function loadJSON(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
let META = Object.assign({ diamonds: 0, unlocked: { vito: 1 }, perks: {}, runs: 0, wins: 0, best: 0, muted: 0, music: 1 }, loadJSON(META_KEY, {}));
const saveMeta = () => saveJSON(META_KEY, META);
let R = null, C = null, screen = 'title';
function saveRun() { if (R) saveJSON(RUN_KEY, R); }
function clearRun() { try { localStorage.removeItem(RUN_KEY); } catch (e) { } }

/* ---------- run helpers (used by data.js events) ---------- */
const act = () => ((Math.ceil(R.floor / 8) - 1) % 3) + 1;
const cyc = () => R ? Math.floor((R.floor - 1) / 24) : 0;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
let CYC_HP = 0.9, CYC_DMG = 0.55, CYC_CARD = 0.4;
/* Balance table: enemy HP and damage multipliers by fight type, per act [1, 2, 3]. Tuned with full-run simulations. */
let TUNE = {
  hp: { fight: [1.2, 1.25, 1.25], elite: [1.18, 1.18, 1.18], boss: [1.16, 1.2, 1.2] },
  dmg: { fight: [1.35, 1.35, 1.3], elite: [1.15, 1.15, 1.15], boss: [1.16, 1.2, 1.2] }
};
const tierName = k => ROMAN[k] || String(k + 1);
const hasP = id => !!R && (R.passives || []).includes(id);
function gainPassive(id) { if (!id || hasP(id)) return; (R.passives = R.passives || []).push(id); const p = PASSIVES[id]; if (p.get) p.get(R); }
function randPassive() { const p = Object.keys(PASSIVES).filter(k => !hasP(k)); return p.length ? pick(p) : null; }
function playerPal() { return Object.assign({}, CHARS[R ? R.ch : 'vito'].pal, (SUITS[META.suit] || SUITS.classic).pal); }
function applySkin() { const d = document.documentElement.dataset; d.skin = META.theme || 'crimson'; d.frame = META.frame || 'plain'; }
const has = id => !!R && R.relics.includes(id);
function addCard(id) { R.deck.push({ id, up: 0, uid: R.uid++ }); }
function gainRelic(id) { if (!id || has(id)) return; R.relics.push(id); const d = RELICS[id]; if (d.get) d.get(R); }
function addHeat(n) { if (n > 0 && has('crookedbadge')) n = Math.max(0, n - 1); R.heat = Math.max(0, Math.min(10, R.heat + n)); }
function healP(n) { R.hp = Math.min(R.maxHp, R.hp + n); }
function hurtPlayerRaw(n) { R.hp = Math.max(1, R.hp - n); }
function maxEnergy() { return 3 + ENERGY_RELICS.filter(has).length; }
function randRelic(rar) {
  const pool = Object.keys(RELICS).filter(k => RELICS[k].r === rar && !has(k));
  if (pool.length) return pick(pool);
  const any = Object.keys(RELICS).filter(k => 'cur'.includes(RELICS[k].r) && !has(k));
  return any.length ? pick(any) : null;
}
function upgradeRandom(n) {
  const c = shuffle(R.deck.filter(canUp)).slice(0, n); c.forEach(x => x.up = 1); return c.length;
}
function loseRarest() {
  const order = { r: 0, s: 1, u: 2, c: 3, b: 4 };
  const c = R.deck.filter(x => CARDS[x.id].ty !== 'cur').sort((a, b) => order[CARDS[a.id].r] - order[CARDS[b.id].r])[0];
  if (!c) return null; R.deck = R.deck.filter(x => x !== c); return CARDS[c.id].n;
}
const priceMult = () => (1 + 0.05 * R.heat) * (has('pen') ? 0.8 : 1) * (has('rabbit') ? 0.9 : 1) * (META.perks.inside ? 0.9 : 1);

/* ---------- cards ---------- */
const TYNAME = { atk: 'ATTACK', skl: 'SKILL', pow: 'POWER', cur: 'CURSE' };
const SCALE = { d: [1], all: [1], rnd: [1, 2], b: [1], heal: [1], nextb: [1], dbl: [1, 2], drain: [1], frenzy: [1], bl: [1], blall: [1], dmus: [1], dhex: [1, 2], dbleed: [1], curseburn: [1], burnhand: [1] };
const PW_SCALE = ['thorns', 'plating', 'regen', 'loan', 'cleanup', 'nowit', 'evileye', 'payroll'];
function scaleFx(fx) {
  const k = cyc(); if (!k) return fx;
  const m = 1 + CYC_CARD * k;
  return fx.map(o => {
    const s = SCALE[o[0]];
    if (s) { const n = [...o]; s.forEach(i => { if (typeof n[i] === 'number') n[i] = Math.round(n[i] * m); }); return n; }
    if (o[0] === 'pw' && PW_SCALE.includes(o[1])) return [o[0], o[1], Math.round(o[2] * m)];
    return o;
  });
}
function cd(card) {
  const d = CARDS[card.id];
  return Object.assign({}, d, { id: card.id, up: card.up, fx: scaleFx(card.up && d.u ? d.u : (d.fx || [])), cost: card.up && d.uc != null ? d.uc : d.c, name: d.n + (card.up ? '+' : '') });
}
function canUp(card) { const d = CARDS[card.id]; return !card.up && d.ty !== 'cur' && (d.u || d.uc != null); }
const TARGET_OPS = ['blx2', 'dbleed', 'dmus', 'dcover', 'dhex', 'drain', 'd', 'rnd', 'bl', 'wk', 'mk', 'dbl', 'frenzy', 'cashdmg', 'exe'];
const needsTarget = d => d.fx.some(o => TARGET_OPS.includes(o[0]));
function fxText(fx) {
  return fx.map(o => {
    const [k, a, b, c] = o;
    const vs = t => t ? ` (x2 vs ${cap(t)})` : '';
    switch (k) {
      case 'd': return `Deal ${a}${b > 1 ? ` x${b}` : ''}${vs(c)}.`;
      case 'all': return `Deal ${a}${b > 1 ? ` x${b}` : ''} to ALL${vs(c)}.`;
      case 'rnd': return `Deal ${a}-${b} damage.`;
      case 'b': return `Gain ${a} Cover.`;
      case 'bl': return `Apply ${a} Bleed.`;
      case 'blall': return `Apply ${a} Bleed to ALL.`;
      case 'wk': return `Apply ${a} Weak.`;
      case 'wkall': return `Apply ${a} Weak to ALL.`;
      case 'mk': return `Apply ${a} Marked.`;
      case 'mkall': return `Apply ${a} Marked to ALL.`;
      case 'mus': return `Gain ${a} Muscle.`;
      case 'dr': return `Draw ${a}.`;
      case 'en': return `Gain ${a} Nerve.`;
      case 'cash': return `Gain $${a}.`;
      case 'pay': return `Pay $${a}:`;
      case 'heal': return `Heal ${a}.`;
      case 'hurt': return `Lose ${a} HP.`;
      case 'bounty': return `Kill: +$${a}.`;
      case 'killheal': return `Kill: heal ${a}.`;
      case 'killen': return `Kill: +${a} Nerve.`;
      case 'killmax': return `Kill: +${a} Max HP.`;
      case 'pw': return POWTXT[a](b);
      case 'cashcover': return `Gain Cover equal to ${a}% of your cash (max ${b}).`;
      case 'cashdmg': return `Deal ${a}% of your cash as damage (max ${b}).`;
      case 'exe': return `If target is under ${a}% HP, it dies. Bosses take ${b} instead.`;
      case 'frenzy': return `Deal ${a} x${b}. Under 50% HP: x${c} instead.`;
      case 'dbl': return `Deal ${a}. +${b} if target is Bleeding.`;
      case 'nextb': return `Next turn: +${a} Cover.`;
      case 'drain': return `Deal ${a}. Heal ${b}% of the HP damage dealt.`;
      case 'blx2': return `Double the target's Bleed.`;
      case 'bltrig': return `Every enemy takes damage equal to its Bleed.`;
      case 'dbleed': return `Deal ${a} + ${b > 1 ? b + 'x ' : ''}the target's Bleed.`;
      case 'cashdraw': return `Draw 1 card per $${a} you carry (max ${b}).`;
      case 'dmus': return `Deal ${a}. Muscle counts ${b} times.`;
      case 'musx2': return `Double your Muscle.`;
      case 'dcover': return `Deal damage equal to your Cover.`;
      case 'bx2': return `Double your Cover.`;
      case 'dhex': return `Deal ${a}, +${b} per debuff on the target.`;
      case 'curseburn': return `Vanish every curse in hand. Deal ${a} to ALL per curse.`;
      case 'burnhand': return `Vanish your other cards. Deal ${a} to ALL per card.`;
    }
    return '';
  }).join(' ');
}
const cardText = d => d.d || (fxText(d.fx) + (d.x ? ' Vanish.' : ''));
function cardHTML(card, cls = '', attrs = '', price = null) {
  const d = cd(card);
  return `<div class="card ${d.ty} r-${d.r} ${cls}" ${attrs}>
    <div class="cost">${d.cost < 0 ? 'X' : d.cost}</div>
    <div class="cname${d.name.length > 15 ? ' long' : ''}">${esc(d.name)}</div>
    <div class="cart">${img(d.ic || 'skull', 3)}</div>
    <div class="ctype">${TYNAME[d.ty]}</div>${d.bt ? `<i class="btag" style="background:${BUILDS[d.bt].col}"></i>` : ''}
    <div class="cdesc${cardText(d).length > 44 ? ' long' : ''}">${esc(cardText(d))}</div>
    ${price != null ? `<div class="price">$${price}</div>` : ''}
  </div>`;
}
function rollCard(weights) {
  const x = Math.random() * 100;
  const rar = x < weights[2] ? 'r' : x < weights[2] + weights[1] ? 'u' : 'c';
  return pick(Object.keys(CARDS).filter(k => CARDS[k].r === rar));
}
function rollCards(n, weights) {
  const out = []; let guard = 0;
  while (out.length < n && guard++ < 50) { const k = rollCard(weights); if (!out.includes(k)) out.push(k); }
  return out;
}

/* ---------- UI helpers ---------- */
function toast(t, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2200);
}
function modal(html, cls = '') {
  closeModal();
  const m = document.createElement('div'); m.id = 'modal'; m.className = cls;
  m.innerHTML = `<div class="mbox">${html}</div>`; document.body.appendChild(m);
  return m;
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function hud() {
  const heatCls = R.heat >= 7 ? 'hot3' : R.heat >= 4 ? 'hot2' : R.heat >= 1 ? 'hot1' : '';
  return `<header class="hud">
    <span class="hp" data-a="info" data-t="hp">${img('heart', 2.5)}<b>${R.hp}/${R.maxHp}</b></span>
    <span class="cash" data-a="info" data-t="cash">${img('coin', 2.5)}<b>$${R.cash}</b></span>
    <span class="heat ${heatCls}" data-a="info" data-t="heat">${img('fire', 2.5)}<b>${R.heat}</b></span>
    <span class="fl">FL${R.floor}</span>
    <button class="ib" data-a="deck" aria-label="Deck">${img('book', 2.5)}<b>${R.deck.length}</b></button>
    <button class="ib" data-a="menu" aria-label="Menu"><b>II</b></button>
  </header>
  <div class="relics">${R.relics.map(r => `<button class="relic r${RELICS[r].r}" data-a="relic" data-r="${r}" aria-label="${esc(RELICS[r].n)}">${img(RELICS[r].ic, 3)}</button>`).join('')}${(R.passives || []).map(p => `<button class="relic pas" data-a="pas" data-p="${p}" aria-label="${esc(PASSIVES[p].n)}">${img(PASSIVES[p].b ? BUILDS[PASSIVES[p].b].ic : 'star', 3)}</button>`).join('')}${cyc() ? `<span class="cyc">CYCLE ${tierName(cyc())}</span>` : ''}</div>`;
}
const INFO = {
  hp: () => `Health. Hit zero and it's lights out. Speakeasies and some abilities heal you.`,
  cash: () => `Dirty money. Earned by killing monsters and finishing clean jobs. Spend it at the Black Market. Some cards cost cash to play.`,
  heat: () => `HEAT ${R.heat}/10. Every point makes monsters 7% tougher, adds +1 enemy damage per 3 Heat, and raises Black Market prices 5%. At Heat 4+, the Hunters' Guild starts setting up checkpoints. Lay low at a Speakeasy or pay people off to cool down.`
};

/* ---------- title & meta screens ---------- */
function showTitle() {
  screen = 'title'; C = null; closeModal();
  const saved = loadJSON(RUN_KEY, null);
  APP().innerHTML = `<section class="title">
    <div class="moon"></div>
    <div class="logo"><span class="l1">MURDER</span><span class="l2">INC.</span>
      <i class="drip" style="left:12%"></i><i class="drip" style="left:38%;animation-delay:.7s"></i><i class="drip" style="left:71%;animation-delay:1.4s"></i></div>
    <p class="tag">The family business is killing monsters.</p>
    <div class="hero">${img('torch', 5, null, 'torch')}${img('player', 7, playerPal())}${img('vampire', 6, { R: 't' }, 'flip')}${img('torch', 5, null, 'torch')}</div>
    <nav class="menu">
      ${saved ? `<button class="btn big" data-a="continue">CONTINUE</button>` : ''}
      <button class="btn big red" data-a="newrun">NEW RUN</button>
      <button class="btn" data-a="vault">THE VAULT ${img('diamond', 2)}${META.diamonds}</button>
      <button class="btn" data-a="playbook">THE PLAYBOOK</button>
      <button class="btn" data-a="howto">HOW TO PLAY</button>
      <div class="row"><button class="btn small" data-a="music">MUSIC: ${META.music ? 'ON' : 'OFF'}</button><button class="btn small" data-a="mute">SFX: ${META.muted ? 'OFF' : 'ON'}</button></div>
    </nav>
    <p class="stats">Runs ${META.runs} · Cities taken ${META.wins} · Deepest floor ${META.best}</p>
  </section>`;
}
function showChars() {
  screen = 'chars';
  APP().innerHTML = `<section class="scene">
    <h2>PICK YOUR BOSS</h2>
    <div class="chars">${Object.entries(CHARS).map(([k, c]) => {
      const un = META.unlocked[k];
      return `<div class="char ${un ? '' : 'locked'}">
        <div class="cimg">${img('player', 5, c.pal)}</div>
        <div class="cinfo"><b>${esc(c.n)}</b><p>${esc(c.d)}</p>
        <small>${c.hp} HP · $${c.cash} · ${esc(RELICS[c.relic].n)}: ${esc(RELICS[c.relic].d)}</small>
        ${un ? `<button class="btn red" data-a="start" data-c="${k}">TAKE THE JOB</button>`
          : `<button class="btn" data-a="unlock" data-c="${k}" ${META.diamonds >= c.cost ? '' : 'disabled'}>UNLOCK ${img('diamond', 2)}${c.cost}</button>`}
        </div></div>`;
    }).join('')}</div>
    <button class="btn" data-a="title">BACK</button>
  </section>`;
}
function showVault(tab = 'perks') {
  screen = 'vault';
  META.owned = META.owned || {};
  const tabs = [['perks', 'PERKS'], ['suits', 'SUITS'], ['themes', 'THEMES'], ['cards', 'CARDS']];
  let body = '';
  if (tab === 'perks') body = `<div class="perks">${Object.entries(PERKS).map(([k, p]) => {
      const lv = META.perks[k] || 0, maxed = lv >= p.max, cost = p.cost[lv];
      return `<div class="perk"><b>${p.n}</b> <span class="lv">${'■'.repeat(lv)}${'□'.repeat(p.max - lv)}</span><p>${p.d}</p>
        ${maxed ? '<em>MAXED</em>' : `<button class="btn" data-a="perk" data-p="${k}" ${META.diamonds >= cost ? '' : 'disabled'}>BUY ${img('diamond', 2)}${cost}</button>`}</div>`;
    }).join('')}</div>`;
  else {
    const kind = tab === 'suits' ? 'suit' : tab === 'themes' ? 'theme' : 'frame';
    const cat = { suit: SUITS, theme: THEMES, frame: FRAMES }[kind];
    const cur = META[kind] || Object.keys(cat)[0];
    body = `<div class="cosgrid">${Object.entries(cat).map(([k, c]) => {
      const own = c.cost === 0 || META.owned[kind + ':' + k], on = cur === k;
      const prev = kind === 'suit' ? img('player', 5, Object.assign({}, CHARS.vito.pal, c.pal))
        : kind === 'theme' ? `<span class="swatch sw-${k}"></span>`
        : `<span class="mini-card fr-${k}"></span>`;
      return `<button class="cos ${on ? 'on' : ''}" data-a="cos" data-k="${kind}" data-v="${k}" ${!own && META.diamonds < c.cost ? 'disabled' : ''}>
        <span class="cprev">${prev}</span><b>${esc(c.n)}</b><small>${esc(c.d)}</small>
        <em>${on ? 'EQUIPPED' : own ? 'EQUIP' : `${img('diamond', 2)} ${c.cost}`}</em></button>`;
    }).join('')}</div>`;
  }
  APP().innerHTML = `<section class="scene">
    <h2>THE VAULT</h2>
    <p class="sub">${img('diamond', 2)} <b>${META.diamonds}</b> blood diamonds. You earn them every run, win or lose: 1 per floor, 4 per boss, 10 per conquered city. Unlock new bosses on the NEW RUN screen.</p>
    <div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-a="vtab" data-t="${k}">${n}</button>`).join('')}</div>
    ${body}
    <button class="btn" data-a="title">BACK</button>
  </section>`;
}
function showPlaybook() {
  const owned = R ? new Set(R.deck.map(c => c.id)) : new Set();
  modal(`<h3>THE PLAYBOOK</h3>
  <p class="pbintro">Six ways to run your family. Cards with a colored corner belong to a build. Once your deck leans into one, more of its cards show up as rewards.</p>
  ${Object.entries(BUILDS).map(([b, B]) => {
    const cards = Object.keys(CARDS).filter(k => CARDS[k].bt === b);
    const rel = Object.keys(RELICS).filter(k => RELICS[k].b === b);
    const pas = Object.keys(PASSIVES).filter(k => PASSIVES[k].b === b);
    return `<div class="build" style="--bc:${B.col}">
      <div class="bh">${img(B.ic, 3)}<b>${B.n}</b>${R && deckBuild() === b ? '<em>YOUR BUILD</em>' : ''}</div>
      <p>${esc(B.d)}</p><p class="how">${esc(B.how)}</p>
      <div class="brow">${cards.map(k => cardHTML({ id: k, up: 0 }, owned.has(k) ? 'have' : '')).join('')}</div>
      <div class="bchips">${rel.map(k => `<span class="chip" title="${esc(RELICS[k].d)}">${img(RELICS[k].ic, 2)} ${esc(RELICS[k].n)}</span>`).join('')}
      ${pas.map(k => `<span class="chip trait">${esc(PASSIVES[k].n)}: ${esc(PASSIVES[k].d)}</span>`).join('')}</div>
    </div>`;
  }).join('')}
  <div class="build"><div class="bh">${img('star', 3)}<b>Universal Traits</b></div>
    <div class="bchips">${Object.keys(PASSIVES).filter(k => !PASSIVES[k].b).map(k => `<span class="chip trait">${esc(PASSIVES[k].n)}: ${esc(PASSIVES[k].d)}</span>`).join('')}</div></div>
  <button class="btn red" data-a="close">CLOSE</button>`, 'wide');
}
function showHowTo() {
  modal(`<h3>HOW TO PLAY</h3>
  <div class="howto">
  <p><b>The job:</b> fight your way up through 3 territories, 24 floors in all. A boss holds every 8th floor, and you always get one last drink at the Speakeasy before facing them.</p>
  <p><b>Endless:</b> after floor 24 you can cash out, or go deeper into Cycle II, III and beyond. Every cycle makes the monsters much tougher, and makes all of your cards 40% stronger too.</p>
  <p><b>Builds & Traits:</b> check The Playbook for six builds. Traits are permanent passives for the run, earned from bosses, the Training Den and risky odd jobs.</p>
  <p><b>Fights:</b> You get 3 ${'<i class="kw">Nerve</i>'} per turn. Tap a card to select it, then tap an enemy (or tap the card again) to play it. Enemy intents show what they will do next turn.</p>
  <p><b>Cover</b> blocks damage until your next turn. <b>Bleed</b> hurts every turn. <b>Weak</b> means 25% less damage. <b>Marked</b> means 50% more damage taken. <b>Muscle</b> adds damage.</p>
  <p><b>Silver</b> hits Beasts twice as hard. <b>Holy</b> weapons and stakes do double damage to the Undead.</p>
  <p><b>Clean job:</b> each fight has a turn limit. Finish it within that many turns for bonus cash.</p>
  <p><b>Spoils:</b> after each fight, take ONE reward: a new card or an ability.</p>
  <p><b>Heat:</b> dirty choices raise Heat. Heat makes monsters tougher, prices higher, and brings the Hunters' Guild. Choices come back around.</p>
  <p><b>The Vault:</b> every run earns blood diamonds for permanent perks and new bosses.</p>
  </div>
  <button class="btn red" data-a="close">GOT IT</button>`);
}

/* ---------- run flow ---------- */
function newRun(ch) {
  const c = CHARS[ch], pk = META.perks;
  R = { ch, hp: 0, maxHp: c.hp + 5 * (pk.hp || 0), cash: c.cash + 30 * (pk.cash || 0), heat: 0, deck: [], relics: [], floor: 1,
    flags: {}, removeCost: 75, uid: 1, stats: { kills: 0, earned: 0, bosses: 0 }, doors: null, cur: null };
  R.hp = R.maxHp;
  c.deck.forEach(addCard);
  R.passives = []; R.muscle = pk.gym ? 1 : 0;
  gainRelic(c.relic);
  if (pk.conn) gainRelic(randRelic('c'));
  if (pk.heirloom) gainRelic(randRelic('u'));
  if (pk.bloodline) gainPassive(randPassive());
  R.doors = genDoors(1);
  META.runs++; saveMeta();
  saveRun(); showDoors();
}
function genDoors(f) {
  const a = ((Math.ceil(f / 8) - 1) % 3) + 1, inAct = (f - 1) % 8 + 1;
  if (inAct === 8) return [{ t: 'boss', boss: pick(BOSSES[a]) }];
  if (inAct === 7) return [{ t: 'shop' }, { t: pick(['train', 'event']) }];
  if (inAct === 1) return f === 1 ? [{ t: 'fight' }] : [{ t: 'fight' }, { t: 'event' }];
  const W = [['fight', 44], ['event', 24], ['elite', inAct >= 3 ? 13 : 0], ['shop', inAct >= 2 ? 10 : 0], ['rest', inAct >= 3 ? 7 : 0], ['train', inAct >= 2 ? 8 : 0], ['treasure', 5]];
  const n = Math.random() < .3 ? 2 : 3, out = [];
  let guard = 0;
  while (out.length < n && guard++ < 40) {
    let x = Math.random() * W.reduce((s, w) => s + w[1], 0), t = 'fight';
    for (const [k, w] of W) { if ((x -= w) < 0) { t = k; break; } }
    if (out.filter(o => o.t === t).length >= (t === 'fight' ? 2 : 1)) continue;
    out.push({ t });
  }
  return out;
}
function track() {
  let h = '';
  const base = cyc() * 24;
  for (let f = base + 1; f <= base + 24; f++) {
    const cls = f < R.floor ? 'done' : f === R.floor ? 'cur' : '';
    h += f % 8 === 0 ? `<span class="pip boss ${cls}">${img('crown', 2)}</span>` : `<span class="pip ${cls}"></span>`;
  }
  return `<div class="track">${h}</div>`;
}
function showDoors() {
  screen = 'doors'; C = null; closeModal();
  if (!R.doors) R.doors = genDoors(R.floor);
  saveRun();
  const a = act();
  APP().innerHTML = hud() + `<section class="scene doors act${a}">
    <h2>${cyc() ? `CYCLE ${tierName(cyc())} · ` : ''}ACT ${a} <small>${ACTNAME[a]}</small></h2>
    ${track()}
    <p class="sub">Floor ${R.floor}. Pick your next job.</p>
    <div class="doorrow">${R.doors.map((d, i) => `<button class="door t-${d.t}" data-a="door" data-i="${i}">
      <span class="dimg">${d.t === 'boss' ? img(ENEMIES[d.boss || ENC[a].boss].sp, 4, ENEMIES[d.boss || ENC[a].boss].pal, 'flip') : img(DOOR[d.t].ic, 6)}</span><b>${d.t === 'boss' ? esc(ENEMIES[d.boss || ENC[a].boss].n) : DOOR[d.t].n}</b><small>${d.t === 'boss' ? 'Last call at the Speakeasy first, then take the territory.' : DOOR[d.t].h}</small></button>`).join('')}</div>
    ${R.flags.ambush ? '<p class="warn">Word on the street: somebody talked. Your next fight is an ambush.</p>' : ''}
    ${R.heat >= 4 ? `<p class="warn">Heat ${R.heat}: the Hunters' Guild is looking for you.</p>` : ''}
  </section>`;
}
function enterDoor(i) {
  R.cur = R.doors[i]; saveRun(); enterNode(R.cur);
}
function enterNode(d) {
  const a = act();
  if (d.t === 'fight') startCombat(pickEnc('n'), 'fight');
  else if (d.t === 'elite') startCombat(pickEnc('e'), 'elite');
  else if (d.t === 'boss') { if (!d.restDone) showRest(true); else startCombat([d.boss || ENC[a].boss], 'boss'); }
  else if (d.t === 'shop') showShop();
  else if (d.t === 'rest') showRest();
  else if (d.t === 'treasure') showTreasure();
  else if (d.t === 'train') showTrain();
  else showEvent();
}
function pickEnc(kind) {
  const a = act(), T = ENC[a], inAct = (R.floor - 1) % 8;
  if (kind === 'e') return [...pick(T.e)];
  if (a === 1 && inAct < 2) return [...pick(T.easy)];
  return [...pick(T.n)];
}
function finishNode() {
  closeModal();
  if (R.hp <= 0) return endRun(false);
  if (R.cur && R.cur.t === 'boss' && R.floor % 24 === 0 && !R.cur.cycleOk) return showCycleChoice();
  R.floor++; R.cur = null; R.shop = null;
  R.doors = genDoors(R.floor);
  saveRun(); showDoors();
}
function showCycleChoice() {
  screen = 'cycle';
  if (!R.won) { R.won = 1; META.wins++; saveMeta(); }
  const k = cyc() + 1;
  saveRun();
  APP().innerHTML = hud() + `<section class="scene event">
    <h2>THE CITY IS YOURS</h2>
    <div class="restimg">${img('player', 7, playerPal())}${img('crown', 7)}</div>
    <p class="story">All three territories answer to you now. But word has reached the old country, and deeper, darker families are coming for your crown.</p>
    <div class="opts">
      <button class="opt" data-a="cycle" data-o="out"><b>Cash out</b><small>End the run as a legend. +${10 * (R.won || 1)} bonus blood diamonds.</small></button>
      <button class="opt" data-a="cycle" data-o="go"><b>Go deeper: Cycle ${tierName(k)}</b><small>24 more floors. Monsters are much tougher, and so are all your cards (+40% card power per cycle). Heal to full, +$100.</small></button>
    </div>
  </section>`;
}
function endRun(win) {
  const dia = (R.floor - (win ? 0 : 1)) + 4 * R.stats.bosses + 10 * (R.won || 0);
  META.diamonds += dia; META.best = Math.max(META.best, R.floor);
  saveMeta(); clearRun();
  screen = 'end'; C = null; closeModal();
  sfx(win ? 'buy' : 'die');
  APP().innerHTML = `<section class="scene end ${win ? 'win' : 'lose'}">
    <h1>${win ? 'THE CITY IS YOURS' : R.won ? 'A LEGEND FALLS' : 'SLEEPING WITH THE FISHES'}</h1>
    <div class="endimg">${win ? img('player', 8, playerPal()) + img('crown', 6) : img('skull', 10)}</div>
    <p>${win ? 'Every monster in town kisses the ring now.' : R.won ? `You ruled the city and died on floor ${R.floor}, deep in Cycle ${tierName(cyc())}.` : `You made it to floor ${R.floor} of 24.`}</p>
    <ul class="estats"><li>Monsters whacked <b>${R.stats.kills}</b></li><li>Cash earned <b>$${R.stats.earned}</b></li>
    <li>Bosses dethroned <b>${R.stats.bosses}</b></li><li>Final Heat <b>${R.heat}</b></li>
    <li>Blood diamonds <b>+${dia}</b></li></ul>
    <button class="btn red big" data-a="title">BACK TO THE CLUB</button>
  </section>`;
  R = null;
}

/* ---------- combat ---------- */
function mkEnemy(key) {
  const E = ENEMIES[key], inAct = (R.floor - 1) % 8;
  const tk = E.boss ? 'boss' : E.elite ? 'elite' : 'fight', ta = act() - 1;
  let hp = rnd(E.hp[0], E.hp[1]) * TUNE.hp[tk][ta];
  hp = Math.round(hp * (1 + (E.boss ? 0.035 : 0.07) * R.heat) * (E.boss ? 1 : 1 + 0.025 * inAct) * (1 + CYC_HP * cyc()));
  return { key, n: E.n, sp: E.sp, pal: E.pal, sc: E.sc || 1, hp, max: hp, block: 0, st: {}, tags: E.tags || [], moves: E.moves,
    ai: E.ai, mi: 0, last: -1, intent: null, cash: E.cash.map(x => Math.round(x * (1 + 0.5 * cyc()))), boss: !!E.boss, elite: !!E.elite, dead: false, gone: false, dm: TUNE.dmg[tk][ta] };
}
const alive = () => C.enemies.filter(e => !e.dead);
function chooseIntent(e) {
  let mv;
  if (e.ai === 'seq') { mv = e.moves[e.mi % e.moves.length]; e.mi++; }
  else {
    let i = rnd(0, e.moves.length - 1);
    if (e.moves.length > 1 && i === e.last) i = (i + rnd(1, e.moves.length - 1)) % e.moves.length;
    e.last = i; mv = e.moves[i];
  }
  if (mv.sum && alive().length >= 4) mv = { nm: 'Brace', b: 10 };
  e.intent = mv;
}
function startCombat(keys, kind, opts = {}) {
  screen = 'combat'; closeModal();
  let msg = opts.txt || '';
  if (R.flags.ambush && kind !== 'boss') { keys.push(ENC[act()].ambush); R.flags.ambush = 0; msg = 'AMBUSH! Your old driver talked.'; }
  C = { enemies: keys.map(mkEnemy), p: { block: 0, st: {} }, draw: shuffle(R.deck.map(c => ({ ...c }))), hand: [], disc: [], exh: [],
    energy: 0, turn: 1, kind, par: { fight: 4, elite: 6, boss: 10 }[kind], sel: -1, busy: true, fxq: [], bonus: opts.cash || 0, msg, drum: false, earned: 0 };
  if (has('knuckles')) C.p.st.muscle = 2;
  if (R.muscle) C.p.st.muscle = (C.p.st.muscle || 0) + R.muscle;
  if (kind === 'boss' && has('lastsupper')) healP(15);
  if (has('locket') && R.hp < R.maxHp / 2) C.p.st.muscle = (C.p.st.muscle || 0) + 3;
  if (has('bullring')) C.p.st.muscle = (C.p.st.muscle || 0) + 2;
  if (has('spikevest')) C.p.st.thorns = (C.p.st.thorns || 0) + 2;
  C.passive = opts.passive || 0;
  C.enemies.forEach(e => {
    if (has('hexbag')) e.st.mark = (e.st.mark || 0) + 1;
    if (hasP('reputation')) e.st.weak = (e.st.weak || 0) + 1;
    if (has('blackcat')) e.st.weak = (e.st.weak || 0) + 1;
    if (has('zippo')) e.st.bleed = (e.st.bleed || 0) + 2;
    chooseIntent(e);
  });
  if (kind === 'boss') sfx('boss');
  renderCombat();
  if (has('flask')) C.enemies.forEach((e, i) => { if (e.tags.includes('undead')) hitEnemy(e, 6); });
  startTurn();
}
function startTurn() {
  C.busy = true;
  C.p.block = C.p.st.barricade ? C.p.block : Math.max(hasP('holdline') ? Math.floor(C.p.block / 2) : 0, has('fedora2') ? Math.min(5, C.p.block) : 0);
  C.incUsed = false; C.somm = 0;
  if (C.turn === 1 && has('vest')) C.p.block += 8;
  if (has('chainmail')) C.p.block += 2;
  if (C.nextBlock) { C.p.block += C.nextBlock; C.nextBlock = 0; }
  if (C.p.st.mist) C.p.st.mist--;
  if (has('idol') && C.turn % 3 === 0) { C.p.st.muscle = (C.p.st.muscle || 0) + 2; fxPush('pl', '+2 MUSCLE', 'gold'); }
  const st = C.p.st;
  if (st.bleed) { hurtPlayer(st.bleed, true); st.bleed--; if (!C || C.over) return; }
  C.energy = maxEnergy() + (C.turn === 1 && has('watch') ? 1 : 0) + (st.nerve || 0);
  if (st.ritual) st.muscle = (st.muscle || 0) + st.ritual;
  if (st.moonrise) { st.muscle = (st.muscle || 0) + st.moonrise; hurtPlayer(1, true); if (!C || C.over) return; }
  if (st.plating) C.p.block += st.plating;
  if (st.regen && R.hp < R.maxHp) { healP(st.regen); fxPush('pl', '+' + st.regen, 'heal'); }
  if (st.loan) gainCash(st.loan);
  C.drum = has('drum');
  draw(5 + (st.draw || 0) + (hasP('quickdraw') ? 1 : 0) + (has('signet') ? 1 : 0) + (C.turn === 1 && has('cigar') ? 2 : 0));
  C.sel = -1; C.busy = false;
  renderCombat();
}
function draw(n) {
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) break;
    if (!C.draw.length) { if (!C.disc.length) break; C.draw = shuffle(C.disc); C.disc = []; }
    C.hand.push(C.draw.pop());
  }
}
function fxPush(target, text, cls) { C.fxq.push({ target, text, cls }); }
function playerDmg(e, base, vs) {
  let d = base + (C.p.st.muscle || 0) + (has('apron') && e.st.bleed ? 2 : 0) + (has('pinky') ? Math.min(5, Math.floor(R.cash / 100)) : 0);
  if (vs && e.tags.includes(vs)) d *= 2;
  if (C.p.st.weak) d *= 0.75;
  if (e.st.mark) d *= has('shrunken') ? 1.75 : 1.5;
  return Math.max(0, Math.floor(d));
}
function enemyDmg(e, base) {
  let d = Math.round(base * (e.dm || 1) * (1 + CYC_DMG * cyc())) + (e.st.muscle || 0) + Math.floor(R.heat / 3) + (has('bullring') ? 1 : 0);
  if (e.st.weak) d *= 0.75;
  if (C.p.st.mark) d *= 1.5;
  d = Math.floor(d);
  if (has('garlic')) d -= 1;
  d -= C.p.st.armor || 0;
  if (C.p.st.mist) d = Math.min(d, 1);
  return Math.max(0, d);
}
function hitEnemy(e, amt, pierce) {
  if (e.dead) return false;
  const i = C.enemies.indexOf(e);
  let a = amt;
  if (e.block && !pierce) { const b = Math.min(e.block, a); e.block -= b; a -= b; if (b) fxPush('en' + i, 'block', 'blk'); }
  e.hp -= a;
  fxPush('en' + i, a > 0 ? '-' + a : '0', 'dmg'); fxPush('en' + i, '', 'shake');
  sfx(a > 0 ? 'hit' : 'block');
  if (e.hp <= 0) { killEnemy(e); return true; }
  return false;
}
function killEnemy(e) {
  e.hp = 0; e.dead = true; e.justDied = true;
  R.stats.kills++;
  let cash = rnd(e.cash[0], e.cash[1]);
  if (has('rabbit')) cash = Math.round(cash * 1.4);
  if (has('goldtooth')) cash = Math.round(cash * 1.5);
  if (has('bloodyledger')) cash += 9;
  gainCash(cash, 'en' + C.enemies.indexOf(e), true); C.earned += cash;
  sfx('coin');
  if (C.p.st.necro) { C.energy += 1; draw(2); }
  if (hasP('killer')) C.energy += 1;
  if (has('collar')) { const t = alive(); if (t.length) hitEnemy(pick(t), 8); }
}
function hurtPlayer(amt, pierce = false) {
  let a = amt;
  if (!pierce && C.p.block) { const b = Math.min(C.p.block, a); C.p.block -= b; a -= b; if (b) fxPush('pl', 'block', 'blk'); }
  R.hp -= a;
  fxPush('pl', a > 0 ? '-' + a : '0', 'dmg'); if (a > 0) fxPush('pl', '', 'shake');
  sfx(a > 0 ? 'hit' : 'block');
  if (!pierce && a >= 10 && has('ironjaw') && R.hp > 0) { C.p.st.muscle = (C.p.st.muscle || 0) + 2; fxPush('pl', '+2 MUSCLE', 'gold'); }
  if (R.hp > 0 && R.hp < R.maxHp * .3 && hasP('secondwind') && !C.sw) { C.sw = true; const h = Math.round(R.maxHp * .12); healP(h); fxPush('pl', '+' + h, 'heal'); toast('Second Wind!'); }
  if (R.hp <= 0) {
    if (has('omerta') && !R.flags.omertaUsed) { R.flags.omertaUsed = 1; R.hp = Math.ceil(R.maxHp * .3); toast('OMERTA! You refuse to die.', 'gold'); sfx('heal'); }
    else { R.hp = 0; C.over = true; C.busy = true; renderCombat(); setTimeout(() => endRun(false), 1300); }
  }
}
function gainCash(n, at = 'pl', noStat) {
  R.cash += n; if (!noStat) R.stats.earned += n;
  if (C) { fxPush(at, '+$' + n, 'gold'); if (C.p.st.payroll) gainBlock(C.p.st.payroll, true); }
}
function gainBlock(n, raw) {
  if (!raw && hasP('alpha')) n += C.p.st.muscle || 0;
  C.p.block += n; fxPush('pl', '+' + n, 'blk'); sfx('block');
}
function vanish(card) {
  C.exh.push(card);
  const st = C.p.st;
  if (st.cleanup) gainBlock(st.cleanup, true);
  if (st.nowit) alive().forEach(e => hitEnemy(e, st.nowit));
  if (has('acidbath') && alive().length) hitEnemy(pick(alive()), 4);
  if (has('incinerator') && !C.incUsed) { C.incUsed = true; C.energy += 1; }
  if (hasP('cleanhands')) healP(1);
}
function applySt(target, k, n) {
  if (k === 'bleed' && has('teeth') && target !== C.p) n += 1;
  target.st[k] = (target.st[k] || 0) + n;
  if (C && target !== C.p && !target.dead) {
    if (k === 'weak' && has('rosary2')) target.st.bleed = (target.st.bleed || 0) + 1;
    if ((k === 'weak' || k === 'mark') && C.p.st.evileye) hitEnemy(target, C.p.st.evileye);
  }
}
function playable(card) {
  const d = cd(card);
  if (d.ty === 'cur') return hasP('patron');
  if (d.cost > C.energy) return false;
  const pay = d.fx.find(o => o[0] === 'pay');
  return !(pay && R.cash < pay[1]);
}
async function playCard(hi, ti) {
  if (C.busy || C.over) return;
  const card = C.hand[hi]; if (!card) return;
  const d = cd(card);
  if (d.ty === 'cur') {
    if (!hasP('patron')) { toast('Curses cannot be played.'); return; }
    C.hand.splice(hi, 1); C.sel = -1; vanish(card); draw(1); gainCash(5); sfx('card'); renderCombat(); return;
  }
  if (d.cost > C.energy) { toast('Not enough Nerve.'); sfx('bad'); return; }
  const pay = d.fx.find(o => o[0] === 'pay');
  if (pay && R.cash < pay[1]) { toast(`You need $${pay[1]}.`); sfx('bad'); return; }
  let t = null;
  if (needsTarget(d)) { t = C.enemies[ti]; if (!t || t.dead) return; }
  C.busy = true;
  C.energy -= d.cost;
  C.hand.splice(hi, 1); C.sel = -1;
  sfx('card');
  const tWasAlive = t && !t.dead;
  let drumBonus = 0;
  if (d.ty === 'atk' && C.drum) { drumBonus = 4; C.drum = false; }
  const hitSet = new Set();
  const atk = (e, base, vs) => { if (e.dead) return; hitSet.add(e); hitEnemy(e, playerDmg(e, base + drumBonus, vs)); drumBonus = 0; };
  for (const o of d.fx) {
    const [k, a, b, c] = o;
    switch (k) {
      case 'd': for (let h = 0; h < (b || 1); h++) atk(t, a, c); break;
      case 'all': for (let h = 0; h < (b || 1); h++) alive().forEach(e => atk(e, a, c)); break;
      case 'rnd': atk(t, rnd(a, b)); break;
      case 'dbl': atk(t, a + (t.st.bleed ? b : 0)); break;
      case 'drain': if (!t.dead) { const hb = t.hp; atk(t, a); const h = Math.floor(Math.max(0, hb - Math.max(0, t.hp)) * b / 100); if (h) { healP(h); fxPush('pl', '+' + h, 'heal'); sfx('heal'); } } break;
      case 'frenzy': { const hits = R.hp < R.maxHp / 2 ? c : b; for (let h = 0; h < hits; h++) atk(t, a); break; }
      case 'cashdmg': atk(t, Math.min(b, Math.floor(R.cash * a / 100))); break;
      case 'exe': if (!t.dead) { if (!t.boss && t.hp <= t.max * a / 100) { fxPush('en' + C.enemies.indexOf(t), 'EXECUTED', 'crit'); t.block = 0; hitEnemy(t, t.hp); } else if (t.boss) hitEnemy(t, b); } break;
      case 'nextb': C.nextBlock = (C.nextBlock || 0) + a; break;
      case 'b': gainBlock(a); break;
      case 'bl': if (!t.dead) applySt(t, 'bleed', a); break;
      case 'blall': alive().forEach(e => applySt(e, 'bleed', a)); break;
      case 'wk': if (!t.dead) applySt(t, 'weak', a); break;
      case 'wkall': alive().forEach(e => applySt(e, 'weak', a)); break;
      case 'mk': if (!t.dead) applySt(t, 'mark', a); break;
      case 'mkall': alive().forEach(e => applySt(e, 'mark', a)); break;
      case 'mus': applySt(C.p, 'muscle', a); break;
      case 'dr': draw(a); break;
      case 'en': C.energy += a; break;
      case 'cash': gainCash(a); break;
      case 'pay': R.cash -= a; fxPush('pl', '-$' + a, 'gold'); break;
      case 'heal': healP(a); fxPush('pl', '+' + a, 'heal'); break;
      case 'hurt': hurtPlayer(a, true); break;
      case 'bounty': if (tWasAlive && t.dead) gainCash(a); break;
      case 'killheal': if (tWasAlive && t.dead) { healP(a); fxPush('pl', '+' + a, 'heal'); } break;
      case 'killen': if (tWasAlive && t.dead) C.energy += a; break;
      case 'killmax': if (tWasAlive && t.dead) { R.maxHp += a; R.hp += a; fxPush('pl', '+' + a + ' MAX', 'heal'); } break;
      case 'pw': applySt(C.p, a, b); break;
      case 'cashcover': gainBlock(Math.min(b, Math.floor(R.cash * a / 100))); break;
      case 'blx2': if (!t.dead && t.st.bleed) { t.st.bleed *= 2; fxPush('en' + C.enemies.indexOf(t), 'x2 BLEED', 'bleed'); } break;
      case 'bltrig': alive().forEach(e => { if (e.st.bleed) hitEnemy(e, e.st.bleed, true); }); break;
      case 'dbleed': atk(t, a + (t.st.bleed || 0) * b); break;
      case 'cashdraw': draw(Math.min(b, Math.floor(R.cash / a))); break;
      case 'dmus': atk(t, a + (C.p.st.muscle || 0) * (b - 1)); break;
      case 'musx2': if (C.p.st.muscle > 0) { C.p.st.muscle *= 2; fxPush('pl', 'x2 MUSCLE', 'gold'); } break;
      case 'dcover': atk(t, C.p.block); break;
      case 'bx2': if (C.p.block) gainBlock(C.p.block, true); break;
      case 'dhex': atk(t, a + b * ['weak', 'mark', 'bleed'].filter(k2 => t.st[k2] > 0).length); break;
      case 'curseburn': { const cs = C.hand.filter(c2 => CARDS[c2.id].ty === 'cur'); C.hand = C.hand.filter(c2 => !cs.includes(c2)); cs.forEach(c2 => { vanish(c2); alive().forEach(e => hitEnemy(e, a)); }); if (!cs.length) toast('No curses in hand.'); break; }
      case 'burnhand': { const hs = C.hand.splice(0); hs.forEach(c2 => { vanish(c2); alive().forEach(e => hitEnemy(e, a)); }); break; }
    }
    if (!C || C.over) return;
  }
  if (C.p.st.serrated && d.ty === 'atk') hitSet.forEach(e => { if (!e.dead) applySt(e, 'bleed', C.p.st.serrated); });
  if (d.ty === 'pow') { if (has('thimble')) alive().forEach(e => hitEnemy(e, 4)); if (has('hearse')) gainBlock(3, true); C.exh.push(card); }
  else if (d.x) vanish(card);
  else C.disc.push(card);
  if (C.p.st.cuts && alive().length) applySt(pick(alive()), 'bleed', C.p.st.cuts);
  C.busy = false;
  renderCombat();
  if (!alive().length) await winCombat();
}
async function endTurn() {
  if (C.busy || C.over) return;
  C.busy = true; C.sel = -1;
  for (const card of C.hand) {
    const d = CARDS[card.id];
    if (d.et) {
      if (d.et[0] === 'hurt') hurtPlayer(d.et[1], true);
      if (d.et[0] === 'cashloss') { const l = Math.min(R.cash, d.et[1]); R.cash -= l; fxPush('pl', '-$' + l, 'gold'); }
      if (!C || C.over) return;
    }
  }
  C.disc.push(...C.hand); C.hand = [];
  ['weak', 'mark'].forEach(k => { if (C.p.st[k]) C.p.st[k]--; });
  renderCombat(true);
  await sleep(250);
  for (const e of C.enemies) {
    if (e.dead) continue;
    e.block = 0;
    if (e.st.bleed) {
      const i = C.enemies.indexOf(e);
      e.hp -= e.st.bleed; fxPush('en' + i, '-' + e.st.bleed, 'bleed'); fxPush('en' + i, '', 'shake');
      if (!hasP('openwounds')) e.st.bleed--;
      if (has('sommelier') && C.somm < 4) { C.somm++; healP(1); }
      if (e.hp <= 0) { killEnemy(e); renderCombat(true); await sleep(350); continue; }
    }
    await doMove(e);
    if (!C || C.over) return;
    ['weak', 'mark'].forEach(k => { if (e.st[k]) e.st[k]--; });
    renderCombat(true);
    await sleep(380);
  }
  C.enemies = C.enemies.filter(e => !e.dead || e.justDied);
  if (!alive().length) { await winCombat(); return; }
  alive().forEach(chooseIntent);
  C.turn++;
  startTurn();
}
async function doMove(e) {
  const mv = e.intent; if (!mv) return;
  const i = C.enemies.indexOf(e);
  fxPush('en' + i, mv.nm, 'mv'); fxPush('en' + i, '', 'lunge');
  if (mv.sum) {
    const n = mv.n || 1;
    for (let k = 0; k < n && alive().length < 4; k++) C.enemies.push(mkEnemy(mv.sum));
    alive().forEach(x => { if (!x.intent) chooseIntent(x); });
  }
  const em = 1 + CYC_DMG * cyc();
  if (mv.b) e.block += Math.round(mv.b * em);
  if (mv.mus) applySt(e, 'muscle', mv.mus);
  if (mv.heal) { const hh = Math.round(mv.heal * em); e.hp = Math.min(e.max, e.hp + hh); fxPush('en' + i, '+' + hh, 'heal'); }
  if (mv.wk) applySt(C.p, 'weak', mv.wk);
  if (mv.mk) applySt(C.p, 'mark', mv.mk);
  if (mv.bl) applySt(C.p, 'bleed', mv.bl);
  if (mv.d) {
    for (let h = 0; h < (mv.h || 1); h++) {
      hurtPlayer(enemyDmg(e, mv.d));
      if (!C || C.over) return;
      if (C.p.st.thorns && !e.dead) hitEnemy(e, C.p.st.thorns);
      if (e.dead) break;
      if ((mv.h || 1) > 1) { renderCombat(true); await sleep(170); }
    }
  }
}
async function winCombat() {
  if (C.won) return; C.won = true; C.busy = true;
  const CC = C;
  await sleep(800);
  if (C !== CC || !C) return;
  const clean = C.turn <= C.par;
  const cleanBonus = clean ? { fight: 15, elite: 30, boss: 75 }[C.kind] : 0;
  const extra = cleanBonus + C.bonus;
  R.cash += extra; R.stats.earned += extra;
  let heal = 0;
  heal += Math.round(R.maxHp * .05);
  if (has('chalice')) heal += 5;
  let grew = 0; if (has('vheart')) { R.maxHp += 1; grew = 1; }
  let drilled = C.kind === 'elite' ? upgradeRandom(1) : 0;
  if (C.kind === 'boss') { R.stats.bosses++; heal += Math.round(R.maxHp * .5); }
  const before = R.hp; healP(heal); heal = R.hp - before;
  let interest = 0;
  if (hasP('interest')) interest += Math.min(30, Math.floor(R.cash * .08));
  if (R.flags.fcwin) { R.flags.fcwin = 0; R.muscle = (R.muscle || 0) + 1; toast('Champion beaten: permanent +1 Muscle!', 'gold'); }
  if (has('safe')) interest += Math.min(15, Math.floor(R.cash * .05));
  R.cash += interest;
  const summary = { kind: C.kind, earned: C.earned, clean, cleanBonus, bonus: C.bonus, heal, interest, turns: C.turn, par: C.par, grew, drilled, passive: C.passive };
  C = null;
  R.reward = makeReward(summary.kind, summary.passive);
  R.summary = summary;
  saveRun();
  showReward();
}

/* ---------- combat render ---------- */
function stHTML(st, who) {
  return Object.entries(st).filter(([k, v]) => v > 0 && ST[k]).map(([k, v]) =>
    `<button class="st st-${k}" data-a="st" data-k="${k}">${img(ST[k][1], 2)}<b>${v}</b></button>`).join('');
}
function intentHTML(e) {
  const mv = e.intent; if (!mv) return '';
  let h = '';
  if (mv.d) h += `<span class="it atk">${img('blade', 2.5)}<b>${enemyDmg(e, mv.d)}${(mv.h || 1) > 1 ? 'x' + mv.h : ''}</b></span>`;
  if (mv.b) h += `<span class="it">${img('shield', 2.5)}</span>`;
  if (mv.mus || mv.heal) h += `<span class="it">${img(mv.heal ? 'heart' : 'arrow', 2.5)}</span>`;
  if (mv.wk || mv.mk || mv.bl) h += `<span class="it">${img('eye', 2.5, { v: 'r' })}</span>`;
  if (mv.sum) h += `<span class="it">${img('plus', 2.5)}</span>`;
  return h;
}
function enemyInfo(e) {
  const mv = e.intent || {};
  const parts = [];
  if (mv.d) parts.push(`attack for ${enemyDmg(e, mv.d)}${(mv.h || 1) > 1 ? ' x' + mv.h : ''}`);
  if (mv.b) parts.push(`gain ${mv.b} Cover`);
  if (mv.mus) parts.push(`gain ${mv.mus} Muscle`);
  if (mv.heal) parts.push(`heal ${mv.heal}`);
  if (mv.wk) parts.push(`apply ${mv.wk} Weak`);
  if (mv.mk) parts.push(`apply ${mv.mk} Marked`);
  if (mv.bl) parts.push(`apply ${mv.bl} Bleed`);
  if (mv.sum) parts.push(`call reinforcements`);
  return `<b>${esc(e.n)}</b> [${e.tags.map(cap).join(', ')}] intends to <b>${esc(mv.nm || '?')}</b>: ${parts.join(', ')}.`;
}
function renderCombat(noFlush) {
  if (!C || screen !== 'combat') return;
  const n = alive().length + C.enemies.filter(e => e.justDied).length;
  const W = Math.min(window.innerWidth, 520);
  const base = Math.max(2.6, Math.min(6, (W / 390) * (n >= 4 ? 3.2 : n === 3 ? 3.8 : n === 2 ? 4.6 : 5.4)));
  const selCard = C.sel >= 0 ? C.hand[C.sel] : null;
  const selD = selCard ? cd(selCard) : null;
  const targeting = selD && needsTarget(selD);
  const pw = Math.round(R.hp / R.maxHp * 100);
  const handW = Math.min(window.innerWidth, 520) - 16, cw = 86, nh = C.hand.length;
  const ov = nh * cw + (nh - 1) * 4 > handW ? Math.ceil((nh * cw - handW) / Math.max(1, nh - 1)) : -4;
  let hint;
  if (selD) hint = `<b>${esc(selD.name)}</b> · ${esc(cardText(selD))} <em>${targeting ? (alive().length > 1 ? 'Tap a target.' : 'Tap again or tap the target.') : 'Tap again to play.'}</em>`;
  else if (C.hintE != null && C.enemies[C.hintE] && !C.enemies[C.hintE].dead) hint = enemyInfo(C.enemies[C.hintE]);
  else hint = C.msg ? `<b class="warnc">${esc(C.msg)}</b>` : `Tap a card to select it. Tap monsters for intel.`;
  APP().innerHTML = hud() + `<section class="arena act${act()} ${C.kind}" id="arena" data-a="bg">
    <div class="torches">${img('torch', 5, null, 'torch')}${img('torch', 5, null, 'torch')}</div>
    <div class="parline"><span>TURN ${C.turn}</span><span class="${C.turn <= C.par ? 'ok' : 'bad'}">CLEAN JOB: ${C.turn <= C.par ? `${C.par - C.turn + 1} LEFT` : 'BLOWN'}</span></div>
    <div class="stage">
      <div class="side me">
        <div class="ent" id="pl">${img('player', Math.min(5.5, base * 1.05), playerPal())}</div>
        <div class="bar"><i style="width:${pw}%"></i><span>${C.p.block ? `<em>${img('shield', 1.5)}${C.p.block}</em>` : ''}${R.hp}/${R.maxHp}</span></div>
        <div class="sts">${stHTML(C.p.st)}</div>
      </div>
      <div class="side foes">${C.enemies.map((e, i) => {
        if (e.dead && !e.justDied) return '';
        const sc = base * e.sc * (n >= 4 ? .8 : 1);
        return `<div class="foe ${targeting && !e.dead ? 'tgt' : ''} ${e.boss ? 'boss' : ''}" data-a="foe" data-i="${i}">
          <div class="intent">${e.dead ? '' : intentHTML(e)}</div>
          <div class="ent ${e.justDied ? 'dying' : ''}" id="en${i}">${img(e.sp, sc, e.pal, 'flip')}</div>
          <div class="bar ebar"><i style="width:${Math.max(0, e.hp / e.max * 100)}%"></i><span>${e.block ? `<em>${img('shield', 1.5)}${e.block}</em>` : ''}${Math.max(0, e.hp)}/${e.max}</span></div>
          <div class="sts">${stHTML(e.st)}</div>
        </div>`;
      }).join('')}</div>
    </div>
  </section>
  <div class="hint">${hint}</div>
  <div class="controls">
    <div class="nerve" data-a="info" data-t="nerve"><b>${C.energy}</b><small>/${maxEnergy() + (C.p.st.nerve || 0)}</small></div>
    <button class="pile" data-a="pile" data-p="draw">DRAW<b>${C.draw.length}</b></button>
    <button class="pile" data-a="pile" data-p="disc">DISCARD<b>${C.disc.length}</b></button>
    <button class="btn red endt" data-a="end" ${C.busy ? 'disabled' : ''}>END TURN</button>
  </div>
  <div class="hand">${C.hand.map((c, i) => cardHTML(c, `${i === C.sel ? 'sel' : ''} ${playable(c) ? '' : 'dim'}`,
    `data-a="card" data-i="${i}" style="margin-left:${i ? -ov : 0}px;z-index:${i === C.sel ? 50 : i}"`)).join('')}</div>`;
  flushFx();
  C.enemies.forEach(e => { if (e.justDied) { e.justDied = false; } });
}
function flushFx() {
  const ar = $('#arena'); if (!ar || !C) return;
  const ab = ar.getBoundingClientRect();
  C.fxq.forEach((f, k) => {
    const el = document.getElementById(f.target); if (!el) return;
    if (f.cls === 'shake' || f.cls === 'lunge') { el.classList.remove(f.cls); void el.offsetWidth; el.classList.add(f.cls); return; }
    const r = el.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'float ' + f.cls; d.textContent = f.text;
    d.style.left = (r.left - ab.left + r.width / 2) + 'px';
    d.style.top = (r.top - ab.top + r.height * .25 + (k % 3) * 14) + 'px';
    d.style.animationDelay = (k % 6) * 70 + 'ms';
    ar.appendChild(d); setTimeout(() => d.remove(), 1500);
  });
  C.fxq = [];
}

/* ---------- rewards ---------- */
function deckBuild() {
  const n = {}; R.deck.forEach(c => { const b = CARDS[c.id].bt; if (b) n[b] = (n[b] || 0) + 1; });
  const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 2 ? top[0] : null;
}
function makeReward(kind, passiveFlag) {
  const f = (R.floor - 1) % 24 + 1;
  const W = kind === 'boss' ? [0, 0, 100] : kind === 'elite' ? [45, 40, 15] : [62 - f, 33, 5 + f / 3];
  const nCards = 3 + (has('blackbook') ? 1 : 0) + (hasP('deeppockets') ? 1 : 0) + (META.perks.consig ? 1 : 0);
  const cards = rollCards(nCards, W);
  const bt = deckBuild();
  if (bt && Math.random() < .7) {
    const pool = Object.keys(CARDS).filter(k => CARDS[k].bt === bt && 'cur'.includes(CARDS[k].r) && CARDS[k].r !== '' && !cards.includes(k) && (kind !== 'boss' || CARDS[k].r === 'r'));
    if (pool.length) cards[cards.length - 1] = pick(pool);
  }
  let passives = [];
  const rp = () => { const p = randPassive(); if (p && !passives.includes(p)) passives.push(p); };
  if (kind === 'boss') rp();
  else if (kind === 'elite' && Math.random() < .3) rp();
  if (passiveFlag) { rp(); rp(); }
  let relics = [];
  if (kind === 'boss') { const p = shuffle(Object.keys(RELICS).filter(k => RELICS[k].r === 'b' && !has(k))); relics = p.slice(0, 2); }
  else if (kind === 'elite') { const r = randRelic(Math.random() < .25 ? 'r' : Math.random() < .5 ? 'u' : 'c'); if (r) relics = [r]; }
  else if (Math.random() < .3) { const r = randRelic(Math.random() < .3 ? 'u' : 'c'); if (r) relics = [r]; }
  return { cards, relics, passives };
}
function showReward() {
  screen = 'reward';
  const s = R.summary || {}, rw = R.reward;
  APP().innerHTML = hud() + `<section class="scene reward">
    <h2>${s.kind === 'boss' ? 'TERRITORY TAKEN' : 'JOB DONE'}</h2>
    <ul class="payout">
      <li>Bounties <b>+$${s.earned || 0}</b></li>
      <li class="${s.clean ? 'ok' : 'bad'}">Clean job (${s.turns}/${s.par} turns) <b>${s.clean ? '+$' + s.cleanBonus : 'blown'}</b></li>
      ${s.bonus ? `<li>Prize money <b>+$${s.bonus}</b></li>` : ''}
      ${s.interest ? `<li>Safe interest <b>+$${s.interest}</b></li>` : ''}
      ${s.heal ? `<li>Patched up <b>+${s.heal} HP</b></li>` : ''}
      ${s.grew ? `<li>Vampire Heart <b>+1 Max HP</b></li>` : ''}
      ${s.drilled ? `<li>Lessons learned <b>1 card upgraded</b></li>` : ''}
    </ul>
    <h3>CHOOSE ONE SPOIL</h3>
    <div class="spoils">
      ${rw.cards.map(k => cardHTML({ id: k, up: 0 }, 'big', `data-a="takecard" data-k="${k}"`)).join('')}
    </div>
    ${rw.relics.length ? `<div class="relicpick">${rw.relics.map(k => `<button class="abil r${RELICS[k].r}" data-a="takerelic" data-k="${k}">
      ${img(RELICS[k].ic, 4)}<span><b>${esc(RELICS[k].n)}</b><small>${esc(RELICS[k].d)}</small></span></button>`).join('')}</div>` : ''}
    ${(rw.passives || []).length ? `<div class="relicpick">${rw.passives.map(k => passiveBtn(k, `data-a="takepassive" data-k="${k}"`)).join('')}</div>` : ''}
    <button class="btn" data-a="skip">SKIP (+$10)</button>
  </section>`;
}

function passiveBtn(k, attrs) {
  const p = PASSIVES[k];
  return `<button class="abil pasv" ${attrs}>${img(p.b ? BUILDS[p.b].ic : 'star', 4)}<span><b>TRAIT · ${esc(p.n)}</b><small>${esc(p.d)}</small></span></button>`;
}
/* ---------- shop ---------- */
function showShop() {
  screen = 'shop';
  if (!R.shop) {
    const m = priceMult();
    const P = { c: 48, u: 78, r: 135 };
    const cards = rollCards(5, [55, 35, 10]).map(k => ({ k, p: Math.round((P[CARDS[k].r] + rnd(-6, 6)) * m), sold: 0 }));
    const rel = []; ['c', 'u', Math.random() < .5 ? 'r' : 'u'].forEach(r => { const id = randRelic(r); if (id && !rel.find(x => x.k === id)) rel.push({ k: id, p: Math.round(({ c: 140, u: 185, r: 250 }[RELICS[id].r] || 160) * m), sold: 0 }); });
    R.shop = { cards, rel, remove: Math.round(R.removeCost * m), up: Math.round(60 * m), heal: Math.round(40 * m), suit: Math.round(70 * m), usedSuit: 0, usedRemove: 0, usedUp: 0, usedHeal: 0 };
    saveRun();
  }
  const S = R.shop;
  APP().innerHTML = hud() + `<section class="scene shop">
    <h2>BLACK MARKET</h2>
    <p class="sub">A fence with three eyes nods at you. "Cash only. No refunds. No questions."${R.heat ? ` <em>(Heat markup: +${R.heat * 5}%)</em>` : ''}</p>
    <div class="spoils shopcards">${S.cards.map((c, i) => c.sold ? `<div class="card sold big">SOLD</div>` :
      cardHTML({ id: c.k, up: 0 }, `big ${R.cash < c.p ? 'dim' : ''}`, `data-a="buycard" data-i="${i}"`, c.p)).join('')}</div>
    <div class="relicpick">${S.rel.map((r, i) => r.sold ? '' : `<button class="abil r${RELICS[r.k].r}" data-a="buyrelic" data-i="${i}" ${R.cash < r.p ? 'disabled' : ''}>
      ${img(RELICS[r.k].ic, 4)}<span><b>${esc(RELICS[r.k].n)} · $${r.p}</b><small>${esc(RELICS[r.k].d)}</small></span></button>`).join('')}</div>
    <div class="services">
      <button class="btn" data-a="svc" data-s="remove" ${S.usedRemove || R.cash < S.remove ? 'disabled' : ''}>MAKE A CARD DISAPPEAR $${S.remove}</button>
      <button class="btn" data-a="svc" data-s="up" ${(S.usedUp || 0) >= 2 || R.cash < S.up ? 'disabled' : ''}>SHARPEN A CARD $${S.up} (${2 - (S.usedUp || 0)} left)</button>
      <button class="btn" data-a="svc" data-s="suit" ${S.usedSuit || R.cash < S.suit ? 'disabled' : ''}>TAILORED KEVLAR SUIT (+6 MAX HP) $${S.suit}</button>
      <button class="btn" data-a="svc" data-s="heal" ${S.usedHeal || R.cash < S.heal || R.hp >= R.maxHp ? 'disabled' : ''}>BACK-ALLEY DOC (+30% HP) $${S.heal}</button>
    </div>
    <button class="btn red" data-a="leave">LEAVE</button>
  </section>`;
}

/* ---------- rest / treasure / event ---------- */
let restPre = false;
function restDone() {
  if (restPre && R.cur) { restPre = false; R.cur.restDone = 1; saveRun(); return startCombat([R.cur.boss || ENC[act()].boss], 'boss'); }
  finishNode();
}
function showRest(pre) {
  screen = 'rest'; restPre = !!pre;
  const canHeal = !has('coffinbed');
  const amt = Math.round(R.maxHp * (.35 + (META.perks.safehouse ? .1 : 0)));
  const bk = pre && R.cur ? (R.cur.boss || ENC[act()].boss) : null;
  APP().innerHTML = hud() + `<section class="scene rest">
    <h2>${pre ? 'LAST CALL' : 'THE SPEAKEASY'}</h2>
    ${pre ? `<p class="warn">${esc(ENEMIES[bk].n)} is waiting upstairs. One drink before you go up.</p>` : ''}
    <div class="restimg">${img('bottle', 8)}${img('player', 6, playerPal())}</div>
    <p class="sub">Jazz, smoke and bathtub gin. Nobody asks questions here. Pick one.</p>
    <div class="opts">
      <button class="opt" data-a="rest" data-o="heal" ${canHeal ? '' : 'disabled'}><b>Sleep it off</b><small>${canHeal ? `Heal ${amt} HP.` : 'The Velvet Coffin will not let you rest.'}</small></button>
      <button class="opt" data-a="rest" data-o="up"><b>Sharpen your tools</b><small>Upgrade a card.</small></button>
      <button class="opt" data-a="rest" data-o="low"><b>Lay low</b><small>Heat -2. Heal ${canHeal ? Math.round(R.maxHp * .1) : 0} HP.</small></button>
    </div>
  </section>`;
}
function showTrain() {
  screen = 'train';
  if (R.cur && R.cur.trait === undefined) { R.cur.trait = randPassive(); saveRun(); }
  const tr = R.cur ? R.cur.trait : null;
  APP().innerHTML = hud() + `<section class="scene rest">
    <h2>TRAINING DEN</h2>
    <div class="restimg">${img('arrow', 8)}${img('player', 6, playerPal())}</div>
    <p class="sub">A boxing gym under the butcher shop. The trainer is a retired werewolf. Pick one, and it lasts the whole run.</p>
    <div class="opts">
      <button class="opt" data-a="train" data-o="mus"><b>Hit the heavy bag</b><small>Start every fight with +1 Muscle. (Now: +${R.muscle || 0})</small></button>
      <button class="opt" data-a="train" data-o="hp"><b>Conditioning</b><small>+8 Max HP and heal 8.</small></button>
      <button class="opt" data-a="train" data-o="up"><b>Drill the crew</b><small>Upgrade 2 random cards.</small></button>
      ${tr ? `<button class="opt" data-a="train" data-o="trait"><b>Learn a trait: ${esc(PASSIVES[tr].n)}</b><small>${esc(PASSIVES[tr].d)}</small></button>` : ''}
    </div>
  </section>`;
}
function showTreasure() {
  screen = 'treasure';
  const id = randRelic(Math.random() < .3 ? 'u' : 'c'), cash = rnd(25, 50);
  if (id) gainRelic(id); R.cash += cash; R.stats.earned += cash; sfx('coin');
  saveRun();
  APP().innerHTML = hud() + `<section class="scene">
    <h2>STASH HOUSE</h2>
    <div class="restimg">${img('chest', 10)}</div>
    <p class="sub">Somebody hid this here. Finders keepers.</p>
    <p class="result">+$${cash}${id ? `<br>${img(RELICS[id].ic, 3)} <b>${esc(RELICS[id].n)}</b>: ${esc(RELICS[id].d)}` : ''}</p>
    <button class="btn red" data-a="leave">MOVE ON</button>
  </section>`;
}
let curEvent = null;
function showEvent() {
  screen = 'event';
  let pool = EVENTS.filter(ev => (!ev.cond || ev.cond(R)) && (ev.rep || !R.flags['ev_' + ev.id]));
  const hunters = pool.find(e => e.id === 'hunters'), partner = pool.find(e => e.id === 'partner');
  let ev;
  if (partner && Math.random() < .6) ev = partner;
  else if (hunters && Math.random() < (R.heat - 3) * 0.12) ev = hunters;
  else ev = pick(pool.filter(e => e.id !== 'hunters' && e.id !== 'partner').length ? pool.filter(e => e.id !== 'hunters' && e.id !== 'partner') : EVENTS.filter(e => !e.cond));
  R.flags['ev_' + ev.id] = 1;
  curEvent = ev;
  APP().innerHTML = hud() + `<section class="scene event">
    <h2>${esc(ev.t)}</h2>
    <div class="restimg">${img(ev.ic, 9)}</div>
    <p class="story">${esc(ev.txt)}</p>
    <div class="opts">${ev.opts.map((o, i) => {
      const ok = !o.ok || o.ok(R);
      return `<button class="opt" data-a="evopt" data-i="${i}" ${ok ? '' : 'disabled'}><b>${esc(o.l)}</b><small>${esc(o.s)}</small></button>`;
    }).join('')}</div>
  </section>`;
}
function eventResult(txt) {
  saveRun();
  APP().innerHTML = hud() + `<section class="scene event">
    <h2>${esc(curEvent ? curEvent.t : '')}</h2>
    <p class="story result">${esc(txt)}</p>
    <button class="btn red" data-a="leave">CONTINUE</button>
  </section>`;
}
function chooseEvent(i) {
  const o = curEvent.opts[i]; if (o.ok && !o.ok(R)) return;
  const res = o.go(R);
  sfx('card');
  if (typeof res === 'string') return eventResult(res);
  if (res.fight) return startCombat(res.fight, res.kind || 'fight', { txt: res.txt, cash: res.cash, passive: res.passive });
  if (res.cardChoice) {
    const list = rollCards(3, res.cardChoice === 'r' ? [0, 0, 100] : [0, 60, 40]);
    pickCb = c => eventResult(res.txt + (c ? ` You take ${CARDS[c.id].n}.` : ''));
    pickList = list.map(k => ({ id: k, up: 0, uid: 0 }));
    modal(`<h3>CHOOSE ONE</h3><div class="grid">${pickList.map((c, i) => cardHTML(c, 'big pickable', `data-a="pickadd" data-i="${i}"`)).join('')}</div>`, 'wide');
    return;
  }
  if (res.pick) {
    let left = res.n;
    const step = () => {
      const kind = res.pick;
      const list = kind === 'upgrade' ? R.deck.filter(canUp) : R.deck;
      if (!left || !list.length) return eventResult(res.txt);
      pickCard(kind === 'upgrade' ? 'UPGRADE A CARD' : `REMOVE A CARD (${left} left)`, list, c => {
        if (c) { if (kind === 'upgrade') c.up = 1; else R.deck = R.deck.filter(x => x !== c); left--; step(); }
        else eventResult(res.txt);
      }, true);
    };
    return step();
  }
}

/* ---------- deck viewer / pickers ---------- */
function sortDeck(list) {
  const o = { atk: 0, skl: 1, pow: 2, cur: 3 };
  return [...list].sort((a, b) => o[CARDS[a.id].ty] - o[CARDS[b.id].ty] || CARDS[a.id].n.localeCompare(CARDS[b.id].n));
}
function showDeck(list, title) {
  modal(`<h3>${title}</h3><div class="grid">${sortDeck(list).map(c => cardHTML(c)).join('') || '<p>Empty.</p>'}</div>
    <button class="btn red" data-a="close">CLOSE</button>`, 'wide');
}
let pickCb = null, pickList = null;
function pickCard(title, list, cb, cancellable) {
  pickCb = cb; pickList = sortDeck(list);
  modal(`<h3>${title}</h3><div class="grid">${pickList.map((c, i) => cardHTML(c, 'pickable', `data-a="pick" data-i="${i}"`)).join('')}</div>
    ${cancellable ? '<button class="btn" data-a="pickcancel">NEVER MIND</button>' : ''}`, 'wide');
}
function confirmBox(text, yes) {
  modal(`<p class="story">${text}</p><div class="row"><button class="btn red" data-a="yes">YES</button><button class="btn" data-a="close">NO</button></div>`);
  $('#modal [data-a="yes"]').onclick = () => { closeModal(); yes(); };
}

/* ---------- input ---------- */
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, ds = el.dataset;
  if (el.disabled) return;
  switch (a) {
    /* title & meta */
    case 'newrun': {
      if (loadJSON(RUN_KEY, null)) return confirmBox('Abandon your saved run and start fresh?', () => { clearRun(); showChars(); });
      return showChars();
    }
    case 'continue': { R = loadJSON(RUN_KEY, null); if (!R) return showTitle(); return R.cur ? (R.reward ? showReward() : enterNode(R.cur)) : showDoors(); }
    case 'vault': return showVault();
    case 'howto': return showHowTo();
    case 'mute': META.muted = META.muted ? 0 : 1; saveMeta(); if (screen === 'title') showTitle(); else { closeModal(); toast('Sound ' + (META.muted ? 'off' : 'on')); } return;
    case 'music': META.music = META.music ? 0 : 1; saveMeta(); MUSIC.toggle(!!META.music); if (screen === 'title') showTitle(); else { closeModal(); toast('Music ' + (META.music ? 'on' : 'off')); } return;
    case 'title': return showTitle();
    case 'start': sfx('coin'); return newRun(ds.c);
    case 'unlock': { const c = CHARS[ds.c]; if (META.diamonds >= c.cost) { META.diamonds -= c.cost; META.unlocked[ds.c] = 1; saveMeta(); sfx('buy'); } return showChars(); }
    case 'perk': { const p = PERKS[ds.p], lv = META.perks[ds.p] || 0; if (lv < p.max && META.diamonds >= p.cost[lv]) { META.diamonds -= p.cost[lv]; META.perks[ds.p] = lv + 1; saveMeta(); sfx('buy'); } return showVault(); }
    case 'close': return closeModal();
    /* hud */
    case 'deck': return showDeck(R.deck, `YOUR DECK (${R.deck.length})`);
    case 'menu': return modal(`<h3>PAUSED</h3><div class="col">
      <button class="btn red" data-a="close">RESUME</button>
      <button class="btn" data-a="playbook">THE PLAYBOOK</button>
      <button class="btn" data-a="howto">HOW TO PLAY</button>
      <button class="btn" data-a="music">MUSIC: ${META.music ? 'ON' : 'OFF'}</button>
      <button class="btn" data-a="mute">SFX: ${META.muted ? 'OFF' : 'ON'}</button>
      <button class="btn" data-a="quit">SAVE & QUIT</button>
      <button class="btn" data-a="abandon">ABANDON RUN</button></div>`);
    case 'quit': saveRun(); return showTitle();
    case 'abandon': return confirmBox('Abandon this run? You still earn blood diamonds for how far you got.', () => endRun(false));
    case 'relic': { const r = RELICS[ds.r]; return toast(`${r.n}: ${r.d}`); }
    case 'info': if (ds.t === 'nerve') return toast('Nerve: spend it to play cards. Refills every turn.'); return toast(INFO[ds.t](), 'long');
    case 'st': { ev.stopPropagation(); const s = ST[ds.k]; return toast(`${s[0]}: ${s[2]}`, 'long'); }
    /* doors */
    case 'door': sfx('card'); return enterDoor(+ds.i);
    /* combat */
    case 'card': {
      if (!C || C.busy) return;
      const i = +ds.i, card = C.hand[i], d = cd(card);
      if (C.sel === i) {
        if (!needsTarget(d)) return playCard(i);
        const al = alive(); if (al.length === 1) return playCard(i, C.enemies.indexOf(al[0]));
        return toast('Tap a target.');
      }
      C.sel = i; C.hintE = null; sfx('card'); return renderCombat(true);
    }
    case 'foe': {
      if (!C || C.busy) return;
      const i = +ds.i;
      if (C.sel >= 0 && needsTarget(cd(C.hand[C.sel]))) return playCard(C.sel, i);
      C.hintE = i; C.sel = -1; return renderCombat(true);
    }
    case 'bg': if (C && C.sel >= 0 && ev.target.closest('.arena') && !ev.target.closest('.foe')) { C.sel = -1; renderCombat(true); } return;
    case 'end': return endTurn();
    case 'pile': return showDeck(ds.p === 'draw' ? C.draw : C.disc, ds.p === 'draw' ? 'DRAW PILE (random order)' : 'DISCARD PILE');
    /* reward */
    case 'takecard': addCard(ds.k); sfx('buy'); toast(`${CARDS[ds.k].n} added to your deck.`); R.reward = null; R.summary = null; return finishNode();
    case 'takerelic': gainRelic(ds.k); sfx('buy'); toast(`Gained ${RELICS[ds.k].n}.`); R.reward = null; R.summary = null; return finishNode();
    case 'takepassive': gainPassive(ds.k); sfx('buy'); toast(`Trait gained: ${PASSIVES[ds.k].n}.`); R.reward = null; R.summary = null; return finishNode();
    case 'pas': { const p = PASSIVES[ds.p]; return toast(`TRAIT ${p.n}: ${p.d}`, 'long'); }
    case 'cycle': {
      if (ds.o === 'out') { R.cur.cycleOk = 1; return endRun(true); }
      R.cur.cycleOk = 1; R.hp = R.maxHp; R.cash += 100; sfx('boss'); toast(`Cycle ${tierName(cyc() + 1)}: the old families are coming.`, 'gold');
      return finishNode();
    }
    case 'playbook': return showPlaybook();
    case 'vtab': return showVault(ds.t);
    case 'cos': {
      const [kind, key] = [ds.k, ds.v], cat = { suit: SUITS, theme: THEMES, frame: FRAMES }[kind];
      META.owned = META.owned || {};
      const own = cat[key].cost === 0 || META.owned[kind + ':' + key];
      if (!own) { if (META.diamonds < cat[key].cost) return; META.diamonds -= cat[key].cost; META.owned[kind + ':' + key] = 1; sfx('buy'); }
      META[kind] = key; saveMeta(); applySkin(); return showVault(kind === 'suit' ? 'suits' : kind === 'theme' ? 'themes' : 'cards');
    }
    case 'skip': R.cash += 10; R.reward = null; R.summary = null; return finishNode();
    /* shop */
    case 'buycard': { const c = R.shop.cards[+ds.i]; if (c.sold) return; if (R.cash < c.p) { sfx('bad'); return toast('Not enough cash.'); } R.cash -= c.p; c.sold = 1; addCard(c.k); sfx('buy'); saveRun(); return showShop(); }
    case 'buyrelic': { const r = R.shop.rel[+ds.i]; if (r.sold || R.cash < r.p) return; R.cash -= r.p; r.sold = 1; gainRelic(r.k); sfx('buy'); saveRun(); return showShop(); }
    case 'svc': {
      const S = R.shop;
      if (ds.s === 'suit') { R.cash -= S.suit; S.usedSuit = 1; R.maxHp += 6; R.hp += 6; sfx('buy'); saveRun(); return showShop(); }
      if (ds.s === 'heal') { R.cash -= S.heal; S.usedHeal = 1; healP(Math.round(R.maxHp * .3)); sfx('heal'); saveRun(); return showShop(); }
      if (ds.s === 'remove') return pickCard('MAKE IT DISAPPEAR', R.deck, c => { closeModal(); if (c) { R.cash -= S.remove; S.usedRemove = 1; R.removeCost += 25; R.deck = R.deck.filter(x => x !== c); sfx('buy'); saveRun(); } showShop(); }, true);
      if (ds.s === 'up') return pickCard('SHARPEN A CARD', R.deck.filter(canUp), c => { closeModal(); if (c) { R.cash -= S.up; S.usedUp = (S.usedUp || 0) + 1; c.up = 1; sfx('buy'); saveRun(); } showShop(); }, true);
      return;
    }
    case 'leave': return finishNode();
    /* rest */
    case 'rest': {
      if (ds.o === 'heal') { healP(Math.round(R.maxHp * (.35 + (META.perks.safehouse ? .1 : 0)))); sfx('heal'); return restDone(); }
      if (ds.o === 'low') { addHeat(-2); if (!has('coffinbed')) healP(Math.round(R.maxHp * .1)); sfx('heal'); return restDone(); }
      if (ds.o === 'up') { const l = R.deck.filter(canUp); if (!l.length) return toast('Nothing left to sharpen.'); return pickCard('SHARPEN A CARD', l, c => { closeModal(); if (c) { c.up = 1; sfx('buy'); restDone(); } }, true); }
      return;
    }
    case 'train': {
      if (ds.o === 'mus') { R.muscle = (R.muscle || 0) + 1; toast('Permanent +1 Muscle.'); }
      if (ds.o === 'hp') { R.maxHp += 8; healP(8); toast('+8 Max HP.'); }
      if (ds.o === 'trait' && R.cur && R.cur.trait) { gainPassive(R.cur.trait); toast('Trait learned: ' + PASSIVES[R.cur.trait].n); }
      if (ds.o === 'up') { const n = upgradeRandom(2); toast(n ? `${n} cards upgraded.` : 'Nothing left to upgrade.'); }
      sfx('buy'); return finishNode();
    }
    /* event */
    case 'evopt': return chooseEvent(+ds.i);
    /* pickers */
    case 'pick': { const c = pickList[+ds.i]; const cb = pickCb; pickCb = null; closeModal(); if (cb) cb(c); return; }
    case 'pickadd': { const c = pickList[+ds.i]; addCard(c.id); sfx('buy'); const cb = pickCb; pickCb = null; closeModal(); if (cb) cb(c); return; }
    case 'pickcancel': { const cb = pickCb; pickCb = null; closeModal(); if (cb) cb(null); return; }
  }
});
addEventListener('resize', () => { if (screen === 'combat' && C) renderCombat(true); });

/* ---------- boot ---------- */
(function boot() {
  const root = document.documentElement.style;
  root.setProperty('--brick1', `url(${brickTile('#2f3b2c', '#141a14', '#3d4c38')})`);
  root.setProperty('--brick2', `url(${brickTile('#4a1c24', '#1c0a0e', '#5e2630')})`);
  root.setProperty('--brick3', `url(${brickTile('#2c3346', '#10131c', '#3a4460')})`);
  root.setProperty('--brick0', `url(${brickTile('#2a2233', '#120c18', '#352b41')})`);
  applySkin();
  showTitle();
  const musicFor = () => screen === 'combat' ? (C && C.kind === 'boss' ? 'boss' : 'combat') : ['title', 'chars', 'vault', 'end'].includes(screen) ? 'title' : 'map';
  setInterval(() => MUSIC.want(musicFor()), 300);
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => MUSIC.unlock(), true));
  document.addEventListener('visibilitychange', () => MUSIC.pause(document.hidden));
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
})();
