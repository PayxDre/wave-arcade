// Jungle Dash: run on the spot, step around rocks, jump logs, duck under gates.
{
const LANE = 1.75, HALF = 1.25;
const ZONES = [
  { name: 'Jungle', tex: ['grass', 'dirt'], top: '#2f9bea', low: '#c9f2d6', land: '#4fa85a', land2: '#459a50', path: '#c99a5b', path2: '#bd8d4f', set: ['palm', 'tree', 'fern', 'tree', 'palm', 'rock'], sun: '#fff2c0' },
  { name: 'Desert ruins', tex: ['sand', 'stone'], top: '#4a9be0', low: '#ffe2ad', land: '#eac07a', land2: '#e2b56c', path: '#d8a565', path2: '#cb9756', set: ['cactus', 'column', 'rock', 'cactus', 'column', 'column'], sun: '#ffd27a' },
  { name: 'Ice peaks', tex: ['sand', 'ice'], top: '#3c6fd1', low: '#e6f3ff', land: '#eef6ff', land2: '#dfecfb', path: '#9ec6ea', path2: '#8fb9e0', set: ['pine', 'pine', 'rock', 'pine', 'peak', 'pine'], sun: '#ffffff' },
  { name: 'Sunset beach', tex: ['sand', 'planks'], top: '#5a3fa8', low: '#ffb08a', land: '#e8b27e', land2: '#dfa672', path: '#b4703f', path2: '#a76436', set: ['palm', 'palm', 'rock', 'fern', 'palm', 'cactus'], sun: '#ffcf8a' },
];
const REGION = 260;
let dist, speed, rows, nextAt, last, effort, stumble, zoneSeen;
const rule = () => [{ gap: 2.35, v: 8.5, two: .15 }, { gap: 1.75, v: 10.5, two: .45 }, { gap: 1.4, v: 12.5, two: .7 }][lvl()], sq = () => many() ? .7 : 1, cx = p => lane(p) * 6.2 * sq(), hx = p => cx(p) + p.rx * sq(), // narrower tracks when there are many
  flash2 = p => now() < p.hurt && Math.floor(now() / 90) % 2;
function add() { // the same course for both players, so races are fair
  const early = timeLeft > SECONDS - 9, R = rule(), kinds = sitting() ? ['rock', 'coins', 'rock', 'gem', 'rock'] : early ? ['coins', 'rock', 'log', 'gate'] : ['rock', 'log', 'gate', 'rock', 'coins', 'log', 'gate', 'gem', 'arc'];
  let k; do k = pick(kinds); while (k === last && k !== 'rock'); last = k; const d = nextAt, lane = Math.floor(rnd(-1, 2));
  if (k === 'rock') { const open = lane, two = Math.random() < R.two; for (const l of [-1, 0, 1]) if (two ? l !== open : l === open) rows.push({ k, d, x: l * LANE }); const safe = two ? open : open === 0 ? pick([-1, 1]) : 0; for (let i = -2; i < 3; i++) rows.push({ k: 'coin', d: d + i * 1.7, x: safe * LANE, y: .9 }); }
  if (k === 'log') { rows.push({ k, d }); if (Math.random() < .6) for (let i = -1; i < 2; i++) rows.push({ k: 'coin', d: d + i * 1.8, x: 0, y: i ? 1.9 : 2.3, air: 1, wide: 1 }); }
  if (k === 'gate') rows.push({ k, d });
  if (k === 'coins') for (let i = 0; i < 8; i++) rows.push({ k: 'coin', d: d + i * 1.7, x: Math.sin(i * .5 + lane) * LANE, y: .9 });
  if (k === 'arc') for (let i = 0; i < 6; i++) rows.push({ k: 'coin', d: d + i * 1.6, x: (i / 5 * 2 - 1) * LANE * (lane || 1), y: .9 });
  if (k === 'gem') rows.push({ k, d, x: 0 });
  nextAt += R.gap / pace() * speed * rnd(.9, 1.15) + (['coins', 'arc'].includes(k) ? 9 : 0);
}
const say3 = (p, s, col, size = 70) => { if (many()) size *= .62; const a = World.at(hx(p), 2.5, 0); pop(a.x, a.y - 30, s, col, size); };
function crash(p) { p.hurt = now() + 1500; p.chain = 0; p.bumps++; p.score = Math.max(0, p.score - 3); mark(p, false); hitStop(.1); stumble = players.length > 1 ? .75 : .5; shake = Math.max(shake, .7); sfx.boom(); say3(p, pick(['Oof!', 'Bonk!', 'Crash!']) + ' -3', '#ff9aa5', 84); const a = World.at(hx(p), 1, 0); splash(a.x, a.y, '#ffe45c', 22, 1.3); }
function clear(p, pts, s) { mark(p, true); p.cleared++; p.chain++; p.best = Math.max(p.best, p.chain); const extra = p.chain % 5 === 0 ? 5 : 0; p.score += pts + extra; if (extra) { sfx.combo(p.chain); say3(p, p.chain + ' in a row! +' + (pts + extra), '#ffe45c', 84); } else { sfx.pass(); say3(p, s + ' +' + pts, COLORS[p.i]); } }
GAMES.push({
  id: 'dash', noticeY: 250, title: 'Jungle Dash', line: () => sitting() ? 'Pump your arms, lean aside and reach up' : 'Run on the spot, jump, duck and step aside', tip: () => sitting() ? 'Pump faster to score more' : 'Run faster to score more', bg: ['#1f7a3a', '#26893f'], tint: '#0b3a1755', stars: [[70, 130, 200], [90, 170, 265], [105, 200, 320]], needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 75,
  coach: () => sitting() ? [['Pump your arms', t => { const s = Math.sin(t * 11) * .5; return [[[-.7, .7 + s], [.7, .7 - s]]]; }], ['Lean aside', t => [HANG, Math.sin(t * 3) * .5]], ['Reach for gems', () => [[[-.4, -1.6], HANG[1]]]]] : [['Run on the spot', t => { const s = Math.sin(t * 11) * .5; return [[[-.7, .7 + s], [.7, .7 - s]], 0, -Math.abs(s) * .2]; }], ['Step aside', t => [HANG, Math.sin(t * 3) * .8]], ['Jump the logs', t => [HANG, 0, -Math.max(0, Math.sin(t * 6)) * .6]], ['Duck the gates', t => [HANG, 0, .5 - .5 * Math.cos(t * 4)]]],
  begin() { dist = 0; speed = 8; rows = []; nextAt = 26; last = ''; effort = .4; stumble = 1; zoneSeen = 0; for (const p of players) Object.assign(p, { rx: 0, jy: 0, jt: 9, gems: 0, hurt: 0, bumps: 0, cleared: 0, coins: 0, legs: 0, fuel: 0, run: 0 }); },
  update(dt) {
    const R = rule(), done = 1 - timeLeft / SECONDS; effort = lerp(effort, players.reduce((a, p) => a + (p.mv?.run || 0), 0) / players.length, dt * 2); stumble = Math.min(1, stumble + dt * .45);
    speed = lerp(speed, R.v * (1 + done * .3) * (.8 + effort * .45) * stumble, Math.min(1, dt * 4)); dist += speed * dt; while (nextAt < dist + 100 && nextAt < dist + (timeLeft - .5) * speed) add(); music.rate = .94 + effort * .14;
    const z = Math.floor(dist / REGION); if (z !== zoneSeen) { zoneSeen = z; sfx.gold(); fitNote = [ZONES[z % 4].name, 2.2]; }
    for (const p of players) {
      const m = p.mv; if (!m) continue; p.rx = lerp(p.rx, clamp(m.steer * 2.1, -1, 1) * (LANE + .35), Math.min(1, dt * 11)); p.legs += dt * (7 + speed * .75) * (m.run > .12 ? 1 : .8);
      if (p.jt > .8 && now() - m.jumped < 200 && !p.used) { p.jt = 0; p.used = true; sfx.jump(); } if (now() - m.jumped > 260) p.used = false; p.jt += dt; p.jy = p.jt < .8 ? Math.sin(p.jt / .8 * Math.PI) * 1.45 : 0; p.low = now() - m.ducked < 260;
      p.fuel += speed * dt * (.05 + m.run * .07); const n = Math.floor(p.fuel); if (n) { p.score += n; p.fuel -= n; }
    }
    for (const o of rows) {
      const at = o.d - dist; if (at > 2.2 || at < -2.4) continue; o.who ||= {};
      for (const p of players) {
        const q = o.who[p.i] ||= {}, safe = now() < p.hurt; if (q.done || !p.mv) continue; const up = p.jy > .3, near = Math.abs((o.x || 0) - p.rx);
        if (o.k === 'coin') { if (at < .6 && at > -.9 && (o.wide || near < 1.0 * aid(p)) && (!o.air || up)) { q.done = true; p.coins++; p.score++; p.pit = now() - (p.pitT || 0) < 700 ? p.pit + 1 : 0; p.pitT = now(); sfx.coin(p.pit); const a = World.at(cx(p) + o.x * sq(), o.y, 0); splash(a.x, a.y, '#ffe45c', 5, .5); } continue; }
        if (o.k === 'log' && at < 1.3) q.ok ||= up; if (o.k === 'gate' && at < 1.3) q.ok ||= p.low;
        if (o.k === 'gem' && at < 1.6) { const n = joint(p, 0); if (n && [15, 16].some(i => { const w = joint(p, i); return w && w.v > .2 && w.y < n.y - reach(p).sw * .3; })) { q.done = true; p.gems = (p.gems || 0) + 1; clear(p, 5, 'Gem!'); } else if (at < -.9) q.done = true; continue; }
        if (o.k === 'rock') { if (Math.abs(at) < .45 && near < .98 / aid(p) && p.jy < .9) { q.done = true; if (!safe) crash(p); } else if (at < -.6) { q.done = true; if (near < LANE * 1.6) { mark(p, true); p.cleared++; p.score++; } } continue; }
        if (at < -.55) { q.done = true; if (q.ok) clear(p, 3, o.k === 'log' ? pick(['Jumped it!', 'Up and over!']) : pick(['Ducked it!', 'Smooth!'])); else if (!safe) crash(p); }
      }
    }
    rows = rows.filter(o => o.d > dist - 9); if (fitNote[1] > 0) fitNote[1] -= dt;
  },
  scene() {
    const two = players.length > 1, z = dist / REGION, i = Math.floor(z), k = clamp((z - i - .8) / .2, 0, 1), a = ZONES[i % 4], b = ZONES[(i + 1) % 4], M = n => mix3(a[n], b[n], k), px = two ? 0 : players[0].rx, c = World.cam;
    Object.assign(c, { x: ease(c.x, px * .55, .15), y: (many() ? 3.4 + players.length * .42 : two ? 4 : 3.1) + players[0].jy * (two ? 0 : .22), z: many() ? 3.4 + players.length * 1.75 : two ? 8.2 : 5.6, pitch: -.2, yaw: 0, roll: two ? 0 : lerp(c.roll, -px * .012, .1), fov: 58 + (speed - 9) * .9 });
    World.sky = { top: M('top'), low: M('low'), sun: [.35, .42, -.8], glow: M('sun') }; World.fog = [38, 105]; World.look();
    World.put('box', 0, -.12, -60, { s: [160, .1, 80], col: M('land'), alt: M('land2'), tex: a.tex[0], mode: 5, slide: -dist, every: 9 });
    const z1 = sq(); for (const x of players.map(cx)) { World.put('box', x, -.09, -60, { s: [2.75 * z1, .1, 80], col: M('path'), alt: M('path2'), tex: a.tex[1], mode: 5, slide: -dist, every: 4 }); for (const s of [-1, 1]) World.put('box', x + s * 2.8 * z1, .02, -60, { s: [.12, .1, 80], col: '#fff6dc', alt: '#e8d5b0', mode: 2, slide: -dist, every: 4 }); }
    for (let n = 0; n < 7; n++) { const q = hash(n + 70), x = (n - 3) * 30 + q * 10 - px * 3; World.put('ball', x, -6, -98 - q * 8, { s: [20 + q * 10, 13 + hash(n + 5) * 9, 8], col: mix3(a.land, b.land, k).map((v, i) => lerp(v, World.hue(M('low'))[i], .55)) }); }
    if (quality3D === 1) { const s0 = Math.floor(dist / 1.9); for (let n = s0 - 1; n < s0 + 12; n++) for (const s of [-1, 1]) { const h = hash(n * 3 + s * 7), w2 = players.length * 3.1 * z1 - .1; if (h > .25) { World.put('tuft', s * (w2 + h * 5.2), 0, dist - n * 1.9 - h, { s: .7 + hash(n) * .5, ry: h * 6, col: mix3(a.land2, b.land2, k) }); } if (h < .5) World.put('bloom', s * (w2 + .3 + hash(n + 9) * 4.4), 0, dist - n * 1.9, { s: .8 + h, ry: h * 9, col: ['#ffffff', '#ffd75e', '#ff8fc0', '#b79bff'][Math.abs(n) % 4] }); } }
    const n0 = Math.floor(dist / 5); for (let n = n0 - 1; n < n0 + 21; n++) for (const s of [-1, 1]) { const h = hash(n * 2 + s), h2 = hash(n * 5 + s * 3), zone = ZONES[Math.floor((n * 5 + hash(n) * 40) / REGION) % 4], kind = zone.set[Math.floor(h * 6)], big = kind === 'peak' ? 3.4 : 1.05 + h2 * .75; World.put(kind, s * ((players.length * 3.1 * z1 + 2.3) + h2 * 8 + (kind === 'peak' ? 14 : 0)), 0, dist - n * 5 - h * 3, { s: big, ry: h * 6.28 }); }
    for (let n = 0; n < 5; n++) { const q = hash(Math.floor(n + 40)); World.put('cloud', (n - 2) * 34 + q * 14 - px * 2, 22 + q * 9, -95, { s: 4.5 + q * 3, glow: .5 }); }
    for (const o of rows) {
      const at = o.d - dist; if (at > 100 || at < -2.6 && o.k !== 'coin') continue; const zz = -at;
      for (const p of players) {
        const x = cx(p); if (o.who?.[p.i]?.done && ['coin', 'gem'].includes(o.k)) continue; const front = zz > .8;
        if (o.k === 'coin') World.put('coin', x + o.x * z1, o.y + Math.sin(stateT * 4 + o.d) * .06, zz, { ry: stateT * 4 + o.d * .3, s: 1.15, front, glow: .25 });
        else if (o.k === 'log') { World.put('log', x, 0, zz, { s: [2.55 * z1, 1.35, 1.35], front }); } else if (o.k === 'gate') World.put('gate', x, 0, zz, { s: [2.5 * z1, .98, 1.3], front });
        else if (o.k === 'gem') { World.put('gem', x, 3 + Math.sin(stateT * 3) * .08, zz, { s: 1.7, ry: stateT * 2.5, col: '#ff5fd2', glow: .35, front }); World.put('ball', x, 3, zz, { s: .95, col: '#ff9ae6', a: .22, glow: 1, front }); }
        else { World.put('rock', x + o.x * z1, 0, zz, { s: [.95 * z1, 1.1, .95 * z1], ry: o.d, front }); World.shadow(x + o.x * z1, zz, 1.2 * z1, .025); }
      }
    }
    for (const p of players) { const q = poseOf(p); World.shadow(hx(p), 0, .62 - p.jy * .16, .03); if (q && !flash2(p)) drawBody(inWorld(q, hx(p), p.jy, 0, { phase: p.jy > .05 ? null : p.legs, tuck: p.jy > .05 ? .45 : 0, crouch: clamp(p.low ? Math.max(.75, -p.mv.y) : -p.mv.y * .6, 0, 1), tilt: clamp((p.mv.steer * 2.1 * LANE - p.rx) * .16, -.25, .25) }), lookOf(p), COLORS[p.i], 0, { back: true }); }
  },
  draw() {
    this.scene(); const next = rows.find(o => o.d - dist > 0 && o.d - dist < speed * 1.25 && ['log', 'gate', 'gem'].includes(o.k)), two = players.length > 1;
    if (next) { const k = 1 + Math.sin(stateT * 16) * .04; fit({ log: 'Jump!', gate: 'Duck!', gem: 'Reach up!' }[next.k], 205, 130 * k, { log: '#ffe45c', gate: '#ff9aa5', gem: '#ff9ae6' }[next.k]); } else if (fitNote[1] > 0) fit(fitNote[0], 205, 104, '#fff');
    for (const p of players) { const w = many() ? Math.min(230, W / players.length - 60) : 300, x = many() ? column(p) - w / 2 : two ? (p === players[0] ? 45 : W - w - 45) : W / 2 - w / 2, r = p.mv?.run || 0; gauge(x, 935, w, r, r > .7 ? '#ff8a1f' : COLORS[p.i]); text(r < .2 ? (sitting() ? 'Pump your arms!' : 'Run!') : r > .7 ? 'Turbo!' : 'Running', x + w / 2, 895, 40, r > .7 ? '#ffe45c' : '#fff'); }
  },
  summary: p => `${p.coins} coins, ${p.cleared} obstacles cleared, ${p.bumps} bumps`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#8fe0ff'); g.save(); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.clip(); g.fillStyle = '#4fa85a'; g.fillRect(-100, 25, 200, 80); g.fillStyle = '#d8a565'; g.beginPath(); g.moveTo(-14, 25); g.lineTo(14, 25); g.lineTo(70, 100); g.lineTo(-70, 100); g.fill(); const h = -Math.max(0, Math.sin(T / 260)) * 26; if (photos) { g.translate(0, h); showPhoto(photos.dash, T / 170); } else drawFigure(madePose(0, -20 + h, 34, [[-.8, .5], [.8, .1]]), LOOKS[0], COLORS[0], T); g.restore(); ring(0, 0, 92, '#fff', 8); g.restore(); },
  peek: () => rows.map(o => ({ k: o.k, x: o.x || 0, at: o.d - dist, t: (o.d - dist) / speed })).filter(o => o.at > -1),
});
let fitNote = ['', 0];
}
