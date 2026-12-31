// Magic Mirror: no score to chase, just funny versions of you. Clap to change.
{
let fx, since, apart, tried;
const mid = q => ({ x: (q.j[11].x + q.j[12].x) / 2, y: (q.j[11].y + q.j[12].y) / 2 }), copy = (q, x, y, s, flip = 1) => { const m = mid(q); return bend(q, (a, b) => [x + (a - m.x) * s * flip, y + (b - m.y) * s], s); };
const FX = [
  ['Giant head', (q, p, T, D) => D(q, { head: 2.2 + Math.sin(T / 250) * .12 })],
  ['Echo', (q, p, T, D) => { const h = p.past || []; for (let i = h.length - 1; i > 1; i -= 2) D(h[i], { alpha: .75 - i / h.length * .65 }); D(q); }],
  ['Noodle arms', (q, p, T, D) => D(bend(q, (x, y, i) => { if (![13, 14, 15, 16].includes(+i)) return [x, y]; const s = q.j[+i % 2 ? 11 : 12], k = +i > 14 ? 1.9 : 1.5; return [s.x + (x - s.x) * k + Math.sin(T / 110 + +i) * 26, s.y + (y - s.y) * k + Math.cos(T / 130 + +i) * 26]; }))],
  ['Tiny twins', (q, p, T, D) => { const m = mid(q), s = q.sw; for (const k of [-1, 1]) D(copy(q, m.x + k * s * 1.9, m.y + s * .9 + Math.abs(Math.sin(T / 200 + k)) * -40, .42, k), { look: LOOKS[((tryOn || save.looks)[p.i] + 2 + (k + 1) / 2) % KID_LOOKS] }); D(q); }],
  ['Upside down', (q, p, T, D) => { const m = mid(q); D(bend(q, (x, y) => [m.x * 2 - x, m.y * 2 + q.sw * .5 - y])); }],
  ['Jelly', (q, p, T, D) => D(bend(q, (x, y) => [x + Math.sin(y / 70 + T / 140) * q.sw * .28, y + Math.sin(T / 170) * 14]))],
  ['Dance crew', (q, p, T, D) => { const m = mid(q); for (const [dx, dy, s, l] of [[-2.4, -.5, .55, 3], [2.4, -.5, .55, 4], [-1.3, -.2, .7, 5], [1.3, -.2, .7, 6]]) D(copy(p.past && p.past[Math.floor(Math.abs(dx) * 2)] || q, m.x + dx * q.sw, m.y + dy * q.sw, s), { look: LOOKS[(save.looks[p.i] + l) % KID_LOOKS] }); D(q); }],
  ['Magic hands', (q, p, T, D) => { D(q); for (const i of [15, 16]) if (q.j[i] && Math.random() < .8) { const a = rnd(0, TAU), v = rnd(40, 240); drops.push({ x: q.j[i].x, y: q.j[i].y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: rnd(6, 17), col: `hsl(${T / 6 % 360},95%,65%)`, life: rnd(.4, 1) }); } if (drops.length > 240) drops.splice(0, 20); }],
  ['Super stretch', (q, p, T, D) => { const m = mid(q), k = 1 + (Math.sin(T / 420) * .5 + .5) * .9; D(bend(q, (x, y) => [m.x + (x - m.x) / Math.sqrt(k), m.y + q.sw + (y - m.y - q.sw) * k])); }],
];
function change() { fx = (fx + 1 + Math.floor(Math.random() * (FX.length - 1))) % FX.length; since = 0; tried++; for (const p of players) { tryOn ||= save.looks.slice(); tryOn[p.i] = (tryOn[p.i] + 1 + Math.floor(Math.random() * (KID_LOOKS - 2))) % KID_LOOKS; if (!Sculpt.ready(LOOKS[tryOn[p.i]])) { const ok = CAST.filter(l => l !== lookOf(p) && Sculpt.ready(LOOKS[l])); if (ok.length > 3) tryOn[p.i] = pick(ok); } p.score = tried; const c = reach(p); splash(c.x, c.y, '#fff', 26, 1.5); } players.forEach((p, i) => { while (players.slice(0, i).some(q => tryOn[q.i] === tryOn[p.i])) tryOn[p.i] = (tryOn[p.i] + 1) % KID_LOOKS; }); sfx.gold(); }
GAMES.push({
  id: 'mirror', cast: () => CAST.map(l => LOOKS[l]).sort(() => Math.random() - .5).slice(0, 12), loose: true, title: 'Magic Mirror', line: 'Clap to change what you look like', tip: () => 'Your own character comes back after', bg: ['#0f766e', '#138a80'], tint: '#0f766ee8', stars: [[2, 4, 7], [2, 4, 7], [2, 4, 7]], needsBody: true, noParty: true, seconds: 90, ownPeople: true,
  begin() { fx = Math.floor(Math.random() * FX.length); since = 0; tried = 1; apart = {}; for (const p of players) { p.score = 1; p.past = []; p.pastT = 0; } },
  update(dt) {
    since += dt;
    for (const p of players) {
      const q = poseOf(p); if (!q) continue; if (stateT - p.pastT > .05) { p.pastT = stateT; p.past.unshift(q); if (p.past.length > 16) p.past.pop(); }
      const l = q.j[15], r = q.j[16]; if (!l || !r) continue; const d = Math.hypot(l.x - r.x, l.y - r.y) / q.sw; if (d > .9) apart[p.i] = true; else if (d < .5 && apart[p.i] && since > .7) { apart[p.i] = false; change(); break; }
    }
    if (since > (oneHand() ? 6 : 14)) change();
  },
  draw(T) { for (const p of players) { const q = poseOf(p); if (q) FX[fx][1](q, p, T, (pose, o = {}) => drawBody(pose, o.look || lookOf(p), COLORS[p.i], T, o)); } fit(FX[fx][0], 190, 90, '#fff'); if (since > 5) fit('Clap to change', 930, 54, '#ffe45c'); },
  summary: () => tried + ' magic looks',
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#ffd21f'; g.beginPath(); g.ellipse(0, 0, 80, 98, 0, 0, TAU); g.fill(); g.fillStyle = '#bff3ee'; g.beginPath(); g.ellipse(0, 0, 65, 83, 0, 0, TAU); g.fill(); g.save(); g.clip(); if (photos) showPhoto(photos.mirror, T / 1300); else drawFigure(madePose(0, 22, 44, [[-.9, .3], [.9, .3]]), LOOKS[2 + Math.floor(T / 1300) % 6], '#e0457b', T, { head: 1.5 }); g.restore(); g.restore(); },
  peek: () => ({ fx: FX[fx][0], tried }),
});
}
