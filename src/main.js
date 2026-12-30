// ---- Screens: hub, setup, join, play, over ----
// The TV version has no camera picture, so it draws cartoon players instead (see link/tv.js)
let cartoon = false, drawPeople = () => {}, linkTip = () => '', soundTip = () => '';
let state = 'home', stateT = 0, game = null, tiles = [], timeLeft = 0, paused = false, lost = false, lastCount = 0, wantPlayers = 1, result = null, party = null, focus = -1, uiT = 0, switchT = 0, behind = [], lostT = 0, session = 0;
const held = () => paused || lost, missing = () => !useMouse && players.some(p => now() - p.seen > 1500), PEOPLE = ['Auto', '1 player', '2 players'];
const blocked = q => q.needsBody && useMouse ? 'Needs the camera' : q.needs3D && !(P3.ready && World.ready) ? (stateT < 9 ? 'Getting ready' : 'Needs a newer device') : '';
let page = 0; // the menu has two pages: big adventures, then quick games
const playable = () => GAMES.filter(q => !blocked(q)), here = () => useMouse ? 1 : save.people || players.filter(p => now() - p.seen < 1500).length || 1;
function set(s) { state = s; stateT = uiT = 0; tiles = []; focus = -1; settled = s !== 'play'; for (const p of players) for (const h of p.hands) h.trail = []; }
const tile = (x, y, w, h, act, face, o = {}) => ({ x, y, w, h, act, face, hold: 0, in: false, ...o });
const label = (s, size, w, col) => () => fit(typeof s === 'string' ? s : s(), 2, size, col, 0, w - 26);
function hub() {
  set('hub'); game = null; party = null; lostT = 0; wantPlayers = useMouse ? 1 : 2; players.length = 1; music.start('menu'); music.rate = 1; confetti = [];
  if (useMouse) page = 1; const big = page === 0, cols = big ? 3 : 4, list = GAMES.filter(q => !!q.big === big), all = Math.min(966, W * .9 + 54), w = (all - (cols - 1) * 18) / cols, h = 236, at = i => [W / 2 + (i % cols - (cols - 1) / 2) * (w + 18), 322 + Math.floor(i / cols) * (h + 20)]; // kept close to the middle so everyone can reach
  const turn = to => () => { page = to; const m = music.song; hub(); music.song = m; };
  list.forEach((q, i) => tiles.push(tile(...at(i), w, h, () => { if (!blocked(q)) join(q); }, T => {
    const off = blocked(q); g.globalAlpha = off ? .45 : 1; q.icon(0, -22, .74, T); g.globalAlpha = 1; fit(q.title, 90, 38, '#fff', 0, w - 22); if (off) fit(off, 46, 28, '#ffe45c', 0, w - 24);
    const st = save.stars[q.id] || 0; if (st) for (let s = 0; s < 3; s++) star(-w / 2 + 28 + s * 28, -h / 2 + 28, 11, s < st ? '#ffd21f' : '#ffffff40');
  }, { col: q.bg[0], game: q, off: !!blocked(q) })));
  if (big) tiles.push(tile(...at(5), w, h, turn(1), T => { [['juice', -78, -34], ['beat', 0, -34], ['shape', 78, -34]].forEach(([id, x, y], i) => { const q = GAMES.find(q => q.id === id); g.save(); g.translate(x, y + Math.sin(T / 400 + i) * 5); q.icon(0, 0, .4, T); g.restore(); }); fit('Quick games', 90, 38, '#fff', 0, w - 22); fit('7 more, plus Party mix', 46, 28, '#ffe45c', 0, w - 24); }, { col: '#c2410c' }));
  else tiles.push(tile(...at(list.length), w, h, () => { const mix = q => q.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), ok = playable().filter(q => !q.noParty), order = mix([...mix(ok.filter(q => q.big)).slice(0, 3), ...mix(ok.filter(q => !q.big)).slice(0, 4)]); party = { order, i: 0, wins: [0, 0], stars: 0 }; join(party.order[0]); }, T => { for (let i = 0; i < 5; i++) star(Math.cos(i * TAU / 5 + T / 1500) * 58, -26 + Math.sin(i * TAU / 5 + T / 1500) * 58, 21, COLORS.concat('#ff4f79', '#7be04a', '#fff')[i]); fit('Party mix', 90, 38, '#fff', 0, w - 22); }, { col: '#c2410c' }));
  // settings row
  const row = [[() => 'Level: ' + LEVELS[save.level], () => { save.level = (save.level + 1) % 4; }]]; if (!useMouse) row.unshift([() => 'Players: ' + (save.people || 'Auto'), () => { save.people = (save.people + 1) % 3; }], [() => WAYS[save.way], () => { save.way = (save.way + 1) % 4; }]);
  if (!big && !useMouse) row.unshift([() => 'Adventures', turn(0)]);
  const bw = (all - (row.length - 1) * 18) / row.length; row.forEach(([s, f], i) => tiles.push(tile(W / 2 - all / 2 + bw / 2 + i * (bw + 18), 764, bw, 104, () => { f(); keep(); }, label(s, 38, bw), { col: s() === 'Adventures' ? '#1c7a45' : '#4a1f5c', stay: s() !== 'Adventures' })));
}
function lineUp(n) { // decide who is who, left to right
  wantPlayers = useMouse ? 1 : save.people || 2; const first = players[0], same = players.length === n && players.every(p => p.vb && now() - p.seen < 1500); if (!same) { players = [first]; first.i = 0; if (n > 1) players.push(player(1)); }
  for (const p of players) Object.assign(p, { score: 0, form: .8, best: 0, chain: 0, chainT: -1e9 }); if (n > 1 && !same) players.forEach(p => { p.vb = p.joints = null; p.seen = -1e9; }); switchT = 0;
}
function addPlayer(f) { // whoever stands on the left is Yellow
  const p = player(1); p.vb = { x: f.x, y: f.y, sw: f.sw }; p.seen = now(); players.push(p); players.sort((a, b) => a.vb.x - b.vb.x).forEach((q, i) => { q.i = i; }); raisedAt = 0; raiser = null; sfx.choose(); speak('Player two is in!'); stateT = Math.min(stateT, 1.8);
}
const J = () => game && game.coach ? 4.6 : 2.6; // how long the ready screen lasts before the countdown
function join(q) { if (q) game = q; set('join'); lastCount = 9; SECONDS = party ? PARTY_SECONDS : game.seconds || 60; lineUp(here()); music.stop(); speak(game.line); confetti = []; }
function start() { set('play'); wantPlayers = players.length; timeLeft = SECONDS; lost = false; lastCount = 99; for (const p of players) p.mv = freshMoves(); music.start(game.id); game.begin(); sfx.go(); speak('Go!'); }
// Active minutes, kept only on this device
let active = 0; const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
function logTime() { const k = dayKey(); save.days[k] = (save.days[k] || 0) + active; active = 0; const ks = Object.keys(save.days); if (ks.length > 60) delete save.days[ks[0]]; }
function activity() { const m = Math.round(((save.days[dayKey()] || 0) + active) / 60); let run = 0; while (save.days[dayKey(run)] > 30) run++; return m < 1 ? '' : `${m} active ${m === 1 ? 'minute' : 'minutes'} today` + (run > 1 ? `, ${run} days in a row` : ''); }
function finish() {
  logTime();
  set('over'); music.stop(); sfx.end(); const top = Math.max(...players.map(p => p.score)), goals = game.stars[lvl()].map(n => n * (SECONDS / 60) ** 1.1), stars = goals.filter(n => top >= n).length;
  const key = [game.id, save.level, players.length].join('-'), old = party ? Infinity : save.best[key] || 0; result = { best: Math.max(old, top), fresh: top > old, stars, shown: 0 };
  if (auto() && !game.noParty) save.skill[game.id] = clamp((save.skill[game.id] ?? .4) + [-.5, -.15, .25, .6][stars], 0, 2);
  const before = session; session += SECONDS; result.rest = Math.floor(before / 1200) !== Math.floor(session / 1200);
  if (!party) save.best[key] = result.best; save.stars[game.id] = Math.max(save.stars[game.id] || 0, stars); keep();
  const [a, b] = players; if (party) { party.stars += stars; if (b && a.score !== b.score) party.wins[a.score > b.score ? 0 : 1]++; party.i++; }
  if (result.fresh || stars === 3 || party && party.i === party.order.length) partyTime();
  if (game.noParty) speak('Looking good!'); else if (b) speak(a.score === b.score ? "It's a tie!" : NAMES[a.score > b.score ? 0 : 1] + ' wins!'); else speak(top + (top === 1 ? ' point!' : ' points!'));
}
const partyTime = () => confettiRain();
function useTiles(dt) { // hold a hand over a tile to choose it
  uiT += dt;
  for (const t of tiles.slice()) {
    if (t.off) continue; const inside = players.flatMap(p => p.hands).some(h => fresh(h) && Math.abs(h.x - t.x) < t.w / 2 && Math.abs(h.y - t.y) < t.h / 2) && !useMouse && uiT > .8;
    if (inside && !t.in) sfx.hover(); t.in = inside; t.hold = inside ? t.hold + dt / .75 : Math.max(0, t.hold - dt * 3);
    if (t.hold >= 1) { sfx.choose(); t.hold = 0; t.act(); if (t.stay) t.hold = -.5; return; }
  }
}
function update(dt) {
  effects(dt); const gone = missing(); lost = state === 'play' && gone;
  if (lost) { // someone walked off: offer a way on without needing the remote
    lostT += dt; const stay = players.filter(p => now() - p.seen < 1500);
    if (lostT > 4 && !tiles.length && stay.length) { const w = Math.min(380, W * .42); tiles = [tile(W / 2 - w / 2 - 14, 700, w, 200, () => { for (const p of players) if (!stay.includes(p)) game.drop?.(p); players = stay; stay[0].i = 0; wantPlayers = 1; tiles = []; lostT = 0; }, label('Play on alone', 50, w), { col: '#1c7a45' }), tile(W / 2 + w / 2 + 14, 700, w, 200, hub, label('All games', 50, w), { col: '#4a1f5c' })]; uiT = 0; }
    if (tiles.length) useTiles(dt); if (lostT > 120) hub(); return;
  }
  if (lostT && state === 'play') { lostT = 0; tiles = []; }
  if (state !== 'hub' && state !== 'play' && gone) { lostT += dt; if (lostT > 90) { hub(); return; } } else lostT = 0; // everyone left: back to the menu
  stateT += dt; for (const t of tiles) if (t.game) t.off = !!blocked(t.game);
  if (state === 'play' && blocked(game)) { hub(); return; }
  if (state === 'hub' && raiser && now() - raisedAt > 700 && !players[0].hands.some(h => fresh(h) && h.y < reach(players[0]).y + 60)) { const f = raiser; players = [player(0)]; players[0].vb = { x: f.x, y: f.y, sw: f.sw }; players[0].seen = now(); raisedAt = 0; raiser = null; sfx.hover(); }
  if (tiles.length) useTiles(dt);
  if (state === 'join') {
    // A second player joins by raising a hand, any time before the countdown ends
    if (!useMouse && !save.people && players.length === 1 && raiser && now() - raisedAt > 350) addPlayer(raiser);
    if (!save.people && players.length > 1 && gone && stateT < J()) { switchT += dt; if (switchT > 4) { players = players.filter(p => now() - p.seen < 1500); if (!players.length) players = [player(0)]; players[0].i = 0; switchT = 0; } } else switchT = 0;
    if (missing()) stateT = Math.min(stateT, 1.6); const n = 3 - Math.floor(stateT - J()); if (stateT > J() && n !== lastCount && n > 0) { lastCount = n; sfx.tick(); } if (stateT > J() + 3) start();
  } else if (state === 'play') {
    if (players.some(p => p.cross && now() - p.cross > 1000)) { togglePause(); return; }
    timeLeft -= dt; active += dt; const c = Math.ceil(timeLeft); if (c <= 5 && c > 0 && c !== lastCount) { lastCount = c; sfx.tick(); }
    if (timeLeft <= 0) finish(); else game.update(dt);
  } else if (state === 'over') {
    if (result.shown < result.stars && stateT > .6 + result.shown * .45) sfx.star(result.shown++);
    const more = party && party.i < party.order.length; if (more && stateT > 9) { join(party.order[party.i]); return; }
    if (stateT > 2.2 && !tiles.length) { const w = Math.min(330, W * .4); for (const [i, s, f, col] of [[-1, more ? () => 'Next game: ' + Math.ceil(9 - stateT) : 'Play again', more ? () => join(party.order[party.i]) : () => { if (party) { party.i = 0; party.wins = [0, 0]; party.stars = 0; join(party.order[0]); } else join(); }, game.bg[0]], [1, 'All games', hub, '#4a1f5c']]) tiles.push(tile(W / 2 + i * (w / 2 + 14), 810, w, 160, f, label(s, 46, w), { col })); uiT = 0; }
  }
}
function togglePause() {
  if (state === 'home') return; paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; for (const p of players) p.cross = 0;
  if (paused) { behind = tiles; const w = Math.min(360, W * .42); tiles = [tile(W / 2 - w / 2 - 14, 640, w, 220, togglePause, label('Keep playing', 52, w), { col: '#1c7a45' }), tile(W / 2 + w / 2 + 14, 640, w, 220, () => { togglePause(); hub(); }, label('All games', 52, w), { col: '#4a1f5c' })]; } else { tiles = behind; behind = []; }
  uiT = 0; focus = -1;
}

// ---- Drawing ----
function scenery(t, [a, b]) { // backdrop when there is no camera picture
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
  if (useMouse) return ''; if (linkTip()) return linkTip(); const p = players[0], [vw] = vid(); if (now() - p.seen > 1500) return 'Step into view of the camera';
  if (light < 42) return 'It is dark. Turn on a light to help the camera'; if (p.vb.sw / vw > .34) return 'Move back a little so your arms fit'; if (p.vb.sw / vw < .035) return 'Come a little closer'; return '';
}
function draw(T) {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  if (state === 'home' || useMouse || cartoon) { scenery(T / 1000, game ? game.bg : ['#5b1a8c', '#6a23a0']); if (cartoon && state !== 'home') drawPeople(T); } else { g.clearRect(0, 0, W, H); if (!(P3.ready && game && (game.ownPeople && state === 'play' || coaching()))) { g.fillStyle = game ? game.tint : '#2a0a4455'; g.fillRect(0, 0, W, H); } }
  if (state === 'home') {
    const s = Math.min(1.2, W / 1400); GAMES.forEach((q, i) => { g.save(); g.translate(W * [.1, .9, .12, .88][i], 1000 * [.2, .2, .8, .8][i] + Math.sin(T / 700 + i) * 14); g.rotate(Math.sin(T / 1100 + i * 2) * .12); q.icon(0, 0, s, T); g.restore(); }); return;
  }
  const two = players.length > 1, tip = advice(); g.save(); if (shake) g.translate(rnd(-22, 22) * shake, rnd(-22, 22) * shake);
  if (state === 'play') { game.draw(T); drawDrops(); if (!game.ownPeople) drawHands(T, game.blades); drawPops(); } g.restore();
  if (flash) { g.fillStyle = `rgba(255,255,255,${flash * .75})`; g.fillRect(0, 0, W, H); }
  if (state === 'hub') { fit('Wave Arcade', 78, 92); fit(tip || (useMouse ? 'Click a game' : 'Hold your hand over a game'), 162, 42, '#ffe45c'); if (activity()) fit(activity(), 862, 38); if (soundTip()) fit(soundTip(), 925, 38, '#ffe45c'); }
  if (state === 'join') {
    if (missing()) { fit(two ? 'Both players, step into view' : 'Step into view of the camera', 430, 84); if (two) fit(players.filter(p => now() - p.seen < 1500).length + ' of 2 found. Stand side by side', 540, 56, '#ffe45c'); }
    else if (stateT > J()) text(clamp(3 - Math.floor(stateT - J()), 1, 3), W / 2, 480, 300);
    else if (game.coach) { fit((party ? 'Game ' + (party.i + 1) + ' of ' + party.order.length + ': ' : '') + game.title, 95, 104); fit(game.line, 190, 58); coach(game.coach(), T); fit(game.tip(), 868, 48, '#ffe45c'); fit(two ? '2 players' : save.people ? '1 player' : others.length ? 'Second player: raise a hand to join' : '1 player. A friend can raise a hand to join', 940, 42, !two && others.length ? '#7be04a' : '#fff'); }
    else { if (party) fit('Game ' + (party.i + 1) + ' of ' + party.order.length, 70, 50, '#ffe45c'); game.icon(W / 2, 290, 1.5, T); fit(game.title, 520, 110); fit(game.line, 630, 66); fit(game.tip(), 715, 50, '#ffe45c'); if (!useMouse) fit(two ? '2 players' : save.people ? '1 player' : others.length ? 'Second player: raise a hand to join' : '1 player. A friend can raise a hand to join', 830, 50, !two && others.length ? '#7be04a' : '#fff'); }
    if (two && !missing() && !(game.coach && stateT < J())) { tags(); const [a, b] = players.map(reach); if (Math.abs(a.x - b.x) < Math.max(a.sw, b.sw) * 2.6) fit('Spread out a little so you do not bump', 910, 46, '#ff9aa5'); }
  }
  if (state === 'play') {
    text(players[0].score, 50, 75, 110, COLORS[0], 'left'); if (two) text(players[1].score, W - 50, 75, 110, COLORS[1], 'right');
    const c = Math.max(0, Math.ceil(timeLeft)); text(c, W / 2, 68, 84, c <= 10 ? '#ff7a85' : '#fff'); if (two && stateT < 4) tags();
    if (lost) { g.fillStyle = INK + 'b0'; g.fillRect(0, 0, W, H); fit(two ? 'Waiting for both players to be in view' : 'Paused: step back into view', 430, 80); }
  }
  if (state === 'over') {
    g.fillStyle = INK + 'a0'; g.fillRect(0, 0, W, H);
    if (two) { const [a, b] = players, ended = party && party.i === party.order.length, sa = ended ? party.wins[0] : a.score, sb = ended ? party.wins[1] : b.score, tie = sa === sb, w = sa > sb ? a : b; fit(game.noParty ? 'Looking good!' : tie ? (ended ? 'The party is a tie!' : "It's a tie!") : NAMES[w.i] + (ended ? ' wins the party!' : ' wins!'), 120, 130, tie ? '#fff' : COLORS[w.i]); players.forEach((p, i) => { const x = W / 2 + (i ? 1 : -1) * Math.min(330, W * .25); text(p.score, x, 290, 190, COLORS[i]); fit(game.summary(p), 415, 38, '#fff', x, W * .42); }); }
    else { fit(game.noParty ? 'Looking good!' : "Time's up!", 95, 90); text(players[0].score, W / 2, 255, 210, COLORS[0]); fit(game.summary(players[0]), 410, 50); }
    for (let i = 0; i < 3; i++) { const on = i < result.shown, k = on ? 1 + .3 * Math.max(0, 1 - (stateT - .6 - i * .45) * 4) : 1; star(W / 2 + (i - 1) * 140, 530, 56 * k, on ? '#ffd21f' : '#6a5575'); }
    fit(party ? (party.i === party.order.length ? 'Party over! ' : '') + (two ? `Rounds won: Yellow ${party.wins[0]}, Blue ${party.wins[1]}` : `Party stars: ${party.stars} of ${party.i * 3}`) : result.fresh ? 'New best score!' : 'Best score: ' + result.best, 650, 48, '#ffe45c'); if (result.rest) fit('Lots of moving! Time for a drink of water?', 708, 38, '#bdf4ff');
  }
  if (paused) { g.fillStyle = INK + 'c0'; g.fillRect(0, 0, W, H); fit('Paused', 300, 180); if (!useMouse) fit('Tip: cross your arms above your head to pause', 460, 44, '#ffe45c'); }
  drawTiles(T); if (state !== 'play' && state !== 'join' || paused || lost) drawHands(T); drawConfetti();
  if (showStats) text(`Tracking ${stats.fps.toFixed(0)} per second, ${stats.ms.toFixed(0)} ms, ${stats.mode}, delay ${stats.lag.toFixed(0)} ms, light ${light.toFixed(0)}`, 30, 975, 26, '#fff', 'left');
}
function tags() { for (const p of players) if (p.vb) { const c = reach(p); text(NAMES[p.i], c.x, clamp(c.y - c.sw * 1.75, 210, 900), 46, COLORS[p.i]); } }
let prev = now(), showStats = false;
const coaching = () => state === 'join' && game.coach && !missing() && stateT <= J();
function show3D() {
  const own = game && game.ownPeople && state === 'play', c = game ? rgb(game.bg[0]) : [.2, .1, .3]; World.on = !!(own && game.needs3D && World.ready && World.vp); P3.back = c; P3.clear = World.on ? [...World.hue(World.sky.low), 1] : own && !cartoon ? [...c, .94] : coaching() && !cartoon ? [...c, .86] : null; P3.flush(); World.list.length = 0;
}
function loop() {
  requestAnimationFrame(loop); // first, so one bad frame can never stop the game
  const T = now(), dt = Math.min(.05, (T - prev) / 1000); prev = T; if (tracking && !useMouse) frameView(dt);
  glide(dt); if (!paused) update(dt); else useTiles(dt); music.sync(held()); draw(T); show3D();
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
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.target.tagName === 'SELECT') return; if (k === 'p') togglePause(); if (k === 'g') goHub(); if (k === 'm') toggle('music'); if (k === 'f') toggleFull(); if (k === 't') showStats = !showStats; const t = tiles[+k - 1]; if (t && !t.off) { t.act(); return; }
  // TV remotes send arrow keys, OK and Back
  const way = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k], cur = tiles[focus];
  if (way && tiles.length) { e.preventDefault(); let best = -1, score = 1e9; tiles.forEach((t, i) => { if (t.off || i === focus) return; const dx = t.x - (cur ? cur.x : W / 2), dy = t.y - (cur ? cur.y : 200), on = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); if (on > 5 && on + off * 2.5 < score) { score = on + off * 2.5; best = i; } }); focus = best >= 0 ? best : cur ? focus : tiles.findIndex(t => !t.off); }
  if (k === 'enter' && cur && !cur.off) { sfx.choose(); cur.act(); } if (k === 'escape' || k === 'xf86back' || e.keyCode === 10009 || e.keyCode === 461) { if (state !== 'home') e.preventDefault(); if (state === 'play' && !paused) togglePause(); else goHub(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) togglePause(); if (!document.hidden) ac?.resume?.(); });
try { self.speechSynthesis?.getVoices(); } catch {} // browsers load the voice list only after it is first asked for
document.fonts.load('40px Lilita'); loop();
