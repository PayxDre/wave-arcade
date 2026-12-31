// Quick Fire: a rush of tiny challenges. Do what it says before time runs out.
{
const both = p => [joint(p, 15), joint(p, 16)], wr = p => both(p).filter((_, i) => !armOff(i)), head = p => joint(p, 0), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const up = (p, w, n) => w.y < n.y - reach(p).sw * .25, down = (p, w) => w.y > reach(p).y + reach(p).sw * .35;
const clapped = p => { const c = p.mv?.claps || 0, was = p.clapSeen ?? c; p.clapSeen = c; return c > was; };
const hang = [[-.75, 1.35], [.75, 1.35]], beat = t => Math.sin(t * 9);
// test() gets the player, their starting spot and seconds so far. demo() gives hand positions, then body shift
const LIST = [
  { say: 'Hands up!', test: (p, b) => wr(p).every(w => up(p, w, head(p))), demo: () => [[[-.6, -1.55], [.6, -1.55]]] },
  { say: 'Clap!', two: 1, reps: 1, on: p => clapped(p), off: () => true, demo: t => { const k = .12 + Math.abs(beat(t / 2)) * .9; return [[[-k, .25], [k, .25]]]; } },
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
const el = p => [joint(p, 13), joint(p, 14)], hips = p => [joint(p, 23), joint(p, 24)], kn = p => [joint(p, 25), joint(p, 26)], nearHead = (p, w, k) => D(w, head(p)) < reach(p).sw * k, ws = (p, f) => both(p).every((w, i) => armOff(i) || f(w, i ? 1 : -1, i));
// reps: how many times to go back and forth. spin: how many turns
LIST.push(
  { say: 'Raise the roof!', reps: 4, on: p => ws(p, w => w.y < reach(p).y - reach(p).sw * 1.15), off: p => ws(p, w => w.y > reach(p).y - reach(p).sw * .8), demo: t => { const k = Math.abs(beat(t / 2)); return [[[-.7, -.6 - k], [.7, -.6 - k]]]; } },
  { say: 'Clap 4 times!', two: 1, reps: 4, on: p => clapped(p), off: () => true, demo: t => { const k = .1 + Math.abs(beat(t)) * .9; return [[[-k, .1], [k, .1]]]; } },
  { say: 'Run on the spot!', legs: 1, add: p => (p.mv?.run || 0) > .3 ? .75 : 0, demo: t => { const k = beat(t) * .5; return [[[-.7, .6 + k], [.7, .6 - k]], 0, -Math.abs(k) * .25]; } },
  { say: 'Star jumps! Two!', legs: 1, reps: 2, on: p => ws(p, w => up(p, w, head(p))), off: p => ws(p, w => down(p, w)), demo: t => { const k = Math.abs(beat(t / 2)); return [[[-.8 - Math.sin(k * 3) * .8, 1.3 - k * 2.8], [.8 + Math.sin(k * 3) * .8, 1.3 - k * 2.8]], 0, -Math.sin(k * 3) * .4]; } },
  { say: 'Swim!', two: 1, reps: 5, on: p => { const [l, q] = both(p); return l.y < q.y - reach(p).sw * .35; }, off: p => { const [l, q] = both(p); return q.y < l.y - reach(p).sw * .35; }, demo: t => { const k = beat(t); return [[[-.6 - Math.abs(k) * .4, -.4 + k * .9], [.6 + Math.abs(k) * .4, -.4 - k * .9]]]; } },
  { say: 'Show your muscles!', test: p => { const e = el(p), c = reach(p); return ws(p, (w, s, i) => (e[i].x - c.x) * s > c.sw * .85 && Math.abs(e[i].y - c.y) < c.sw * .55 && w.y < e[i].y - c.sw * .35 && Math.abs(w.x - e[i].x) < c.sw * .7); }, demo: () => [[[-1.0, -.95], [1.0, -.95]]] },
  { say: 'Hands on your hips!', test: p => { const h = hips(p), e = el(p), c = reach(p); return ws(p, (w, s, i) => D(w, h[i]) < c.sw * .75 && (e[i].x - w.x) * s > c.sw * .3); }, demo: () => [[[-.4, 1.15], [.4, 1.15]]] },
  { say: 'Hands behind your head!', test: p => { const e = el(p), c = reach(p); return ws(p, (w, s, i) => nearHead(p, w, .85) && (e[i].x - c.x) * s > c.sw * .8); }, demo: () => [[[-.3, -.72], [.3, -.72]]] },
  { say: 'Touch your toes!', legs: 1, test: p => { const h = hips(p); return ws(p, w => w.y > (h[0].y + h[1].y) / 2 + reach(p).sw * .5); }, demo: t => [[[-.35, 2.35], [.35, 2.35]], 0, .5 + Math.sin(Math.min(1.5, t * 4)) * .4] },
  { say: 'Stand on one leg!', legs: 1, knees: 1, test: p => { const [l, q] = kn(p); return Math.abs(l.y - q.y) > reach(p).sw * .32; }, slow: .7, demo: () => [[[-1.4, -.1], [1.4, -.1]]], leg: 1 },
  { say: 'Spin your arms!', spin: 2, demo: t => { const a = t * 9; return [[[-.6 + Math.cos(a) * 1.1, Math.sin(a) * 1.1], [.6 - Math.cos(a) * 1.1, Math.sin(a) * 1.1]]]; } },
  { say: 'Big circle over your head!', two: 1, test: p => { const [l, q] = both(p); return D(l, q) < reach(p).sw * .75 && up(p, l, head(p)) && up(p, q, head(p)) && l.x < q.x + reach(p).sw * .1; }, demo: () => [[[-.12, -1.75], [.12, -1.75]]] },
  { say: 'Both hands left!', two: 1, test: p => both(p).every(w => w.x < reach(p).x - reach(p).sw * .7), demo: () => [[[-1.7, -.1], [-1.15, .15]]] },
  { say: 'Both hands right!', two: 1, test: p => both(p).every(w => w.x > reach(p).x + reach(p).sw * .7), demo: () => [[[1.15, .15], [1.7, -.1]]] },
  { say: 'Left hand on your head!', arm: 0, test: p => { const [l, q] = both(p); return nearHead(p, l, .8) && l.y < reach(p).y - reach(p).sw * .3 && (oneHand() || down(p, q)); }, demo: () => [[[-.2, -1.05], hang[1]]] },
  { say: 'Right hand on your head!', arm: 1, test: p => { const [l, q] = both(p); return nearHead(p, q, .8) && q.y < reach(p).y - reach(p).sw * .3 && (oneHand() || down(p, l)); }, demo: () => [[hang[0], [.2, -1.05]]] },
  { say: 'One up, one out!', two: 1, test: p => { const [l, q] = both(p), c = reach(p), out = (w, s) => (w.x - c.x) * s > c.sw * 1.15 && Math.abs(w.y - c.y) < c.sw * .6; return up(p, l, head(p)) && out(q, 1) || up(p, q, head(p)) && out(l, -1); }, demo: () => [[[-.55, -1.6], [1.9, 0]]] },
  { say: 'Punch! Punch! Punch!', reps: 3, two: 1, on: p => p.mv?.arms.some(a => a.hit && now() - a.hit < 120 && a.hit !== p.lastHit && (p.lastHit = a.hit)), off: () => true, demo: t => { const k = beat(t); return [[[-.3 - Math.max(0, k) * 1.3, -.2], [.3 + Math.max(0, -k) * 1.3, -.2]]]; } },
  { say: 'Do NOT put your hands up!', trap: 1, bad: p => wr(p).some(w => up(p, w, head(p))), demo: () => [[[-.6, -1.55], [.6, -1.55]]] },
  { say: 'Do NOT jump!', legs: 1, trap: 1, bad: p => now() - (p.mv?.jumped || 0) < 200, demo: t => [hang, 0, -Math.max(0, Math.sin(t * 7)) * .55] });
LIST.splice(3, 0, { say: 'Touch your nose!', test: p => wr(p).some(w => D(w, head(p)) < reach(p).sw * .62), demo: () => [[[-.12, -.62], hang[1]]] });
const apart = () => { const c = players.map(reach).sort((a, b) => a.x - b.x); return Math.min(...c.slice(1).map((q, i) => (q.x - c[i].x) / Math.max(q.sw, c[i].sw))); };
const GENTLE = ['Hands up!', 'Clap!', 'Arms out wide!', 'Touch your head!', 'Touch your nose!', 'Jump!', 'Wiggle!', 'Flap your wings!', 'Run on the spot!', 'Duck down!', 'Touch your toes!', 'Raise the roof!'], easygoing = () => tiny() || players.some(p => save.help[p.i]);
const fits = c => (!easygoing() || GENTLE.includes(c.say)) && !(c.legs && sitting()) && !(c.side && players.length > 1 && apart() < 5) && !(c.two && oneHand()) && !(c.arm !== undefined && armOff(c.arm)) && !(c.knees && players.some(p => !p.joints || p.joints[25].v < .5 || p.joints[26].v < .5)); // only ask for moves this player can make
let now_, last, t, len, rest, round, seen = [], twist, order, leader;
const rush = () => timeLeft < 16, worth = () => (rush() ? 2 : 1) * (twist === 'double' ? 2 : 1), lead = () => { const s = [...players].sort((a, b) => b.score - a.score); return s.length > 1 && s[0].score > s[1].score ? s[0] : null; };
function next() {
  let c, tries = 0; do c = pick(LIST.filter(fits)); while (tries++ < 200 && (c === last || seen.includes(c) || (c.trap && (lvl() === 0 || round < 4 || Math.random() < .5)))); seen.push(c); if (seen.length > (easygoing() ? 6 : 14)) seen.shift(); last = now_ = c; t = easygoing() ? -1.4 : -.5; round++; order = 0;
  twist = round % 5 === 0 && players.length > 1 && lead() ? 'steal' : round % 4 === 0 ? 'double' : ''; // every so often a round is worth more
  len = Math.max([3.4, 2.4, 1.6][lvl()], [5.6, 4.6, 3.2][lvl()] * (1 - round * (easygoing() ? 0 : .012))) / pace() + (c.still ? .3 : 0) + (c.reps > 2 || c.spin ? .9 : 0) - (c.trap ? .8 : 0);
  for (const p of players) { p.done = p.out = false; p.fill = 0; p.flaps = 0; p.wing = 0; p.reps = 0; p.isOn = false; p.turned = 0; p.angle = null; p.place = 0; p.clapSeen = undefined; p.from = { ...reach(p) }; } speak(c.say.replace('NOT', 'not')); sfx.go();
}
function win(p) {
  p.done = true; mark(p, true); order++; const c0 = now_, race = players.length > 1 && !c0.still && !c0.trap; p.place = race ? order : 0; if (order === 1 && race) p.firsts++;
  const base = race ? [5, 3, 2, 1, 1][order - 1] : c0.still || c0.trap ? 2 : t < len * .4 ? 3 : 2; p.wins++; p.chain++; p.best = Math.max(p.best, p.chain); const bonus = p.chain % 5 === 0 ? 5 : 0; let pts = base * worth() + bonus; const top = lead();
  if (twist === 'steal' && race && order === 1) { const from = top && top !== p ? top : [...players].filter(q => q !== p).sort((a, b) => b.score - a.score)[0], n = Math.min(5, from.score); from.score -= n; pts += n; const f = reach(from); if (n) pop(f.x, f.y - f.sw * 1.1, '-' + n + '!', '#ff9aa5', 70); }
  p.score += pts; const c = reach(p); splash(c.x, c.y, COLORS[p.i], order === 1 ? 24 : 12, 1.2); bonus || order === 1 && race ? sfx.combo(p.chain) : sfx.pass(); pop(c.x, c.y - c.sw * 1.6, (bonus ? p.chain + ' in a row! +' : race ? ['1st! +', '2nd +', '3rd +', '4th +', '5th +'][order - 1] : pick(['Yes! +', 'Nice! +', 'Got it! +'])) + pts, order === 1 ? '#ffe45c' : COLORS[p.i], (order === 1 ? 92 : 68) * (many() ? .75 : 1));
  const l = lead(); if (l && l !== leader && players.length > 1) { leader = l; if (round > 2) { say2(nameOf(l) + ' takes the lead!', 1800); sfx.gold(); } }
}
GAMES.push({
  id: 'quick', peekSay: () => now_ && now_.say, title: 'Quick Fire', line: 'Do what it says, fast!', tip: () => players.length > 1 ? 'First one done gets the most points!' : 'It gets quicker and quicker', bg: ['#b45309', '#c9640f'], tint: '#3a1a0355', stars: [[24, 48, 78], [30, 60, 98], [34, 70, 115]], needsBody: true,
  begin() { last = null; round = 0; rest = .1; now_ = null; seen = []; leader = null; twist = ''; for (const p of players) p.wins = p.firsts = 0; },
  update(dt) {
    if (!now_) { rest -= dt; if (rest <= 0 && timeLeft > 1.6) next(); return; }
    t += dt; const c = now_;
    for (const p of players) {
      if (p.done || p.out || !p.vb || !joint(p, 0)) continue; const [l, r] = both(p), n = reach(p);
      if (c.still) { if (t > .9 && (p.energy || 0) > [1.7, 1.2, .9][lvl()]) { p.out = true; pop(n.x, n.y - n.sw * 1.5, 'You moved!', '#ff9aa5', 70); } }
      else if (c.trap) { if (t > .35 && (c.bad ? c.bad(p) : D(l, r) < n.sw * .5)) { p.out = true; pop(n.x, n.y - n.sw * 1.5, 'Tricked you!', '#ff9aa5', 80); } }
      else if (c.flap) { const h = wr(p).reduce((a, w) => a + w.y, 0) / wr(p).length, side = h < n.y - n.sw * .3 ? 1 : h > n.y + n.sw * .3 ? -1 : 0; if (side && side !== p.wing) { p.wing = side; p.flaps++; } p.fill = p.flaps / 4; if (p.flaps >= 4) win(p); }
      else if (c.reps) { if (!p.isOn && c.on(p)) { p.isOn = true; p.reps++; sfx.pad(p.reps); } else if (p.isOn && c.off(p)) p.isOn = false; p.fill = p.reps / c.reps; if (p.reps >= c.reps) win(p); }
      else if (c.spin) { const k = save.way === 2 ? 0 : 1, w = [l, r][k], sh = joint(p, 11 + k); if (Math.hypot(w.x - sh.x, w.y - sh.y) > n.sw * .45) { const a = Math.atan2(w.y - sh.y, w.x - sh.x); if (p.angle !== null) { let d = a - p.angle; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; p.turned += clamp(d, -1.2, 1.2); } p.angle = a; } p.fill = Math.abs(p.turned) / (TAU * c.spin); if (p.fill >= 1) win(p); }
      else if (c.add) { p.fill += c.add(p) * dt; if (p.fill >= 1) win(p); }
      else if (t > .25 && c.test(p, p.from)) { p.fill += dt / (c.slow || .12); if (p.fill >= 1) win(p); } else p.fill = 0;
    }
    if (t >= len || players.every(p => p.done || p.out)) {
      for (const p of players) if (!p.done) { if ((c.still || c.trap) && !p.out) win(p); else { mark(p, false); p.chain = 0; if (!p.out) { const n = reach(p); pop(n.x, n.y - n.sw * 1.5, pick(['Nice try!', 'Almost!', 'Next one!']), '#ffe45c', 70); } } }
      if (players.every(p => !p.done)) sfx.miss(); slowBy = clamp(slowBy * (players.some(p => !p.done) ? 1.13 : t < len * .45 ? .95 : 1), 1, 1.8); now_ = null; rest = .55 * slowBy + (easygoing() ? .6 : 0); // too hard? The next one is slower
    }
  },
  draw(T) {
    if (!now_) return; const c = now_, k = clamp(1 - t / len, 0, 1), z = 1 + clamp(.25 - Math.abs(t), 0, .25) * 2; fit(c.say, 205, 118 * z, c.trap ? '#ff9aa5' : '#fff');
    g.fillStyle = INK; g.beginPath(); g.roundRect(W / 2 - 310, 278, 620, 34, 17); g.fill(); g.fillStyle = k < .3 ? '#ff5a66' : '#ffd21f'; g.beginPath(); g.roundRect(W / 2 - 304, 284, Math.max(22, 608 * k), 22, 11); g.fill();
    if (twist || rush()) fit(twist === 'steal' ? 'Steal round! 1st place takes points' : rush() ? 'Final rush! Double points' : 'Double points!', many() ? 352 : 350, 52, '#ffe45c');
    if (players.length > 1) for (const p of players) { const q = reach(p), w0 = Math.min(200, W / players.length - 50), y0 = clamp(q.y + q.sw * 1.9, 560, 900); if (p.done) text(p.place ? ['1st', '2nd', '3rd', '4th', '5th'][p.place - 1] : 'Safe', q.x, y0, 54, p.place === 1 ? '#ffe45c' : COLORS[p.i]); else if (!p.out) gauge(clamp(q.x - w0 / 2, 20, W - w0 - 20), y0, w0, p.fill || 0, COLORS[p.i], 24); }
    const boss = players.length > 1 && lead(); if (boss && boss.vb && !away(boss)) { const h = joint(boss, 0); if (h) { const k = reach(boss).sw / 100, y1 = h.y - reach(boss).sw * .85 + Math.sin(T / 250) * 5; g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of [[-46, 18], [-52, -30], [-24, -6], [0, -40], [24, -6], [52, -30], [46, 18]]) g.lineTo(h.x + a * k, y1 + b * k); g.closePath(); g.stroke(); g.fill(); } }
    // show the move, so nobody needs to read
    const x = many() ? W / 2 : players.length > 1 ? W / 2 : 190, y = many() ? 790 : players.length > 1 ? 480 : 560, d = c.demo(t); g.globalAlpha = .92; if (P3.ready) P3.add(madePose(x, y - 10, many() ? 40 : 66, ...d), LOOKS[16], '#4fae2f', {}); else { circle(x, y + 55, 165, INK + 'b0'); g.save(); g.beginPath(); g.arc(x, y + 55, 165, 0, TAU); g.clip(); drawFigure(madePose(x, y + (d[2] < 0 ? 25 : -5), 62, ...d), LOOKS[7], '#7be04a', T); g.restore(); } if (c.trap) { g.strokeStyle = '#ff3340'; g.lineWidth = 18; g.beginPath(); g.moveTo(x - 110, y - 55); g.lineTo(x + 110, y + 165); g.stroke(); } if (!P3.ready) ring(x, y + 55, 165, '#fff', 8); g.globalAlpha = 1;
  },
  summary: p => p.wins + ' of ' + round + ' done, ' + (players.length > 1 ? p.firsts + ' first places' : 'best streak ' + p.best),
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 90, '#ffd21f'); g.save(); g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.clip(); if (photos) showPhoto(photos.quick, T / 1100); else drawFigure(madePose(0, -8, 38, ...LIST[[0, 2, 11, 6][Math.floor(T / 1100) % 4]].demo(T / 1000 % 1.1)), LOOKS[7], '#e0457b', T); g.restore(); ring(0, 0, 90, '#fff', 8); g.restore(); },
  asks: () => LIST.filter(fits).map(c => c.say), list: LIST, force: s => { now_ = null; last = null; const c = LIST.find(c => c.say === s); const keepFits = LIST.slice(); LIST.length = 0; LIST.push(c); seen = []; round = 5; next(); LIST.length = 0; LIST.push(...keepFits); twist = ''; len = 5; },
  peek: () => now_ && { c: now_, t },
});
}
