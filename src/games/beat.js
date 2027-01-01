// Beat Bop: touch each pad as its ring closes, in time with the music.
{
let notes, last;
const SPOTS = [[-1.45, -.9], [1.45, -.9], [-1.6, -.05], [1.6, -.05], [-.8, -1.6], [.8, -1.6], [-1.25, .65], [1.25, .65]], AHEAD = 2.6;
const LANE = ['#ff4f79', '#7be04a', '#ff8a1f', '#35c9ff', '#c77dff', '#ffd21f', '#ff6ad5', '#4ae0b8'];
function chart() {
  const list = [], beats = Math.floor(SECONDS * SONGS.beat.bpm / 60) - 3, gap = [2, 1, 1][lvl()]; let prev = 0;
  for (let b = 6; b < beats; b += gap) {
    if (b % 16 === 15) continue; // a breath at the end of each phrase
    if (lvl() === 1 && b % 8 === 3) continue;
    let s; do s = Math.floor(Math.random() * 8); while (s === prev || (gap === 1 && Math.hypot(SPOTS[s][0] - SPOTS[prev][0], SPOTS[s][1] - SPOTS[prev][1]) > 3.1)); prev = s;
    list.push([b, s]); if (b % 8 === 0 && b > 14 && !oneHand()) list.push([b, s ^ 1]); // both hands together
    if (lvl() === 2 && b % 4 === 2 && b > 20) list.push([b + .5, s]);
  }
  return list;
}
GAMES.push({
  id: 'beat', title: 'Beat Bop', line: 'Touch each pad when its ring closes', tip: () => 'Listen for the beat!', bg: ['#3a1a86', '#4a25a3'], tint: '#1a084466', stars: [[40, 80, 130], [70, 150, 270], [90, 210, 400]],
  begin() { const c = chart(); notes = []; last = -1; for (const p of players) { p.hits = 0; p.notes = c.length; for (const [beat, s] of c) notes.push({ p, beat, s }); } music.start('beat'); },
  update() {
    const B = music.beat(), sec = 60 / SONGS.beat.bpm;
    for (const o of notes) {
      if (o.done) continue; const late = (B - o.beat) * sec - (useMouse ? 0 : clamp(stats.lag / 1000 + sceneLag, 0, .16));
      if (!o.at && B > o.beat - AHEAD) { o.at = spot(o.p, ...SPOTS[o.s], 120); }
      if (!o.at || late < -.13) continue;
      if (o.p.hands.some(h => fresh(h) && Math.hypot(h.x + h.vx * .03 - o.at[0], h.y + h.vy * .03 - o.at[1]) < 112 * aid(o.p))) {
        const p = o.p, perfect = Math.abs(late) < .14; o.done = o.good = true; o.t = stateT; mark(p, true); p.hits++; p.chain++; p.best = Math.max(p.best, p.chain);
        const mult = Math.min(3, 1 + Math.floor(p.chain / 10)); p.score += (perfect ? 2 : 1) * mult; sfx.pad(o.s); splash(...o.at, LANE[o.s], 10);
        pop(o.at[0], o.at[1] - 70, p.chain % 10 === 0 ? p.chain + ' in a row!' : perfect ? 'Perfect' : 'Good', perfect ? '#fff' : '#cfc4ff', p.chain % 10 === 0 ? 80 : 50);
      } else if (late > .3) { o.done = true; mark(o.p, false); o.t = stateT; if (o.p.chain >= 10) pop(...o.at, 'Streak lost', '#ff9aa5', 50); o.p.chain = 0; }
    }
  },
  draw() {
    const B = music.beat(), pulse = 1 - (B % 1 + 1) % 1; g.globalAlpha = .1 + pulse * .16; if (cartoon) { g.fillStyle = '#c77dff'; g.fillRect(0, H - 60, W, 60); } else { const e = g.createLinearGradient(0, H, 0, H * .55); e.addColorStop(0, '#c77dff'); e.addColorStop(1, '#c77dff00'); g.fillStyle = e; g.fillRect(0, 0, W, H); } g.globalAlpha = 1;
    for (const o of notes) {
      if (!o.at) continue; const [x, y] = o.at, col = LANE[o.s];
      if (o.done) { const k = (stateT - o.t) * 3.5; if (k < 1) { g.globalAlpha = 1 - k; if (o.good) ring(x, y, 78 + k * 90, col, 16 * (1 - k) + 2); else circle(x, y, 70 * (1 - k * .5), '#5a4a78'); g.globalAlpha = 1; } continue; }
      const k = clamp((o.beat - B) / AHEAD, 0, 1); g.globalAlpha = clamp((1 - k) * 4, 0, 1);
      circle(x, y, 78, INK + 'aa'); circle(x, y, 66 * (1 - k * .55), col); shine(x, y, 66 * (1 - k * .55)); ring(x, y, 78, '#fff', 8); ring(x, y, 78 + k * 170, players.length > 1 ? COLORS[o.p.i] : col, 10); g.globalAlpha = 1;
    }
    for (const p of players) if (p.chain >= 10) { text('x' + Math.min(3, 1 + Math.floor(p.chain / 10)), many() ? scoreAt(p) : p === players[0] ? 50 : W - 50, many() ? 150 : 175, (many() ? 44 : 66) + pulse * 12, COLORS[p.i], many() ? 'center' : p === players[0] ? 'left' : 'right'); }
  },
  summary: p => p.hits + ' of ' + p.notes + ' beats, longest streak ' + p.best,
  icon(x, y, k, T) { const q = (T / 900) % 1; [[-62, 26, 0], [62, 26, 3], [0, -52, 5]].forEach(([dx, dy, c], i) => { circle(x + dx * k, y + dy * k, 40 * k, LANE[c]); ring(x + dx * k, y + dy * k, 40 * k, '#fff', 6 * k); if (i === Math.floor(T / 900) % 3) ring(x + dx * k, y + dy * k, (40 + (1 - q) * 36) * k, '#fff', 5 * k); }); },
  drop(p) { notes = notes.filter(o => o.p !== p); },
  peek: () => notes,
});
}
