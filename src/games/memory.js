// Mind Moves: watch the poses, close your eyes, then do them all in order from memory
{
let seq, step, phase, t, len, level, name, solved; const { POSES, match, points } = SHAPES, EASY = POSES.filter(q => q[3] < 2), OK = () => [.4, .46, .52][lvl()], SHOW = () => [2.1, 1.75, 1.4][lvl()], DO = () => [3.4, 2.9, 2.4][lvl()];
const stand = (arms, x, y, sw) => { const m = madePose(x, y, sw, [[-1, 1], [1, 1]]); points(arms, sw).forEach((a, i) => { a.forEach(([px, py], n) => { m.j[[11, 13, 15][n] + i] = { x: x + px, y: y + py }; }); }); return m; };
const cue = i => tone(330 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28][i % 8] / 12), .35, 'triangle', .4), COUNT = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], nameOf = q => q[0].replace(' flip', ' the other way');
function fresh2() { const n = Math.min(8, level); seq = []; while (seq.length < n) { const q = pick(EASY); if (q !== seq[seq.length - 1]) seq.push(q); } go('show'); for (const p of players) { p.got = []; p.shots = []; } }
function go(p) { phase = p; t = 0; step = 0; if (p === 'show') { speak('Watch!'); len = 1.3; } if (p === 'close') { speak('Close your eyes!'); len = 3.2; sfx.go(); } if (p === 'do') { begin(); } if (p === 'open') { speak('Open your eyes!'); sfx.end(); len = 2; } if (p === 'reveal') { len = 1.7; reveal(); } if (p === 'end') len = 2.6; }
function begin() { cue(step); speak(COUNT[step] + '!'); for (const p of players) p.go1 = Object.assign({ m: 0, at: 0, shot: null, ding: false }); }
function reveal() { for (const p of players) { const ok = p.got[step], c = column(p); if (ok) { sfx.pass(); p.score += 2; splash(c, 520, COLORS[p.i], 16, 1); } } if (!players.some(p => p.got[step])) sfx.miss(); }
GAMES.push({
  id: 'memory', cast: () => [LOOKS[22]], title: 'Mind Moves', line: 'Remember the poses, then do them with your eyes closed', tip: () => 'Listen for the count. A chime means you got it!', bg: ['#312e81', '#3a37a0'], tint: '#0f0d3aee', stars: [[8, 20, 38], [8, 20, 38], [8, 20, 38]], needsBody: true, seconds: 150, ownPeople: true,
  coach: () => [['Watch the poses', () => [[[-1.9, 0], [1.9, 0]]]], ['Close your eyes', () => [[[-.2, -.75], [.2, -.75]]]], ['Do them in order', t => [[[-1.9, 0], [1.9, 0]], [[-.6, -1.6], [.6, -1.6]], [[-1.3, -1.2], [1.3, 1]]].map(h => [h])[Math.floor(t) % 3]]],
  begin() { level = lvl() ? 3 : 2; solved = 0; music.cut(true); for (const p of players) p.rounds = 0; fresh2(); },
  update(dt) {
    t += dt;
    if (phase === 'show') { if (t < 1.1) return; const i = Math.floor((t - 1.1) / SHOW()); if (i !== step - 1 && i < seq.length) { step = i + 1; cue(i); speak(nameOf(seq[i])); } if (t > 1.1 + SHOW() * seq.length + .3) go('close'); }
    else if (phase === 'close') { if (t > len) go('do'); }
    else if (phase === 'do') {
      for (const p of players) { const q = p.go1; if (!q || away(p)) continue; const m = match(p, seq[step][1] && [seq[step][1], seq[step][2]]).all; if (m > q.m && t > .35) { q.m = m; q.shot = poseOf(p) || q.shot; } q.at = m >= OK() / aid(p) && t > .35 ? q.at + dt : 0; if (q.at > .22 && !q.ding) { q.ding = true; const n = p.i; tone(880 * 2 ** (n * 2 / 12), .25, 'sine', .3); tone(1320 * 2 ** (n * 2 / 12), .3, 'sine', .2, 1, .09); } }
      if (t > DO() || t > 1 && players.every(p => p.go1.ding || away(p))) { for (const p of players) { p.got[step] = p.go1.ding; p.shots[step] = p.go1.shot || poseOf(p); mark(p, p.go1.ding); } t = 0; if (++step >= seq.length) go('open'); else begin(); }
    } else if (phase === 'open') { if (t > len) { if (timeLeft < 3) timeLeft = Math.max(timeLeft, seq.length * 1.7 + 4); go('reveal'); } }
    else if (phase === 'reveal') { if (t > len) { t = 0; if (++step >= seq.length) { let all = 0; for (const p of players) if (p.got.every(Boolean)) { all++; p.rounds++; p.chain++; p.best = Math.max(p.best, seq.length); const n = seq.length * 2; p.score += n; pop(column(p), 420, 'Perfect memory! +' + n, '#ffe45c', many() ? 48 : 80); } else p.best = Math.max(p.best, p.got.filter(Boolean).length); if (all) { solved++; level++; sfx.gold(); confettiRain(); } else if (level > 2 && players.every(p => p.got.filter(Boolean).length < seq.length / 2)) level--; go('end'); } else reveal(); } }
    else if (phase === 'end' && t > len) { if (timeLeft > 9) fresh2(); else timeLeft = Math.min(timeLeft, .1); }
  },
  draw(T) {
    const x = W / 2; if (phase === 'show') { if (!step) { fit('Watch and remember', 430, 120); fit(seq.length + ' poses', 550, 80, '#ffe45c'); } else { const q = seq[step - 1], k = (t - 1.1) % SHOW(), hop = Math.max(0, .18 - k) * 260; drawBody(stand([q[1], q[2]], x, 425 - hop, 112), LOOKS[22], '#ff8f2e', T, { key: 'teacher' }); fit(nameOf(q), 205, 104); } this.dots(step, T); }
    if (phase === 'close') { this.eye(x, 460, 1 - clamp(t * 1.4, 0, 1)); fit('Close your eyes!', 740, 140, '#ffe45c'); fit('No peeking. Listen for the count', 860, 58); }
    if (phase === 'do') { this.eye(x, 400, 0); text(step + 1, x, 700, 230, '#ffffff'); for (const p of players) { const c = column(p), d = p.go1 && p.go1.ding; circle(c, 900, 34, d ? '#7be04a' : COLORS[p.i] + '60'); if (d) { g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(c - 15, 900); g.lineTo(c - 4, 912); g.lineTo(c + 17, 886); g.stroke(); } } }
    if (phase === 'open') { this.eye(x, 460, clamp(t * 1.6, 0, 1)); fit('Open your eyes!', 740, 140, '#7be04a'); }
    if (phase === 'reveal') { // the right pose above, and what each player really did below
      const q = seq[step], w = Math.min(420, W / players.length); drawBody(stand([q[1], q[2]], x, 265, 48), LOOKS[22], '#ff8f2e', T, { key: 'teacher' }); fit((step + 1) + '. ' + nameOf(q), 160, 58, '#ffe45c', x + (many() ? 0 : 0), W * .4); for (const p of players) { const c = column(p), s = p.shots[step], sw = Math.min(78, w / 4.6), ok = p.got[step]; if (s) { const m = { x: (s.j[11].x + s.j[12].x) / 2, y: (s.j[11].y + s.j[12].y) / 2 }, k = sw / s.sw; drawBody(bend(s, (a, b) => [c + (a - m.x) * k, 610 + (b - m.y) * k], k), lookOf(p), COLORS[p.i], T); } fit(ok ? 'Yes!' : 'Not quite', 945, 60, ok ? '#7be04a' : '#ff9aa5', c, w - 20); } }
    if (phase === 'end') { fit(players.some(p => p.got.every(Boolean)) ? 'Next: ' + level + ' poses!' : 'Good try! Here comes a new one', 540, 96, '#ffe45c'); players.forEach(p => fit(p.got.filter(Boolean).length + ' of ' + seq.length, 700, 80, COLORS[p.i], column(p), W / players.length - 30)); }
  },
  dots(n, T) { const w = 70; for (let i = 0; i < seq.length; i++) { const x = W / 2 + (i - (seq.length - 1) / 2) * w; circle(x, 955, i === n - 1 ? 24 : 16, i < n ? '#ffe45c' : '#ffffff40'); } },
  eye(x, y, o) { g.save(); g.translate(x, y); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 20; const h = 110 * o; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-190, 0); g.quadraticCurveTo(0, -h * 2 + 70 * (1 - o), 190, 0); g.quadraticCurveTo(0, h * 2 + 70 * (1 - o), -190, 0); if (o > .1) g.fill(); g.stroke(); if (o > .3) { circle(0, 0, 62 * o, '#7c5cff'); circle(0, 0, 30 * o, INK); circle(-14, -16, 11 * o, '#fff'); } else for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 70, 36 - Math.abs(i) * 11); g.lineTo(i * 86, 86 - Math.abs(i) * 14); g.stroke(); } g.restore(); },
  summary: p => `longest memory ${p.best} poses, ${p.rounds} perfect rounds`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#5b4ee6'); g.save(); g.scale(.36, .36); g.translate(0, -30); this.eye(0, 0, Math.sin(T / 700) > .3 ? 1 : 0); g.restore(); for (let i = 0; i < 4; i++) circle(-39 + i * 26, 48, 9, i <= Math.floor(T / 400) % 5 ? '#ffe45c' : '#ffffff50'); ring(0, 0, 92, '#fff', 8); g.restore(); },
  peek: () => ({ phase, step, seq, t }), stand,
});
}
