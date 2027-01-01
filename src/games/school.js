// The Schoolhouse, made for children of about four: everything is spoken, targets are big, a wrong answer only wiggles,
// and every question ends with the right answer
const munchie = (x, y, k, open = 0, glad = 0) => { g.save(); g.translate(x, y); g.scale(k, k); const pic = SPR.munch; if (pic) stamp(pic); else { for (let i = 0; i < 20; i++) { const a = i * TAU / 20; circle(Math.cos(a) * 74, Math.sin(a) * 70, 19, i % 2 ? '#7c5cff' : '#9479ff'); } circle(0, 0, 76, '#7c5cff'); } for (const s of [-1, 1]) { if (!pic) { g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 34, -70); g.lineTo(s * 58, -116); g.lineTo(s * 62, -56); g.closePath(); g.fill(); g.stroke(); circle(s * 27, -24, 24, '#fff'); } if (glad > .3) { g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(s * 27, -16, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { circle(s * 27, -20, 12, INK); circle(s * 27 - 4, -25, 4, '#fff'); } } g.fillStyle = '#5a1230'; g.beginPath(); g.ellipse(0, 28, 34, 10 + open * 20, 0, 0, TAU); g.fill(); if (open > .25) { g.save(); g.clip(); circle(0, 28 + 8 + open * 22, 20, '#ff7d9c'); g.restore(); } g.restore(); };
const cookieAt = (x, y, r) => { if (SPR.cookie) { g.save(); g.translate(x, y); stamp(SPR.cookie, r / 100); g.restore(); return; } circle(x, y, r, '#c98a4b'); ring(x, y, r, '#8a5524', r * .12); for (const [a, b] of [[-.4, -.3], [.35, -.45], [.05, .05], [-.45, .35], [.45, .3], [0, .6]]) circle(x + a * r, y + b * r, r * .15, '#4a2510'); };
const COUNT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
// ---- Choosing between big bubbles, shared by the letter and number games ----
const Bubbles = {
  deal(p, list, right) {
    const small = many(), r = small ? 58 : 92, set = small ? [[-1.5, -.9], [1.5, -.9], [0, -2.2]] : [[-1.8, .3], [1.8, .3], [Math.random() < .5 ? -1.9 : 1.9, -1.3]]; const at = list.map((v, i) => { const [x, y] = spot(p, ...set[i], r + 14); return { v, x, y: clamp(y, i === 2 ? 320 : 380, 800), r }; });
    if (at[2]) for (const b of at.slice(0, 2)) for (let k = 0; k < 30 && Math.hypot(b.x - at[2].x, b.y - at[2].y) < r * 2.15; k++) b.y += 8; p.ask = { list: at, right, t: 0, idle: 0, won: false };
  },
  tend(p, dt, yes, no) {
    const q = p.ask; if (!q) return; q.t += dt; q.idle += dt; for (const b of q.list) { b.wob = Math.max(0, (b.wob || 0) - dt * 2); if (q.won || b.out || q.t < .7) continue; const on = p.hands.some((h, i) => fresh(h) && !armOff(i) && Math.hypot((h.rx ?? h.x) - b.x, (h.ry ?? h.y) - b.y) < b.r + 26 * aid(p)); b.on = clamp((b.on || 0) + (on ? dt / .32 : -dt * 3), 0, 1); if (b.on < 1) continue; q.idle = 0; if (b.v === q.right) { q.won = true; b.big = 1; mark(p, true); splash(b.x, b.y, COLORS[p.i], 24, 1.3); sfx.gold(); yes(p, b); } else { b.out = true; b.wob = 1; b.on = 0; sfx.pad(0); no(p, b); } }
  },
  draw(p, T, face, col = COLORS[p.i]) {
    const q = p.ask; if (!q) return; for (const b of q.list) { if (q.won && b.v !== q.right) continue; const k = Math.min(1, q.t * 3) * (1 + (b.big ? .22 : 0) + (q.idle > 12 && b.v === q.right ? Math.sin(T / 140) * .1 : 0)), x = b.x + Math.sin(T / 26) * b.wob * 16, y = b.y + Math.sin(T / 600 + b.x) * 7; g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = b.out && !b.wob ? .22 : 1; circle(0, 0, b.r, INK + '60'); circle(0, 0, b.r - 5, b.big ? '#7be04a' : '#fff'); shine(0, 0, b.r - 5); ring(0, 0, b.r - 5, col, 11); if (b.on) { g.strokeStyle = '#7be04a'; g.lineWidth = 15; g.beginPath(); g.arc(0, 0, b.r + 10, -TAU / 4, -TAU / 4 + TAU * b.on); g.stroke(); } face(b.v, b.r); g.restore(); }
  },
};
const plain = (s, size, col = INK) => { g.font = size + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, size * .04); };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', WORDS = { A: 'alien', B: 'bear', C: 'cookie', D: 'duck', E: 'elephant', F: 'fox', G: 'guitar', H: 'hat', I: 'ice cream', J: 'jump', K: 'kitty', L: 'lion', M: 'monkey', N: 'nose', O: 'octopus', P: 'penguin', Q: 'queen', R: 'robot', S: 'shark', T: 'tiger', U: 'unicorn', V: 'violin', W: 'wave', X: 'x-ray', Y: 'yo-yo', Z: 'zebra' };
const PICS = { A: 'Alien', B: 'Bear', D: 'Duck', E: 'Elephant', F: 'Fox', K: 'Kitty', M: 'Monkey', P: 'Penguin', R: 'Robot', S: 'Shark', T: 'Tiger', U: 'Unicorn' }, picOf = l => { const i = LOOKS.findIndex(q => q.name === PICS[l]); return i < 0 ? null : faceOf(i); };
const ALIKE = ['BDPRQ', 'MNWVU', 'OQCGD', 'ILJT', 'EF', 'UVY', 'KXY', 'SZ', 'AVH'], alike = (a, b) => ALIKE.some(s => s.includes(a) && s.includes(b)), names1 = () => players.map(p => save.names[p.i]).filter(Boolean);
const card = (y, w, h, col) => { g.fillStyle = '#2a1458d0'; g.beginPath(); g.roundRect(W / 2 - w / 2, y, w, h, 44); g.fill(); };
const kidsGame = { noScore: true, noParty: true, kids: true, seconds: 120, tint: '#1a3b2c66' };
// ---- Letter Hunt ----
{
let want, past, over, idle, n;
function next() {
  const own = names1().join(''), pool = [...(own && Math.random() < .5 ? own : lvl() === 2 ? Object.keys(PICS).join('') : ABC)].filter(l => !past.includes(l)); want = pick(pool.length ? pool : [...ABC]); past = [want, ...past].slice(0, 7); over = 0; idle = 0; n++; const others = [...ABC].filter(l => l !== want && (lvl() === 2 || !alike(l, want)) && (lvl() < 2 || !PICS[want] || l !== want));
  for (const p of players) { const wrong = others.map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).slice(0, lvl() === 0 || many() ? 1 : 2).map(q => q[1]), list = [want, ...wrong].map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map(q => q[1]); Bubbles.deal(p, list, want); } ask();
}
const riddle = () => lvl() === 2 && PICS[want], ask = () => speak(riddle() ? `What does ${WORDS[want]} start with?` : `Find the letter ${want}!`);
GAMES.push({
  id: 'abc', title: 'Letter Hunt', line: 'Touch the letter you hear', tip: () => 'Take your time. Every letter gets found', bg: ['#1c7a45', '#23925a'], stars: [[4, 8, 12], [5, 10, 15], [5, 10, 15]], ...kidsGame,
  begin() { past = []; n = 0; for (const p of players) { p.ask = null; p.found = []; } next(); },
  update(dt) {
    if (over) { over -= dt; if (over <= 0) { next(); return; } } idle += dt; if (idle > 9) { idle = 0; ask(); }
    for (const p of players) Bubbles.tend(p, dt, (p, b) => { p.score++; p.found.push(want); idle = 0; speak(`${want}! ${want} is for ${WORDS[want]}!`); pop(b.x, b.y - 130, pick(['Yes!', 'You found it!', 'Hooray!']), '#7be04a', 80); }, (p, b) => { idle = 3; speak(`That is ${b.v}. Find ${want}!`); });
    const left = players.filter(p => p.ask && !p.ask.won && !away(p)).length; if (!over && left < players.length) over = left ? 9 : 2.6; else if (over > 2.6 && !left) over = 2.6;
  },
  draw(T) { const f = picOf(want), done = players.every(p => p.ask?.won); if (riddle() && !done && f) { card(24, 300, 250, '#7be04a'); g.drawImage(f, W / 2 - 125, 34, 250, 250 * f.h / f.w); } else { const pic = f && done, w = pic ? 420 : 240; card(24, w, 230, '#7be04a'); text(want, W / 2 - (pic ? 100 : 0), 146, 200, '#ffe45c'); if (pic) g.drawImage(f, W / 2 - 10, 50, 205, 205 * f.h / f.w); } if (done) fit(`${want} is for ${WORDS[want]}`, 935, 70, '#ffe45c'); for (const p of players) Bubbles.draw(p, T, (v, r) => plain(lvl() === 1 ? v.toLowerCase() : v, r * 1.3)); },
  summary: p => p.found?.length ? 'Found ' + p.found.slice(-10).join(' ') : 'Letters all around!',
  icon(x, y, k, T) { circle(x - 34 * k, y + 14 * k, 54 * k, '#fff'); circle(x + 44 * k, y - 16 * k, 46 * k, '#ffe45c'); text('A', x - 34 * k, y + 16 * k, 74 * k, '#ff6fae'); text('b', x + 44 * k, y - 16 * k, 62 * k, '#35a6ff'); },
  peek: () => ({ want, players: players.map(p => p.ask) }),
});
}
// ---- Sky Writing: follow the star along a big letter ----
{
const curve = P => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8; out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } out.push(P[P.length - 1]); return out; };
const O = '~.45,0 .1,.18 0,.5 .1,.82 .45,1 .8,.82 .9,.5 .8,.18 .45,0', G = { // strokes in the order schools teach them. ~ marks a curve
  A: '.45,0 0,1|.45,0 .9,1|.17,.64 .73,.64', B: '0,0 0,1|~0,0 .45,.02 .66,.24 .45,.47 0,.5|~0,.5 .52,.52 .76,.75 .52,.98 0,1', C: '~.88,.2 .55,0 .14,.2 0,.5 .14,.8 .55,1 .88,.8', D: '0,0 0,1|~0,0 .45,.04 .8,.28 .8,.72 .45,.96 0,1', E: '0,0 0,1|0,0 .68,0|0,.5 .56,.5|0,1 .7,1', F: '0,0 0,1|0,0 .68,0|0,.5 .56,.5', G: '~.88,.2 .55,0 .14,.2 0,.5 .14,.8 .55,1 .86,.84 .9,.56|.9,.56 .52,.56', H: '0,0 0,1|.8,0 .8,1|0,.5 .8,.5', I: '.3,0 .3,1', J: '~.62,0 .62,.4 .6,.78 .34,1 .06,.8', K: '0,0 0,1|.72,0 0,.55|.2,.42 .76,1', L: '0,0 0,1|0,1 .68,1', M: '0,1 0,0|0,0 .5,.7|.5,.7 1,0|1,0 1,1', N: '0,1 0,0|0,0 .8,1|.8,1 .8,0', O, P: '0,0 0,1|~0,0 .5,.02 .72,.27 .5,.53 0,.56', Q: O + '|.56,.7 .94,1.04', R: '0,0 0,1|~0,0 .5,.02 .72,.27 .5,.53 0,.56|.3,.56 .76,1', S: '~.76,.16 .42,0 .08,.18 .2,.42 .6,.56 .78,.8 .4,1 .02,.84', T: '0,0 .86,0|.43,0 .43,1', U: '~0,0 0,.35 .04,.76 .4,1 .76,.76 .8,.35 .8,0', V: '0,0 .43,1|.43,1 .86,0', W: '0,0 .26,1|.26,1 .52,.3|.52,.3 .78,1|.78,1 1.04,0', X: '0,0 .8,1|.8,0 0,1', Y: '0,0 .42,.5|.84,0 .42,.5|.42,.5 .42,1', Z: '0,0 .8,0|.8,0 0,1|0,1 .8,1',
};
const EASY = 'LTIHEFOCVXUADPJBNZKMRSGYQW';
const strokes = l => G[l].split('|').map(s => { const P = s.replace('~', '').split(' ').map(q => q.split(',').map(Number)); return s[0] === '~' ? curve(P) : P; });
function deal(p) {
  const word = p.word, l = word[p.nth], c = reach(p), room = W / players.length * .72, z = Math.min(clamp(c.sw * 2.3, 250, 470), room), S = strokes(l), xs = S.flat().map(q => q[0]), wide = Math.max(...xs) + Math.min(...xs); const x0 = clamp(many() ? c.x : c.x, z * .5 + 40, W - z * .5 - 40) - wide * z / 2, y0 = clamp(c.y - c.sw * 1.45, 290, 890 - z);
  p.sky = { l, z, s: 0, k: 0, t: 0, idle: 0, won: 0, S: S.map(P => { const all = []; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const n = Math.max(3, Math.round(L * 7)); let i = 1, a = 0; for (let k = 0; k <= n; k++) { const at = L * k / n; while (i < P.length - 1 && a + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < at) { a += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i++; } const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1, f = clamp((at - a) / d, 0, 1); all.push([x0 + lerp(P[i - 1][0], P[i][0], f) * z, y0 + lerp(P[i - 1][1], P[i][1], f) * z]); } return all; }) };
}
const say = p => (players.length > 1 ? nameOf(p) + ', ' : '') + (p.word.length > 1 && save.names[p.i] ? `${p.sky.l}` : `Draw the letter ${p.sky.l}`) + '. Follow the star!';
const step = p => { p.nth++; if (p.nth >= p.word.length) { p.nth = 0; p.word = EASY.slice(p.nextUp, p.nextUp + 1) || 'O'; p.nextUp = (p.nextUp + 1) % 26; if (save.names[p.i] && p.nextUp % 6 === 5) p.word = save.names[p.i]; } deal(p); };
GAMES.push({
  id: 'trace', title: 'Sky Writing', line: 'Draw big letters in the air', tip: () => names1().length ? 'We start with your name!' : 'Follow the star with one hand', bg: ['#1d4ed8', '#2a5fe8'], stars: [[2, 5, 9], [3, 7, 12], [4, 9, 15]], ...kidsGame,
  begin() { players.forEach((p, i) => { p.word = save.names[p.i] || EASY[i]; p.nextUp = i + 1; p.nth = 0; p.drawn = ''; deal(p); }); speak(say(players[0])); },
  update(dt) {
    for (const p of players) {
      const q = p.sky; q.t += dt; if (q.won) { q.won += dt; if (q.won > 2) { step(p); if (hush(1200)) speak(say(p)); } continue; } q.idle += dt; const path = q.S[q.s], R = (many() ? 40 : 56) * aid(p) * (1 + Math.min(1, q.idle / 10)); let moved = false; // the star gets easier to reach the longer it waits
      for (const [i, h] of p.hands.entries()) if (fresh(h) && !armOff(i)) for (let jump = 0; jump < 6; jump++) { let hit = -1; for (let k = q.k; k < Math.min(path.length, q.k + (q.k ? 3 : 1)); k++) if (Math.hypot((h.rx ?? h.x) - path[k][0], (h.ry ?? h.y) - path[k][1]) < R) hit = k; if (hit < 0) break; q.k = hit + 1; moved = true; if (q.k >= path.length) break; }
      if (moved) { q.idle = 0; sfx.pad(q.k % 8); const e = path[Math.min(q.k, path.length) - 1]; splash(e[0], e[1], '#ffe45c', 3, .5); }
      if (q.k >= path.length) { q.s++; q.k = 0; if (q.s >= q.S.length) { q.won = .01; p.score++; p.drawn += q.l; mark(p, true); sfx.gold(); splash(q.S[0][0][0], q.S[0][0][1], COLORS[p.i], 36, 1.6); const whole = p.nth === p.word.length - 1 && p.word.length > 1; speak(whole ? `${q.l}! That spells ${nice(p.word)}!` : p.word.length > 1 ? `${q.l}!` : `${q.l}! ${q.l} is for ${WORDS[q.l]}!`); if (whole) confettiRain(); } }
      else if (q.idle > 11) { q.idle = 5; if (hush()) speak('Put your hand on the star!'); }
    }
  },
  draw(T) {
    for (const p of players) { const q = p.sky; if (!q) continue; const w = q.z * .15, line = (P, c, k) => { if (P.length < 2) return; g.strokeStyle = c; g.lineWidth = k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }; for (const P of q.S) line(P, INK + 'a0', w + 16); for (const P of q.S) line(P, '#ffffff', w); q.S.forEach((P, i) => { if (i < q.s || q.won) line(P, q.won ? `hsl(${T / 6 % 360},90%,62%)` : COLORS[p.i], w); else if (i === q.s && q.k > 1) line(P.slice(0, q.k), COLORS[p.i], w); });
      if (!q.won) { const P = q.S[q.s]; for (let k = q.k; k < P.length; k++) circle(P[k][0], P[k][1], 7, '#9aa6c4'); const e = P[q.k] || P[0], f = P[Math.min(P.length - 1, q.k + 2)]; g.save(); g.translate(...f); g.rotate(Math.atan2(f[1] - e[1], f[0] - e[0])); g.fillStyle = '#ff6a2a'; g.beginPath(); g.moveTo(20, 0); g.lineTo(-10, -16); g.lineTo(-10, 16); g.fill(); g.restore(); star(e[0], e[1], 34 + Math.sin(T / 150) * 6 + Math.min(16, q.idle * 2), '#ffd21f'); }
      if (p.word.length > 1) { const n = p.word.length, cx = clamp(reach(p).x, W / players.length * .3, W - W / players.length * .3), gap = Math.min(64, W / players.length * .8 / n); [...p.word].forEach((l, i) => text(l, cx + (i - (n - 1) / 2) * gap, 210, i === p.nth ? 78 : 58, i < p.nth || i === p.nth && q.won ? '#7be04a' : i === p.nth ? '#ffe45c' : '#ffffff80')); } else if (q.won) { const f = picOf(q.l); if (f) g.drawImage(f, reach(p).x - 100, 60, 200, 200 * f.h / f.w); } }
  },
  summary: p => p.drawn ? 'Drew ' + p.drawn.slice(-10).split('').join(' ') : 'Follow the star next time',
  icon(x, y, k, T) { g.save(); g.translate(x - 42 * k, y - 62 * k); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#fff', 24], ['#ffd21f', 12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const P of strokes('S')) P.forEach(([a, b]) => g.lineTo(a * 110, b * 124)); g.stroke(); } const P = strokes('S')[0], e = P[Math.floor(T / 60) % P.length]; star(e[0] * 110, e[1] * 124, 24, '#ff6fae'); g.restore(); },
  peek: () => players.map(p => p.sky && { l: p.sky.l, won: p.sky.won, next: p.sky.S[Math.min(p.sky.s, p.sky.S.length - 1)][p.sky.k] }),
});
}
// ---- Count with Munch ----
{
let kind, goal, a, b, eaten, food, t, idle, count, countT, turn, chomp, glad, told, was;
const top = () => [5, 8, 10][lvl()], MX = () => W / 2, MY = 176;
const line = () => kind === 'feed' ? `Munch wants ${COUNT[goal].toLowerCase()} ${goal === 1 ? 'cookie' : 'cookies'}!` : kind === 'many' ? 'How many cookies?' : kind === 'add' ? `${COUNT[a]} and ${COUNT[b].toLowerCase()} more. How many?` : `${COUNT[a]} cookies. Munch eats ${COUNT[b].toLowerCase()}. How many are left?`;
function next() {
  turn++; kind = turn % 2 ? 'feed' : lvl() === 0 || turn % 4 === 2 ? 'many' : lvl() === 2 && Math.random() < .5 ? 'less' : 'add'; const m = top(); t = idle = eaten = count = countT = 0; told = false; food = [];
  do { if (kind === 'add') { a = 1 + Math.floor(Math.random() * (m / 2)); b = 1 + Math.floor(Math.random() * (m / 2)); goal = a + b; } else if (kind === 'less') { a = 3 + Math.floor(Math.random() * (m - 2)); b = 1 + Math.floor(Math.random() * Math.min(4, a - 1)); goal = a - b; } else goal = turn === 1 ? 2 : 1 + Math.floor(Math.random() * m); } while (goal === was); was = goal;
  for (const p of players) { p.ask = null; if (kind === 'feed') grow(p, many() ? 2 : Math.ceil(goal / players.length) < 3 ? 3 : 4); else { const o = [goal]; while (o.length < (lvl() === 0 || many() ? 2 : 3)) { const v = goal + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2)); if (v > 0 && v < 11 && !o.includes(v)) o.push(v); } Bubbles.deal(p, o.sort(() => Math.random() - .5), goal); } }
  speak(line());
}
const SPOTS = [[-1.5, -.7], [1.5, -.7], [-1.35, .25], [1.35, .25]];
function grow(p, n) { for (let i = 0; i < n; i++) { const [x, y] = spot(p, ...SPOTS[i], 80); food.push({ p, x, y: clamp(y, 370, 880), i, r: many() ? 44 : 62, age: -i * .12, fly: 0 }); } }
function won(p, last) { told = true; t = 0; idle = 0; glad = 1; for (const q of last ? players : [p]) q.score++; }
GAMES.push({
  id: 'count', title: 'Cookie Count', line: 'Feed Munch and count the cookies', tip: () => players.length > 1 ? 'Everyone feeds him together' : 'Grab cookies with your hands', bg: ['#a84a12', '#bd5a1c'], team: true, stars: [[3, 6, 10], [4, 8, 13], [4, 8, 13]], ...kidsGame,
  begin() { turn = 0; was = 0; chomp = glad = 0; for (const p of players) p.fed = 0; next(); },
  update(dt) {
    t += dt; chomp = Math.max(0, chomp - dt * 3); glad = Math.max(0, glad - dt * .7); idle += dt; for (const f of food) f.age += dt;
    if (told) { // count it out loud together, one at a time, before moving on
      if (kind === 'feed') { if (t > 2.4) next(); return; } countT += dt; if (t > 1.1 && count < goal && countT > .62) { countT = 0; count++; sfx.pad(count); speak(COUNT[count]); } if (count >= goal && countT > 1.6) next(); return;
    }
    if (idle > 9) { idle = 0; speak(kind === 'feed' && eaten ? `${COUNT[eaten]} so far. ${COUNT[goal - eaten]} more!` : line()); }
    if (kind === 'feed') {
      for (const f of food) { if (f.fly) { f.fly += dt * 2.2; if (f.fly >= 1) { f.gone = true; eaten++; chomp = 1; sfx.pad(eaten + 1); splash(MX(), MY + 20, '#c98a4b', 10, .7); if (eaten >= goal) { won(null, true); sfx.gold(); speak(`${COUNT[goal]}! Yum, thank you!`); splash(MX(), MY, '#ffe45c', 30, 1.4); } else speak(COUNT[eaten]); } continue; }
        if (f.age < .5 || eaten + food.filter(q => q.fly && !q.gone).length >= goal || food.some(q => q.fly && q.fly < .75 && !q.gone)) continue; /* one at a time, so each number is heard */ if (f.p.hands.some((h, i) => fresh(h) && !armOff(i) && Math.hypot((h.rx ?? h.x) - f.x, (h.ry ?? h.y) - f.y) < f.r + 22 * aid(f.p))) { f.fly = .01; idle = 0; mark(f.p, true); f.p.fed = (f.p.fed || 0) + 1; sfx.hover(); } }
      const empty = food.filter(f => f.gone); food = food.filter(f => !f.gone); if (!told) for (const f of empty) food.push({ ...f, gone: false, fly: 0, age: -.5 });
    } else for (const p of players) Bubbles.tend(p, dt, p => { if (told) return; won(p, true); speak(`${COUNT[goal]}! Let's count!`); pop(MX(), 420, COUNT[goal] + '!', '#7be04a', 110); for (const q of players) if (q.ask) q.ask.won = true; }, (p, q) => { idle = 4; speak(`That is ${COUNT[q.v].toLowerCase()}. Try again!`); });
  },
  draw(T) {
    if (kind === 'feed') { munchie(MX(), MY, 1.15, Math.max(chomp, food.some(f => f.fly > .5) ? 1 : .2 + Math.abs(Math.sin(T / 420)) * .2), glad); const bx = MX() + 250; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx - 110, 60, 220, 220, 40); g.fill(); g.beginPath(); g.moveTo(bx - 106, 150); g.lineTo(bx - 148, 176); g.lineTo(bx - 106, 200); g.fill(); g.save(); g.translate(bx, 168); plain(goal, 190, '#a84a12'); g.restore(); const n = goal, gap = Math.min(66, 560 / n); for (let i = 0; i < n; i++) { const x = MX() - 210 - (n - 1 - i) % 5 * 62, y = 110 + Math.floor((n - 1 - i) / 5) * 70; if (i < eaten) cookieAt(x, y, 27); else ring(x, y, 26, '#ffffff90', 5); } }
    else { const n = kind === 'less' ? a : goal, per = kind === 'add' ? 99 : 5, rows = Math.ceil(n / 5), r = n > 5 ? 44 : 54, cw = kind === 'add' ? 0 : Math.min(n, 5) * r * 2.25; if (kind === 'add') { const w = n => Math.min(n, 3) * 88, all = w(a) + w(b) + 120; card(36, all + 90, 270, '#ffd21f'); let x0 = W / 2 - all / 2, c = 0; [a, b].forEach((m, s) => { for (let i = 0; i < m; i++) { const rw = Math.ceil(m / 3), x = x0 + 44 + i % 3 * 88, y = 171 + (Math.floor(i / 3) - (rw - 1) / 2) * 84; c++; cookieAt(x, y - (told && c === count ? 20 : 0), told && c <= count ? 42 : 37); if (told && c <= count) { g.save(); g.translate(x, y - (c === count ? 20 : 0)); text(c, 0, 0, 46, '#fff'); g.restore(); } } x0 += w(m); if (!s) { text('+', x0 + 60, 171, 110, '#fff'); x0 += 120; } }); }
      else { card(36, cw + 90, rows * r * 2.25 + 50, '#ffd21f'); let c = 0; for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), x = W / 2 + (i % 5 - (inRow - 1) / 2) * r * 2.25, y = 61 + r * 1.12 + row * r * 2.25, bit = kind === 'less' && i >= a - b; if (bit) { g.globalAlpha = .25; cookieAt(x, y, r * .85); g.globalAlpha = 1; text('x', x, y, 60, '#ff7a85'); continue; } c++; cookieAt(x, y - (told && c === count ? 18 : 0), r); if (told && c <= count) text(c, x, y - (c === count ? 18 : 0), 54, '#fff'); } }
      for (const p of players) Bubbles.draw(p, T, (v, r) => plain(v, r * 1.3)); }
    for (const f of food) { if (f.age < 0) continue; const k = f.fly, x = lerp(f.x, MX(), k * k), y = lerp(f.y, MY + 24, k * k) - Math.sin(k * Math.PI) * 60 + Math.sin(T / 500 + f.i * 2) * 8 * (1 - k), r = f.r * Math.min(1, f.age * 4) * (1 - k * .5); if (told && !k) continue; ring(x, y, r + 8, COLORS[f.p.i], 7); cookieAt(x, y, r); }
    if (kind === 'feed' && told) fit(COUNT[goal] + '!', 400, 110, '#7be04a');
  },
  summary: p => (p.fed || 0) + ' cookies for Munch',
  icon(x, y, k, T) { munchie(x - 18 * k, y + 10 * k, .82 * k, Math.abs(Math.sin(T / 300)), 0); text(1 + Math.floor(T / 900) % 5, x + 72 * k, y - 38 * k, 92 * k, '#ffe45c'); cookieAt(x + 70 * k, y + 44 * k, 28 * k); },
  peek: () => ({ kind, goal, eaten, told, food, asks: players.map(p => p.ask) }),
});
}
