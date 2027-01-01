// Super Saves: balls fly at you; get a hand (or your head) to the ring before they arrive.
{
let balls, wait, net, n;
const rule = () => [{ fly: 2.1, gap: 1.9, far: [.9, 1.35], big: 1.25 }, { fly: 1.6, gap: 1.35, far: [1.1, 1.75], big: 1 }, { fly: 1.2, gap: 1, far: [1.2, 1.95], big: .9 }][lvl()];
const home = p => [clamp(reach(p).x, 200, W - 200), 175];
function ball(x, y, r, a, gold) {
  const pic = SPR[gold ? 'ballGold' : 'ball']; if (pic) { g.save(); g.translate(x, y); g.rotate(a); stamp(pic, r / 100); g.restore(); return; }
  circle(x, y, r, gold ? '#ffd21f' : '#fff'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y); g.rotate(a);
  const patch = (px, py, q) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(px + Math.cos(i * TAU / 5) * q, py + Math.sin(i * TAU / 5) * q); g.closePath(); g.fill(); };
  g.fillStyle = g.strokeStyle = gold ? '#b36b00' : '#20222e'; g.lineWidth = r * .07; patch(0, 0, r * .36);
  for (let i = 0; i < 5; i++) { const c = Math.cos(i * TAU / 5), s = Math.sin(i * TAU / 5); g.beginPath(); g.moveTo(c * r * .3, s * r * .3); g.lineTo(c * r * .7, s * r * .7); g.stroke(); patch(c * r * .95, s * r * .95, r * .33); }
  g.restore(); ring(x, y, r, '#0003', r * .08);
}
function seg(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - a.x - dx * k, py - a.y - dy * k); }
function blocked(p, b) {
  const R = (b.r + 42) * aid(p);
  const hang = [0, 1].map(i => resting(p, i, p.hands[i])); // arms just hanging down are not trying to save anything
  for (const [i, h] of p.hands.entries()) if (!hang[i] && fresh(h) && seg(b.tx, b.ty, h, { x: h.x + h.vx * .03, y: h.y + h.vy * .03 }) < R) return true;
  if (useMouse) return false; const sw = reach(p).sw, head = joint(p, 0);
  if (head && Math.hypot(head.x - b.tx, head.y - b.ty) < sw * .35 + b.r * .7) return true;
  return [[13, 15], [14, 16]].some(([i, j], n) => { if (hang[n]) return false; const a = joint(p, i), c = joint(p, j); return a && c && Math.min(a.v, c.v) > .4 && seg(b.tx, b.ty, a, c) < R; });
}
GAMES.push({
  id: 'saves', title: 'Super Saves', line: 'Put a hand on the ring to stop the ball', tip: () => 'Gold balls are worth three!', bg: ['#11713d', '#15834a'], tint: '#07341c55', stars: [[10, 20, 32], [18, 36, 55], [25, 52, 82]],
  begin() { balls = []; wait = .6; net = 0; n = 0; for (const p of players) { p.saved = 0; p.shots = 0; p.kickT = -9; } },
  update(dt) {
    const R = rule(), done = 1 - timeLeft / SECONDS; wait -= dt; net = Math.max(0, net - dt * 2);
    if (wait <= 0 && timeLeft > R.fly) {
      n++; const side = Math.random() < .5 ? -1 : 1, a = rnd(-.35, 1.25), d = rnd(...R.far), gold = n % 7 === 0, twice = !oneHand() && lvl() === 2 && done > .4 && Math.random() < .25, curve = rnd(-1, 1) * lvl() * 110;
      for (const p of players) {
        for (const s of twice ? [side, -side] : [side]) { const [tx, ty] = spot(p, Math.cos(a) * d * s, -Math.sin(a) * d - .15, 130); balls.push({ p, tx, ty, t: 0, fly: R.fly * (1 - done * .2) * (gold ? .85 : 1) / pace(), curve, r: 74 * R.big, gold, a: 0, from: home(p), done: false }); p.shots++; }
        p.kickT = stateT;
      }
      sfx.kick(); wait = R.gap * (1.1 - done * .35) + (twice ? .4 : 0);
    }
    for (const b of balls) {
      b.t += dt; b.a += dt * 7;
      if (b.out) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 1500 * dt; continue; }
      const k = b.t / b.fly; if (k > .94 && blocked(b.p, b)) {
        const p = b.p, pts = b.gold ? 3 : 1; mark(p, true); p.saved++; p.chain++; p.best = Math.max(p.best, p.chain); const bonus = p.chain % 5 === 0 ? 3 : 0; p.score += pts + bonus;
        b.out = true; b.x = b.tx; b.y = b.ty; b.vx = (b.tx - reach(p).x) * 3 + rnd(-200, 200); b.vy = -700; sfx.save(); splash(b.tx, b.ty, b.gold ? '#ffd21f' : '#fff', 14);
        if (bonus) { sfx.combo(p.chain); pop(b.tx, b.ty, p.chain + ' saves in a row! +' + (pts + bonus), COLORS[p.i], 74); } else pop(b.tx, b.ty, b.gold ? 'Golden save! +3' : pick(['Saved!', 'Nice!', 'Blocked!']), b.gold ? '#ffe45c' : COLORS[p.i], 70);
      } else if (b.t > b.fly + .13) { b.gone = true; mark(b.p, false); b.p.chain = 0; net = 1; sfx.miss(); pop(b.tx, b.ty, 'Goal!', '#ff7a85', 66); }
    }
    balls = balls.filter(b => !b.gone && !(b.out && b.y > 1150));
  },
  draw(T) {
    // net, posts and ball machines
    g.strokeStyle = '#ffffff' + (net > .1 ? '66' : '2e'); g.lineWidth = 3; g.beginPath(); const w = Math.sin(T / 30) * net * 12;
    for (let x = 30; x < W; x += 64) { g.moveTo(x, 130); g.lineTo(x + w, 1000); } for (let y = 130; y < 1000; y += 64) { g.moveTo(24, y); g.lineTo(W - 24, y + w); } g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 24; g.lineJoin = 'round'; g.beginPath(); g.moveTo(18, 1010); g.lineTo(18, 142); g.lineTo(W - 18, 142); g.lineTo(W - 18, 1010); g.stroke();
    for (const p of players) { const [x, y] = home(p), k = clamp(1 - (stateT - p.kickT) * 4, 0, 1); g.save(); g.translate(x, y); if (SPR.kicker) { stamp(SPR.kicker, .56 + k * .12); g.restore(); continue; } g.fillStyle = INK; g.fillRect(-62, 14, 124, 26); circle(0, 0, 50 + k * 14, '#e33b3b'); circle(0, 8, 32 + k * 10, INK); circle(-17, -32, 9, '#fff'); circle(17, -32, 9, '#fff'); circle(-17, -31, 4, INK); circle(17, -31, 4, INK); g.restore(); }
    for (const b of balls) {
      if (b.out) { ball(b.x, b.y, b.r, b.a, b.gold); continue; }
      const k = clamp(b.t / b.fly, 0, 1), col = b.gold ? '#ffd21f' : COLORS[b.p.i];
      g.globalAlpha = clamp(k * 5, 0, 1); circle(b.tx, b.ty, b.r, col + '3a'); ring(b.tx, b.ty, b.r, '#fff', 6); ring(b.tx, b.ty, b.r + (1 - k) * 170, col, 9); g.globalAlpha = 1;
      const near = 1 / (1 + (1 - k) * 5), q = (near - 1 / 6) / (5 / 6), x = lerp(b.from[0], b.tx, q) + Math.sin(k * Math.PI) * b.curve, y = lerp(b.from[1], b.ty, q) - Math.sin(k * Math.PI) * 40;
      ball(x, y, b.r * near, b.a, b.gold);
    }
  },
  summary: p => p.saved + ' saves from ' + p.shots + ' shots',
  icon(x, y, k, T) { ring(x, y, 92 * k, '#fff', 9 * k); ring(x, y, (108 + Math.sin(T / 300) * 12) * k, '#ffd21f', 7 * k); ball(x, y, 72 * k, T / 900); },
  drop(p) { balls = balls.filter(b => b.p !== p); },
  peek: () => balls,
});
}
