// Knockout: a boxing match. Punch the opening, and block, duck or dodge what comes back.
{
const RIVALS = [
  { name: 'Rusty', look: 2, shirt: '#0ea5b7', hp: 110, moves: ['jab'] }, { name: 'Dino Dan', look: 4, shirt: '#f97316', hp: 140, moves: ['jab', 'hook'] }, { name: 'Captain Cat', look: 3, shirt: '#7c3aed', hp: 170, moves: ['jab', 'hook', 'smash'] },
  { name: 'Bones', look: 20, shirt: '#334155', hp: 185, moves: ['hook', 'jab', 'smash'] }, { name: 'Zorg', look: 7, shirt: '#111827', hp: 200, moves: ['jab', 'hook', 'smash', 'hook'] }, { name: 'Champ Shark', look: 19, shirt: '#b91c1c', hp: 240, moves: ['jab', 'smash', 'hook', 'jab'] },
];
const CUE = { jab: ['Block!', '#35e0ff'], hook: ['Duck!', '#ffe45c'], smash: ['Dodge!', '#ff9aa5'] };
const rule = () => [{ wind: 1.5, rest: [2.2, 3.2], hp: .8 }, { wind: 1.1, rest: [1.5, 2.5], hp: 1 }, { wind: .8, rest: [1, 1.8], hp: 1.15 }][lvl()];
const px = p => lane(p) * (many() ? 1.6 : 2.1), small = () => many() ? .55 : 1, STRIKE = .2;
function rival(p) { const r = RIVALS[p.beaten % RIVALS.length], more = 1 + Math.floor(p.beaten / RIVALS.length) * .4; p.foe = { ...r, max: r.hp * rule().hp * more, hp: r.hp * rule().hp * more, st: 'enter', t: 0, wait: 2.2, low: false, sw: 1.6, hit: 0, hx: 0, side: 1, combo: 0 }; }
function strike(p) { // was the player doing the right thing in time?
  const f = p.foe, ok = f.safe; const a = World.at(px(p), 1.5, 0);
  if (ok) { mark(p, true); p.dodged++; f.st = 'open'; f.t = 0; f.len = 1.9; p.chain++; p.best = Math.max(p.best, p.chain); p.score += 3; sfx.pass(); pop(a.x, 400, { jab: 'Blocked!', hook: 'Ducked!', smash: 'Dodged!' }[f.move] + ' +3', '#7be04a', 90 * small()); }
  else { mark(p, false); f.st = 'rest'; f.t = 0; f.wait = rnd(...rule().rest); p.taken++; p.chain = 0; p.ouch = 1; p.score = Math.max(0, p.score - 4); shake = Math.max(shake, .9); sfx.boom(); pop(a.x, 420, 'Ouch! -4', '#ff5a66', 100 * small()); }
}
const defends = (p, move) => { const m = p.mv; return move === 'jab' ? m.guard || oneHand() && m.handsUp : move === 'hook' ? m.y < -.3 || sitting() && m.y < -.16 : Math.abs(m.steer) > (sitting() ? .28 : .42); };
function pose(p) { // the rival's body for this moment, as hands around the shoulders. depth is toward the player
  const f = p.foe, T = stateT * 3 + p.i, bob = Math.sin(T) * .05, s = f.side; let L = f.low ? [-.42, .75] : [-.3, -.3], R = f.low ? [.42, .75] : [.3, -.3], zl = .8, zr = .8, dx = Math.sin(T * .5) * .16, dy = .08 + bob, gl = [1, 1];
  const wind = clamp(f.t / .22, 0, 1), go = f.st === 'strike' ? clamp(f.t / STRIKE, 0, 1) : 0, put = (h, xy, z, big = 1) => { if (h < 0) { L = xy; zl = z; gl[0] = big; } else { R = xy; zr = z; gl[1] = big; } };
  if (f.st === 'wind' || f.st === 'strike') {
    const shakeIt = f.st === 'wind' ? Math.sin(stateT * 40) * .04 * wind : 0;
    if (f.move === 'jab') { put(s, [lerp(s * lerp(.3, 1.15, wind) + shakeIt, 0, go), lerp(lerp(-.3, .15, wind), -.15, go)], lerp(lerp(.8, -.6, wind), 2.3, go), 1.15 + go * 1.2); dx -= s * wind * .15 * (1 - go); }
    if (f.move === 'hook') { put(s, [lerp(s * lerp(.3, 1.95, wind) + shakeIt, -s * 1.1, go), lerp(-.3, -.35, wind)], lerp(.4, 1.7, Math.sin(go * Math.PI)), 1.2 + Math.sin(go * Math.PI) * 1); dx += s * wind * .25 * (1 - go * 2); }
    if (f.move === 'smash') { for (const h of [-1, 1]) put(h, [h * lerp(.3, .32, wind) + shakeIt, lerp(lerp(-.3, -1.5, wind), .3, go)], lerp(.4, 2.1, go), 1.2 + go * .9); dy -= wind * .12 * (1 - go); }
  }
  if (f.st === 'open') { L = [-.9, 1.1 + Math.sin(T * 3) * .1]; R = [.9, 1.1 - Math.sin(T * 3) * .1]; zl = zr = .1; dx = Math.sin(T * 2.4) * .3; dy = .16; }
  if (f.st === 'enter') { L = [-.6, -1.5 + Math.sin(T * 4) * .1]; R = [.6, -1.5 - Math.sin(T * 4) * .1]; zl = zr = 0; dy = -Math.abs(Math.sin(T * 2)) * .12; }
  dx += f.hx * .5; const c = World.at(px(p) + dx * .42, 1.44, -.35 - f.back * .5), sw = c.k * .45, m = madePose(c.x, c.y, sw, [L, R], 0, Math.max(0, dy)); m.j[15].z = -zl * sw / .7; m.j[16].z = -zr * sw / .7; m.j[13].z = m.j[15].z * .35; m.j[14].z = m.j[16].z * .35; m.j.head = m.j[0]; for (const i of [0, 7, 8]) { m.j[i].x += f.hx * sw * .5; m.j[i].y += Math.abs(f.hx) * sw * .12; }
  if (f.st === 'down') { const k = Math.min(1, f.t * 1.6) ** 2, foot = World.at(px(p), 0, -.4), a = k * 1.45 * f.side; return [bend(m, (x, y) => { const X = x - foot.x, Y = y - foot.y; return [foot.x + X * Math.cos(a) - Y * Math.sin(a), foot.y + X * Math.sin(a) + Y * Math.cos(a) * lerp(1, .55, k)]; }), gl]; } return [m, gl];
}
GAMES.push({
  id: 'ko', title: 'Knockout', line: 'Punch the opening. Block, duck and dodge', tip: () => 'A good defense leaves them wide open!', bg: ['#8f1d2c', '#a32536'], tint: '#3a081055', stars: [[60, 130, 220], [75, 165, 280], [85, 195, 340]], needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 90,
  coach: () => [['Punch!', t => { const k = Math.max(0, Math.sin(t * 6)); return [[[-.3 - k * 1.3, -.3], [.3, -.3]]]; }], ['Hands up to block', () => [[[-.28, -.5], [.28, -.5]]]], ['Duck the hooks', t => [[[-.3, -.3], [.3, -.3]], 0, .5 - .5 * Math.cos(t * 4)]], [sitting() ? 'Lean from smashes' : 'Step from smashes', t => [[[-.3, -.3], [.3, -.3]], Math.sin(t * 3) * .8]]],
  begin() { World.cam.x = 0; for (const p of players) { Object.assign(p, { beaten: 0, dodged: 0, taken: 0, landed: 0, ouch: 0, fist: [{ t: 9 }, { t: 9 }] }); rival(p); } sfx.bell(); },
  punch(p, i, q) {
    const f = p.foe; if (!f) return; p.fist[i] = { t: 0, low: q.low }; if (f.st === 'down' || f.st === 'enter') { sfx.whoosh(); return; }
    const open = f.st === 'open', shut = !open && f.st !== 'wind' && (q.low === f.low), kind = q.up ? 'Uppercut' : q.side ? 'Hook' : 'Jab', a = World.at(px(p), q.low ? 1.1 : 1.62, .1); f.hx = (i ? -1 : 1) * (shut ? .25 : .8) * (q.side ? 1.3 : 1); f.back = shut ? .3 : 1;
    if (shut) { f.hp -= 1; sfx.punch(.4); if (!f.nagged || now() - f.nagged > 1600) { f.nagged = now(); pop(a.x, 480, f.low ? 'Blocked! Go high' : 'Blocked! Go low', '#cfd6e6', 60 * small()); } return; }
    const n = Math.round((open ? 9 : 5) * (q.up ? 1.3 : 1) * clamp(q.power, .8, 1.3)); f.hp -= n; p.landed++; f.combo = now() - (f.comboT || 0) < 900 ? f.combo + 1 : 1; f.comboT = now(); const pts = (open ? 3 : 2) + (f.combo >= 3 ? 1 : 0); p.score += pts; sfx.punch(open ? 1.2 : 1); splash(a.x + f.hx * -40, a.y, open ? '#ffe45c' : '#fff', open ? 16 : 8, 1.1); shake = Math.max(shake, open ? .34 : .2); hitStop(open ? .07 : .035);
    pops = pops.filter(q => q.who !== p); pop(a.x + (i ? 210 : -210) * (many() ? .2 : players.length > 1 ? .55 : 1), 470, f.combo >= 3 ? f.combo + ' hit combo! +' + pts : kind + ' +' + pts, open ? '#ffe45c' : COLORS[p.i], (f.combo >= 3 ? 78 : 58) * (many() ? .65 : 1)); pops[pops.length - 1].who = p; if (f.combo >= 3) sfx.combo(f.combo);
    if (f.hp <= 0) { f.st = 'down'; f.t = 0; f.side = i ? -1 : 1; p.beaten++; const bonus = 20 + (p.beaten - 1) * 5; p.score += bonus; mark(p, true); sfx.bell(); sfx.cheer(); bigFlash(); hitStop(.35); pop(a.x, 380, 'Knockout! +' + bonus, '#ffe45c', 130 * small()); speak('Knockout!'); }
  },
  update(dt) {
    for (const p of players) {
      const f = p.foe, m = p.mv; if (!f || !m) continue; f.t += dt; f.hx = lerp(f.hx, 0, Math.min(1, dt * 9)); f.back = lerp(f.back || 0, 0, Math.min(1, dt * 7)); p.ouch = Math.max(0, p.ouch - dt * 1.6); for (const q of p.fist) q.t += dt;
      if (f.st === 'enter' && f.t > 1.5) { f.st = 'rest'; f.t = 0; f.wait = 2.4; } else if (f.st === 'down' && f.t > 2.3) rival(p);
      else if (f.st === 'rest') { f.sw -= dt; if (f.sw < 0) { f.low = !f.low; f.sw = rnd(1.1, 2); } if (f.t > f.wait && timeLeft > 2.5) { let pool = f.moves.filter(k => !(k === 'jab' && oneHand() && Math.random() < .5)); f.move = pick(pool); f.side = pick([-1, 1]); f.st = 'wind'; f.t = 0; f.len = rule().wind / pace(); f.safe = false; sfx.whoosh(); } }
      else if (f.st === 'wind') { if (f.t > f.len) { f.st = 'strike'; f.t = 0; sfx.whoosh(); } if (f.t > f.len - .15 && defends(p, f.move)) f.safe = true; }
      else if (f.st === 'strike') { if (defends(p, f.move)) f.safe = true; if (f.t > STRIKE + clamp(stats.lag / 1000, .04, .16) + .06) strike(p); }
      else if (f.st === 'open' && f.t > f.len) { f.st = 'rest'; f.t = 0; f.wait = rnd(...rule().rest); }
    }
  },
  scene() {
    const two = players.length > 1, m = players[0].mv || {}, c = World.cam; Object.assign(c, { x: ease(c.x, two ? 0 : clamp(m.steer || 0, -1, 1) * .55, .2), y: ease(c.y, two ? 1.6 : 1.58 + clamp(m.y || 0, -1, .5) * .42, .25), z: many() ? .55 + players.length * .82 : two ? 2.75 : 2.05, pitch: -.07, yaw: 0, roll: two ? 0 : lerp(c.roll, -clamp(m.steer || 0, -1, 1) * .05, .15), fov: 60 });
    World.sky = { top: '#0c0720', low: '#2a1440', sun: [.2, .8, .55], glow: '#000000' }; World.fog = [9, 34]; World.look();
    World.put('box', 0, -.1, 0, { s: [4, .1, 5], col: '#d9e2f2', alt: '#cbd6ea', mode: 3, every: 2, tex: 'cloth' }); World.put('plate', 0, .012, -.8, { s: [1.5, 1, 1.5], col: '#e0394c' }); World.put('plate', 0, .02, -.8, { s: [1.3, 1, 1.3], col: '#d9e2f2' });
    for (const s of [-1, 1]) { World.put('post', s * 3.9, 0, -4.9, { s: [.13, 1.75, .13], tex: 'leather', col: s < 0 ? '#ff4f5e' : '#35a6ff' }); for (const y of [.65, 1.1, 1.55]) World.put('box', s * 3.9, y, -1, { s: [.035, .035, 3.9], col: '#ffffff', tex: 'cloth', grain: .4 }); }
    for (const [y, col] of [[.65, '#ff4f5e'], [1.1, '#ffffff'], [1.55, '#35a6ff']]) World.put('box', 0, y, -4.9, { s: [3.9, .04, .04], col });
    for (let i = -2; i < 3; i++) World.put('crowd', i * 6.2, -.3 + Math.abs(Math.sin(stateT * 3 + i)) * .1, -8.5 - Math.abs(i) * -.4, { s: 1.15, ry: -i * .14, col: '#a99cc8' }); for (const s of [-1, 1]) World.put('crowd', s * 8.2, -.3 + Math.abs(Math.sin(stateT * 3.3 + s)) * .1, -2, { ry: -s * 1.4, s: 1.1, col: '#a99cc8' });
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 3.4; World.put('box', x, 5.2, -5, { s: [.8, .1, .3], col: '#fff8dc', glow: 1 }); World.put('spike', x, 5.1, -4.6, { s: [2.1, -5.1, 1.5], col: ['#ffd21f', '#ff4f79', '#35e0ff', '#ffd21f'][i], a: .07 + .03 * Math.sin(stateT * 2 + i), glow: 1, add: true }); }
    for (const p of players) {
      const f = p.foe; if (!f) continue; World.shadow(px(p), -.35, .62); const [q, gloves] = pose(p); drawBody(q, LOOKS[f.look], f.shirt, 0, { gloves, deep: .13 });
      // the player's own gloves, exactly where their hands are, shooting forward on a punch
      const cxs = reach(p), sx = many() ? World.at(px(p), 1, 0).x : column(p), wee = many() ? 2.1 / players.length : 1, k = clamp((two ? 95 * wee : 150) / cxs.sw, .3, 1.6);
      [15, 16].forEach((n, i) => { if (armOff(i)) return; const w = joint(p, n), z = p.fist[i], out = z.t < .26 ? Math.sin(z.t / .26 * Math.PI) : 0; if (!w || w.v < .15) return; const t = World.at(px(p), z.low ? 1.12 : 1.6, .1), side = i ? 1 : -1, x = lerp(sx + side * Math.max(two ? 62 * wee : 95, (w.x - cxs.x) * k * side), t.x + side * 34 * wee, out * .85), y = lerp((many() ? 730 : 690) + (w.y - cxs.y) * k * .9, t.y, out * .85), far = lerp(1.05, many() ? World.cam.z : two ? 2.3 : 1.7, out), v = World.from(x, y, far); World.put('glove', ...v, { s: two ? .1 * (out > .2 && many() ? 1.2 : Math.max(.55, wee)) : .115, rz: clamp((sx - x) / 900, -.6, .6), ry: i ? 0 : Math.PI, rx: -.5 - out * .6, col: COLORS[p.i], front: true }); });
    }
  },
  draw() {
    this.scene(); const two = players.length > 1;
    for (const p of players) {
      const f = p.foe, x = many() ? World.at(px(p), 1.5, 0).x : two ? World.at(px(p), 1.5, 0).x + lane(p) * 120 : W / 2, w = many() ? Math.min(300, W / players.length - 50) : two ? 420 : 620, z = small(); if (!f) continue; gauge(x - w / 2, many() ? 182 : 172, w, f.hp / f.max, f.hp < f.max * .3 ? '#ff5a66' : '#7be04a', 26); text(f.name, x, many() ? 150 : 138, many() ? 34 : 46, two ? COLORS[p.i] : '#fff');
      if (f.st === 'wind') { const k = f.t / f.len, [s, col] = CUE[f.move]; text(s, x, 285, z * 125 * (1 + Math.sin(stateT * 18) * .04), col); const a = World.at(px(p), 1.45, 0); ring(a.x, a.y, z * (90 + (1 - k) * 230), col, 10); }
      if (f.st === 'open') text('Hit now!', x, 285, z * 110 + Math.sin(stateT * 20) * 8, '#7be04a'); if (f.st === 'rest' && f.t > .35) text(f.low ? 'Hit the head!' : 'Hit the body!', x, 268, many() ? 40 : 70, '#ffffff'); if (f.st === 'enter') fit((p.beaten ? 'Next up: ' : 'First up: ') + f.name, 300, 92, '#ffe45c', x, two ? W * .8 / players.length : W * .9);
      if (p.ouch > 0 && !calm) { const q = g.createRadialGradient(x, 500, 200, x, 500, two ? 560 : 1000); q.addColorStop(0, '#ff204000'); q.addColorStop(1, '#ff2040'); g.globalAlpha = p.ouch * .6; g.fillStyle = q; g.fillRect(column(p) - W / 2 / players.length, 0, W / players.length, H); g.globalAlpha = 1; }
    }
  },
  summary: p => `${p.beaten} knocked out, ${p.landed} punches landed, ${p.dodged} dodged`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#ffd21f'); const s = Math.sin(T / 210); for (const [q, z, col] of [[-1, 1 + s * .12, '#e02f3f'], [1, 1 - s * .12, '#c01f30']]) { g.save(); g.translate(q * 38, 6 - z * 6); g.scale(z * q, z); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-24, 30, 46, 34, 8); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 38, 42, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-28, 6, 13, 22, .3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(12, -20, 11, 7, .5, 0, TAU); g.fill(); g.restore(); } ring(0, 0, 92, '#fff', 8); g.restore(); },
  peek: () => players.map(p => p.foe && { st: p.foe.st, move: p.foe.move, low: p.foe.low, left: p.foe.st === 'wind' ? p.foe.len - p.foe.t : 0 }),
});
}
