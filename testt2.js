// ═══════════════════════════════════════════
//  DUNGEON RAID — game.js
//  Switch-driven 2D dungeon raid
// ═══════════════════════════════════════════

const C = document.getElementById('c');
const X = C.getContext('2d');
X.imageSmoothingEnabled = false;

// ── GAME STATE ──────────────────────────────
let T = 0;
let flash = 0;
let flashC = '#fff';
let bgKey = 'forest';
let enemyType = null;

let S = {
  hp: 100, mhp: 100,
  atk: 10, def: 5,
  gold: 0, pot: 2,
  dead: false
};

// ═══════════════════════════════════════════
//  BACKGROUNDS  (switch-driven)
// ═══════════════════════════════════════════
function drawBG(bg, t) {
  switch (bg) {

    case 'forest':
      X.fillStyle = '#0a1a08'; X.fillRect(0, 0, 240, 120);
      [[10,70],[45,60],[90,72],[140,65],[190,70],[225,68]].forEach(([x, y]) => {
        X.fillStyle = '#1a4d1a'; X.fillRect(x, y - 20, 18, 20);
        X.fillStyle = '#0f3a0f'; X.fillRect(x + 2, y - 26, 14, 16);
        X.fillStyle = '#3d2010'; X.fillRect(x + 7, y, 4, 10);
      });
      X.fillStyle = '#0d2808'; X.fillRect(0, 90, 240, 30);
      X.fillStyle = '#2a8a2a'; X.fillRect(0, 90, 240, 3);
      X.fillStyle = `rgba(180,255,80,${0.4 + Math.sin(t * 0.08) * 0.3})`;
      X.fillRect((60 + t * 0.3) % 240 | 0, 85, 2, 2);
      break;

    case 'dungeon':
      X.fillStyle = '#080810'; X.fillRect(0, 0, 240, 120);
      for (let y = 0; y < 90; y += 10)
        for (let x = 0; x < 240; x += 18) {
          X.fillStyle = y % 20 < 10 ? '#0f0f1f' : '#14142a';
          X.fillRect(x, y, 17, 9);
        }
      [[30, 30],[120, 30],[210, 30]].forEach(([x, y]) => {
        X.fillStyle = '#e8c84a';
        X.globalAlpha = 0.5 + Math.sin(t * 0.12) * 0.2;
        X.fillRect(x - 2, y, 5, 8);
        X.globalAlpha = 0.1; X.fillRect(x - 8, y - 4, 18, 18);
        X.globalAlpha = 1;
      });
      X.fillStyle = '#08080f'; X.fillRect(0, 90, 240, 30);
      break;

    case 'castle':
      X.fillStyle = '#0a0520'; X.fillRect(0, 0, 240, 120);
      X.fillStyle = '#1e0f40'; X.fillRect(60, 30, 120, 90);
      for (let i = 60; i < 180; i += 10) {
        X.fillStyle = '#160a30'; X.fillRect(i, 22, 7, 10);
      }
      [[60, 0, 30, 100],[150, 0, 30, 100]].forEach(([x, y, w, h]) => {
        X.fillStyle = '#160a30'; X.fillRect(x, y, w, h);
        for (let i = x; i < x + w; i += 8) {
          X.fillStyle = '#1e0f40'; X.fillRect(i, y - 6, 5, 8);
        }
      });
      X.fillStyle = '#e8c84a';
      X.globalAlpha = 0.15 + Math.sin(t * 0.05) * 0.05;
      [[80,50],[140,50],[100,72],[130,72]].forEach(([wx, wy]) => X.fillRect(wx, wy, 10, 14));
      X.globalAlpha = 1;
      X.fillStyle = '#06030f';
      X.fillRect(100, 80, 40, 40); X.fillRect(106, 72, 28, 14);
      X.fillRect(0, 90, 240, 30);
      break;

    case 'cave':
      X.fillStyle = '#060606'; X.fillRect(0, 0, 240, 120);
      X.fillStyle = '#111';
      X.beginPath();
      [0,35,30,18,60,30,100,12,140,28,180,10,220,25,240,15,240,0].forEach((v, i, a) => {
        if (i % 2 === 0 && i + 1 < a.length) X.lineTo(a[i], a[i + 1]);
      });
      X.closePath(); X.fill();
      ['#4a9eff','#a78bfa','#34d399'].forEach((col, i) => {
        X.fillStyle = col;
        X.globalAlpha = 0.4 + Math.sin(t * 0.06 + i) * 0.15;
        X.fillRect(40 + i * 80, 85, 6, 14);
        X.globalAlpha = 1;
      });
      X.fillStyle = '#0a0a0a'; X.fillRect(0, 90, 240, 30);
      break;
  }
}

// ═══════════════════════════════════════════
//  HERO SPRITE
// ═══════════════════════════════════════════
function drawHero(t) {
  const x = 20, y = 72, w = Math.floor(t / 6) % 2;
  X.fillStyle = 'rgba(0,0,0,0.3)'; X.fillRect(x + 2, y + 22, 12, 3);
  // legs
  X.fillStyle = '#2a3a8a';
  X.fillRect(x + 3, y + 14, 4, 8 + (w ? 1 : 0));
  X.fillRect(x + 9, y + 14, 4, 8 - (w ? 1 : 0));
  // boots
  X.fillStyle = '#3d2010';
  X.fillRect(x + 2, y + 21, 5, 4); X.fillRect(x + 9, y + 21, 5, 4);
  // body + arms
  X.fillStyle = '#4a6aaa';
  X.fillRect(x + 2, y + 7, 12, 8);
  X.fillRect(x, y + 7 + (w ? 1 : 0), 3, 6);
  X.fillRect(x + 13, y + 7 - (w ? 1 : 0), 3, 6);
  // sword
  X.fillStyle = '#c0c0c0'; X.fillRect(x + 15, y + 4, 2, 9);
  X.fillStyle = '#e8c84a'; X.fillRect(x + 13, y + 7, 5, 2);
  // head + face
  X.fillStyle = '#c8a87a'; X.fillRect(x + 4, y + 1, 8, 7);
  X.fillStyle = '#222';    X.fillRect(x + 7, y + 3, 2, 2);
  // helmet
  X.fillStyle = '#3a5a9a'; X.fillRect(x + 3, y, 10, 4);
  X.fillStyle = '#e8c84a'; X.fillRect(x + 5, y - 1, 6, 2);
}

// ═══════════════════════════════════════════
//  ENEMY SPRITES  (switch-driven)
// ═══════════════════════════════════════════
function drawEnemy(type, t) {
  const x = 170, b = Math.sin(t * 0.1) * 2 | 0;

  switch (type) {

    case 'goblin':
      X.fillStyle = '#2a7a10';
      X.fillRect(x, 72 + b, 14, 8); X.fillRect(x + 2, 70 + b, 10, 8);
      X.fillStyle = '#ff2222';
      X.fillRect(x + 4, 72 + b, 2, 2); X.fillRect(x + 8, 72 + b, 2, 2);
      X.fillStyle = '#1a5a08';
      X.fillRect(x + 2, 78 + b, 10, 8);
      X.fillRect(x + 2, 86 + b, 4, 6); X.fillRect(x + 8, 86 + b, 4, 6);
      break;

    case 'troll':
      X.fillStyle = '#5a4a30';
      X.fillRect(x - 6, 64 + b, 28, 16); X.fillRect(x - 4, 58 + b, 24, 10);
      X.fillRect(x - 8, 74 + b, 8, 16); X.fillRect(x + 16, 74 + b, 8, 16);
      X.fillStyle = '#ff4422';
      X.fillRect(x + 2, 61 + b, 4, 3); X.fillRect(x + 12, 61 + b, 4, 3);
      X.fillStyle = '#3d2010'; X.fillRect(x + 20, 52 + b, 4, 18);
      X.fillStyle = '#5a3018'; X.fillRect(x + 18, 50 + b, 8, 6);
      break;

    case 'boss':
      const f = Math.sin(t * 0.06) * 3 | 0;
      X.fillStyle = '#2a0080'; X.fillRect(x - 4, 60 + f, 28, 36);
      X.fillStyle = '#1a0050'; X.fillRect(x - 6, 56 + f, 32, 34);
      X.fillStyle = '#8844ff'; X.fillRect(x + 8, 62 + f, 10, 12);
      X.fillStyle = '#0a0020'; X.fillRect(x + 4, 50 + f, 16, 12);
      X.fillStyle = '#aa44ff';
      X.fillRect(x + 7, 53 + f, 4, 4); X.fillRect(x + 13, 53 + f, 4, 4);
      X.fillStyle = '#6622cc'; X.fillRect(x + 2, 46 + f, 20, 5);
      for (let i = 0; i < 5; i++) {
        X.fillStyle = '#ff88ff'; X.fillRect(x + 2 + i * 4, 43 + f, 3, 4);
      }
      X.fillStyle = `rgba(180,80,255,${0.5 + Math.sin(t * 0.1) * 0.3})`;
      X.fillRect(x + 10, 40 + f, 4, 4);
      break;
  }
}

// ═══════════════════════════════════════════
//  RENDER LOOP
// ═══════════════════════════════════════════
function loop() {
  T++;
  X.clearRect(0, 0, 240, 120);
  drawBG(bgKey, T);
  if (enemyType) drawEnemy(enemyType, T);
  drawHero(T);
  if (flash > 0) {
    X.fillStyle = flashC;
    X.globalAlpha = (flash / 10) * 0.4;
    X.fillRect(0, 0, 240, 120);
    X.globalAlpha = 1;
    flash--;
  }
  requestAnimationFrame(loop);
}
loop();

// ═══════════════════════════════════════════
//  ROOM DATA
// ═══════════════════════════════════════════
const R = {
  start: {
    bg: 'forest', e: null,
    log: 'You awaken in an ancient forest. Moonlight barely pierces the canopy.',
    c: [['Go north →', 'crossroads'], ['Search bushes', 'bushes'], ['Rest (+15HP)', 'rest']]
  },
  rest: {
    bg: 'forest', e: null,
    log: '+15 HP — You rest. Wounds close.',
    fn(s) { s.hp = Math.min(s.mhp, s.hp + 15); flash = 8; flashC = '#3fb950'; },
    c: [['Continue north', 'crossroads']]
  },
  bushes: {
    bg: 'forest', e: null,
    log: '+20G — A hidden coin pouch in the undergrowth!',
    fn(s) { s.gold += 20; },
    c: [['Head to crossroads', 'crossroads']]
  },
  crossroads: {
    bg: 'forest', e: null,
    log: 'Signpost: "Castle ←  Village →  Cave ↓"',
    c: [['⚔ Castle', 'castle'], ['🏘 Village', 'village'], ['⛏ Cave', 'cave']]
  },
  village: {
    bg: 'forest', e: null,
    log: 'A merchant waves. "Buy something, hero?"',
    c: [
      ['Potion 20G',       'buy_pot',   [s => s.gold >= 20]],
      ['Sword 30G (+8ATK)','buy_sword', [s => s.gold >= 30]],
      ['Armor 25G (+5DEF)','buy_armor', [s => s.gold >= 25]],
      ['Leave',            'castle']
    ]
  },
  buy_pot: {
    bg: 'forest', e: null,
    log: '-20G  +1 Potion',
    fn(s) { s.gold -= 20; s.pot += 1; },
    c: [['Shop again', 'village'], ['To castle', 'castle']]
  },
  buy_sword: {
    bg: 'forest', e: null,
    log: '-30G  +8 ATK — A legendary blade!',
    fn(s) { s.gold -= 30; s.atk += 8; flash = 6; flashC = '#e8c84a'; },
    c: [['Shop again', 'village'], ['To castle', 'castle']]
  },
  buy_armor: {
    bg: 'forest', e: null,
    log: '-25G  +5 DEF — Heavy chainmail.',
    fn(s) { s.gold -= 25; s.def += 5; flash = 6; flashC = '#58a6ff'; },
    c: [['Shop again', 'village'], ['To castle', 'castle']]
  },
  cave: {
    bg: 'cave', e: null,
    log: 'The cave drips with silence. Something moves in the dark.',
    c: [['Press deeper', 'cave_fight'], ['Search walls (+40G +5DEF)', 'cave_loot'], ['Retreat', 'crossroads']]
  },
  cave_loot: {
    bg: 'cave', e: null,
    log: '+40G  +5 DEF — An ancient chest behind a stalactite!',
    fn(s) { s.gold += 40; s.def += 5; },
    c: [['Continue deeper', 'cave_fight']]
  },
  cave_fight: {
    bg: 'cave', e: 'goblin',
    log: 'Three goblins leap from the shadows!',
    c: [
      ['⚔ Fight!',         'fight_goblin'],
      ['🏃 Flee (-10HP)',   'flee'],
      ['💰 Bribe (15G)',    'bribe', [s => s.gold >= 15]]
    ]
  },
  flee: {
    bg: 'cave', e: null,
    log: 'A goblin swipes you while fleeing! -10HP',
    fn(s) {
      s.hp = Math.max(0, s.hp - Math.max(1, 10 - s.def));
      if (s.hp <= 0) s.dead = true;
      flash = 10; flashC = '#f85149';
    },
    c: [['Back to crossroads', 'crossroads']]
  },
  bribe: {
    bg: 'cave', e: null,
    log: '-15G — The goblins grunt and vanish.',
    fn(s) { s.gold -= 15; },
    c: [['Go to castle', 'castle']]
  },
  fight_goblin: {
    bg: 'cave', e: 'goblin', log: '',
    fn(s) {
      const rounds = Math.ceil(30 / Math.max(1, s.atk - 3));
      const dmg    = Math.max(0, 12 - s.def) * rounds;
      s.hp = Math.max(0, s.hp - dmg);
      s.gold += 25;
      flash = 12;
      if (s.hp <= 0) { s.dead = true; flashC = '#f85149'; return `DEFEATED by goblins. GAME OVER`; }
      flashC = '#e8c84a';
      return `Goblins slain! -${dmg}HP  +25G`;
    },
    c: [['To castle', 'castle'], ['Crossroads', 'crossroads']]
  },
  castle: {
    bg: 'castle', e: null,
    log: 'Iron gates loom. The Shadow Lord dwells within.',
    c: [
      ['🐱 Sneak in',          'sneak'],
      ['⚔ Charge gate',       'guard'],
      ['⚗ Drink potion',      'use_pot',     [s => s.pot > 0]],
      ['🏘 Back to village',  'village'],
    ]
  },
  use_pot: {
    bg: 'castle', e: null,
    log: '+30HP — You steel yourself with a draught.',
    fn(s) { s.pot = Math.max(0, s.pot - 1); s.hp = Math.min(s.mhp, s.hp + 30); flash = 8; flashC = '#3fb950'; },
    c: [['Sneak', 'sneak'], ['Charge', 'guard'], ['🏘 Back to village', 'village']]
  },
  sneak: {
    bg: 'dungeon', e: null,
    log: '+30G — You slip past the sleeping guard.',
    fn(s) { s.gold += 30; },
    c: [['Ascend to throne', 'throne']]
  },
  guard: {
    bg: 'dungeon', e: 'goblin', log: '',
    fn(s) {
      const rounds = Math.ceil(50 / Math.max(1, s.atk - 4));
      const dmg    = Math.max(0, 15 - s.def) * rounds;
      s.hp = Math.max(0, s.hp - dmg);
      s.gold += 35;
      flash = 12;
      if (s.hp <= 0) { s.dead = true; flashC = '#f85149'; return `Guard defeats you. GAME OVER`; }
      flashC = '#e8c84a';
      return `Guard slain! -${dmg}HP  +35G`;
    },
    c: [['Ascend to throne', 'throne']]
  },
  throne: {
    bg: 'castle', e: 'boss',
    log: '"Another hero? Another corpse." — The Shadow Lord',
    c: [
      ['⚔ Fight him!',          'fight_boss'],
      ['⚗ Final potion',        'boss_pot',   [s => s.pot > 0]],
      ['🗣 Negotiate (-20HP)',   'negotiate']
    ]
  },
  negotiate: {
    bg: 'castle', e: 'boss',
    log: 'He blasts you with dark magic! -20HP',
    fn(s) { s.hp = Math.max(0, s.hp - 20); if (s.hp <= 0) s.dead = true; flash = 14; flashC = '#8844ff'; },
    c: [['⚔ FIGHT!', 'fight_boss']]
  },
  boss_pot: {
    bg: 'castle', e: 'boss',
    log: '+30HP — One potion. One chance.',
    fn(s) { s.pot = Math.max(0, s.pot - 1); s.hp = Math.min(s.mhp, s.hp + 30); flash = 8; flashC = '#3fb950'; },
    c: [['⚔ CHARGE!', 'fight_boss']]
  },
  fight_boss: {
    bg: 'castle', e: 'boss', log: '',
    fn(s) {
      const rounds = Math.ceil(120 / Math.max(1, s.atk - 6));
      const dmg    = Math.max(0, 28 - s.def) * rounds;
      s.hp = Math.max(0, s.hp - dmg);
      flash = 20;
      if (s.hp <= 0) { s.dead = true; flashC = '#8844ff'; return `Shadow Lord wins. GAME OVER`; }
      s.gold += 150;
      flashC = '#e8c84a';
      return `SHADOW LORD DEFEATED! +150G  ✨ YOU WIN! ✨`;
    },
    c: [['✨ Claim your legend!', 'end']]
  },
  end: {
    bg: 'forest', e: null,
    log: 'Sunlight floods the realm. You are legend.',
    c: [['▶ Play again', '_restart']]
  }
};

// ═══════════════════════════════════════════
//  NAVIGATION  (switch-driven)
// ═══════════════════════════════════════════
function go(key) {
  if (key === '_restart') {
    S = { hp: 100, mhp: 100, atk: 10, def: 5, gold: 0, pot: 2, dead: false };
    go('start');
    return;
  }

  const rm = R[key];
  if (!rm) return;

  // Switch: background
  switch (rm.bg) {
    case 'forest':  bgKey = 'forest';  break;
    case 'dungeon': bgKey = 'dungeon'; break;
    case 'castle':  bgKey = 'castle';  break;
    case 'cave':    bgKey = 'cave';    break;
    default:        bgKey = 'forest';  break;
  }

  // Switch: enemy sprite
  switch (rm.e) {
    case 'goblin': enemyType = 'goblin'; break;
    case 'troll':  enemyType = 'troll';  break;
    case 'boss':   enemyType = 'boss';   break;
    default:       enemyType = null;     break;
  }

  // Run room function
  let msg = rm.log;
  if (rm.fn) {
    const result = rm.fn(S);
    if (result) msg = result;
  }

  // Switch: log colour
  const logEl = document.getElementById('log');
  switch (true) {
    case /GAME OVER/.test(msg):              logEl.className = 'dmg';  break;
    case /WIN|legend|SLAIN|DEFEATED!/.test(msg): logEl.className = 'win';  break;
    case /\+\d+HP/.test(msg):               logEl.className = 'heal'; break;
    default:                                 logEl.className = '';     break;
  }
  logEl.textContent = '▶ ' + msg;

  // Update stat display
  document.getElementById('hp').textContent   = S.hp;
  document.getElementById('atk').textContent  = S.atk;
  document.getElementById('def').textContent  = S.def;
  document.getElementById('gold').textContent = S.gold;
  document.getElementById('pot').textContent  = S.pot;

  // Render choice buttons
  const box = document.getElementById('btns');
  box.innerHTML = '';

  if (S.dead) {
    box.innerHTML = `<button class="b" style="grid-column:span 2" onclick="go('_restart')">↺ TRY AGAIN</button>`;
    return;
  }

  (rm.c || []).forEach(([label, next, conds]) => {
    if (conds && !conds[0](S)) return;
    const btn = document.createElement('button');
    btn.className = 'b';
    btn.textContent = label;
    btn.onclick = () => go(next);
    box.appendChild(btn);
  });
}

// ── KEYBOARD SHORTCUTS (1-4) ────────────────
document.addEventListener('keydown', e => {
  const buttons = [...document.querySelectorAll('.b')];
  const index = parseInt(e.key) - 1;
  if (buttons[index]) buttons[index].click();
});

// ── START ───────────────────────────────────
go('start');