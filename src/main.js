// ---- Screens: hub, setup, join, play, over ----
// The TV version has no camera picture, so it draws cartoon players instead (see link/tv.js)
let cartoon = false, drawPeople = () => {}, linkTip = () => '', soundTip = () => '';
let state = 'home', stateT = 0, game = null, tiles = [], timeLeft = 0, paused = false, lost = false, lastCount = 0, wantPlayers = 1, result = null, party = null, focus = -1, uiT = 0, switchT = 0, behind = [], lostT = 0, session = 0;
const held = () => paused || lost, away = p => !useMouse && now() - p.seen > 1500;
// One or two players: wait for everyone. In a group someone is always walking past, so keep going until half have left
const missing = () => { const n = players.filter(away).length; return state === 'play' && many() ? n > players.length / 2 : n > 0; };
// While someone is out of view, look for one more person than usual, in case an onlooker has taken their place
const wantNow = () => wantPlayers > 2 && state === 'play' && players.some(away) ? wantPlayers + 1 : wantPlayers;
const blocked = q => q.needsBody && useMouse ? 'Needs the camera' : q.needs3D && !(P3.ready && World.ready) ? (stateT < 9 ? 'Getting ready' : 'Needs a newer device') : '';
let page = 0; // which place in town is open, see town.js
const playable = () => GAMES.filter(q => !blocked(q)), here = () => useMouse ? 1 : save.people || players.filter(p => now() - p.seen < 1500).length || 1;
function set(s) { if (s !== 'play' && state !== 'home') wipeAt = now(); state = s; stateT = uiT = 0; tiles = []; focus = -1; settled = s !== 'play'; for (const p of players) for (const h of p.hands) h.trail = []; }
const crewLine = () => { const n = players.length, who = n === 1 ? '1 player' : n + ' players'; return save.people || n === MOST ? who : others.length ? who + '. To join, raise a hand!' : who + '. Friends can join by raising a hand'; };
const tile = (x, y, w, h, act, face, o = {}) => ({ x, y, w, h, act, face, hold: 0, in: false, ...o });
const label = (s, size, w, col) => () => fit(typeof s === 'string' ? s : s(), 2, size, col, 0, w - 26);
function hub() {
  tryOn = null;
  set('hub'); game = null; party = null; lostT = 0; wantPlayers = useMouse ? 1 : 2; players.length = 1; music.start('menu'); music.rate = 1; confetti = [];
  townTiles(); greet();
}
let sorted = false;
function lineUp(n) { // decide who is who, left to right
  wantPlayers = useMouse ? 1 : save.people || MOST; const first = players[0], same = players.length === n && players.every(p => p.vb && now() - p.seen < 1500); if (!same) { players = [first]; first.i = 0; for (let i = 1; i < n; i++) players.push(player(i)); } sorted = same;
  for (const p of players) Object.assign(p, { score: 0, form: .8, best: 0, chain: 0, chainT: -1e9 }); if (n > 1 && !same) players.forEach(p => { p.vb = p.joints = null; p.seen = -1e9; }); switchT = 0;
}
function addPlayer(f, quiet) { // whoever stands on the left is Yellow
  const p = player(players.length); p.vb = { x: f.x, y: f.y, sw: f.sw }; p.rawX = f.x; p.rawY = f.y; p.seen = now(); p.at = now() - 60; const spare = [0, 1, 2, 3, 4].find(i => !players.some(q => q.i === i)); p.i = spare; players.push(p); const had = players.map(q => [q, outfit(q.i)]); players.sort((a, b) => a.vb.x - b.vb.x).forEach((q, i) => { q.i = i; }); for (const [q, o] of had) putOn(q.i, o); raisedAt = 0; raiser = null; sfx.choose(); if (!quiet) speak('Player ' + players.length + ' is in!'); stateT = Math.min(stateT, 1.8);
}
const lineOf = q => typeof q.line === 'function' ? q.line() : q.line;
const J = () => game && game.coach ? 4.6 : 2.6; // how long the ready screen lasts before the countdown
// ---- Choosing a character. Everyone in view sees theirs copying them, and changes it by hand ----
let after = null, dressAt = {}, wardrobe = [];
function pickScreen(then = null) {
  set('pick'); music.start('menu'); after = then; save.picked = 1; game = null; wantPlayers = useMouse ? 1 : MOST; dressAt = {}; if (!party && players.length > 1 && players.some(away)) players = [players[0]]; players.forEach((p, i) => { if (players.length === 1) p.i = i; }); confetti = []; speak("Who's playing? Pick your character!"); pickTiles();
}
const wear = (p, l) => { save.looks[p.i] = l; remember(p); dressAt[p.i] = stateT; sfx.choose(); speak(LOOKS[l].name); const c = reach(p); splash(c.x, c.y - c.sw * .5, '#fff', 14, 1.1); };
const worn = (l, p) => players.some(q => q !== p && save.looks[q.i] === l), nextLook = (p, d) => { let k = CAST.indexOf(save.looks[p.i]); do k = (k + d + CAST.length) % CAST.length; while (worn(CAST[k], p)); return CAST[k]; };
let pickFor = 0;
function pickTiles() {
  tiles = [tile(W - 190, 90, 320, 130, () => { wardrobe = players.filter(p => p.top).map(p => ({ top: p.top.slice(), o: outfit(p.i) })); const f = after; after = null; f ? f() : hub(); }, label(() => after ? 'Play!' : 'Done', 60, 320), { col: '#1c7a45' })]; if (hatsWon()) for (const p of players) tiles.push(tile(players.length > 1 ? 0 : W - 190, 500, players.length > 1 ? 150 : 320, players.length > 1 ? 84 : 110, () => { save.hats[p.i] = ((save.hats[p.i] || 0) + 1) % (hatsWon() + 1); remember(p); dressAt[p.i] = stateT; sfx.choose(); speak(save.hats[p.i] ? HATS[save.hats[p.i]].name : 'No hat'); }, () => fit(players.length > 1 ? 'Hat' : save.hats[p.i] ? HATS[save.hats[p.i]].name : 'No hat', 2, players.length > 1 ? 38 : 44, '#fff', 0, players.length > 1 ? 130 : 296), { col: '#6d28d9', own: p, hatFor: p, slow: .9, stay: true }));
  for (const p of players) tiles.push(tile(players.length > 1 ? 0 : W - 190, 630, players.length > 1 ? 150 : 320, players.length > 1 ? 84 : 110, () => { save.help[p.i] = save.help[p.i] ? 0 : 1; remember(p); sfx.choose(); const who = players.length > 1 ? ' for ' + nameOf(p) : ''; say2(save.help[p.i] ? `Extra help${who}: bigger targets, no lost points` : `No extra help${who}`, 4000); speak('Extra help ' + (save.help[p.i] ? 'on' : 'off') + who); }, () => fit(players.length > 1 ? 'Help' + (save.help[p.i] ? ' on' : '') : 'Extra help: ' + (save.help[p.i] ? 'on' : 'off'), 2, players.length > 1 ? 38 : 44, '#fff', 0, players.length > 1 ? 130 : 296), { col: '#4a1f5c', own: p, hatFor: p, help: true, slow: .9, stay: true })); for (const p of players) tiles.push(tile(players.length > 1 ? 0 : W - 190, 370, players.length > 1 ? 150 : 320, players.length > 1 ? 74 : 110, () => writeScreen(p, () => { const f = after; pickScreen(f); }), () => fit(save.names[p.i] ? nice(save.names[p.i]) : players.length > 1 ? 'Name' : 'Write my name', 2, players.length > 1 ? 38 : 44, '#ffe45c', 0, players.length > 3 ? 100 : players.length > 1 ? 134 : 296), { col: '#0b5f8a', own: p, hatFor: p, name: true, slow: .9 })); pickFor = players.length; focus = -1;
  if (players.length === 1) { // alone there is room to show everyone at once, half on each side
    const p = players[0], half = Math.ceil(CAST.length / 2), rows = 6, bw = 136, bh = 112; CAST.forEach((l, i) => { const left = i < half, k = left ? i : i - half, c = Math.floor(k / rows), x = W / 2 + (left ? -1 : 1) * (Math.min(176, W * .12) + bw / 2 + c * (bw + 10)), y = 256 + (k % rows) * (bh + 10); tiles.push(tile(x, y, bw, bh, () => wear(p, l), () => { const f = faceOf(l); if (f) g.drawImage(f, -bw / 2 + 6, -bh / 2 + 2, bw - 12, (bw - 12) * f.h / f.w); else fit(LOOKS[l].name, -10, 34, '#fff', 0, bw - 14); fit(LOOKS[l].name, bh / 2 - 16, 23, save.looks[p.i] === l ? '#ffe45c' : '#fff', 0, bw - 12); }, { col: save.looks[p.i] === l ? '#c2410c' : '#4a1f5c', look: l, slow: 1 })); });
  } else for (const p of players) for (const d of [-1, 1]) tiles.push(tile(0, 0, 110, 130, () => wear(p, nextLook(p, d)), () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(d * 28, 0); g.lineTo(-d * 20, -36); g.lineTo(-d * 20, 36); g.fill(); }, { col: { '#ffd21f': '#a16207', '#35e0ff': '#0e7490', '#ff6fae': '#be185d', '#7be04a': '#3f8f1f', '#ff8f2e': '#c2410c' }[COLORS[p.i]], own: p, side: d, slow: .8, stay: true }));
}
function pickUpdate() {
  if (!useMouse) { if (others.length && players.length < MOST) { const f = others.find(f => !players.some(p => p.vb && Math.abs(p.vb.x - f.x) < f.sw * 1.2)); if (f) { f.since = 1; joinT = joinT || stateT; if (stateT - joinT > .7) { addPlayer(f, true); joinT = 0; } } } else joinT = 0; const gone = players.filter(p => now() - p.seen > 4000); if (gone.length && gone.length < players.length) players = players.filter(p => !gone.includes(p)); if (players.length > 1 && !players.some(away) && players.some((p, i) => i && p.vb.x < players[i - 1].vb.x - p.vb.sw * .3)) { const looks = players.map(p => outfit(p.i)); players = players.map((p, i) => [p, looks[i]]).sort((a, b) => a[0].vb.x - b[0].vb.x).map(([p, l], i) => { p.i = i; putOn(i, l); return p; }); pickFor = 0; } }
  if (players.length !== pickFor) pickTiles();
  for (const t of tiles) { if (t.hatFor) { if (players.length > 1) { const c = reach(t.own), k = players.length > 3 ? .8 : 1; t.w = 150 * k; t.x = clamp(c.x, 90, W - 90); t.h = 74; t.y = t.name ? 636 : t.help ? 720 : 804; } if (t.help) t.col = save.help[t.own.i] ? '#1c7a45' : '#4a1f5c'; } else if (t.own) { const c = reach(t.own), gap = Math.max(c.sw * 1.25, 95), k = players.length > 3 ? .8 : 1; t.x = clamp(lerp(t.x || c.x + t.side * gap, c.x + t.side * gap, .15), 60, W - 60); t.y = clamp(lerp(t.y || c.y, c.y - c.sw * .1, .15), 330, 800); t.w = 110 * k; t.h = 130 * k; } if (t.look !== undefined) t.col = save.looks[players[0].i] === t.look ? '#c2410c' : '#4a1f5c'; }
}
let joinT = 0;
function drawPick(T) {
  fit("Who's playing?", 80, 84, '#fff', W / 2 - 60, W * .56); fit(useMouse ? 'Click one' : players.length > 1 ? 'Hold a hand over an arrow to change' : 'Hold a hand over one. Friends can step in too', 158, 42, '#ffe45c', W / 2 - 60, W * .6);
  for (const p of players) { const c = reach(p), x = players.length > 1 ? c.x : W / 2, l = lookOf(p), hop = Math.max(0, 1 - (stateT - (dressAt[p.i] ?? -9)) * 2.5), q = poseOf(p) || madePose(x, 420, 95, [[-1, .8 + Math.sin(T / 400) * .2], [1, .8 - Math.sin(T / 400) * .2]]), sw = Math.min(q.sw, players.length > 1 ? W / players.length / 3.4 : 100) * (l.hat ? .78 : 1), base = l.hat ? 480 : 430, m = { x: (q.j[11].x + q.j[12].x) / 2, y: (q.j[11].y + q.j[12].y) / 2 }, k = sw / q.sw * (1 + hop * .14); drawBody(bend(q, (a, b) => [x + (a - m.x) * k, base + (b - m.y) * k - hop * 40], k), l, COLORS[p.i], T); fit(l.name, 890, players.length > 3 ? 46 : 64, COLORS[p.i], x, W / players.length - 20); if (players.length > 1) fit(nameOf(p), 945, 32, '#fff', x, W / players.length - 20); }
}
// After choosing, people often shuffle about. Shirt colours put each character back on the right person
function dress() { const free = wardrobe.slice(); for (const p of players) { if (!p.top || !free.length) continue; const d = free.map(w => Math.hypot(...w.top.map((v, i) => v - p.top[i]))), k = d.indexOf(Math.min(...d)); if (d[k] < 55 && players.every(q => q === p || !q.top || Math.hypot(...q.top.map((v, i) => v - free[k].top[i])) >= d[k])) { const o = free[k].o, mine = outfit(p.i), from = players.find(q => q !== p && save.looks[q.i] === o[0]); if (from) putOn(from.i, mine); putOn(p.i, o); free.splice(k, 1); } } }
function join(q) { tryOn = null; if (q) game = q; set('join'); lastCount = 9; SECONDS = party ? PARTY_SECONDS : game.seconds || 60; lineUp(here()); music.stop(); speak(lineOf(game)); confetti = []; if (!party) tiles = [tile(130, 80, 220, 116, () => { hub(); }, label('Back', 46, 220), { col: '#4a1f5c', slow: 1.2 })]; }
function start() { tiles = []; if (wardrobe.length && !party?.i) dress(); set('play'); wantPlayers = players.length; timeLeft = SECONDS; lost = false; lastCount = 99; for (const p of players) { p.mv = freshMoves(); p.shownFor = undefined; p.scoredAt = -9; } music.start(game.id); game.begin(); sfx.go(); speak('Go!'); meter = { frames: 0, time: 0, away: 0 }; startedAt = nudgedAt = now(); guest = null; visits = 0; stopFor = 0; }
// Active minutes, kept only on this device
let active = 0; const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
function logTime() { const k = dayKey(); save.days[k] = (save.days[k] || 0) + active; active = 0; const ks = Object.keys(save.days); if (ks.length > 60) delete save.days[ks[0]]; }
function activity() { const m = Math.round(((save.days[dayKey()] || 0) + active) / 60); let run = 0; while (save.days[dayKey(run)] > 30) run++; return m < 1 ? '' : `${m} active ${m === 1 ? 'minute' : 'minutes'} today` + (run > 1 ? `, ${run} days in a row` : ''); }
// ---- Player feedback: a thumbs up or down after each round, plus how well it ran. Kept on this device; the report shows it ----
let meter = { frames: 0, time: 0, away: 0 }, entry = null;
function note() {
  entry = { g: game.title, n: players.length, l: LEVELS[save.level] + (save.way ? ', ' + WAYS[save.way] : ''), s: players.map(p => p.score).join(' and '), st: result.stars, d: Math.round(meter.frames / Math.max(1, meter.time)), t: Math.round(stats.fps), lag: Math.round(stats.lag), away: Math.round(meter.away), sum: game.summary(players[0]), r: 0 };
  save.log = [...(save.log || []), entry].slice(-30);
}
const logLines = n => (save.log || []).slice(-n).reverse().map(e => [`${e.g}: ${['no vote', 'FUN', 'NOT FUN'][e.r]}, ${e.n === 1 ? '1 player' : e.n + ' players'}, ${e.l}, score ${e.s}, ${e.st} of 3 stars`, `${e.sum}. Screen ${e.d}/s, tracking ${e.t}/s, delay ${e.lag} ms, out of view ${e.away} s`]);
function report() {
  set('report'); game = null; const w = Math.min(330, W * .24), copy = navigator.clipboard && self.isSecureContext; let said = '';
  tiles.push(tile(W * .97 - w / 2, 95, w, 130, hub, label('All games', 46, w), { col: '#1c7a45' }));
  if (copy) tiles.push(tile(W * .03 + w / 2, 95, w, 130, () => { navigator.clipboard.writeText('Wave Arcade report\n' + logLines(30).map(l => l.join('\n  ')).join('\n')).then(() => { said = 'Copied!'; }, () => { said = 'Click me with a mouse'; }); }, label(() => said || 'Copy the text', 46, w), { col: '#4a1f5c', stay: true }));
}
function votes() { // big enough to choose by hand, and out of the way of the main buttons
  if (W < 1250) return; const mine = entry; [[-1, 1, 'Fun!', '#1c7a45'], [1, 2, 'Not fun', '#9f1239']].forEach(([s, r, say, col]) => tiles.push(tile(W / 2 + s * Math.min(690, W / 2 - 130), 690, 190, 176, () => { mine.r = r; keep(); sfx.pass(); }, () => {
    const on = mine.r === r; g.globalAlpha *= mine.r && !on ? .35 : 1; circle(0, -22, 48, '#ffd21f'); eyes(0, -28, 48); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); if (r === 1) g.arc(0, -20, 24, .3, Math.PI - .3); else g.arc(0, 14, 22, Math.PI + .5, -.5); g.stroke(); fit(on ? 'Thanks!' : say, 62, 38, '#fff', 0, 190);
  }, { col, stay: true })));
}
// ---- A little help for someone who is stuck, now and then ----
const CHATTY = ['memory', 'quick', 'dance', 'shape']; // their own voice matters more
let nudgedAt = 0; function nudge() { if (game.noParty || paused || guest || CHATTY.includes(game.id) || !hush()) return; const T = now(), last = Math.max(nudgedAt, startedAt, ...players.map(p => p.goodAt || 0)); if (T - last > (tiny() ? 9000 : 13000) && timeLeft > 8) { nudgedAt = T; const s = game.id === 'cookie' || game.id === 'cook' ? game.tip() : lineOf(game); say2(s, 3500); speak(s); sfx.hover(); } }
let startedAt = 0;
// ---- Munch drops in on most games. Tickle him and he hands over a present ----
let guest = null, visits = 0; const SHY = ['cook', 'cookie', 'memory', 'play', 'mirror', 'dance', 'quick', 'beat', 'shape', 'sky', 'saves', 'bowl']; // no room for him, or no free hand
function visit(dt) {
  if (party && SECONDS < 41 && visits > 0) return; const done = 1 - timeLeft / SECONDS; if (!guest) { if (game.kids || save.guest === false || SHY.includes(game.id) || (game.id === 'ko' && many()) || !hush(2000) || visits > 1 || timeLeft < 9 || done < [.32, .7][visits]) return; const p = pick(players.filter(p => !away(p)).concat(players[0])), s = pick([-1, 1]), [x, y] = spot(p, s * 1.45, -.75, 150); guest = { x, y: clamp(y, 260, 700), t: 0, n: 0, s, wob: 0, near: true }; visits++; say2('Munch is here! Tickle him!', 3200); speak('Tickle Munch!'); sfx.hover(); return; }
  guest.t += dt; guest.wob = Math.max(0, guest.wob - dt * 3); if (guest.gone) { guest.gone += dt; if (guest.gone > .8) guest = null; return; } let touch = null; for (const p of players) p.hands.forEach((h, i) => { if (fresh(h) && !armOff(i) && Math.hypot((h.rx ?? h.x) - guest.x, (h.ry ?? h.y) - guest.y) < 125 * aid(p) && Math.hypot(h.vx, h.vy) > reach(p).sw * .7) touch = p; });
  if (touch && guest.wob < .55) { guest.n++; guest.wob = 1; sfx.pad(guest.n * 2); splash(guest.x, guest.y, '#9479ff', 8, .8); if (guest.n >= 3) { const n = 5; for (const p of game.team ? players : [touch]) p.score += n; pop(guest.x, guest.y - 130, pick(['Hee hee! +', 'That tickles! +', 'For you! +']) + n, '#ffe45c', 84); splash(guest.x, guest.y, '#ffe45c', 34, 1.5); sfx.gold(); guest.gone = .01; guest.won = true; } }
  if (guest && guest.t > 8) guest.gone = .01;
}
function drawGuest(T) {
  if (!guest) return; const q = guest, k = Math.min(1, q.t * 3) * (q.gone ? Math.max(0, 1 - q.gone * 1.4) : 1), hop = Math.abs(Math.sin(T / 190)) * 10, w = Math.sin(T / 28) * q.wob * 14; g.save(); g.translate(q.x + w, q.y - hop + (1 - k) * 90); g.scale(k * (1 + q.wob * .08), k * (1 - q.wob * .08)); g.rotate(Math.sin(T / 330) * .08);
  for (let i = 0; i < 20; i++) { const a = i * TAU / 20; circle(Math.cos(a) * 74, Math.sin(a) * 70, 19, i % 2 ? '#7c5cff' : '#9479ff'); } circle(0, 0, 76, '#7c5cff'); for (const s of [-1, 1]) { g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 34, -70); g.lineTo(s * 58, -116); g.lineTo(s * 62, -56); g.closePath(); g.fill(); g.stroke(); circle(s * 27, -24, 24, '#fff'); if (q.wob > .3) { g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(s * 27, -16, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else circle(s * 27 + Math.sin(T / 420) * 7, -22, 11, INK); } g.fillStyle = '#5a1230'; g.beginPath(); g.ellipse(0, 28, 34, 10 + q.wob * 16 + Math.abs(Math.sin(T / 240)) * 5, 0, 0, TAU); g.fill();
  g.save(); g.translate(0, 74); g.fillStyle = '#ff4f79'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-34, -22, 68, 50, 8); g.fill(); g.stroke(); g.fillStyle = '#ffe45c'; g.fillRect(-7, -20, 14, 46); circle(-13, -28, 11, '#ffe45c'); circle(13, -28, 11, '#ffe45c'); g.restore(); g.restore(); if (!q.gone) for (let i = 0; i < 3; i++) circle(q.x - 26 + i * 26, q.y - 142 - hop, 9, i < q.n ? '#7be04a' : '#ffffff70');
}
// ---- One game a day gives a bonus star ----
const dayGame = () => { const list = GAMES.filter(q => !q.noParty && !q.kids), d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); return list[Math.floor(hash(d) * list.length)]; }, dayDone = () => save.daily === dayKey();
function finish() {
  const starsWere = starTotal(); let bonus = false;
  logTime(); for (const p of players) { const n = save.names[p.i], f = n && (save.folk[n] ||= { at: Date.now(), look: save.looks[p.i] }); if (f && !game.noParty) { f.best ||= {}; const was = f.best[game.id] || 0; if (p.score > was) { f.best[game.id] = p.score; if (was && !game.team) say2(`${nice(n)}'s best score ever: ${p.score}!`, 7000); } } }
  set('over'); music.stop(); sfx.end(); const top = Math.max(...players.map(p => p.score)), goals = game.stars[lvl()].map(n => n * (SECONDS / 60) ** 1.1 * (tiny() ? .55 : 1)), stars = Math.max(tiny() || game.kids ? 1 : 0, goals.filter(n => top >= n).length);
  const key = [game.id, save.level, players.length].join('-'), old = party ? Infinity : save.best[key] || 0; result = { best: Math.max(old, top), fresh: top > old, stars, shown: 0 };
  if (auto() && !game.noParty) save.skill[game.id] = clamp((save.skill[game.id] ?? .4) + [-.5, -.15, .25, .6][stars], 0, 2);
  const before = session; session += SECONDS; result.rest = Math.floor(before / 1200) !== Math.floor(session / 1200);
  if (!party) save.best[key] = result.best; save.stars[game.id] = Math.max(save.stars[game.id] || 0, stars); if (stars && !dayDone() && dayGame() === game) { save.daily = dayKey(); save.bonus = (save.bonus || 0) + 1; bonus = true; } result.bonus = bonus; const won0 = hatsWon(starsWere), won1 = hatsWon(); if (won1 > won0) { result.hat = HATS[won1].name; const best = [...players].sort((a, b) => b.score - a.score)[0]; save.hats[best.i] = won1; say2('New hat for ' + (players.length > 1 ? nameOf(best) : 'you') + ': ' + result.hat + '!', 9000); } else if (bonus) say2("Today's bonus star is yours!", 7000); note(); keep();
  const firsts = players.filter(p => p.score === top), solo = players.length === 1; if (party) { party.stars += stars; if (!solo && firsts.length === 1) party.wins[firsts[0].i]++; party.i++; }
  if (result.hat || result.bonus || result.fresh || stars === 3 || party && party.i === party.order.length) partyTime();
  if (game.noParty) speak('Looking good!'); else if (!solo) speak(game.team ? 'Great teamwork!' : firsts.length > 1 ? "It's a tie!" : nameOf(firsts[0]) + ' wins!'); else speak(top + (top === 1 ? ' point!' : ' points!'));
}
const partyTime = () => confettiRain();
// Choosing needs a raised hand held still over one tile. Passing over a tile does nothing, a small wobble does not lose
// your place, and only one tile can fill at a time, so small children do not pick things by accident
let grip = null, gripHand = null;
function useTiles(dt) {
  uiT += dt; const T = now(), over = (t, h, pad = 0) => Math.abs(h.x - t.x) < t.w / 2 + pad && Math.abs(h.y - t.y) < t.h / 2 + pad; let found = null;
  if (!useMouse) for (const p of players) p.hands.forEach((h, i) => {
    if (!fresh(h) || resting(p, i, h)) { h.on = null; return; } const sw = reach(p).sw; let t = h.on && tiles.includes(h.on) && !h.on.off && over(h.on, h, Math.min(46, sw * .22)) ? h.on : tiles.find(t => !t.off && (!t.own || t.own === p) && over(t, h)); // sticky edges
    if (t && uiT < .6) h.was = t; if (t && h.was === t && uiT < 2.6) { h.on = null; return; } if (h.was && h.was !== t) h.was = null; // a hand already there when the screen appears must move first
    if (t !== h.on) { h.on = t || null; h.onAt = T; } if (!t) return; const calmHand = Math.hypot(h.vx, h.vy) < sw * (h === gripHand ? 3.8 : 2.2), high = h.y - (h === gripHand ? 120 : 0); if (calmHand && T - h.onAt > 120 && (!found || high < found.high)) found = { t, h, high, p };
  });
  if (found && found.t !== grip) { sfx.hover(); found.t.told = false; } if (found && found.t.say && !found.t.told && found.t.hold > .22) { found.t.told = true; speak(found.t.say); } grip = found ? found.t : grip; gripHand = found ? found.h : gripHand;
  for (const t of tiles.slice()) {
    if (t.off) continue; t.in = !!found && found.t === t; if (t.in) { const h = found.h, x = h.rx ?? h.x, y = h.ry ?? h.y; if (!t.spot || !t.hold || Math.hypot(x - t.spot[0], y - t.spot[1]) > Math.max(85, reach(found.p).sw * .6)) { if (t.spot) t.hold = Math.min(t.hold, 0); t.spot = [x, y]; } } // a hand drifting across a big card is not choosing it
    t.hold = t.in ? t.hold + dt / (t.slow || 1.5) : Math.max(0, t.hold - dt * (t.hold > 0 && !found ? .9 : 2.4)); // a dropped frame or a wobble only pauses it
    if (t.hold >= 1) { sfx.choose(); t.hold = 0; grip = null; for (const p of players) for (const h of p.hands) { h.was = t; h.on = null; } t.act(); if (t.stay) t.hold = -.6; return; }
  }
  if (!found) grip = null;
}
// A ring round the hand fills up while choosing
function drawGrip() { for (const t of tiles) if (t.in && t.hold > 0 && gripHand && fresh(gripHand)) { const x = gripHand.rx ?? gripHand.x, y = gripHand.ry ?? gripHand.y; g.lineCap = 'round'; ring(x, y, 62, INK + 'c0', 22); g.strokeStyle = '#7be04a'; g.lineWidth = 14; g.beginPath(); g.arc(x, y, 62, -TAU / 4, -TAU / 4 + TAU * Math.min(1, t.hold)); g.stroke(); } }
function update(dt) {
  guide(dt);   effects(dt); const gone = missing(); lost = state === 'play' && gone;
  if (lost) { // someone walked off: offer a way on without needing the remote
    lostT += dt; const stay = players.filter(p => now() - p.seen < 1500);
    if (lostT > 4 && !tiles.length && stay.length) { const w = Math.min(380, W * .42); tiles = [tile(W / 2 - w / 2 - 14, 770, w, 170, () => { for (const p of players) if (!stay.includes(p)) game.drop?.(p); players = stay; if (stay.length === 1 && !party) stay[0].i = 0; wantPlayers = stay.length; tiles = []; lostT = 0; }, label(stay.length > 1 ? 'Play on' : 'Play on alone', 50, w), { col: '#1c7a45' }), tile(W / 2 + w / 2 + 14, 770, w, 170, hub, label('All games', 50, w), { col: '#4a1f5c' })]; uiT = 0; }
    if (tiles.length) useTiles(dt); if (lostT > 120) hub(); return;
  }
  if (lostT && state === 'play') { lostT = 0; tiles = []; }
  if (state !== 'hub' && state !== 'play' && gone) { lostT += dt; if (lostT > 90) { hub(); return; } } else lostT = 0; // everyone left: back to the menu
  stateT += dt; for (const t of tiles) if (t.game) t.off = !!blocked(t.game);
  if (state === 'play' && blocked(game)) { hub(); return; }
  if (state === 'hub' && raiser && now() - raisedAt > 700 && !players[0].hands.some(h => fresh(h) && h.y < reach(players[0]).y + 60)) { const f = raiser; players = [player(0)]; players[0].vb = { x: f.x, y: f.y, sw: f.sw }; players[0].rawX = f.x; players[0].rawY = f.y; players[0].at = now() - 60; players[0].seen = now(); raisedAt = 0; raiser = null; sfx.hover(); }
  if (state === 'pick') pickUpdate(); if (state === 'write') writeUpdate(dt); else if (tiles.length) useTiles(dt);
  if (state === 'join') {
    // A second player joins by raising a hand, any time before the countdown ends
    if (!useMouse && !save.people && players.length < MOST && raiser && now() - raisedAt > 350) addPlayer(raiser);
    if (!save.people && players.length > 1 && gone && stateT < J()) { switchT += dt; if (switchT > 4) { players = players.filter(p => now() - p.seen < 1500); if (!players.length) players = [player(0)]; players[0].i = 0; switchT = 0; } } else switchT = 0;
    if (!sorted && !missing() && players.length > 1 && players.some((p, i) => i && p.vb.x < players[i - 1].vb.x)) players.sort((a, b) => a.vb.x - b.vb.x).forEach((p, i) => { p.i = i; }); // number everyone from left to right
    if (missing()) stateT = Math.min(stateT, 1.6); const n = 3 - Math.floor(stateT - J()); if (stateT > J() && n !== lastCount && n > 0) { lastCount = n; sfx.tick(); } if (stateT > J() + 3) start();
  } else if (state === 'play') {
    if (players.some(p => p.cross && now() - p.cross > 1000)) { togglePause(); return; }
    timeLeft -= dt; active += dt; const c = Math.ceil(timeLeft); if (c <= 5 && c > 0 && c !== lastCount) { lastCount = c; sfx.tick(); }
    if (timeLeft <= 0) finish(); else { const before = players.map(p => helped(p) ? p.score : -9e9); stopFor -= dt; game.update(stopFor > 0 ? dt * .06 : dt); players.forEach((p, i) => { if (p.score < before[i]) p.score = before[i]; }); if (state === 'play') { nudge(); visit(dt); } }
  } else if (state === 'over') {
    if (result.shown < result.stars && stateT > .6 + result.shown * .45) sfx.star(result.shown++);
    const more = party && party.i < party.order.length; if (more && stateT > 9) { join(party.order[party.i]); return; }
    if (stateT > 2.2 && !tiles.length) { const w = Math.min(330, W * .4); for (const [i, s, f, col] of [[-1, more ? () => 'Next game: ' + Math.ceil(9 - stateT) : 'Play again', more ? () => join(party.order[party.i]) : () => { if (party) { party.i = 0; party.wins = Array(MOST).fill(0); party.stars = 0; join(party.order[0]); } else join(); }, game.bg[0]], [1, 'All games', hub, '#4a1f5c']]) tiles.push(tile(W / 2 + i * (w / 2 + 14), 868, w, 140, f, label(s, 46, w), { col })); votes(); uiT = 0; }
  }
}
// Start tracking afresh: both hands on, everyone found again, and the camera engine restarted
function resetTracking() {
  save.way = 0; keep(); for (const p of players) { p.joints = p.top = null; p.hands = [hand(), hand()]; p.mv = freshMoves(); p.both = 0; } self.restartTracking?.(); say2('Tracking restarted. Stand in the center'); if (paused) togglePause();
}
function togglePause() {
  if (state === 'home') return; paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; for (const p of players) p.cross = 0;
  if (paused) { behind = tiles; const w = Math.min(360, W * .42); tiles = [tile(W / 2 - w / 2 - 14, 590, w, 190, togglePause, label('Keep playing', 52, w), { col: '#1c7a45' }), tile(W / 2 + w / 2 + 14, 590, w, 190, () => { togglePause(); hub(); }, label('All games', 52, w), { col: '#4a1f5c' })]; if (!useMouse) tiles.push(tile(W / 2, 790, w * 2 + 28, 150, resetTracking, label('Fix tracking', 50, w * 2), { col: '#9a3412', slow: 1.2 })); } else { tiles = behind; behind = []; }
  uiT = 0; focus = -1;
}

// ---- Drawing ----
const scenePic = { key: '', c: null }; let wipeAt = -1e9;
// A circle opening from the middle when the screen changes
function wipe(T) { const k = (T - wipeAt) / 420; if (k >= 1 || k < 0 || calm) return; const r = Math.hypot(W, H) / 2 * k * k * (3 - 2 * k) + 4; g.fillStyle = '#1c0b33'; g.beginPath(); g.rect(-10, -10, W + 20, H + 20); g.arc(W / 2, H / 2, r, 0, TAU, true); g.fill(); if (k < .8) ring(W / 2, H / 2, r + 8, '#ffd21f', 16); }
function scenery(t, [a, b]) { // backdrop when there is no camera picture
  const place = sceneFor(); if (place) { // painted once, then reused until the place or the screen size changes
    const t = g.getTransform ? g.getTransform().a : 1, key = [place, Math.round(W), t.toFixed(3)].join(); if (scenePic.key !== key) { const c = scenePic.c ||= document.createElement('canvas'), main = g; c.width = Math.ceil(W * t); c.height = Math.ceil(1000 * t); g = c.getContext('2d'); g.setTransform(t, 0, 0, t, 0, 0); try { SCENES[place](); } finally { g = main; } scenePic.key = key; scenePic.made = (scenePic.made || 0) + 1; }
    g.drawImage(scenePic.c, 0, 0, W, 1000); return;
  }
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * .5); g.rotate(t * .03); g.fillStyle = b;
  for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(2400, -300); g.lineTo(2400, 300); g.fill(); } g.restore();
}
function drawTiles(T, only) {
  for (const t of tiles) {
    if (only ? !only(t) : t.still) continue;
    const k = Math.min(1, uiT * 4 + .25), z = (t.in || tiles[focus] === t ? 1.05 : 1) * (.8 + k * .2); g.save(); g.translate(t.x, t.y); g.scale(z, z); g.globalAlpha = k;
    g.fillStyle = t.col + 'e8'; g.beginPath(); g.roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 34); g.fill(); g.save(); g.clip();
    if (t.hold > 0) { g.fillStyle = '#ffffff55'; g.fillRect(-t.w / 2, -t.h / 2, t.w * Math.min(1, t.hold), t.h); } g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = t.in || tiles[focus] === t ? 12 : 6; g.stroke();
    t.face(T);
    g.restore();
  }
}
function advice() { // the most useful thing to fix about the room, if anything
  if (useMouse) return ''; if (linkTip()) return linkTip(); const p = players[0], [vw] = vid(); if (now() - p.seen > 1500) return 'Stand in the center so the camera can see you';
  if (light < 42) return 'It is dark. Turn on a light to help the camera'; if (p.vb.sw / vw < .035) return 'Come a little closer'; return '';
}
function draw(T) {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  if (state === 'home' || useMouse || cartoon) { scenery(T / 1000, game ? game.bg : ['#5b1a8c', '#6a23a0']); if (cartoon && state !== 'home') drawPeople(T); } else { g.clearRect(0, 0, W, H); if (!(P3.ready && game && (game.ownPeople && state === 'play' || coaching()) || P3.ready && (state === 'pick' || state === 'over'))) { g.fillStyle = game ? game.tint : '#2a0a4455'; g.fillRect(0, 0, W, H); } }
  if (state === 'home') {
    const s = Math.min(1.2, W / 1400); GAMES.forEach((q, i) => { g.save(); g.translate(W * [.1, .9, .12, .88][i], 1000 * [.2, .2, .8, .8][i] + Math.sin(T / 700 + i) * 14); g.rotate(Math.sin(T / 1100 + i * 2) * .12); q.icon(0, 0, s, T); g.restore(); }); return;
  }
  const two = players.length > 1, tip = advice(); g.save(); if (shake) { const k = shake * shake * 30, a = T / 24; g.translate(W / 2 + Math.sin(a * 1.7) * k, 500 + Math.cos(a * 2.3) * k); g.rotate(Math.sin(a * 1.3) * k * .0004); g.scale(1 + k * .0032, 1 + k * .0032); g.translate(-W / 2, -500); } // zoomed in just enough that no edge shows // small knocks barely move it, big ones really do
  if (state === 'play') { game.draw(T); drawDrops(); if (!game.ownPeople) drawHands(T, game.blades); drawGuest(T); drawPops(); } g.restore();
  if (flash) { g.fillStyle = `rgba(255,255,255,${flash * .75})`; g.fillRect(0, 0, W, H); }
  if (state === 'hub') { fit(titles()[0], 78, 92); fit(tip || (oneHand() && page === HOME ? 'Playing with the ' + WAYS[save.way].toLowerCase() + ' only. Change it in Grown-ups' : titles()[1]), 162, 42, oneHand() && !tip ? '#ff9aa5' : '#ffe45c'); { const n = starTotal(), next = HATS.find(h => h && h.stars > n), line = [activity(), next ? `${n} stars. ${next.stars - n} more for the ${next.name}` : `${n} stars. Every hat won!`].filter(Boolean).join('. '); if (page === HOME) fit(line, 896, 34); } hosts(T); if (soundTip()) fit(soundTip(), 945, 38, '#ffe45c'); }
  if (state === 'join') {
    if (missing()) { fit(two ? (many() ? 'Everyone, step into view' : 'Both players, step into view') : 'Stand in the center, in view of the camera', 200, 80); if (two) fit(players.filter(p => !away(p)).length + ' of ' + players.length + ' found. Stand side by side', 290, 54, '#ffe45c'); cameraMap(W / 2, 350, Math.min(760, W * .6)); }
    else if (stateT > J()) text(clamp(3 - Math.floor(stateT - J()), 1, 3), W / 2, 480, 300);
    else if (game.coach) { fit((party ? 'Game ' + (party.i + 1) + ' of ' + party.order.length + ': ' : '') + game.title, 95, 104); fit(lineOf(game), 190, 58); coach(game.coach(), T); fit(game.tip(), 868, 48, '#ffe45c'); fit(crewLine(), 940, 42, !save.people && others.length && players.length < MOST ? '#7be04a' : '#fff'); }
    else { if (party) fit('Game ' + (party.i + 1) + ' of ' + party.order.length, 70, 50, '#ffe45c'); game.icon(W / 2, 290, 1.5, T); fit(game.title, 520, 110); fit(lineOf(game), 630, 66); fit(game.tip(), 715, 50, '#ffe45c'); if (!useMouse) fit(crewLine(), 830, 50, !save.people && others.length && players.length < MOST ? '#7be04a' : '#fff'); }
    if (two && !missing() && !(game.coach && stateT < J())) { tags(); const cs = players.map(reach).sort((a, b) => a.x - b.x); if (cs.some((c, i) => i && c.x - cs[i - 1].x < Math.max(c.sw, cs[i - 1].sw) * (many() ? 2 : 2.6))) fit('Spread out a little so you do not bump', 910, 46, '#ff9aa5'); }
  }
  if (state === 'play') {
    if (game.noScore) {} else if (!many()) { text(tally3(players[0]), 50, 75, 110 * swell(players[0]), COLORS[players[0].i], 'left'); if (two) text(tally3(players[1]), W - 50, 75, 110 * swell(players[1]), COLORS[players[1].i], 'right'); }
    else { const lead = Math.max(...players.map(p => p.score)); for (const p of players) { const x = scoreAt(p), up = lead > 0 && p.score === lead; if (away(p)) g.globalAlpha = .4; text(tally3(p), x, 62, (up ? 88 : 72) * swell(p), COLORS[p.i]); if (up) star(x, 118, 13, '#ffd21f'); g.globalAlpha = 1; if (away(p)) { const k = column(p); text(nameOf(p) + ', step into the center!', clamp(k, 260, W - 260), 860, 40, COLORS[p.i]); } } }
    const c = Math.max(0, Math.ceil(timeLeft)); if (!game.noScore) text(c, W / 2, 68, 84 * (c <= 5 && c > 0 ? 1 + .4 * Math.max(0, 1 - (c - timeLeft) * 3) : 1), c <= 10 ? '#ff7a85' : '#fff'); if (two && stateT < 4 && !game.big) tags();
    if (lost) { g.fillStyle = INK + 'b0'; g.fillRect(0, 0, W, H); fit(many() ? 'Waiting for more players' : two ? nameOf(players.find(away) || players[0]) + ', come back into view' : 'I lost you!', 120, 92); fit('Stand in the center, where the camera can see your whole body', 205, 50, '#ffe45c'); cameraMap(W / 2, 250, Math.min(640, W * .6)); }
  }
  if (state === 'pick') drawPick(T); if (state === 'write' && ink) drawWrite(T);
  if (state === 'report') {
    fit('Your last rounds', 70, 76, '#fff', W / 2, W * .4); fit('Take a photo of this screen to share it', 140, 40, '#ffe45c', W / 2, W * .4); g.fillStyle = INK + 'd0'; g.beginPath(); g.roundRect(W / 2 - W * .47, 180, W * .94, 740, 30); g.fill();
    logLines(8).forEach(([a, b], i) => { fit(a, 226 + i * 87, 38, /NOT FUN/.test(a) ? '#ff9aa5' : /FUN/.test(a) ? '#7be04a' : '#fff', W / 2, W * .9); fit(b, 264 + i * 87, 29, '#e9ddf5', W / 2, W * .9); });
  }
  if (state === 'over') {
    if (!P3.ready) { g.fillStyle = INK + 'a0'; g.fillRect(0, 0, W, H); }
    podium(); stage(T);
    for (let i = 0; i < 3; i++) { const on = i < result.shown, k = on ? 1 + .3 * Math.max(0, 1 - (stateT - .6 - i * .45) * 4) : 1; star(W / 2 + (i - 1) * 96, 712, 38 * k, on ? '#ffd21f' : '#6a5575'); }
    fit(party ? (party.i === party.order.length ? 'Party over! ' : '') + (two ? 'Rounds won: ' + players.map(p => nameOf(p) + ' ' + party.wins[p.i]).join(', ') : `Party stars: ${party.stars} of ${party.i * 3}`) : result.fresh ? 'New best score!' : 'Best score: ' + result.best, 770, 40, '#ffe45c'); if (result.rest) fit('Lots of moving! Time for a drink of water?', 965, 34, '#bdf4ff');
  }
  if (paused) { g.fillStyle = INK + 'c0'; g.fillRect(0, 0, W, H); fit('Paused', 300, 180); if (!useMouse) fit('Tip: cross your arms above your head to pause', 460, 44, '#ffe45c'); }
  drawGuide(); drawTiles(T); if (state !== 'play' && state !== 'join' || paused || lost || state === 'join' && tiles.some(t => t.in)) { if (state !== 'write') drawHands(T); } if (state !== 'write') drawGrip(); drawConfetti();
  wipe(T); if (showStats) text(`Tracking ${stats.fps.toFixed(0)} per second, ${stats.ms.toFixed(0)} ms, ${stats.mode}, delay ${stats.lag.toFixed(0)} ms, light ${light.toFixed(0)}`, 30, 975, 26, '#fff', 'left');
}
// Scores jump when they change and count up to the new number
const swell = p => 1 + .34 * Math.max(0, 1 - (stateT - (p.scoredAt ?? -9)) * 3.4), tally3 = p => { if (p.shownFor !== p.score) { if (p.shownFor !== undefined && p.score > p.shownFor) p.scoredAt = stateT; if (p.shownFor === undefined || p.score < p.shown || !p.score) p.shown = p.score; p.shownFor = p.score; } p.shown = p.shown < p.score ? Math.min(p.score, p.shown + Math.max(1, (p.score - p.shown) * .22)) : p.score; return Math.round(p.shown); };
// Where each score goes when there are three or more: along the top, either side of the clock
const scoreAt = p => { const n = players.length, i = players.indexOf(p), l = Math.ceil(n / 2), gap = Math.min(190, (W / 2 - 130) / l); return i < l ? W / 2 - 150 - (l - 1 - i) * gap : W / 2 + 150 + (i - l) * gap; };
function podium() { // who won
  const ended = party && party.i === party.order.length, val = p => ended ? party.wins[p.i] : p.score, list = [...players].sort((a, b) => val(b) - val(a)), top = val(list[0]), firsts = list.filter(p => val(p) === top), gap = Math.min(330, W * .9 / list.length);
  if (list.length === 1) fit(game.noParty ? 'Looking good!' : "Time's up!", 100, 110); else fit(game.noParty ? 'Looking good!' : game.team && !ended ? 'Great teamwork!' : firsts.length > 1 ? (ended ? 'The party is a tie!' : "It's a tie!") : nameOf(firsts[0]) + (ended ? ' wins the party!' : ' wins!'), 100, 124, firsts.length > 1 ? '#fff' : COLORS[firsts[0].i]);
}
// A small map of what the camera sees, so it is obvious which way to move
function cameraMap(x, y, w) {
  const [vw, vh] = vid(), h = w * vh / vw, k = w / vw; g.fillStyle = INK + 'e0'; g.beginPath(); g.roundRect(x - w / 2, y, w, h, 22); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#7be04a30'; g.strokeStyle = '#7be04a'; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); g.roundRect(x - w * .3, y + h * .1, w * .6, h * .86, 18); g.fill(); g.stroke(); g.setLineDash([]);
  g.save(); g.beginPath(); g.roundRect(x - w / 2, y, w, h, 22); g.clip(); for (const p of players) if (p.vb) { const b = p.vb, a = away(p), s = Math.max(16, b.sw * k), bx = x - w / 2 + b.x * k, by = y + b.y * k; g.globalAlpha = a ? .35 + Math.sin(now() / 160) * .2 : 1; circle(bx, by - s * .72, s * .36, COLORS[p.i]); g.fillStyle = COLORS[p.i]; g.beginPath(); g.roundRect(bx - s * .5, by - s * .2, s, s * 1.8, s * .3); g.fill(); g.globalAlpha = 1; } g.restore();
}
let badFor = 0, hint = null;
function guide(dt) { // one calm message at a time, and only once a problem has lasted a moment
  if (state !== 'play' || paused || lost || useMouse) { badFor = 0; hint = null; return; } let found = null;
  for (const p of players) { if (away(p)) continue; const q = placing(p); if (q) { found = [p, ...q]; break; } }
  if (!found && !many()) for (const p of players) if (!away(p)) p.hands.forEach((h, i) => { if (!armOff(i) && now() - h.t > 3000 && !found) found = [p, `I can't see your ${i ? 'right' : 'left'} hand. Step back a little`, 0]; });
  if (found) { badFor += dt; if (badFor > 1.1) hint = found; } else { badFor = Math.max(0, badFor - dt * 2); if (!badFor) hint = null; }
}
function drawGuide() {
  if (hint) { const [p, s, way] = hint, t = (players.length > 1 ? nameOf(p) + ': ' : '') + s; g.font = '50px Lilita, sans-serif'; const w = Math.min(W - 60, g.measureText(t).width + (way ? 200 : 80)), y = 830; g.fillStyle = INK + 'e0'; g.beginPath(); g.roundRect(W / 2 - w / 2, y - 48, w, 96, 48); g.fill(); g.strokeStyle = COLORS[p.i]; g.lineWidth = 6; g.stroke(); fit(t, y + 2, 50, '#fff', W / 2, w - (way ? 170 : 50)); if (way) { const x = W / 2 + way * (w / 2 - 48) + Math.sin(now() / 150) * 8 * way; g.fillStyle = COLORS[p.i]; g.beginPath(); g.moveTo(x + way * 26, y); g.lineTo(x - way * 16, y - 28); g.lineTo(x - way * 16, y + 28); g.fill(); } }
  if (now() < notice[1]) { const y = state === 'play' && game.noticeY || 940; g.font = '54px Lilita, sans-serif'; const w = Math.min(g.measureText(notice[0]).width + 70, W - 30); if (state === 'play') { g.fillStyle = '#1a0b2ecc'; g.beginPath(); g.roundRect(W / 2 - w / 2, y - 42, w, 84, 42); g.fill(); } fit(notice[0], y, 54, '#7be04a'); }
}
function tags() { for (const p of players) if (p.vb) { const c = reach(p); text(nameOf(p), c.x, clamp(c.y - c.sw * 1.75, 210, 900), many() ? 38 : 46, COLORS[p.i]); } }
let prev = now(), showStats = false;
const coaching = () => state === 'join' && game && game.coach && !missing() && stateT <= J();
function show3D() {
  const own = game && game.ownPeople && state === 'play', c = game ? rgb(game.bg[0]) : [.2, .1, .3]; World.on = !!(own && game.needs3D && World.ready && World.vp); P3.back = c; P3.clear = World.on ? [...World.hue(World.sky.low), 1] : own && !cartoon ? [...c, .94] : (coaching() || state === 'pick' || state === 'over') && !cartoon ? [...c, .9] : null; P3.flush(); World.list.length = 0;
}
function loop() {
  requestAnimationFrame(loop); // first, so one bad frame can never stop the game
  const T = now(), was = prev, dt = Math.min(.05, (T - prev) / 1000); prev = T; drawStep = dt; if (state === 'play' && !paused) { meter.frames++; meter.time += (T - was) / 1000; if (lost) meter.away += dt; } if (tracking && !useMouse) frameView(dt);
  Sound.pan = null; glide(dt); if (!paused) update(dt); else useTiles(dt); music.sync(held()); draw(T); show3D();
}

/*STARTUP*/
canvas.addEventListener('pointermove', e => { if (useMouse) moveHand(players[0], 0, e.clientX / S, e.clientY / S, now()); });
canvas.addEventListener('pointerdown', e => { const x = e.clientX / S, y = e.clientY / S, t = tiles.find(t => !t.off && Math.abs(t.x - x) < t.w / 2 && Math.abs(t.y - y) < t.h / 2); if (t) { sfx.choose(); t.act(); } });
let barTimer; function wakeBar() { if (state === 'home' && !$('home').hidden) return; $('bar').classList.add('on'); clearTimeout(barTimer); barTimer = setTimeout(() => { if (!$('bar').matches(':focus-within')) $('bar').classList.remove('on'); }, 3500); }
addEventListener('mousemove', wakeBar); $('bar').addEventListener('focusin', wakeBar);
const labels = () => { $('music').textContent = save.music ? 'Music off' : 'Music on'; $('mute').textContent = save.sound ? 'Sounds off' : 'Sounds on'; if (bus) bus.gain.value = save.music ? .3 : 0; };
const toggle = k => { save[k] = !save[k]; keep(); labels(); }; labels();
const toggleFull = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
const goHub = () => { if (state !== 'home') { if (paused) togglePause(); hub(); } };
$('hub').onclick = goHub; $('pause').onclick = togglePause; $('music').onclick = () => toggle('music'); $('mute').onclick = () => toggle('sound'); $('full').onclick = toggleFull;
for (const b of document.querySelectorAll('#bar button')) b.addEventListener('click', () => b.blur());
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.target.tagName === 'SELECT') return; if (k === 'p') togglePause(); if (k === 'r' && state !== 'home') resetTracking(); if (k === 'g') goHub(); if (k === 'm') toggle('music'); if (k === 'f') toggleFull(); if (k === 't') showStats = !showStats; const t = tiles[+k - 1]; if (t && !t.off) { t.act(); return; }
  // TV remotes send arrow keys, OK and Back
  const way = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k], cur = tiles[focus];
  if (way && tiles.length) { e.preventDefault(); let best = -1, score = 1e9; tiles.forEach((t, i) => { if (t.off || i === focus) return; const dx = t.x - (cur ? cur.x : W / 2), dy = t.y - (cur ? cur.y : 200), on = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); if (on > 5 && on + off * 2.5 < score) { score = on + off * 2.5; best = i; } }); focus = best >= 0 ? best : cur ? focus : tiles.findIndex(t => !t.off); }
  if (k === 'enter' && cur && !cur.off) { sfx.choose(); cur.act(); } if (k === 'escape' || k === 'xf86back' || e.keyCode === 10009 || e.keyCode === 461) { if (state !== 'home') e.preventDefault(); if (state === 'play' && !paused) togglePause(); else goHub(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) togglePause(); if (!document.hidden) ac?.resume?.(); });
try { self.speechSynthesis?.getVoices(); } catch {} // browsers load the voice list only after it is first asked for
document.fonts.load('40px Lilita'); loop();
