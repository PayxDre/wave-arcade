// Juice Storm: slice the fruit, dodge the bombs.
{
let items, halves, stains, slow, wait, frenzy, told; const handsOnly = () => cartoon && !useMouse && players.length < 3;
const rule = () => [{ g: 610, bomb: 0, big: 1.2, gap: 1.25, more: 1.4 }, { g: 820, bomb: .13, big: 1, gap: 1, more: 2.6 }, { g: 960, bomb: .2, big: .92, gap: .82, more: 3.4 }][lvl()];
function launch(p, kind, slot, n) {
  // Each fruit in a wave gets its own lane, so bombs do not hide behind fruit
  const R = rule(), lane = ((slot + rnd(.25, .75)) / n - .5) * 3.8, c = reach(p), small = many() ? .68 : 1, zoom = handsOnly() ? players.length > 1 ? 1.1 : 1.35 : 1, r = FRUIT[kind].r * R.big * small * zoom;
  const top = clamp(rnd(c.y - c.sw * 1.35, c.y + c.sw * .2), 190, 640), y = 1000 + r, vy = -Math.sqrt(2 * R.g * (y - top));
  const [x] = spot(p, lane, 0, 90), [aim] = spot(p, lane * .75 + rnd(-.25, .25), 0, 100);
  items.push({ p, kind, x, y, vx: (aim - x) / (-vy / R.g) * .7, vy, a: rnd(0, TAU), va: rnd(-2.5, 2.5), r, scale: R.big * small * zoom });
}
function hit(p, o, ang) {
  const i = items.indexOf(o); if (i < 0) return; items.splice(i, 1); const f = FRUIT[o.kind], T = now();
  if (o.kind === 'bomb') {
    p.score = Math.max(0, p.score - 10); p.chain = 0; shake = 1; hitStop(.12); bigFlash(); splash(o.x, o.y, '#ffb020', 30, 1.5); splash(o.x, o.y, '#3a3644', 16);
    pop(o.x, o.y, '-10', '#ff5a66', 100); sfx.boom(); return;
  }
  for (const side of [-1, 1]) halves.push({ kind: o.kind, x: o.x, y: o.y, vx: o.vx - Math.sin(ang) * 210 * side, vy: Math.min(o.vy, 0) * .4 + Math.cos(ang) * 210 * side - 130, a: ang, va: side * rnd(1, 3.2), side, scale: o.scale });
  splash(o.x, o.y, f.juice, 16); sfx.slice(); mark(p, true);
  stains.push({ x: o.x, y: o.y, col: f.juice, t: 0, r: f.r * rnd(.8, 1.2), b: Array.from({ length: 9 }, () => [rnd(0, TAU), rnd(.4, 1.5), rnd(.12, .5)]) }); if (stains.length > 14) stains.shift();
  p.score += f.pts; p.cut = (p.cut || 0) + 1; p.chain = T - p.chainT < (lvl() < 2 ? 580 : 430) ? p.chain + 1 : 1; p.chainT = T; p.best = Math.max(p.best, p.chain);
  p.combo = { n: p.chain, x: o.x, y: o.y, t: T };
  if (o.kind === 'gold') { sfx.gold(); if (Math.random() < .5 || frenzy) { slow = 4; callout(o.x, o.y, 'SLOW-MO!', '+5', ['#e8fbff', '#6fd6ff', '#2f7bff']); } else { frenzy = 4.5; wait = 0; callout(o.x, o.y, 'FRENZY!', '+5'); items = items.filter(q => q.kind !== 'bomb'); } }
  else if (p.chain >= 3) { p.score += p.chain; sfx.combo(p.chain); }
  else pop(o.x, o.y, '+' + f.pts, COLORS[p.i]);
}
GAMES.push({
  id: 'juice', title: 'Juice Storm', line: 'Swipe fast to slice the fruit', tip: () => lvl() ? 'Do not touch the bombs!' : 'Leave the bombs alone', bg: ['#c2185b', '#d42a6b'], tint: '#5b0c3000', stars: [[45, 95, 160], [60, 125, 210], [70, 145, 240]], blades: true,
  wide: true,
  begin() { items = []; halves = []; stains = []; slow = 0; frenzy = 0; wait = .3; for (const p of players) p.combo = null; for (const p of players) p.cut = 0; },
  update(dt) {
    const R = rule(), done = 1 - timeLeft / SECONDS, rush = timeLeft < 10; music.rate = rush ? 1.18 : 1;
    slow = Math.max(0, slow - dt); frenzy = Math.max(0, frenzy - dt); wait -= dt * (slow ? .7 : 1); for (const p of players) { const c = p.combo; if (c && now() - c.t > (lvl() < 2 ? 590 : 440)) { p.combo = null; if (c.n >= 3) callout(c.x, c.y - 30, '+' + Array.from({ length: c.n - 2 }, (_, i) => i + 3).reduce((a, b) => a + b, 0), c.n + ' FRUIT COMBO'); } }
    if (wait <= 0 && timeLeft > .8) {
      const n = rush || frenzy ? 3 : 1 + Math.floor(Math.random() * (1.5 + done * R.more));
      const list = Array.from({ length: n }, () => !rush && !frenzy && timeLeft < SECONDS - 6 && Math.random() < R.bomb ? 'bomb' : Math.random() < (frenzy || slow ? 0 : .05) ? 'gold' : pick(KINDS));
      for (const p of players) list.forEach((k, i) => launch(p, k, i, n)); // same fruit for both, so the match is fair
      wait = (frenzy ? .42 : rush ? .75 : rnd(1.15, 1.5) - done * .4) * R.gap / pace();
    }
    const d = dt * (slow ? .45 : 1);
    for (const o of items) { o.vy += R.g * d; o.x += o.vx * d; o.y += o.vy * d; o.a += o.va * d; }
    for (const h of halves) { h.vy += 1300 * d; h.x += h.vx * d; h.y += h.vy * d; h.a += h.va * d; } for (const s of stains) s.t += dt;
    items = items.filter(o => { const keep = o.vy < 0 || o.y < 1180; if (!keep && o.kind !== 'bomb') mark(o.p, false); return keep; }); halves = halves.filter(h => h.y < 1200); stains = stains.filter(s => s.t < 1.8);
  },
  hand(p, h, x0, y0, x1, y1, fast) {
    if (!fast) return; const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (const o of items.slice()) { if (o.kind === 'bomb' && guest && Math.hypot(o.x - guest.x, o.y - guest.y) < 260) continue; /* no booms while reaching for Munch */ const k = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / L, 0, 1); if (Math.hypot(o.x - x0 - dx * k, o.y - y0 - dy * k) < o.r + (o.kind === 'bomb' ? -8 : 28 + (aid(p) - 1) * 90)) hit(p, o, Math.atan2(dy, dx)); }
  },
  draw(T) {
    for (const s of stains) { g.globalAlpha = .55 * (1 - s.t / 1.8); g.fillStyle = s.col; g.beginPath(); g.arc(s.x, s.y + s.t * 20, s.r * .7, 0, TAU); for (const [a, d, r] of s.b) { const x = s.x + Math.cos(a) * d * s.r, y = s.y + Math.sin(a) * d * s.r + s.t * 20; g.moveTo(x, y); g.arc(x, y, r * s.r * .6, 0, TAU); } g.fill(); } g.globalAlpha = 1;
    for (const h of halves) { const R = FRUIT[h.kind].r * 1.3 * h.scale; g.save(); g.translate(h.x, h.y); g.rotate(h.a); g.beginPath(); g.rect(-R, h.side > 0 ? 0 : -R, R * 2, R); g.clip(); stamp(SPR[h.kind + 'In'], h.scale); g.restore(); }
    for (const o of [...items].sort((a, b) => (a.kind === 'bomb') - (b.kind === 'bomb'))) {
      if (o.kind === 'gold') for (let i = 0; i < 3; i++) circle(o.x, o.y, o.r * (1.2 + i * .22 + Math.sin(T / 120) * .06), '#ffe45c22');
      if (o.kind === 'bomb') ring(o.x, o.y, o.r + 12 + Math.sin(T / 70) * 5, '#ff3340', 7);
      g.save(); g.translate(o.x, o.y); g.rotate(o.a); stamp(SPR[o.kind], o.scale);
      if (o.kind === 'bomb') { g.fillStyle = Math.sin(T / 260) > 0 ? '#ffd21f' : '#ff6a2a'; g.translate(31 * o.scale, -o.r - 34); starPath(g, rnd(16, 26), .45); g.fill(); } g.restore();
    }
    if (slow) { g.fillStyle = '#6fd6ff1c'; g.fillRect(0, 0, W, H); } if (handsOnly() && players.length > 1) { g.fillStyle = '#ffffff40'; g.fillRect(W / 2 - 2, 150, 4, 850); } for (const [on, s, c, x] of [[frenzy, 'FRENZY', '#ff6a1f', -1], [slow, 'SLOW-MO', '#2f9bff', 1]]) if (on && !(x > 0 && frenzy)) { const y = 168 - Math.max(0, .25 - on) * 400; g.fillStyle = '#14083060'; rounded(W / 2 - 150, y - 34, 300, 72, 36); g.fill(); g.fillStyle = c; rounded(W / 2 - 150, y - 38, 300 * clamp(on / 4.5, .2, 1), 72, 36); g.fill(); text(s, W / 2, y, 44, '#ffffff'); }
    if (timeLeft < 10 && timeLeft > 8.2) fit('Juice rush!', 330, 150, '#ffe45c');
  },
  summary: p => (p.cut || 0) + ' fruit sliced, best streak ' + p.best,
  icon(x, y, k, T) { for (const s of [-1, 1]) { g.save(); g.translate(x + s * (16 + Math.sin(T / 400) * 6) * k, y - s * 14 * k); g.rotate(-.7); g.beginPath(); g.rect(-130 * k, s > 0 ? 0 : -130 * k, 260 * k, 130 * k); g.clip(); stamp(SPR.melonIn, k); g.restore(); } },
  peek: () => items,
});
}
