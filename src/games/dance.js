// Freeze Dance: move while the music plays, turn into a statue when it stops.
{
let phase, t, len, lights;
const rule = () => [{ still: 1.5, calm: 1.0, hold: 2.6 }, { still: 1.05, calm: .75, hold: 3 }, { still: .75, calm: .55, hold: 3.6 }][lvl()];
function go(next) {
  phase = next; t = 0; len = next === 'dance' ? rnd(3.5, 7.5) : rule().hold; music.cut(next === 'freeze');
  if (next === 'freeze') { speak('Freeze!'); noise(.3, 5000, 900, .5); for (const p of players) p.moved = 0; } else { sfx.go(); for (const p of players) p.grooved = 0; }
}
GAMES.push({
  id: 'dance', title: 'Freeze Dance', line: 'Dance! Then freeze when the music stops', tip: () => 'Bigger moves score more', bg: ['#a3167f', '#b82491'], tint: '#3a083055', stars: [[60, 105, 150], [60, 105, 150], [60, 105, 150]], needsBody: true,
  begin() { lights = 0; for (const p of players) { p.froze = 0; p.stops = 0; p.fuel = 0; } go('dance'); },
  update(dt) {
    t += dt; lights += dt;
    for (const p of players) {
      const e = p.energy || 0;
      if (phase === 'dance') { if (e > 1.1) p.grooved += dt; p.fuel += clamp((e - .5) / 2.2, 0, 1) * dt * 4; const n = Math.floor(p.fuel); if (n) { p.score += n; p.fuel -= n; } }
      else if (t > rule().calm && !p.moved && e > rule().still) { p.moved = 1; p.chain = 0; p.score = Math.max(0, p.score - 5); const c = reach(p); mark(p, false); shake = .5; sfx.miss(); pop(c.x, c.y - c.sw * 1.4, 'You moved! -5', '#ff9aa5', 80); }
    }
    if (t < len) return;
    if (phase === 'freeze') for (const p of players) { p.stops++; if (p.grooved < 1.2) { const c = reach(p); p.chain = 0; pop(c.x, c.y - c.sw * 1.4, 'Dance first!', '#ffe45c', 80); } else if (!p.moved) { p.froze++; p.chain++; p.best = Math.max(p.best, p.chain); const n = 10 + Math.min(10, (p.chain - 1) * 2), c = reach(p); p.score += n; sfx.pass(); pop(c.x, c.y - c.sw * 1.4, pick(['Solid ice!', 'Perfect statue!', 'Nice freeze!']) + ' +' + n, '#bdf4ff', 80); splash(c.x, c.y, '#bdf4ff', 22, 1.3); } }
    go(phase === 'dance' ? 'freeze' : 'dance');
  },
  draw(T) {
    if (phase === 'dance') {
      const beat = 1 - (music.beat() % 1 + 1) % 1; for (let i = 0; i < 6; i++) { g.globalAlpha = .1 + (i % 2 ? beat : 1 - beat) * .13; g.fillStyle = ['#ffd21f', '#35e0ff', '#7be04a'][i % 3]; const x = W * (i + .5) / 6, s = Math.sin(lights * 1.6 + i) * 260; g.beginPath(); g.moveTo(x - 20, 0); g.lineTo(x + 20, 0); g.lineTo(x + s + 170, H); g.lineTo(x + s - 170, H); g.fill(); } g.globalAlpha = 1;
      fit('Dance!', 210, 100 + beat * 16, '#fff');
      for (const p of players) { const c = reach(p), w = Math.min(300, W / players.length - 50), k = clamp((p.energy - .5) / 2.2, 0, 1) || 0, x = clamp(c.x, w / 2 + 30, W - w / 2 - 30); g.fillStyle = INK; g.beginPath(); g.roundRect(x - w / 2 - 8, 912, w + 16, 46, 23); g.fill(); g.fillStyle = k > .7 ? '#7be04a' : COLORS[p.i]; g.beginPath(); g.roundRect(x - w / 2, 920, Math.max(30, w * k), 30, 15); g.fill(); }
    } else {
      g.fillStyle = '#7fe3ff'; g.globalAlpha = .3; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.fillStyle = '#e8fbff'; const drop = Math.min(1, t * 5);
      g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 24; i++) { g.lineTo(W * i / 24, (i % 2 ? 40 + (i * 37 % 60) : 12) * drop); } g.lineTo(W, 0); g.fill(); fit('Freeze!', 230, 170, '#fff');
    }
  },
  summary: p => p.froze + ' of ' + p.stops + ' perfect freezes',
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#35c9ff'); g.rotate(T / 2600); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 11; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.moveTo(0, -42); g.lineTo(17, -58); g.moveTo(0, -42); g.lineTo(-17, -58); g.stroke(); } g.restore(); },
  peek: () => ({ phase, t }),
});
}
