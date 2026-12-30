// Quick Fire: a rush of tiny challenges. Do what it says before time runs out.
{
const both = p => [joint(p, 15), joint(p, 16)], wr = p => both(p).filter((_, i) => !armOff(i)), head = p => joint(p, 0), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const up = (p, w, n) => w.y < n.y - reach(p).sw * .25, down = (p, w) => w.y > reach(p).y + reach(p).sw * .35;
const hang = [[-.75, 1.35], [.75, 1.35]], beat = t => Math.sin(t * 9);
// test() gets the player, their starting spot and seconds so far. demo() gives hand positions, then body shift
const LIST = [
  { say: 'Hands up!', test: (p, b) => wr(p).every(w => up(p, w, head(p))), demo: () => [[[-.6, -1.55], [.6, -1.55]]] },
  { say: 'Clap!', two: 1, test: p => { const [l, r] = both(p); return D(l, r) < reach(p).sw * .5; }, demo: t => { const k = .12 + Math.abs(beat(t / 2)) * .9; return [[[-k, .25], [k, .25]]]; } },
  { say: 'Arms out wide!', test: p => { const c = reach(p); return both(p).every((w, i) => armOff(i) || (w.x - c.x) * (i ? 1 : -1) > c.sw * 1.25 && Math.abs(w.y - c.y) < c.sw * .65); }, demo: () => [[[-1.95, 0], [1.95, 0]]] },
  { say: 'Touch your head!', test: p => wr(p).every(w => D(w, head(p)) < reach(p).sw * .85 && w.y < reach(p).y - reach(p).sw * .3), demo: () => [[[-.42, -.95], [.42, -.95]]] },
  { say: 'Left hand up!', arm: 0, test: p => { const [l, r] = both(p); return up(p, l, head(p)) && (oneHand() || down(p, r)); }, demo: () => [[[-.6, -1.55], hang[1]]] },
  { say: 'Right hand up!', arm: 1, test: p => { const [l, r] = both(p); return up(p, r, head(p)) && (oneHand() || down(p, l)); }, demo: () => [[hang[0], [.6, -1.55]]] },
  { say: 'Jump!', legs: 1, test: (p, b) => reach(p).y < b.y - b.sw * .26, demo: t => [hang, 0, -Math.max(0, Math.sin(t * 7)) * .55] },
  { say: 'Duck down!', legs: 1, test: (p, b) => reach(p).y > b.y + b.sw * .5, demo: t => [hang, 0, (.5 - .5 * Math.cos(Math.min(t * 4, Math.PI))) * 1] },
  { say: 'Step left!', legs: 1, side: 1, test: (p, b) => reach(p).x < b.x - b.sw * .5, demo: t => [hang, -Math.min(1, t * 2) * .95, 0] },
  { say: 'Step right!', legs: 1, side: 1, test: (p, b) => reach(p).x > b.x + b.sw * .5, demo: t => [hang, Math.min(1, t * 2) * .95, 0] },
  { say: 'Wiggle!', add: p => Math.max(0, (p.energy || 0) - 1.2) * .55, demo: t => [[[-1.1, .2 + beat(t) * .7], [1.1, .2 - beat(t) * .7]], beat(t / 2) * .12, 0] },
  { say: 'Flap your wings!', flap: 1, demo: t => [[[-1.6, beat(t) * .9], [1.6, beat(t) * .9]]] },
  { say: 'Hug yourself!', two: 1, test: p => { const [l, r] = both(p), c = reach(p); return l.x > r.x + c.sw * .1 && [l, r].every(w => w.y > c.y - c.sw * .25 && w.y < c.y + c.sw * 1.2); }, demo: () => [[[.42, .35], [-.42, .35]]] },
  { say: 'Statue! Do not move', still: 1, demo: () => [[[-1.1, -.9], [1.1, .7]]] },
  { say: 'Do NOT clap!', two: 1, trap: 1, demo: t => { const k = .4 + Math.abs(beat(t / 2)) * .7; return [[[-k, .25], [k, .25]]]; } },
];
LIST.splice(3, 0, { say: 'Touch your nose!', test: p => wr(p).some(w => D(w, head(p)) < reach(p).sw * .62), demo: () => [[[-.12, -.62], hang[1]]] });
const apart = () => { const c = players.map(reach).sort((a, b) => a.x - b.x); return Math.min(...c.slice(1).map((q, i) => (q.x - c[i].x) / Math.max(q.sw, c[i].sw))); };
const fits = c => !(c.legs && sitting()) && !(c.side && players.length > 1 && apart() < 5) && !(c.two && oneHand()) && !(c.arm !== undefined && armOff(c.arm)); // only ask for moves this player can make
let now_, last, t, len, rest, round;
function next() {
  let c; do c = pick(LIST.filter(fits)); while (c === last || (c.trap && (lvl() === 0 || round < 4))); last = now_ = c; t = 0; round++;
  len = Math.max([2.6, 1.9, 1.5][lvl()], [4.6, 3.7, 3][lvl()] * (1 - round * .018) / pace()) + (c.still ? .3 : 0) - (c.trap ? .8 : 0);
  for (const p of players) { p.done = p.out = false; p.fill = 0; p.flaps = 0; p.wing = 0; p.from = { ...reach(p) }; } speak(c.say.replace('NOT', 'not')); sfx.go();
}
function win(p) {
  p.done = true; mark(p, true); const first = !players.some(q => q !== p && q.done), pts = now_.still || now_.trap ? 2 : players.length > 1 ? (first ? 3 : 2) : t < len * .4 ? 3 : 2; p.wins++; p.chain++; p.best = Math.max(p.best, p.chain); const bonus = p.chain % 5 === 0 ? 5 : 0; p.score += pts + bonus;
  const c = reach(p); splash(c.x, c.y, COLORS[p.i], 16, 1.2); bonus ? sfx.combo(p.chain) : sfx.pass(); pop(c.x, c.y - c.sw * 1.5, bonus ? p.chain + ' in a row! +' + (pts + bonus) : (first && players.length > 1 && !now_.still && !now_.trap ? 'First! +' : pick(['Yes! +', 'Nice! +', 'Got it! +'])) + pts, COLORS[p.i], 80);
}
GAMES.push({
  id: 'quick', title: 'Quick Fire', line: 'Do what it says, fast!', tip: () => 'It gets quicker and quicker', bg: ['#b45309', '#c9640f'], tint: '#3a1a0355', stars: [[24, 44, 68], [28, 52, 84], [32, 60, 98]], needsBody: true,
  begin() { last = null; round = 0; rest = .1; now_ = null; for (const p of players) p.wins = 0; },
  update(dt) {
    if (!now_) { rest -= dt; if (rest <= 0 && timeLeft > 1.6) next(); return; }
    t += dt; const c = now_;
    for (const p of players) {
      if (p.done || p.out || !p.vb || !joint(p, 0)) continue; const [l, r] = both(p), n = reach(p);
      if (c.still) { if (t > .9 && (p.energy || 0) > [1.7, 1.2, .9][lvl()]) { p.out = true; pop(n.x, n.y - n.sw * 1.5, 'You moved!', '#ff9aa5', 70); } }
      else if (c.trap) { if (t > .35 && D(l, r) < n.sw * .5) { p.out = true; pop(n.x, n.y - n.sw * 1.5, 'Tricked you!', '#ff9aa5', 80); } }
      else if (c.flap) { const h = wr(p).reduce((a, w) => a + w.y, 0) / wr(p).length, side = h < n.y - n.sw * .3 ? 1 : h > n.y + n.sw * .3 ? -1 : 0; if (side && side !== p.wing) { p.wing = side; p.flaps++; } p.fill = p.flaps / 4; if (p.flaps >= 4) win(p); }
      else if (c.add) { p.fill += c.add(p) * dt; if (p.fill >= 1) win(p); }
      else if (t > .25 && c.test(p, p.from)) { p.fill += dt / .1; if (p.fill >= 1) win(p); } else p.fill = 0;
    }
    if (t >= len || players.every(p => p.done || p.out)) {
      for (const p of players) if (!p.done) { if ((c.still || c.trap) && !p.out) win(p); else { mark(p, false); p.chain = 0; if (!p.out) { const n = reach(p); pop(n.x, n.y - n.sw * 1.5, 'Too slow!', '#ff9aa5', 70); } } }
      if (players.every(p => !p.done)) sfx.miss(); now_ = null; rest = .55;
    }
  },
  draw(T) {
    if (!now_) return; const c = now_, k = clamp(1 - t / len, 0, 1), z = 1 + Math.max(0, .25 - t) * 2; fit(c.say, 205, 118 * z, c.trap ? '#ff9aa5' : '#fff');
    g.fillStyle = INK; g.beginPath(); g.roundRect(W / 2 - 310, 278, 620, 34, 17); g.fill(); g.fillStyle = k < .3 ? '#ff5a66' : '#ffd21f'; g.beginPath(); g.roundRect(W / 2 - 304, 284, Math.max(22, 608 * k), 22, 11); g.fill();
    // show the move, so nobody needs to read
    const x = many() ? W * .09 : players.length > 1 ? W / 2 : 190, y = many() ? 300 : players.length > 1 ? 480 : 560, d = c.demo(t); g.globalAlpha = .92; if (P3.ready) P3.add(madePose(x, y - 10, 66, ...d), LOOKS[16], '#4fae2f', {}); else { circle(x, y + 55, 165, INK + 'b0'); g.save(); g.beginPath(); g.arc(x, y + 55, 165, 0, TAU); g.clip(); drawFigure(madePose(x, y + (d[2] < 0 ? 25 : -5), 62, ...d), LOOKS[7], '#7be04a', T); g.restore(); } if (c.trap) { g.strokeStyle = '#ff3340'; g.lineWidth = 18; g.beginPath(); g.moveTo(x - 110, y - 55); g.lineTo(x + 110, y + 165); g.stroke(); } if (!P3.ready) ring(x, y + 55, 165, '#fff', 8); g.globalAlpha = 1;
  },
  summary: p => p.wins + ' of ' + round + ' done, best streak ' + p.best,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 90, '#ffd21f'); g.save(); g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.clip(); if (photos) showPhoto(photos.quick, T / 1100); else drawFigure(madePose(0, -8, 38, ...LIST[[0, 2, 11, 6][Math.floor(T / 1100) % 4]].demo(T / 1000 % 1.1)), LOOKS[7], '#e0457b', T); g.restore(); ring(0, 0, 90, '#fff', 8); g.restore(); },
  asks: () => LIST.filter(fits).map(c => c.say),
  peek: () => now_ && { c: now_, t },
});
}
