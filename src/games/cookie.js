// Cookie Works: your body runs the machines. Get each cookie into the box with the same picture, and feed Munch.
{
const KINDS = { choc: { col: '#b9732f', dot: '#4a2412', name: 'Chocolate' }, pink: { col: '#ff86b7', dot: '#ffffff', name: 'Pink' }, mint: { col: '#6fdcae', dot: '#1f7a55', name: 'Mint' }, burnt: { col: '#3a3436', dot: '#141012', name: 'Burnt' } };
// Each level: where cookies come from, fixed ramps, machines and boxes. Distances in metres; the works are 16 wide and 9 high.
// tilt: a ramp that follows your arms. cart: a box that follows your body. spring: fires when you jump. fan: blows harder the higher your arms. trap: opens while you duck
const LEVELS = [
  { name: 'Tip the tray', say: 'Tilt your arms like a seesaw', pipes: [[0, 8.4]], kinds: ['choc', 'pink'], m: [{ t: 'tilt', x: 0, y: 5.4, l: 4.6 }], boxes: [[-5, .3, 'choc'], [5, .3, 'pink']] },
  { name: 'Catch them all', say: 'Step side to side to move the cart', pipes: [[-5, 8.4], [0, 8.4], [5, 8.4]], kinds: ['choc', 'pink', 'mint'], m: [{ t: 'cart', x: 0, y: .3, go: 6.2 }], boxes: [] },
  { name: 'Spring time', say: 'Jump to launch the cookies', pipes: [[-5.2, 8.4]], kinds: ['choc'], m: [{ t: 'spring', x: -5.2, y: 1.2, vx: 4.15, vy: 9.4 }], boxes: [[4.6, 2.6, 'choc']] },
  { name: 'Big wind', say: 'Arms low for near, arms high for far', pipes: [[-6, 8.4]], kinds: ['choc', 'pink'], m: [{ t: 'fan', x: -7.6, y: 5.4, d: [1, .12], f: 40, len: 9, hw: 1.9 }], boxes: [[-5.6, .3, 'choc'], [3.4, .3, 'pink']] },
  { name: 'Trapdoor', say: 'Duck to open the trapdoor', pipes: [[-6, 8.4]], kinds: ['pink', 'choc'], lines: [[-7.4, 6.6, -1.8, 5.2], [.8, 4.55, 4.2, 3.7], [7.9, 4.6, 7.9, 1.4]], m: [{ t: 'trap', x: -.5, y: 4.87, l: 2.7, a: -.24 }], boxes: [[1.5, .3, 'choc'], [6.6, .3, 'pink']] },
  { name: 'Double tip', say: 'One tilt moves both trays', pipes: [[0, 8.4]], kinds: ['choc', 'pink'], m: [{ t: 'tilt', x: 0, y: 6.6, l: 3.6 }, { t: 'tilt', x: 0, y: 3.5, l: 9 }], boxes: [[-6.4, .3, 'choc'], [6.4, .3, 'pink']] },
  { name: 'Watch out, burnt!', say: 'Catch the good ones. Dodge the burnt ones', pipes: [[-5.5, 8.4], [-1.8, 8.4], [1.8, 8.4], [5.5, 8.4]], kinds: ['choc', 'burnt', 'pink', 'mint', 'burnt'], m: [{ t: 'cart', x: 0, y: .3, go: 6.4 }], boxes: [] },
  { name: 'Tip and bounce', say: 'Tilt, then jump', pipes: [[-1, 8.4]], kinds: ['pink', 'choc'], lines: [[-7.7, 4.2, -7.7, 1.2]], m: [{ t: 'tilt', x: -1, y: 6, l: 3.8 }, { t: 'spring', x: -6, y: 1.2, vx: 4.6, vy: 9.2 }], boxes: [[4.8, .3, 'pink'], [1.6, .3, 'choc']] },
  { name: 'Three ways', say: 'A little tilt or a big tilt', pipes: [[-3.4, 8.4]], kinds: ['choc', 'pink', 'mint'], m: [{ t: 'tilt', x: -3.4, y: 6.2, l: 3.4 }, { t: 'tilt', x: 1.6, y: 3.5, l: 3.8 }], boxes: [[-7, .3, 'choc'], [-1.6, .3, 'mint'], [5.6, .3, 'pink']] },
  { name: 'Wind and trap', say: 'Raise your arms to blow, duck to drop', pipes: [[-6.2, 8.4]], kinds: ['choc', 'pink'], lines: [[3.6, 3.9, 6, 3.2]], m: [{ t: 'fan', x: -7.6, y: 6.2, d: [1, .1], f: 24, len: 6.5, hw: 1.7 }, { t: 'trap', x: 1.4, y: 4.55, l: 4.6, a: -.24 }], lines2: 1, boxes: [[1.4, .3, 'choc'], [7, .3, 'pink']] },
  { name: 'Mix it up', say: 'Tilt your arms. Duck for the trapdoor', pipes: [[0, 8.4]], kinds: ['choc', 'pink', 'mint'], lines: [[8.45, 4.8, 8.45, 1.4]], m: [{ t: 'tilt', x: 0, y: 6.4, l: 3.6 }, { t: 'trap', x: 4, y: 3.8, l: 3.7, a: -.25 }], boxes: [[-4.6, .3, 'choc'], [3.6, .3, 'mint'], [7.2, .3, 'pink']] },
  { name: 'The big finish', say: 'Tilt, then jump. Nearly there!', pipes: [[0, 8.4]], kinds: ['choc', 'pink', 'mint'], lines: [[7.7, 4.2, 7.7, 1.2], [-7.7, 4.2, -7.7, 1.2]], m: [{ t: 'tilt', x: 0, y: 6.2, l: 3.6 }, { t: 'spring', x: -5.6, y: 1.2, vx: 3.1, vy: 8.6 }, { t: 'spring', x: 5.6, y: 1.2, vx: -3.1, vy: 8.6 }], boxes: [[0, .3, 'any']] },
];
const R = .36, G = 7.2, BOX = 1.15; // half the width of a box
function make(n) { const L = LEVELS[n % LEVELS.length]; return { n, L, c: [], m: L.m.map(w => ({ ...w, u: 0, v: 0, fired: 0, px: w.x })), got: 0, lost: 0, events: [] }; }
const drop = (S, k, i = 0) => { const p = S.L.pipes[i % S.L.pipes.length]; S.c.push({ k, x: p[0], y: p[1], vx: 0, vy: -1, a: 0, t: 0 }); };
function bump(c, x0, y0, x1, y1, vx, vy, bounce = .12) { // keep a cookie on its side of a line, carrying it along if the line moves
  const dx = x1 - x0, dy = y1 - y0, k = clamp(((c.x - x0) * dx + (c.y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1), nx = c.x - x0 - dx * k, ny = c.y - y0 - dy * k, d = Math.hypot(nx, ny); if (d >= R || d < 1e-6) return false; const a = nx / d, b = ny / d; c.x += a * (R - d); c.y += b * (R - d); const rv = (c.vx - vx) * a + (c.vy - vy) * b; if (rv < 0) { c.vx -= rv * a * (1 + bounce); c.vy -= rv * b * (1 + bounce); } return true;
}
// Moves everything on by one small step. ctl has one number per machine. Nothing here depends on the screen, so a level can be proved possible
function step(S, ctl, dt) {
  S.m.forEach((w, i) => {
    const u = ctl[i] || 0, was = w.u; w.u += (u - w.u) * Math.min(1, dt * (w.t === 'cart' ? 12 : 9)); w.v = (w.u - was) / dt; if (w.t === 'cart') { w.px = w.x + w.u * w.go; } if (w.t === 'spring') { w.fired = Math.max(0, w.fired - dt); if (u > .5 && !w.held) { w.fired = .22; let n = 0; for (const c of S.c) if (Math.abs(c.x - w.x) < 1.25 && c.y < w.y + 1.0 && c.y > w.y - .2) { c.vx = w.vx + (w.x - c.x) * .55; c.vy = w.vy; c.y += .1; n++; } S.events.push({ e: 'spring', i, n }); } w.held = u > .5; }
  });
  for (const c of S.c) {
    c.t += dt; c.vy -= G * dt; for (const w of S.m) if (w.t === 'fan' && w.u > .02) { const l = Math.hypot(...w.d), ax = w.d[0] / l, ay = w.d[1] / l, rx = c.x - w.x, ry = c.y - w.y, al = rx * ax + ry * ay, ac = Math.abs(rx * ay - ry * ax); if (al > 0 && al < w.len && ac < w.hw) { const f = w.f * w.u * (1 - al / w.len * .5); c.vx += ax * f * dt; c.vy += (ay * f + w.u * 2.5) * dt; } }
    c.x += c.vx * dt; c.y += c.vy * dt; c.a -= c.vx * dt / R; for (const q of S.L.lines || []) bump(c, ...q, 0, 0);
    for (const w of S.m) {
      if (w.t === 'tilt') { const a = -w.u * .52, h = w.l / 2, x = Math.cos(a) * h, y = Math.sin(a) * h, om = -w.v * .52; bump(c, w.x - x, w.y - y, w.x + x, w.y + y, -(c.y - w.y) * om, (c.x - w.x) * om); }
      if (w.t === 'trap' && w.u < .5) { const x = Math.cos(w.a) * w.l / 2, y = Math.sin(w.a) * w.l / 2; bump(c, w.x - x, w.y - y, w.x + x, w.y + y, 0, 0); }
      if (w.t === 'spring') { if (!w.fired) { bump(c, w.x - 1.15, w.y, w.x + 1.15, w.y, 0, 0, 0); if (c.y < w.y + .8 && Math.abs(c.x - w.x) < 1.3) { c.vx *= 1 - Math.min(1, dt * 5); c.vx += (w.x - c.x) * dt * 6; } bump(c, w.x - 1.2, w.y, w.x - 1.4, w.y + .75, 0, 0); bump(c, w.x + 1.2, w.y, w.x + 1.4, w.y + .75, 0, 0); } }
      if (w.t === 'cart' && Math.abs(c.x - w.px) < BOX + .2 && c.y < w.y + 1.15 && c.y > w.y - .3 && c.vy < 0) { c.done = true; S.events.push({ e: c.k === 'burnt' ? 'bad' : 'good', c, x: w.px, y: w.y + 1, i: S.m.indexOf(w) }); }
    }
    for (const [x, y, k] of S.L.boxes) { if (!c.done && Math.abs(c.x - x) < BOX && c.y < y + 1.0 && c.y > y - .3 && c.vy < .5) { c.done = true; S.events.push({ e: k === 'any' || k === c.k ? 'good' : 'bad', c, x, y: y + 1 }); } else if (!c.done) { bump(c, x - BOX, y, x - BOX - .12, y + 1.05, 0, 0); bump(c, x + BOX, y, x + BOX + .12, y + 1.05, 0, 0); } }
    if (!c.done && (c.y < -.7 || c.t > 22 || Math.abs(c.x) > 10)) { c.done = true; S.events.push({ e: c.k === 'burnt' ? 'gone' : 'lost', c, x: clamp(c.x, -7, 7), y: .3 }); }
  }
  for (let i = 0; i < S.c.length; i++) for (let j = i + 1; j < S.c.length; j++) { const a = S.c[i], b = S.c[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < R * 2 && d > 1e-6) { const k = (R * 2 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
  S.c = S.c.filter(c => !c.done);
}
let turn = 0, since = 0, idle = 0, S, wait, bag, clear, munch, chew, crumbs, intro, acc, used;
const need = () => 5 + Math.min(3, Math.floor(S.n / 4)), gapT = () => [3.2, 2.5, 2][lvl()] / pace(), who = i => players[(i + turn) % players.length]; // with more players than machines, everyone takes turns
const lifted = p => { const n = joint(p, 0); return n && [15, 16].some((k, i) => { const w = joint(p, k); return !armOff(i) && w && w.v > .2 && w.y < n.y - reach(p).sw * .25; }); };
function control(w, i) { // what this player's body is doing, as this machine understands it
  const p = who(i), m = p.mv; if (!m) return 0; const easy = sitting() || oneHand();
  if (w.t === 'tilt') return oneHand() ? clamp(m.steer * 1.3, -1, 1) : clamp(m.bank * 1.5, -1, 1); if (w.t === 'cart') return clamp(m.steer * 1.15, -1, 1);
  if (w.t === 'spring') return now() - m.jumped < 160 || easy && lifted(p) ? 1 : 0; if (w.t === 'trap') return m.y < -.26 || easy && lifted(p) ? 1 : 0;
  if (w.t === 'fan') { const h = joint(p, save.way === 2 ? 15 : 16), c = reach(p), up = oneHand() && h ? (c.y - h.y) / c.sw : m.lift; return clamp((up + .75) / 1.6, 0, 1); } return 0;
}
const HOW = { tilt: () => oneHand() ? 'Lean' : 'Tilt your arms', cart: () => sitting() ? 'Lean' : 'Step', spring: () => sitting() || oneHand() ? 'Hand up!' : 'Jump!', trap: () => sitting() || oneHand() ? 'Hand up!' : 'Duck!', fan: () => oneHand() ? 'Hand up or down' : 'Arms up or down' };
const levelSay = () => sitting() || oneHand() ? [...new Set(S.L.m.map(w => HOW[w.t]()))].join('. ') : S.L.say;
function load(n) { S = make(n); bag = []; since = 0; wait = 2.4; clear = 0; intro = 3; acc = 0; used = new Set(); speak(levelSay()); }
GAMES.push({
  id: 'cookie', title: 'Cookie Works', line: 'Your body runs the cookie machines', tip: () => players.length > 1 ? 'You are one team. Take turns!' : 'Match each cookie to its box', bg: ['#a8551e', '#bb6426'], tint: '#3a1a0655', stars: [[15, 35, 60], [20, 45, 75], [25, 55, 90]], team: true, needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 120,
  coach: () => sitting() || oneHand() ? [['Lean to tip and roll', t => [HANG, Math.sin(t * 3) * .5]], ['Hand up to launch', t => [[[-.4, -1.2 - Math.sin(t * 5) * .3], HANG[1]]]]] : [['Tilt the trays', t => { const s = Math.sin(t * 2.4) * .8; return [[[-1.6, s], [1.6, -s]]]; }], ['Jump for springs', t => [HANG, 0, -Math.max(0, Math.sin(t * 6)) * .6]], ['Duck for trapdoors', t => [HANG, 0, .5 - .5 * Math.cos(t * 4)]], ['Arms up for wind', t => { const s = -1.2 + (.5 + .5 * Math.sin(t * 3)) * 2; return [[[-1.1, s], [1.1, s]]]; }]],
  begin() { munch = 0; chew = 0; crumbs = []; for (const p of players) Object.assign(p, { fed: 0 }); this.cleared = 0; load(party ? Math.floor(Math.random() * 3) : clamp(save.cookie || 0, 0, LEVELS.length - 1)); },
  update(dt) {
    intro = Math.max(0, intro - dt); munch = Math.max(0, munch - dt); chew = Math.max(0, chew - dt * 1.4); if (clear > 0) { clear -= dt; if (clear <= 0) load((S.n + 1) % LEVELS.length); return; }
    wait -= dt; if (wait <= 0 && S.c.length < 5 && timeLeft > 3) { if (!bag.length) bag = S.L.kinds.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); drop(S, bag.pop(), Math.floor(Math.random() * S.L.pipes.length)); wait = gapT(); tone(420, .08, 'sine', .2, 1.3); }
    const ctl = S.m.map(control); S.m.forEach((w, i) => { if (Math.abs(ctl[i]) > .4) used.add(i); }); acc = Math.min(.1, acc + dt); while (acc > 1 / 120) { step(S, ctl, 1 / 120); acc -= 1 / 120; }
    const over = S.events.some(e => e.e !== 'spring' && e.e !== 'gone');
    for (const e of S.events.splice(0)) {
      if (e.e === 'spring') { if (e.n) sfx.jump(); continue; } const a = World.at(e.x, e.y, 0);
      if (e.e === 'good') { S.got++; const ps = [...new Set((e.i !== undefined ? [e.i] : S.m.map((_, i) => i)).map(who))]; for (const p of players) { const mine = ps.includes(p); p.chain++; p.best = Math.max(p.best, p.chain); p.score += 2 + (p.chain % 5 === 0 ? 3 : 0); if (mine) p.fed++; mark(p, true); } sfx.coin(players[0].chain); chew = 1; munch = .5; splash(a.x, a.y, KINDS[e.c.k].col, 14, .9); pop(a.x, a.y - 40, players[0].chain % 5 === 0 ? players[0].chain + ' in a row!' : pick(['Yum!', 'Nom nom!', 'Tasty!', 'Crunch!']), '#ffe45c', players[0].chain % 5 === 0 ? 80 : 62); }
      if (e.e === 'bad') { for (const p of players) { p.chain = 0; p.score = Math.max(0, p.score - 1); mark(p, false); } sfx.miss(); pop(a.x, a.y - 40, e.c.k === 'burnt' ? 'Yuck, burnt!' : 'Wrong box!', '#ff9aa5', 66); shake = Math.max(shake, .2); }
      if (e.e === 'lost') { for (const p of players) { p.chain = 0; mark(p, false); } noise(.12, 1800, 700, .3); splash(a.x, a.y, KINDS[e.c.k].col, 9, .6); }
      if (S.got >= need() && clear <= 0) { clear = 2.6; this.cleared++; for (const p of players) p.score += 10; sfx.end(); confettiRain(); speak(pick(['Yum!', 'Delicious!', 'More cookies!'])); if (!party) { save.cookie = (S.n + 1) % LEVELS.length; keep(); } }
    }
    if (over && clear <= 0) this.handOver(); else if (S.c.length && (idle += dt) > 8) this.handOver(true); // nobody is working it: pass it on
  },
  handOver(stuck) { idle = 0; if (players.length <= S.m.length || !stuck && (S.c.some(c => c.y < 7.4) || ++since < 2)) return; since = 0; turn++; used.clear(); sfx.hover(); const p = who(0); say2(nameOf(p) + "'s turn!", 1800); },
  scene() {
    const c = World.cam; Object.assign(c, { x: 0, y: 4.9, z: 12.2, pitch: -.035, yaw: 0, roll: 0, fov: 46 }); World.sky = { top: '#ffcf8f', low: '#ffe9c9', sun: [.3, .7, .5], glow: '#000000' }; World.fog = [40, 90]; World.look();
    World.put('box', 0, -1.0, -4, { s: [30, .5, 12], col: '#c98a4e', tex: 'planks', grain: 1.6 }); World.put('box', 0, 6, -6.2, { s: [30, 7, .2], col: '#f2c48c', tex: 'brick', grain: 1.7 }); for (let i = -7; i < 8; i++) World.put('box', i * 2.4, 6, -5.96, { s: [.12, 7, .1], col: '#a8683a', tex: 'wood', turn: 1 }); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 5.2, r = stateT * (i % 2 ? .5 : -.4); World.put('hoop', x, 8.2, -5.7, { s: [1.3, 1.3, 1.6], col: '#e9a552' }); for (let k = 0; k < 8; k++) World.put('box', x + Math.cos(r + k * TAU / 8) * 1.42, 8.2 + Math.sin(r + k * TAU / 8) * 1.42, -5.7, { s: [.16, .16, .12], rz: r + k * TAU / 8, col: '#e9a552' }); }
    // Munch watches from the back and opens wide when something tasty is on its way
    const near = S.c.some(q => q.y < 3.2), open = clear > 0 ? .35 + Math.abs(Math.sin(stateT * 11)) * .5 : Math.max(near ? .45 : .12, chew * Math.abs(Math.sin(stateT * 16)) * .7), hop = clear > 0 ? Math.abs(Math.sin(stateT * 7)) * .5 : munch * .3, my = 2.3 + hop; World.put('munch', 0, my, -4.1, { s: 1.45, ry: Math.sin(stateT * .8) * .12 }); World.put('ball', 0, my - .62, -2.62, { s: [.92, .1 + open * .75, .3], col: '#5a1230' }); World.put('ball', 0, my - .72 - open * .4, -2.45, { s: [.5, .06 + open * .22, .2], col: '#ff7d9c' }); for (const s of [-1, 1]) World.put('box', s * .3, my - .56 + open * .6, -2.42, { s: [.13, .13, .06], col: '#ffffff' }); World.shadow(0, -3.9, 2, -.46);
    for (const p of players) { const q = poseOf(p); if (q) { const x = [[5.4], [-5.2, 5.2], [-5.6, 3.4, 6.2], [-6.2, -3.5, 3.5, 6.2], [-6.4, -3.7, 3, 5.2, 7.4]][players.length - 1][players.indexOf(p)]; drawBody(inWorld(q, x, 1.05 + Math.max(0, p.mv?.y || 0) * .5, -3.1, { back: false, tall: 1.3, crouch: clamp(-(p.mv?.y || 0) * .9, 0, 1) }), lookOf(p), COLORS[p.i], 0); World.put('box', x, .3, -3.2, { s: [1.05, .72, .7], col: '#a8683a', tex: 'planks' }); World.put('box', x, 1.0, -3.2, { s: [1.15, .06, .8], col: COLORS[p.i] }); } }
    const cookie = (k, x, y, a, s = 1, front = true) => { const q = KINDS[k]; World.put('biscuit', x, y, 0, { s: s * R * 1.12, rz: a, col: q.col, front }); World.put('chips', x, y, .02, { s: s * R * 1.12, rz: a, col: q.dot, front }); };
    for (const [x, y] of S.L.pipes) { World.put('post', x, y - .1, 0, { s: [.62, 1.6, .62], col: '#8fa3b8', front: true }); World.put('post', x, y - .22, 0, { s: [.76, .3, .76], col: '#6f8399', front: true }); }
    for (const [x0, y0, x1, y1] of S.L.lines || []) World.put('box', (x0 + x1) / 2, (y0 + y1) / 2, 0, { s: [Math.hypot(x1 - x0, y1 - y0) / 2, .09, .5], rz: Math.atan2(y1 - y0, x1 - x0), col: '#8a5a30', tex: 'wood', front: true });
    for (const [x, y, k] of S.L.boxes) this.crate(x, y, k === 'any' ? '#a78bfa' : KINDS[k].col, k, cookie);
    S.m.forEach((w, i) => {
      const col = COLORS[who(i).i];
      if (w.t === 'tilt') { World.put('box', w.x, w.y - .12, 0, { s: [w.l / 2, .1, .5], rz: -w.u * .52, col, tex: 'wood', front: true }); World.put('roller', w.x, w.y - .3, 0, { s: [.26, .26, .62], col: '#5b6678', front: true }); }
      if (w.t === 'cart') { this.crate(w.px, w.y, col, 'any', cookie); for (const s of [-1, 1]) World.put('roller', w.px + s * .8, w.y - .3, 0, { s: [.3, .3, .66], col: '#38404f', front: true }); }
      if (w.t === 'spring') { const up = w.fired * 3.4; World.put('box', w.x, w.y - .1 + up, 0, { s: [1.2, .1, .55], col, front: true }); for (let k = 0; k < 4; k++) World.put('coil', w.x, w.y - .3 - k * .28 + up * (1 - k / 4), 0, { s: [.5, .5, .5], rx: Math.PI / 2, col: '#cfd8e3', front: true }); World.put('box', w.x, w.y - 1.35, 0, { s: [1.0, .12, .55], col: '#6b7c93', tex: 'metal', front: true }); for (const s of [-1, 1]) World.put('box', w.x + s * 1.3, w.y + .36, 0, { s: [.06, .4, .5], rz: -s * .26, col: '#6b7c93', tex: 'metal', front: true }); }
      if (w.t === 'trap') { const o = w.u > .5; for (const s of o ? [-1, 1] : [0]) { const h = w.l / 2; if (!o) World.put('box', w.x, w.y - .1, 0, { s: [h, .1, .5], rz: w.a, col, tex: 'wood', front: true }); else World.put('box', w.x + s * h * .98, w.y - s * -Math.sin(w.a) * h - h * .46, 0, { s: [.1, h * .48, .5], col, front: true }); } }
      if (w.t === 'fan') { const a = Math.atan2(w.d[1], w.d[0]); World.put('hoop', w.x, w.y, 0, { s: [1.15, 1.15, 1.5], ry: Math.PI / 2, col, front: true }); this.spin = (this.spin || 0) + drawStep * (1 + w.u * 26); for (let k = 0; k < 4; k++) World.put('box', w.x, w.y, 0, { s: [.05, .95, .2], rx: this.spin + k * Math.PI / 4, col: '#f4f7fb', front: true }); for (let k = 0; k < 9; k++) { const d = (hash(k) + stateT * (1 + w.u * 1.6)) % 1 * w.len * .9; World.put('dot', w.x + Math.cos(a) * d, w.y + Math.sin(a) * d + (hash(k + 20) - .5) * w.hw * 1.6, .3, { s: [.3 + w.u * .5, .025, .025], col: '#ffffff', a: w.u * .7, glow: 1, front: true }); } }
    });
    for (const q of S.c) cookie(q.k, q.x, q.y, q.a);
  },
  crate(x, y, col, k, cookie) { const f = { col, tex: 'planks', grain: .5, front: true }; World.put('box', x, y - .06, 0, { s: [BOX, .07, .55], ...f }); World.put('box', x, y + .42, -.55, { s: [BOX + .06, .5, .05], ...f }); World.put('box', x, y + .34, .55, { s: [BOX + .04, .4, .05], ...f }); for (const s of [-1, 1]) World.put('box', x + s * (BOX + .06), y + .46, 0, { s: [.06, .52, .55], rz: -s * .11, ...f }); if (k !== 'any') { World.put('biscuit', x, y + .34, .68, { s: .34, col: KINDS[k].col, front: true }); World.put('chips', x, y + .34, .7, { s: .34, col: KINDS[k].dot, front: true }); World.put('hoop', x, y + .34, .68, { s: [.4, .4, .5], col: '#ffffff', front: true }); } },
  draw() {
    this.scene(); const n = need(), w = Math.min(46, 420 / n), y = many() ? 190 : 165; for (let i = 0; i < n; i++) { circle(W / 2 + (i - (n - 1) / 2) * w, y, w * .4, i < S.got ? '#b9732f' : '#00000040'); if (i < S.got) for (const [a, b] of [[-.12, -.1], [.12, .05], [-.05, .14]]) circle(W / 2 + (i - (n - 1) / 2) * w + a * w, y + b * w, w * .06, '#4a2412'); }
    text('Level ' + (S.n + 1), W / 2 - n * w / 2 - 24, y, 38, '#fff', 'right');
    if (clear > 0) fit(S.n + 1 === LEVELS.length ? 'You finished every level!' : 'Level ' + (S.n + 1) + ' done! +10', 330, 130, '#ffe45c'); else if (intro > 0) { fit(S.L.name, 300, 116); fit(levelSay(), 405, 60, '#ffe45c'); }
    else S.m.forEach((q, i) => { if (used.has(i)) return; const a = World.at(q.t === 'cart' ? q.px : q.x + (q.t === 'fan' ? 1.6 : 0), q.y + (q.t === 'spring' ? 1.6 : .9), 0), p = who(i); text((players.length > 1 ? nameOf(p) + ': ' : '') + HOW[q.t](), clamp(a.x, 190, W - 190), a.y - 10 + Math.sin(stateT * 5) * 6, 44, COLORS[p.i]); }); // reminds each player until they have worked their machine once
  },
  summary: p => `${p.fed} cookies sorted, ${GAMES.find(q => q.id === 'cookie').cleared} levels cleared, best streak ${p.best}`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#7c5cff'); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; circle(Math.cos(a) * 80, Math.sin(a) * 80, 15, i % 2 ? '#7c5cff' : '#8d70ff'); } for (const s of [-1, 1]) { circle(s * 30, -40, 25, '#fff'); circle(s * 30 + Math.sin(T / 500) * 6, -36, 11, INK); } const o = 20 + Math.abs(Math.sin(T / 260)) * 16; g.fillStyle = '#4a1030'; g.beginPath(); g.ellipse(0, 26, 50, o, 0, 0, TAU); g.fill(); circle(0, 30, 27, '#c9843a'); for (const [a, b] of [[-10, 22], [9, 26], [-3, 40], [12, 41]]) circle(a, b, 4.5, '#4a2412'); g.restore(); },
  peek: () => ({ S, need: need(), clear, who }), lab: { LEVELS, make, step, drop, need: n => 5 + Math.min(3, Math.floor(n / 4)) },
});
}
