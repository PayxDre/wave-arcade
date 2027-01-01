let SHAPES; // the poses, shared with Mind Moves
// Shape Shifter: strike the pose cut into the wall before it reaches you.
{
// Each arm is [upper arm, forearm] in degrees: 0 is straight out to the side, 90 is up, -90 is down.
const POSES = [
  ['Airplane', [0, 0], [0, 0], 0], ['Big Y', [50, 55], [50, 55], 0], ['Cactus', [0, 90], [0, 90], 0], ['Reach high', [82, 88], [82, 88], 0],
  ['Scarecrow', [0, -90], [0, -90], 1], ['Disco', [52, 52], [-50, -50], 0], ['Disco flip', [-50, -50], [52, 52], 0], ['Strong arms', [8, 122], [8, 122], 1],
  ['Wave hello', [0, 90], [-68, -80], 0], ['Robot', [0, 90], [0, -90], 1], ['Robot flip', [0, -90], [0, 90], 1], ['Archer', [0, 0], [30, 120], 1], ['Rocket', [82, 88], [-68, -80], 0], ['Sleepy', [35, 140], [35, 140], 2], ['Signal', [0, 0], [82, 88], 1], ['Penguin', [-58, -20], [-58, -20], 2],
];
let wall, prev, art, gapT;
const rule = () => [{ t: 5.2, ok: .42 }, { t: 3.8, ok: .5 }, { t: 2.7, ok: .56 }][lvl()];
const PAINT = ['#ff8a1f', '#e0457b', '#2f9bff', '#7a4fe0', '#13a886'];
const points = (arms, sw) => [-1, 1].map((s, i) => { const [u, f] = arms[i].map(a => a * TAU / 360), x0 = s * sw * .5, L = sw * .82, x1 = x0 + s * Math.cos(u) * L, y1 = -Math.sin(u) * L; return [[x0, 0], [x1, y1], [x1 + s * Math.cos(f) * L * 1.12, y1 - Math.sin(f) * L * 1.12]]; });
function figure(x, arms, sw, w) { // traces the person shape, centred between the shoulders
  x.lineCap = x.lineJoin = 'round'; x.lineWidth = w; for (const a of points(arms, sw)) { x.beginPath(); a.forEach(q => x.lineTo(...q)); x.stroke(); }
  x.beginPath(); x.arc(0, -sw * .72, sw * .3 + w * .22, 0, TAU); x.fill(); x.beginPath(); x.moveTo(0, -sw * .5); x.lineTo(0, 0); x.stroke();
  x.lineWidth = w * 1.05; x.beginPath(); x.moveTo(-sw * .4, 0); x.lineTo(sw * .4, 0); x.lineTo(sw * .33, sw * 1.3); x.lineTo(-sw * .33, sw * 1.3); x.closePath(); x.stroke(); x.fill(); x.lineWidth = w * 1.15; x.beginPath(); x.moveTo(-sw * .28, sw * 1.2); x.lineTo(-sw * .4, sw * 4); x.moveTo(sw * .28, sw * 1.2); x.lineTo(sw * .4, sw * 4); x.stroke();
}
function paintWall(arms, col) { // sw is 100 in this picture; 640 x 560, shoulders at 320,240
  const c = document.createElement('canvas'), q = 1.6; c.width = 640 * q; c.height = 560 * q; const x = c.getContext('2d'); x.scale(q, q);
  x.fillStyle = col; x.beginPath(); x.roundRect(6, 6, 628, 548, 30); x.fill(); if (World.pics.brick) { x.save(); x.clip(); grain(x, 'brick', 6, 6, 628, 548, 1.09, .8); x.restore(); } else { x.strokeStyle = '#0000001f'; x.lineWidth = 5; x.beginPath();
  for (let r = 0; r < 8; r++) { x.moveTo(6, r * 70 + 6); x.lineTo(634, r * 70 + 6); for (let i = 0; i < 6; i++) { const bx = i * 128 + (r % 2) * 64; x.moveTo(bx, r * 70 + 6); x.lineTo(bx, r * 70 + 76); } } x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.roundRect(6, 6, 628, 548, 30); x.stroke();
  x.save(); x.beginPath(); x.roundRect(10, 10, 620, 540, 26); x.clip(); x.translate(320, 240); x.strokeStyle = x.fillStyle = '#fff'; figure(x, arms, 100, 66); x.globalCompositeOperation = 'destination-out'; figure(x, arms, 100, 52); x.restore(); return c;
}
function match(p, arms) { // 0 to 1, from the angles of both upper arms and forearms
  const part = [];
  [[11, 13, 15], [12, 14, 16]].forEach((ids, i) => {
    if (armOff(i)) return; const s = i ? 1 : -1, j = ids.map(k => joint(p, k)); for (const n of [0, 1]) {
      const a = j[n], b = j[n + 1]; if (!a || !b || b.v < .15) { part.push(0); continue; }
      const ang = Math.atan2(-(b.y - a.y), (b.x - a.x) * s) * 360 / TAU, diff = Math.abs(((ang - arms[i][n]) % 360 + 540) % 360 - 180); part.push(clamp(1 - (diff - 14) / 42, 0, 1));
    }
  });
  return { part, all: part.reduce((a, b) => a + b, 0) / part.length * .6 + Math.min(...part) * .4 };
}
let hit = 0;
SHAPES = { POSES, match, points };
GAMES.push({
  id: 'shape', title: 'Shape Shifter', line: 'Copy the shape in the wall with your arms', tip: () => 'Hold the pose until the wall hits!', bg: ['#0b6e7d', '#0e8294'], tint: '#04323a55', stars: [[8, 16, 26], [12, 24, 38], [16, 32, 50]], needsBody: true,
  begin() { wall = null; prev = null; gapT = .3; for (const p of players) { p.passed = 0; p.walls = 0; p.m = null; p.near = []; } },
  update(dt) {
    const R = rule();
    if (!wall) {
      gapT -= dt; if (gapT > 0 || timeLeft < R.t * .6) return; const early = timeLeft > SECONDS - 14;
      let q; do q = pick(POSES.filter(o => o[3] <= (early || tiny() || players.some(p => save.help[p.i]) ? 0 : lvl() + (timeLeft < 30 ? 1 : 0)))); while (q === prev); prev = q;
      wall = { pose: q, arms: [q[1], q[2]], t: 0, total: R.t * (1 - (1 - timeLeft / SECONDS) * .28) / pace(), col: pick(PAINT) }; art = paintWall(wall.arms, wall.col); for (const p of players) p.near = []; if (lvl() < 2) speak(q[0].replace(' flip', '')); return;
    }
    wall.t += dt; const left = wall.total - wall.t;
    for (const p of players) { p.m = match(p, wall.arms); if (left < .45 && left > -.12) p.near.push(p.m.all); }
    if (tiny() || players.some(p => save.help[p.i])) { hit = players.every(p => away(p) || p.m && p.m.all >= R.ok / aid(p)) ? (hit || 0) + dt : 0; if (hit > .7 && left > .5) { wall.t = wall.total - .45; hit = 0; } } // got it already: no need to stand and wait
    if (left < -.12) {
      for (const p of players) {
        const c = reach(p), m = Math.max(0, ...p.near); p.walls++;
        mark(p, m >= R.ok / aid(p)); if (m >= R.ok / aid(p)) { const great = m > .84; p.passed++; p.chain++; p.best = Math.max(p.best, p.chain); const pts = (great ? 3 : 2) + (p.chain >= 3 ? 1 : 0); p.score += pts; pop(c.x, c.y - c.sw * 1.3, (great ? 'Perfect fit!' : 'Squeezed through!') + ' +' + pts, great ? '#ffe45c' : '#fff', 80); sfx.pass(); if (great) splash(c.x, c.y, '#ffe45c', 24, 1.4); }
        else { p.chain = 0; shake = Math.max(shake, .7); sfx.boom(); splash(c.x, c.y, wall.col, 34, 1.5); pop(c.x, c.y - c.sw * 1.3, 'Bonk!', '#ff9aa5', 90); } p.m = null;
      }
      slowBy = clamp(slowBy * (players.some(p => p.chain === 0) ? 1.12 : .97), 1, 1.7); wall = null; gapT = .75 * slowBy;
    }
  },
  draw() {
    if (!wall) return; const k = clamp(wall.t / wall.total, 0, 1), near = 1 / (1 + (1 - k) * 3.2), two = players.length > 1;
    for (const p of players) {
      const c = reach(p), z = c.sw / 100 * near, x = lerp(column(p), c.x, near), y = lerp(330, c.y, near);
      g.globalAlpha = clamp(k * 6, 0, 1) * lerp(.95, .72, k); g.drawImage(art, x - 320 * z, y - 240 * z, 640 * z, 560 * z); g.globalAlpha = 1;
      if (p.m) {
        [[11, 13, 15], [12, 14, 16]].forEach((ids, i) => { const j = ids.map(n => joint(p, n)); if (j.some(q => !q)) return; for (const n of [0, 1]) { if (armOff(i)) continue; const v = p.m.part[(oneHand() ? 0 : i * 2) + n]; for (const [col, w] of [[INK, 30], [v > .7 ? '#7be04a' : v > .3 ? '#ffd21f' : '#ff5a66', 18]]) { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(j[n].x, j[n].y); g.lineTo(j[n + 1].x, j[n + 1].y); g.stroke(); } } });
        const w = Math.min(300, W / players.length - 50), mx = clamp(c.x, w / 2 + 30, W - w / 2 - 30); g.fillStyle = '#14083085'; g.beginPath(); g.roundRect(mx - w / 2 - 5, 915, w + 10, 40, 20); g.fill(); g.fillStyle = p.m.all >= rule().ok ? '#7be04a' : '#ffd21f'; g.beginPath(); g.roundRect(mx - w / 2, 920, Math.max(30, w * p.m.all), 30, 15); g.fill();
      }
    }
    fit(wall.pose[0].replace(' flip', ''), 190, 74, '#fff', W / 2, W * .4);
  },
  summary: p => p.passed + ' of ' + p.walls + ' walls cleared',
  icon(x, y, k, T) { const q = POSES[Math.floor(T / 1100) % 4]; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#ff8a1f'; g.beginPath(); g.roundRect(-115, -92, 230, 184, 18); g.fill(); g.beginPath(); g.roundRect(-109, -86, 218, 172, 14); g.clip(); g.translate(0, -2); g.strokeStyle = g.fillStyle = INK; figure(g, [q[1], q[2]], 44, 25); g.restore(); },
  peek: () => wall,
});
}
