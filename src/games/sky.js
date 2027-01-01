// Sky Riders: your arms are the wings. Tilt to turn, lift to climb.
{
const V = [17, 21, 25];
let dist, speed, rings, gap, n, lastR, boost;
const rule = () => [{ gap: 34, r: 3.3, turn: 5 }, { gap: 32, r: 2.8, turn: 7 }, { gap: 30, r: 2.4, turn: 9 }][lvl()], X = 13, own = p => lane(p) * (many() ? 5.4 : 11.2), side = () => many() ? 3.3 : players.length > 1 ? 7 : X; // with two players, each has a line of rings
function addRing() {
  const R = rule(), two = players.length > 1, a = { x: clamp(lastR.x + rnd(-1, 1) * R.turn, -side() + 2, side() - 2), y: clamp(lastR.y + rnd(-.6, .6) * R.turn, 5, 16) }; lastR = a; n++; const gold = n % 6 === 0; rings.push({ k: 'ring', d: gap, x: a.x, y: a.y, r: (many() ? .78 : two ? .92 : 1) * (gold ? R.r * .85 : R.r), gold });
  if (n > 3 && Math.random() < [.2, .4, .55][lvl()]) { const s = Math.random() < .5 ? -1 : 1; rings.push({ k: 'storm', d: gap + R.gap / 2, x: clamp(a.x + s * rnd(3.5, 6), -side(), side()), y: a.y + rnd(-1.5, 1.5), r: 1.9 }); }
  else if (Math.random() < .55) for (let i = 1; i < 4; i++) rings.push({ k: 'star', d: gap + i * 7, x: clamp(a.x + Math.sin(i + n) * 2.4, -side(), side()), y: a.y + Math.cos(i + n) * 1.4, r: 1.7 }); gap += R.gap;
}
GAMES.push({
  id: 'sky', title: 'Sky Riders', line: () => oneHand() ? 'Lean to turn and fly through the rings' : 'Spread your arms and fly through the rings', tip: () => oneHand() ? 'Hand high to climb, low to dive' : 'Tilt to turn. Arms high to climb, low to dive', bg: ['#0369a1', '#0878b5'], tint: '#04243a55', stars: [[40, 75, 115], [50, 95, 150], [55, 110, 180]], needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 75,
  coach: () => oneHand() ? [['Lean to turn', t => [[[-1.5, 0], [1.5, 0]], Math.sin(t * 2) * .5]], ['Hand high: climb', () => [[[-1.2, -1], [1.2, -1]]]], ['Hand low: dive', () => [[[-1.1, .9], [1.1, .9]]]]] : [['Tilt to turn', t => { const s = Math.sin(t * 2) * .7; return [[[-1.7, s], [1.7, -s]]]; }], ['Arms high: climb', () => [[[-1.3, -1.05], [1.3, -1.05]]]], ['Arms low: dive', () => [[[-1.15, .95], [1.15, .95]]]]],
  begin() { dist = 0; speed = V[lvl()]; rings = []; gap = 48; n = 0; lastR = { x: 0, y: 9 }; boost = 0; Object.assign(World.cam, { x: 0, y: 10 }); for (const p of players) Object.assign(p, { fx: 0, fy: 9, fvx: 0, fvy: 0, through: 0, stars: 0, zap: 0 }); },
  update(dt) {
    boost = Math.max(0, boost - dt); speed = lerp(speed, V[lvl()] * pace() * (1 + (1 - timeLeft / SECONDS) * .25) * (boost ? 1.35 : 1), dt * 2); dist += speed * dt; while (gap < dist + 170) addRing();
    for (const p of players) {
      const m = p.mv; if (!m) continue; const w = [15, 16].map(i => joint(p, i)), c = reach(p), one = oneHand(), h = w[save.way === 2 ? 0 : 1], bank = one ? clamp(m.steer * 1.4, -1, 1) : clamp(m.bank * 1.35 + m.lean * .5, -1, 1), lift = one && h ? clamp((c.y - h.y) / c.sw, -1.5, 1.5) : m.lift;
      p.bank = lerp(p.bank || 0, bank, Math.min(1, dt * 12)); p.fvx = lerp(p.fvx, bank * 15, Math.min(1, dt * 5)); p.fvy = lerp(p.fvy, clamp((lift + .05) * 1.5, -1, 1) * 9.5, Math.min(1, dt * 4.5)); if (Math.abs(lift) < .18) p.fvy *= .9; p.zap = Math.max(0, p.zap - dt);
      p.fx = clamp(p.fx + p.fvx * dt, -side() - 1, side() + 1); p.fy = clamp(p.fy + p.fvy * dt, 2.2, 18); if (p.fy === 2.2 && Math.random() < .3) { const a = World.at(p.fx + own(p), 1, 0); splash(a.x + rnd(-60, 60), a.y, '#e8fbff', 3, .6); }
    }
    for (const o of rings) {
      const at = o.d - dist; if (at > 1 || at < -3) continue; o.who ||= {};
      for (const p of players) {
        if (o.who[p.i]) continue; const d = Math.hypot(o.x - p.fx, o.y - p.fy - .2), a = World.at(o.x + own(p), o.y, 0), hit = d < o.r * (o.k === 'storm' ? .85 : aid(p)) + (o.k === 'ring' ? .25 : .5);
        if (hit) { o.who[p.i] = 'hit'; if (o.k === 'storm') { p.zap = 1; p.chain = 0; p.score = Math.max(0, p.score - 3); shake = Math.max(shake, .7); sfx.boom(); pop(a.x, a.y, 'Zap! -3', '#ff9aa5', 90); } else if (o.k === 'star') { p.stars++; p.score++; sfx.coin(p.stars % 8); } else { mark(p, true); p.through++; p.chain++; p.best = Math.max(p.best, p.chain); const mid = d < o.r * .4, pts = (o.gold ? 5 : 2) + (mid ? 1 : 0) + (p.chain >= 5 ? 1 : 0); p.score += pts; boost = o.gold ? 2.2 : Math.max(boost, .5); o.gold ? sfx.gold() : sfx.pad(p.chain); splash(a.x, a.y, o.gold ? '#ffe45c' : '#fff', 18, 1.5); pop(a.x, a.y - 230, (o.gold ? 'Golden ring!' : mid ? 'Bullseye!' : p.chain >= 5 ? p.chain + ' in a row!' : 'Through!') + ' +' + pts, o.gold ? '#ffe45c' : COLORS[p.i], many() ? 44 : 70); } }
        else if (at < -2 && o.k === 'ring') { o.who[p.i] = 'miss'; mark(p, false); if (p.chain >= 5) pop(a.x, a.y, 'Streak lost', '#ff9aa5', 60); p.chain = 0; }
      }
    }
    rings = rings.filter(o => o.d > dist - 12);
  },
  scene() {
    const two = players.length > 1, mx = players.reduce((a, p) => a + p.fx + own(p), 0) / players.length, my = players.reduce((a, p) => a + p.fy, 0) / players.length, wide = two ? many() ? players.length * 1.6 : 11.2 + Math.abs(players[0].fy - players[1].fy) : 0, c = World.cam; Object.assign(c, { x: ease(c.x, mx * (many() ? .4 : .9), .12), y: ease(c.y, my * .92 + 1.7, .12), z: ease(c.z, 7.2 + (two ? 2 : 0) + wide * .3 + (two ? 2 : 0), .1), pitch: -.1, yaw: 0, roll: two ? 0 : lerp(c.roll, -(players[0].bank || 0) * .16, .1), fov: 60 + clamp(speed - 20, 0, 12) * .9 });
    const e = clamp(1 - timeLeft / SECONDS, 0, 1); World.sky = { top: mix3('#1f86ea', '#4a3aa8', e * e), low: mix3('#d6f1ff', '#ffb691', e * e), sun: [.25, lerp(.55, .2, e), -.8], glow: mix3('#fff6d0', '#ffce85', e) }; World.fog = [80, 210]; World.look();
    World.put('box', c.x, -.6, -120, { s: [300, .5, 160], col: mix3('#1c8fd6', '#5a5fc0', e * e), alt: mix3('#2399de', '#6a68c8', e * e), mode: 4, slide: -dist });
    const n0 = Math.floor(dist / 26); for (let i = n0 - 1; i < n0 + 9; i++) for (const s of [-1, 1]) { const h = hash(i * 3 + s), z = dist - i * 26 - h * 14, x = s * (18 + h * 34), q = 1.5 + hash(i + s * 9) * 1.8; World.put('isle', x, -.2, z, { s: q, ry: h * 6 }); World.put(h > .5 ? 'palm' : 'tree', x + q, q * 1.0, z + .5, { s: 1.6, ry: h * 9 }); World.put(h > .3 ? 'palm' : 'tree', x - q * .9, q * .8, z - .6, { s: 1.5, ry: h * 4 }); if (h > .72) World.put('peak', x + s * 9, -.5, z - 6, { s: 3 + h * 2 }); }
    for (let i = 0; i < 9; i++) { const h = hash(i + 200), z = -((i * 23 + 2070 - dist * .8 % 207) % 207) + 6; World.put('cloud', (h - .5) * 100 + (h > .5 ? 14 : -14), 15 + hash(i + 77) * 14, z, { s: 2.4 + h * 2, glow: .85 }); }
    for (let i = n0; i < n0 + 7; i++) { const h = hash(i * 11 + 5), s = h > .5 ? 1 : -1, z = dist - i * 26 - h * 9, x = s * (7 + hash(i + 31) * 10); if (h < .42) World.put('boat', x, .05 + Math.sin(stateT * 1.6 + i) * .12, z, { s: 1.5, ry: h * 8, rz: Math.sin(stateT * 1.3 + i) * .06 }); else if (h > .8) { const j = (stateT * .35 + h * 3) % 1, y = Math.sin(j * Math.PI) * 3.4 - 1.6; World.put('whale', x, y, z, { s: 1.35, rz: Math.cos(j * Math.PI) * .7, ry: s > 0 ? 0 : Math.PI }); if (y > -.4 && y < .8) for (let k = 0; k < 5; k++) World.put('dot', x + (k - 2) * .6, .3 + hash(k + i) * .9, z, { s: .22, col: '#ffffff', a: .7, glow: 1 }); } else if (h > .68) { World.put('rock', x, -.2, z, { s: 1.5 }); World.put('tower', x, .7, z, { s: 1.15 }); } } // boats, whales and lighthouses below
    for (let i = 0; i < 7; i++) { const t = stateT * .5 + i * .22; World.put('bird', Math.sin(stateT * .11) * 22 + (i - 3) * 1.5, 11 + Math.abs(i - 3) * .5 + Math.sin(t) * .5, -46 + Math.abs(i - 3) * 1.3, { s: [1, Math.sin(stateT * 7 + i) * 1.2, 1], glow: .3 }); }
    const want = rings.find(o => o.k === 'ring' && o.d > dist + .5);
    for (const o of rings) { const z = dist - o.d, front = z > .7; if (z < -165) continue; for (const p of players) { const ox = o.x + own(p), got = o.who?.[p.i] === 'hit';
      if (o.k === 'ring') { const col = got ? '#7be04a' : o.gold ? '#ffd21f' : o === want ? (players.length > 1 ? COLORS[p.i] : '#ff6a3d') : '#ffffff'; World.put('hoop', ox, o.y, z, { s: o.r * (got ? 1.12 : 1), col, glow: .45, front }); if (o === want || o.gold) World.put('hoop', ox, o.y, z, { s: o.r * (1.1 + Math.sin(stateT * 6) * .04), col, a: .4, glow: 1, front }); }
      else if (o.k === 'star') { if (!got) World.put('star', ox, o.y, z, { s: 1.35, ry: stateT * 3 + o.d, glow: .35, front }); } else World.put('storm', ox, o.y, z, { s: 1.7, front }); } }
    for (const p of players) {
      const q = poseOf(p); if (!q) continue; const w = inWorld(q, p.fx + own(p), p.fy - 1.5, 0, { tilt: (p.bank || 0) * .25, tuck: .5, crouch: 0 }); World.put('wing', p.fx + own(p), p.fy + .12, .3, { s: [1.05, 1, 1], rz: -(p.bank || 0) * .75, rx: -clamp(p.fvy, -9, 9) * .03, col: COLORS[p.i], glow: .45, front: true }); if (!(p.zap && Math.floor(now() / 80) % 2)) drawBody(w, lookOf(p), COLORS[p.i], 0, { back: true }); World.put('blob', p.fx + own(p), .02, 0, { s: [1.2, 1, .6], a: .18, glow: 1 });
      if (boost > 0) for (const s of [-1, 1]) World.put('dot', p.fx + own(p) + s * 1.8, p.fy + .3 - s * (p.bank || 0), 1.6, { s: [.05, .05, 1.8], col: '#ffffff', a: .5, glow: 1, front: true });
    }
  },
  draw() {
    this.scene(); const o = rings.find(o => o.k === 'ring' && o.d > dist + 1); if (o) for (const p of players) { const dx = o.x - p.fx, dy = o.y - p.fy, a = World.at(p.fx + own(p), p.fy, 0); if (Math.hypot(dx, dy) > o.r * .9 && o.d - dist < 45) { const q = Math.atan2(-dy, dx), x = a.x + Math.cos(q) * 210, y = a.y + Math.sin(q) * 190; g.save(); g.translate(x, y); g.rotate(q); g.fillStyle = COLORS[p.i]; g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.moveTo(38, 0); g.lineTo(-20, -32); g.lineTo(-6, 0); g.lineTo(-20, 32); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
    if (stateT < 6) fit(stateT < 3 ? oneHand() ? 'Lean to turn!' : 'Arms out wide!' : 'Follow the arrow to each ring', 200, 84, '#ffe45c');
  },
  summary: p => `${p.through} rings, ${p.stars} stars, best streak ${p.best}`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#7fd0ff'); g.save(); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.clip(); for (const [a, b, r] of [[-50, 46, 26], [-20, 52, 30], [60, 60, 34]]) circle(a, b, r, '#ffffffcc'); g.restore(); ring(0, -8, 52, '#ff6a3d', 13); g.rotate(Math.sin(T / 420) * .3); g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -22); g.lineTo(76, 2); g.lineTo(22, 12); g.lineTo(0, 30); g.lineTo(-22, 12); g.lineTo(-76, 2); g.closePath(); g.stroke(); g.fill(); g.restore(); g.save(); g.translate(x, y); ring(0, 0, 92 * k, '#fff', 8 * k); g.restore(); },
  peek: () => { const o = rings.find(o => o.k === 'ring' && o.d > dist); return o && { x: o.x, y: o.y, at: o.d - dist }; },
});
}
