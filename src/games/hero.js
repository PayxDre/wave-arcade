// Star Guardian: beams from your hands, a shield from crossed arms, and a power blast you charge by bringing your hands together.
{
let side = 1, turnP = 0, fired = 0, foes, bolts, shots, wait, wave, kills, spin, booms, energy, boss, note;
const rule = () => [{ gap: 1.35, hp: 1, fire: 5.2, orb: 2.6 }, { gap: 1, hp: 1.5, fire: 3.8, orb: 2.1 }, { gap: .78, hp: 2, fire: 2.9, orb: 1.7 }][lvl()];
const TYPES = { drone: { hp: 2, pts: 1, r: 1.4, v: 9 }, brute: { hp: 6, pts: 3, r: 1.9, v: 5.5 }, rock: { hp: 3, pts: 2, r: 1.5, v: 13 }, boss: { hp: 70, pts: 30, r: 3.6, v: 5 } };
function spawn(k) { // each invader heads for a spot that one of the players can point at
  const s = TYPES[k], stop = k === 'boss' ? -19 : k === 'brute' ? -13 : -10 - rnd(0, 4); side = -side; turnP++; const [sx, sy] = spot(players[turnP % players.length], side * rnd(.45, 2.1), rnd(-1.5, .25), 140), v = World.vp ? World.from(sx, sy, -stop) : [side * 4, 2]; if (k === 'boss') { v[0] = 0; v[1] = 3.5; }
  foes.push({ k, x: v[0] * 2.2 + side * rnd(3, 12), y: v[1] + rnd(0, 8), z: -75, tx: v[0], ty: v[1], stop: k === 'rock' ? 4 : stop, hp: s.hp * rule().hp * (k === 'boss' ? (players.length > 1 ? 1.6 : 1) : 1), max: s.hp * rule().hp * (k === 'boss' ? (players.length > 1 ? 1.6 : 1) : 1), t: rnd(0, 6), fire: rnd(1.5, 3), life: 0, hit: 0, ry: rnd(0, 6) }); }
function boom(o, size = 1) { booms.push({ x: o.x, y: o.y, z: o.z, t: 0, s: size }); }
function hurt(o, n, p) {
  if (o.dead) return; o.hp -= n; o.hit = 1; if (o.hp > 0) return; o.dead = true; const s = TYPES[o.k], a = World.at(o.x, o.y, o.z); kills++; p.kills++; p.chain = now() - (p.chainT || 0) < 1500 ? p.chain + 1 : 1; p.chainT = now(); p.best = Math.max(p.best, p.chain); const pts = s.pts + (p.chain >= 4 ? 1 : 0); p.score += pts; mark(p, true); boom(o, s.r); splash(a.x, a.y, o.k === 'brute' ? '#c77dff' : '#4df3ff', o.k === 'boss' ? 60 : 14, o.k === 'boss' ? 2 : 1);
  if (o.k === 'boss') { boss = null; sfx.boom(); sfx.cheer(); bigFlash(); shake = 1; for (const q of players) q.score += 15; note = ['Boss destroyed!', 2.4, '#ffe45c']; speak('Boss destroyed!'); wave++; wait = 2; } else { noise(.22, 900, 120, .7, 'lowpass'); if (p.chain >= 4) pops = pops.filter(q => q.who !== p); pop(a.x, a.y, p.chain >= 4 ? p.chain + ' chain! +' + pts : '+' + pts, COLORS[p.i], p.chain >= 4 ? 74 : 54); if (p.chain >= 4) pops[pops.length - 1].who = p; }
}
const mids = p => { const [a, b] = p.hands; return { x: ((a.rx ?? a.x) + (b.rx ?? b.x)) / 2, y: ((a.ry ?? a.y) + (b.ry ?? b.y)) / 2 }; };
GAMES.push({
  id: 'hero', title: 'Star Guardian', line: 'Point your hands to fire at the invaders', tip: () => oneHand() ? 'Keep your hand on the target!' : 'Hands together: charge. Pull apart: blast!', bg: ['#2a1a6e', '#33207f'], tint: '#0a052a66', stars: [[60, 120, 190], [75, 150, 245], [90, 180, 300]], needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 90,
  coach: () => oneHand() ? [['Point to fire', t => { const s = Math.sin(t * 2.5); return [[[-1.2, -.5 + s * .5], [1.2, -.5 - s * .5]]]; }]] : [['Point to fire', t => { const s = Math.sin(t * 2.5); return [[[-1.3, -.5 + s * .5], [1.3, -.5 - s * .5]]]; }], ['Hands together', t => { const s = .1 + Math.sin(t * 25) * .03; return [[[-s, .1], [s, .1]]]; }], ['Pull apart: blast!', t => { const s = .12 + Math.max(0, Math.sin(t * 4)) * 1.6; return [[[-s, -.1], [s, -.1]]]; }], ['Cross arms: shield', () => [[[.4, .2], [-.4, .2]]]]],
  begin() { foes = []; bolts = []; shots = []; booms = []; wait = .4; wave = 0; kills = 0; spin = fired = 0; boss = null; note = ['Defend the planet!', 2, '#fff']; for (const p of players) Object.assign(p, { kills: 0, charge: 0, blocks: 0, blasts: 0, cool: [0, 0], shield: 0, hurtT: 0 }); },
  update(dt) {
    const R = rule(), done = 1 - timeLeft / SECONDS; spin += dt; wait -= dt; if (note[1] > 0) note[1] -= dt;
    if (!boss && (wave === 0 && done > .42 || wave === 1 && done > .78)) { spawn('boss'); boss = foes[foes.length - 1]; boss.stage = wave; sfx.power(); note = ['Boss incoming!', 2.2, '#ff9aa5']; speak('Boss incoming!'); if (wave === 1) boss.hp = boss.max *= .8; }
    if (wait < 0 && timeLeft > 3 && foes.length < 9) { const n = 1 + (Math.random() < done ? 1 : 0) + (players.length > 1 ? 1 : 0); for (let i = 0; i < n; i++) spawn(done > .12 && Math.random() < .2 ? 'brute' : done > .06 && Math.random() < .25 ? 'rock' : 'drone'); wait = R.gap * rnd(.9, 1.4) * (boss ? 2.6 : 1) * (1 - done * .25) / pace(); }
    for (const o of foes) {
      o.t += dt; o.life += dt; o.hit = Math.max(0, o.hit - dt * 6); const s = TYPES[o.k];
      if (o.k === 'rock') { o.z += s.v * dt * 1.3; const k = clamp((o.z + 75) / 75, 0, 1); o.x = lerp(o.x, o.tx, dt * .7); o.y = lerp(o.y, o.ty * .6 + .5, dt * .7); if (o.z > -3.5) { o.dead = true; const p = [...players].sort((a, b) => Math.abs(World.at(o.x, o.y, -4).x - reach(a).x) - Math.abs(World.at(o.x, o.y, -4).x - reach(b).x))[0]; this.struck(p, o); } }
      else { if (o.z < o.stop) o.z += s.v * dt * (o.z < -30 ? 3.6 : 1.6); const w = o.k === 'boss' ? 5 : .9; o.x = lerp(o.x, o.tx + Math.sin(o.t * .9) * w, dt * 1.2); o.y = lerp(o.y, o.ty + Math.sin(o.t * 1.4) * (o.k === 'boss' ? 1 : .5), dt * 1.2);
        o.fire -= dt; if (o.fire < 0 && o.z > -48 && timeLeft > 3) { o.fire = o.k === 'boss' ? R.fire * .42 : R.fire * rnd(.9, 1.7); if (spin - fired > [4.2, 3.2, 2.2][lvl()] * (o.k === 'boss' ? .7 : 1)) { fired = spin; const p = pick(players); shots.push({ p, a: [o.x, o.y - .2, o.z + 1], t: 0, fly: R.orb / pace(), big: o.k === 'boss', from: o }); tone(300, .35, 'sawtooth', .12, 2); } } }
    }
    for (const s of shots) {
      s.t += dt; if (s.t < s.fly) continue; s.dead = true; const p = players.includes(s.p) ? s.p : players[0];
      if (now() - p.shield < 320) { p.blocks++; p.score += 2; mark(p, true); sfx.save(); const c = reach(p); splash(c.x, c.y, '#7be8ff', 22, 1.3); pop(c.x, c.y - c.sw * 1.5, 'Reflected! +2', '#7be8ff', 80); if (!s.from.dead) { bolts.push({ p, x: s.a[0], y: 0, z: -5, to: s.from, n: s.big ? 7 : 5, big: true }); } } else this.struck(p, s);
    }
    for (const p of players) {
      const m = p.mv; if (!m) continue; const two = !oneHand() && p.hands.every(fresh); if (m.cross && two) { p.shield = now(); p.charge = Math.max(0, p.charge - dt); }
      const c0 = reach(p), q0 = mids(p), near = two && m.near && !m.cross && Math.abs(q0.x - c0.x) < c0.sw * .75 && q0.y > c0.y - c0.sw * .35; if (near) { const was = p.charge; p.charge = Math.min(1, p.charge + dt / .95); if (was === 0) sfx.power(); if (was < 1 && p.charge >= 1) sfx.gold(); p.full = p.charge >= .55 ? now() : p.full; }
      else if (p.charge > .5 && two && m.spread > .75 && now() - (p.full || 0) < 700) { const k = p.charge, c = mids(p); p.charge = 0; p.blasts++; sfx.boom(); sfx.laser(); shake = Math.max(shake, .5); const v = World.from(c.x, c.y, 26); booms.push({ x: v[0], y: v[1], z: v[2], t: 0, s: 4 + k * 3, wave: true, col: COLORS[p.i], a: World.from(c.x, c.y, 3) }); let n = 0; for (const o of foes) { const a = World.at(o.x, o.y, o.z); if (Math.hypot(a.x - c.x, a.y - c.y) < 270 + k * 190 + TYPES[o.k].r * a.k) { n++; hurt(o, 9 * k, p); } } for (const s of shots) if (s.t > .25) s.dead = true; pop(c.x, c.y, n ? 'Power blast!' : 'Blast!', '#ffe45c', 110); }
      else if (!near) p.charge = Math.max(0, p.charge - dt * (now() - (p.full || 0) < 700 ? .2 : 2));
      p.hands.forEach((h, i) => { // a raised hand fires steadily at whatever it points to
        p.cool[i] -= dt; if (armOff(i) || !fresh(h) || near || m.cross || p.cool[i] > 0) return; const c = reach(p); if (h.y > c.y + c.sw * 1.05) return; p.cool[i] = .17; const x = h.rx ?? h.x, y = h.ry ?? h.y; let best = null, far = 1e9;
        for (const o of foes) { if (o.dead || o.z < -70) continue; const a = World.at(o.x, o.y, o.z), d = Math.hypot(a.x - x, a.y - y) - TYPES[o.k].r * a.k; if (d < 62 * aid(p) && d < far) { far = d; best = o; } }
        const v = World.from(x, y, 2.6), e = best ? null : World.from(x, y, 60); bolts.push({ p, x: v[0], y: v[1], z: v[2], to: best, e, n: 1 }); if (best) sfx.laser(); });
    }
    for (const b of bolts) { const t = b.to ? [b.to.x, b.to.y, b.to.z] : b.e, d = Math.hypot(t[0] - b.x, t[1] - b.y, t[2] - b.z), s = 95 * dt; b.go = [(t[0] - b.x) / d, (t[1] - b.y) / d, (t[2] - b.z) / d]; if (d < s + .6) { b.dead = true; if (b.to && !b.to.dead) { hurt(b.to, b.n, b.p); if (!b.to.dead) booms.push({ x: b.x, y: b.y, z: b.z, t: .5, s: .45 }); } } b.x += b.go[0] * s; b.y += b.go[1] * s; b.z += b.go[2] * s; }
    for (const b of booms) b.t += dt * (b.wave ? 1.7 : 2.4); foes = foes.filter(o => !o.dead); bolts = bolts.filter(b => !b.dead).slice(-60); shots = shots.filter(s => !s.dead); booms = booms.filter(b => b.t < 1);
  },
  struck(p, o) { p.score = Math.max(0, p.score - 3); p.chain = 0; p.hurtT = 1; mark(p, false); shake = Math.max(shake, .9); sfx.boom(); const c = reach(p); pop(c.x, c.y - c.sw, 'Hit! -3', '#ff5a66', 90); splash(c.x, c.y, '#ff8a1f', 20, 1.3); },
  scene() {
    const c = World.cam; Object.assign(c, { x: lerp(c.x, (players.length > 1 ? 0 : clamp(players[0].mv?.steer || 0, -1, 1)) * 1.2, .08), y: 1.4, z: 0, pitch: .02, yaw: 0, roll: 0, fov: 60 }); World.sky = { top: '#070318', low: '#2b1458', sun: [.55, .5, .5], glow: '#000000' }; World.fog = [70, 260]; World.look();
    World.put('stars', c.x, 0, 0, { s: 50, glow: 1, nofog: 1, ry: spin * .012 }); World.put('globe', 38, 24, -150, { s: 21, col: '#ff9d5c', rz: .4 }); World.put('hoop', 38, 24, -150, { s: [34, 34, 6], rx: 1.25, ry: .3, col: '#ffd9a8' }); World.put('ball', -62, 10, -170, { s: 9, col: '#7be8ff' }); World.put('globe', 0, -126, -60, { s: 120, col: '#2f7de0', ry: spin * .004 }); for (let i = 0; i < 7; i++) World.put('cloud', (hash(i + 3) - .5) * 90, -9 - Math.abs(hash(i + 3) - .5) * 26, -70 - hash(i + 30) * 26, { s: [5, 1.2, 3], a: .3, glow: .6 });
    for (let i = 0; i < 26; i++) { const z = -((i * 7.3 + 400 - spin * 26 % 190) % 190); World.put('dot', (hash(i) - .5) * 70, hash(i + 60) * 34 - 9, z, { s: [.05, .05, 1.2], col: '#cfe8ff', glow: 1 }); }
    for (const o of foes) { const tint = o.hit > .3 ? '#ffffff' : o.k === 'brute' ? '#a56bff' : o.k === 'boss' ? '#b9a6ff' : o.k === 'rock' ? '#c9a48c' : '#7f8cff'; World.put(o.k, o.x, o.y, o.z, { s: o.k === 'rock' ? 1.7 : 1.6, col: tint, glow: o.hit * .7, rz: o.k === 'rock' ? o.t : Math.sin(o.t * 1.6) * .16, ry: o.k === 'rock' ? o.t * .7 : Math.sin(o.t) * .2, rx: o.k === 'boss' ? .22 : 0 }); }
    for (const b of bolts) if (b.go) { const col = b.big ? '#7be8ff' : COLORS[b.p.i], ry = Math.atan2(-b.go[0], -b.go[2]), rx = Math.asin(clamp(b.go[1], -1, 1)); World.put('dot', b.x, b.y, b.z, { s: [b.big ? .3 : .09, b.big ? .3 : .09, 1.5], rx, ry, col, glow: 1 }); World.put('dot', b.x, b.y, b.z, { s: [b.big ? .7 : .22, b.big ? .7 : .22, 2], rx, ry, col, glow: 1, a: .35, add: true }); }
    for (const s of shots) { const k = s.t / s.fly, p = players.includes(s.p) ? s.p : players[0], q = reach(p), e = World.from(q.x, q.y, 3), v = lerp3(s.a, e, k * k * .5 + k * .5), z = s.big ? .7 : .45; World.put('dot', ...v, { s: z, col: '#ff4f5e', glow: 1 }); World.put('dot', ...v, { s: z * (1.6 + Math.sin(stateT * 20) * .2), col: '#ff8a5e', a: .4, add: true, glow: 1 }); }
    for (const b of booms) { const k = 1 - b.t; if (b.wave) { const v = lerp3(b.a, [b.x, b.y, b.z], Math.min(1, b.t * 1.8)); World.put('ball', ...v, { s: b.s * (.25 + b.t), col: b.col, a: k * .75, add: true, glow: 1 }); World.put('ball', ...v, { s: b.s * (.15 + b.t * .55), col: '#ffffff', a: k * .8, add: true, glow: 1 }); World.put('hoop', ...v, { s: b.s * (.4 + b.t * 1.5), col: '#ffffff', a: k, add: true, glow: 1 }); } else { World.put('dot', b.x, b.y, b.z, { s: b.s * (.5 + b.t * 1.5), col: '#ffb020', a: k * .8, add: true, glow: 1 }); World.put('dot', b.x, b.y, b.z, { s: b.s * (.3 + b.t * .7), col: '#ffffff', a: k * .8, add: true, glow: 1 }); } }
    // the hero in front, seen from behind, with glowing hands
    for (const p of players) {
      const q = poseOf(p), two = players.length > 1; if (q) drawBody(inWorld(q, c.x * .6 + (two ? (p.i ? 1.9 : -1.9) : 0), -1.25 + Math.sin(stateT * 2 + p.i) * .06, -4.3, { tuck: .35, tilt: clamp(p.mv?.steer || 0, -1, 1) * .12 }), lookOf(p), COLORS[p.i], 0, { back: true });
    }
  },
  draw(T) {
    this.scene();
    for (const p of players) {
      const m = p.mv || {}, c = reach(p), hs = p.hands.filter((h, i) => fresh(h) && !armOff(i)), sh = now() - p.shield < 200;
      if (sh) { g.globalAlpha = .28; circle(c.x, c.y + c.sw * .4, c.sw * 2.1, '#7be8ff'); g.globalAlpha = 1; ring(c.x, c.y + c.sw * .4, c.sw * 2.1, '#dffaff', 12); }
      else if (p.charge > .02) { const q = mids(p), r = 22 + p.charge * 62 + Math.sin(T / 40) * 6; g.globalAlpha = .35; circle(q.x, q.y, r * 1.7, COLORS[p.i]); g.globalAlpha = .9; circle(q.x, q.y, r, COLORS[p.i]); circle(q.x, q.y, r * .6, '#fff'); g.globalAlpha = 1; if (p.charge >= .99) text('Pull apart!', q.x, q.y - 190, 70, '#ffe45c'); }
      else for (const h of hs) { const x = h.rx ?? h.x, y = h.ry ?? h.y; ring(x, y, 40, COLORS[p.i], 6); circle(x, y, 13, '#fff'); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + T / 900; g.strokeStyle = COLORS[p.i]; g.lineWidth = 7; g.beginPath(); g.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.lineTo(x + Math.cos(a) * 56, y + Math.sin(a) * 56); g.stroke(); } }
      if (p.hurtT > 0) { p.hurtT -= .03; if (!calm) { g.globalAlpha = Math.max(0, p.hurtT) * .3; g.fillStyle = '#ff2040'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
      const s = shots.filter(s => s.p === p).sort((a, b) => (a.fly - a.t) - (b.fly - b.t))[0]; if (s && s.fly - s.t < 1.5 && !sh) { ring(c.x, c.y, 120 + (s.fly - s.t) * 240, '#ff5a66', 9); text(oneHand() ? 'Look out!' : 'Shield!', c.x, clamp(c.y - c.sw * 1.9, 250, 800), 84, '#ff9aa5'); }
    }
    if (boss) { gauge(W / 2 - 300, 172, 600, boss.hp / boss.max, '#c77dff', 26); text('Boss', W / 2, 138, 44); } if (note[1] > 0) fit(note[0], 285, 120, note[2]);
  },
  summary: p => `${p.kills} invaders stopped, ${p.blasts} power blasts, ${p.blocks} reflected`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#120a38'); for (let i = 0; i < 14; i++) circle((hash(i) - .5) * 150, (hash(i + 9) - .5) * 150, 2.5, '#fff'); const p = 1 + Math.sin(T / 160) * .12; g.globalAlpha = .4; circle(0, 26, 46 * p, '#35e0ff'); g.globalAlpha = 1; circle(0, 26, 28 * p, '#35e0ff'); circle(0, 26, 15 * p, '#fff'); g.strokeStyle = '#35e0ff'; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, 0); g.lineTo(s * 38, -36); g.stroke(); } g.fillStyle = '#a56bff'; g.beginPath(); g.ellipse(0, -48, 42, 15, 0, 0, TAU); g.fill(); g.fillStyle = '#7be8ff'; g.beginPath(); g.arc(0, -54, 19, Math.PI, 0); g.fill(); ring(0, 0, 92, '#fff', 8); g.restore(); },
  drop(p) { shots = shots.filter(s => s.p !== p); bolts = bolts.filter(b => b.p !== p); }, peek: () => ({ foes: foes.map(o => ({ k: o.k, z: o.z, ...World.at(o.x, o.y, o.z), x3: o.x })), shots: shots.map(s => ({ p: s.p, left: s.fly - s.t })), boss: !!boss }),
});
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
}
