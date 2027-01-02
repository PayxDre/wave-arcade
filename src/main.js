// ---- Screens: hub, setup, join, play, over ----
// The TV version has no camera picture, so it draws cartoon players instead (see link/tv.js)
let cartoon = false, drawPeople = () => {}, linkTip = () => '', soundTip = () => '';
let state = 'home', stateT = 0, game = null, tiles = [], timeLeft = 0, paused = false, lost = false, lastCount = 0, wantPlayers = 1, result = null, party = null, focus = -1, uiT = 0, switchT = 0, behind = [], lostT = 0, session = 0;
const held = () => paused || lost, away = p => !useMouse && now() - p.seen > 1500;
// One or two players: wait for everyone. In a group someone is always walking past, so keep going until half have left
const missing = () => { const n = players.filter(away).length; return state === 'play' ? players.every(p => now() - p.seen > 3500) : n > 0; };
// While someone is out of view, look for one more person than usual, in case an onlooker has taken their place
const wantNow = () => { if (useMouse) return 1; const n = Math.max(players.length, state === 'join' || state === 'play' ? Math.min(save.people || 0, MOST) : 0); return n < 3 ? Math.max(1, n) : Math.min(6, n + (n < MOST || players.some(away) ? 1 : 0)); };
const wantMore = () => +(!useMouse && players.length < MOST && ['hub', 'pick', 'join', 'play', 'over'].includes(state));
const blocked = q => q.needsBody && useMouse ? 'Needs the camera' : q.needs3D && !(P3.ready && World.ready) ? (stateT < 9 ? 'Getting ready' : 'Needs a newer device') : '';
let page = 0; // which place in town is open, see town.js
const playable = () => GAMES.filter(q => !blocked(q)), here = () => useMouse ? 1 : save.people || players.filter(p => now() - p.seen < 1500).length || 1;
function set(s) { if (s !== 'play' && state !== 'home' && !(s === 'hub' && state === 'hub')) wipeAt = now(); state = s; stateT = uiT = 0; tiles = []; focus = -1; settled = s !== 'play'; for (const p of players) for (const h of p.hands) h.trail = []; }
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
  const p = player(players.length); p.vb = { x: f.x, y: f.y, sw: f.sw }; p.rawX = f.x; p.rawY = f.y; p.seen = now(); p.at = now() - 60; const spare = [0, 1, 2, 3, 4].find(i => !players.some(q => q.i === i)); p.i = spare; players.push(p); const had = players.map(q => [q, outfit(q.i)]); players.sort((a, b) => a.vb.x - b.vb.x).forEach((q, i) => { q.i = i; }); for (const [q, o] of had) putOn(q.i, o); raisedAt = 0; raiser = null; sfx.choose(); if (!quiet) { speak(nameOf(p) + ' is playing!'); sfx.gold(); } stateT = Math.min(stateT, L() ? stateT : 1.8);
}
const lineOf = q => typeof q.line === 'function' ? q.line() : q.line;
const J = () => L() + (lessonOf() ? RECAP : 3.2); // how long the ready screen lasts before the countdown
// ---- Choosing a character. Everyone in view sees theirs copying them, and changes it by hand ----
let after = null, dressAt = {}, wardrobe = [];
function pickScreen(then = null, club = false) {
  pickClub = club; set('pick'); music.start('menu'); after = then; if (!club) save.picked = 1; game = null; wantPlayers = useMouse ? 1 : MOST; for (const p of players) p.set = 0; newcomers = []; dressAt = {}; if (!party && players.length > 1 && players.some(away)) players = [players[0]]; if (players.length === 1 && !save.names[players[0].i]) players[0].i = 0; confetti = []; speak('Who are you? Pick your character! Then touch the green check.'); pickTiles();
}
const nearby = p => { const C = castNow(), k = C.indexOf(looksNow()[p.i]); for (const d of [1, -1, 2, -2, 3]) Sculpt.want(LOOKS[C[(k + d + C.length * 2) % C.length]]); };
const wear = (p, l) => { looksNow()[p.i] = l; nearby(p); remember(p); dressAt[p.i] = stateT; sfx.choose(); speak(LOOKS[l].name + (LOOKS[l].quip ? '. ' + LOOKS[l].quip : '')); const c = reach(p); splash(c.x, c.y - c.sw * .5, '#fff', 14, 1.1); };
const worn = (l, p) => l !== ME && players.some(q => q !== p && looksNow()[q.i] === l), nextLook = (p, d) => { const C = castNow(); let k = C.indexOf(looksNow()[p.i]); do k = (k + d + C.length) % C.length; while (worn(C[k], p)); return C[k]; };
let pickFor = 0;
// After choosing, people often shuffle about. Shirt colours put each character back on the right person
let dressed9 = false; function dress() { const free = wardrobe.slice(); for (const p of players) { if (!p.top || !free.length) continue; const d = free.map(w => Math.hypot(...w.top.map((v, i) => v - p.top[i]))), k = d.indexOf(Math.min(...d)); if (d[k] < 55 && players.every(q => q === p || !q.top || Math.hypot(...q.top.map((v, i) => v - free[k].top[i])) >= d[k])) { const o = free[k].o, mine = outfit(p.i), from = players.find(q => q !== p && save.looks[q.i] === o[0]); if (from) putOn(from.i, mine); putOn(p.i, o); free.splice(k, 1); } } }
function join(q) { Sculpt.want(...players.map(lookOf), ...(((q || game).cast || (() => []))())); newcomers = []; hello = null; stopHold = 0; quickStart = state === 'over' || state === 'join'; tryOn = null; if (q) game = q; set('join'); lastCount = 9; SECONDS = party ? PARTY_SECONDS : game.seconds || 60; lineUp(here()); music.stop(); speak(L() ? 'Who wants to play? Put your hand up high!' : lineOf(game)); confetti = []; if (!party) tiles = [tile(130, 80, 220, 116, () => { hub(); }, label('Back', 46, 220), { col: '#2a1458', slow: 1.2, say: 'Back' })]; learned = false; lesson = null; dressed9 = false; stuck = { t: 0, i: 0, on: 0 }; }
function start() { calls = []; handTally = [{ n: 0 }, { n: 0 }]; if (save.way > 1) say2(WAYS[save.way] + '. You can change that in Settings', 4500); tiles = []; parked.length = 0; newcomers = []; hello = null; stopHold = 0; slowBy = 1; set('play'); wantPlayers = players.length; timeLeft = SECONDS; lost = false; lastCount = 99; for (const p of players) { p.mv = freshMoves(); p.shownFor = undefined; p.scoredAt = -9; } music.start(game.id); game.begin(); sfx.go(); speak('Go!'); meter = { frames: 0, time: 0, away: 0 }; startedAt = nudgedAt = now(); guest = null; visits = 0; stopFor = 0; }
// Active minutes, kept only on this device
let active = 0; const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
function logTime() { const k = dayKey(); save.days[k] = (save.days[k] || 0) + active; active = 0; const ks = Object.keys(save.days); if (ks.length > 60) delete save.days[ks[0]]; }
function activity() { const m = Math.round(((save.days[dayKey()] || 0) + active) / 60); let run = 0; while (save.days[dayKey(run)] > 30) run++; return m < 1 ? '' : `${m} active ${m === 1 ? 'minute' : 'minutes'} today` + (run > 1 ? `, ${run} days in a row` : ''); }
// ---- Player feedback: a thumbs up or down after each round, plus how well it ran. Kept on this device; the report shows it ----
let meter = { frames: 0, time: 0, away: 0 }, entry = null;
function note() {
  entry = { g: game.title, n: players.length, l: LEVELS[save.level] + (save.way ? ', ' + WAYS[save.way] : ''), s: players.map(p => p.score).join(' and '), st: result.stars, d: Math.round(meter.frames / Math.max(1, meter.time)), t: Math.round(stats.fps), lag: Math.round(stats.lag), away: Math.round(meter.away), hands: useMouse ? '' : handNote(), sum: game.summary(players[0]), r: 0 };
  save.log = [...(save.log || []), entry].slice(-30);
}
const logLines = n => (save.log || []).slice(-n).reverse().map(e => [`${e.g}: ${['no vote', 'FUN', 'NOT FUN'][e.r]}, ${e.n === 1 ? '1 player' : e.n + ' players'}, ${e.l}, score ${e.s}, ${e.st} of 3 stars`, `${e.sum}. Screen ${e.d}/s, tracking ${e.t}/s, delay ${e.lag} ms, out of view ${e.away} s`]);
function report() {
  set('report'); game = null; const w = Math.min(330, W * .24), copy = navigator.clipboard && self.isSecureContext; let said = '';
  tiles.push(tile(W * .97 - w / 2, 95, w, 130, hub, label('All games', 46, w), { col: '#7c5cff' }));
  if (copy) tiles.push(tile(W * .03 + w / 2, 95, w, 130, () => { navigator.clipboard.writeText('Wave Arcade report\n' + logLines(30).map(l => l.join('\n  ')).join('\n')).then(() => { said = 'Copied!'; }, () => { said = 'Click me with a mouse'; }); }, label(() => said || 'Copy the text', 46, w), { col: '#2a1458', stay: true }));
}
function votes() { // big enough to choose by hand, and out of the way of the main buttons
  if (W < 1250) return; const mine = entry; [[-1, 1, 'Fun!', '#1c7a45'], [1, 2, 'Not fun', '#9f1239']].forEach(([s, r, say, col]) => tiles.push(tile(W / 2 + s * Math.min(690, W / 2 - 130), 690, 190, 176, () => { mine.r = r; keep(); sfx.pass(); }, () => {
    const on = mine.r === r; g.globalAlpha *= mine.r && !on ? .35 : 1; circle(0, -22, 48, '#ffd21f'); eyes(0, -28, 48); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); if (r === 1) g.arc(0, -20, 24, .3, Math.PI - .3); else g.arc(0, 14, 22, Math.PI + .5, -.5); g.stroke(); fit(on ? 'Thanks!' : say, 62, 38, '#fff', 0, 190);
  }, { col, stay: true })));
}
// ---- A little help for someone who is stuck, now and then ----
const CHATTY = ['memory', 'quick', 'dance', 'shape']; // their own voice matters more
let learned = false, nudgedAt = 0; function nudge() { if (game.noParty || game.adult || paused || guest || CHATTY.includes(game.id) || !hush()) return; const T = now(), last = Math.max(nudgedAt, startedAt, ...players.map(p => p.goodAt || 0)); if (T - last > (tiny() ? 9000 : 13000) && timeLeft > 8) { nudgedAt = T; const s = game.id === 'cookie' || game.id === 'cook' ? game.tip() : lineOf(game); say2(s, 3500); speak(s); sfx.hover(); } }
let startedAt = 0;
// ---- Munch drops in on most games. Tickle him and he hands over a present ----
let guest = null, visits = 0; const SHY = ['hero', 'homer', 'cook', 'cookie', 'memory', 'play', 'mirror', 'dance', 'quick', 'beat', 'shape', 'sky', 'saves', 'bowl']; // no room for him, or no free hand
function visit(dt) {
  if (party && SECONDS < 41 && visits > 0) return; const done = 1 - timeLeft / SECONDS; if (!guest) { if (game.kids || game.adult || save.guest === false || SHY.includes(game.id) || (game.id === 'ko' && many()) || !hush(2000) || visits > 1 || timeLeft < 9 || done < [.32, .7][visits]) return; const p = pick(players.filter(p => !away(p)).concat(players[0])), s = pick([-1, 1]), [x, y] = spot(p, s * 1.45, -.75, 150); guest = { x, y: clamp(y, 260, 700), t: 0, n: 0, s, wob: 0, near: true }; visits++; say2('Munch is here! Tickle him!', 3200); speak('Tickle Munch!'); sfx.hover(); return; }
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
const dayGame = () => { const list = GAMES.filter(q => !q.noParty && !q.kids && !q.adult), d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); return list[Math.floor(hash(d) * list.length)]; }, dayDone = () => save.daily === dayKey();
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
  uiT += dt; steady(dt); const map = mapped(); const T = now(), over = (t, h, pad = 0) => Math.abs((map ? h.cx : h.x) - t.x) < t.w / 2 + pad && Math.abs((map ? h.cy : h.y) - t.y) < t.h / 2 + pad; let found = null;
  if (!useMouse) for (const p of players) p.hands.forEach((h, i) => {
    if (!fresh(h) || (map ? h.low || h.cx === undefined : resting(p, i, h))) { h.on = null; return; } const sw = reach(p).sw; let t = h.on && tiles.includes(h.on) && !h.on.off && over(h.on, h, map ? 44 : Math.min(46, sw * .22)) ? h.on : tiles.find(t => !t.off && (!t.own || t.own === p) && over(t, h)); // sticky edges
    if (t && uiT < .6) h.was = t; if (t && h.was === t && uiT < (map ? 1.5 : 2.6)) { h.on = null; return; } if (h.was && h.was !== t) h.was = null; // a hand already there when the screen appears must move first
    if (t !== h.on) { h.on = t || null; h.onAt = T; } if (!t) return; const calmHand = Math.hypot(h.vx, h.vy) < sw * (map ? 7 : h === gripHand ? 3.8 : 2.2), high = (map ? h.cy : h.y) - (h === gripHand ? 120 : 0); if (calmHand && T - h.onAt > 120 && (!found || high < found.high)) found = { t, h, high, p };
  });
  if (found && found.t !== grip) { sfx.hover(); found.t.told = false; } if (found && found.t.say && !found.t.told && found.t.hold > .22) { found.t.told = true; speak(found.t.say); } grip = found ? found.t : grip; gripHand = found ? found.h : gripHand;
  for (const t of tiles.slice()) {
    if (t.off) continue; t.in = !!found && found.t === t; if (t.in) { const h = found.h, x = pointX(h), y = pointY(h); if (!t.spot || !t.hold || Math.hypot(x - t.spot[0], y - t.spot[1]) > (map ? 170 : Math.max(85, reach(found.p).sw * .6))) { if (t.spot) t.hold = Math.min(t.hold, 0); t.spot = [x, y]; } } // a hand drifting across a big card is not choosing it
    t.hold = t.in ? t.hold + dt / (t.slow || 1.5) : Math.max(0, t.hold - dt * (map ? .7 : t.hold > 0 && !found ? .9 : 2.4)); // a dropped frame or a wobble only pauses it
    if (t.hold >= 1) { sfx.choose(); t.hold = 0; grip = null; for (const p of players) for (const h of p.hands) { h.was = t; h.on = null; } t.act(); if (t.stay) t.hold = -.6; return; }
  }
  if (!found) grip = null;
}
// A ring round the hand fills up while choosing
function drawGrip() { if (state === 'hub' && shelfOn()) return; for (const t of tiles) if (t.in && t.hold > 0 && gripHand && fresh(gripHand)) { const x = pointX(gripHand), y = pointY(gripHand); g.lineCap = 'round'; ring(x, y, 62, INK + 'c0', 22); g.strokeStyle = '#7be04a'; g.lineWidth = 14; g.beginPath(); g.arc(x, y, 62, -TAU / 4, -TAU / 4 + TAU * Math.min(1, t.hold)); g.stroke(); } }
function update(dt) {
  guide(dt);   effects(dt); const gone = missing(); lost = state === 'play' && gone;
  if (lost) { // someone walked off: offer a way on without needing the remote
    lostT += dt; if (lostT > 1.5 && !tiles.length) { const w = Math.min(420, W * .4); tiles = [tile(W / 2, 850, w, 200, hub, T => { houseIcon(0, -16, 1.2); fit('Pick another game', 74, 36, '#fff', 0, w - 24); }, { col: '#a3162c', say: 'Pick another game' })]; uiT = 0; }
    if (tiles.length) useTiles(dt); if (lostT > 45) hub(); return;
  }
  if (lostT && state === 'play') { lostT = 0; tiles = []; }
  if (state !== 'hub' && state !== 'play' && gone) { lostT += dt; if (lostT > 90) { hub(); return; } } else lostT = 0; // everyone left: back to the menu
  stateT += dt; for (const t of tiles) if (t.game) t.off = !!blocked(t.game);
  if (state === 'play' && blocked(game)) { hub(); return; }
  if (state === 'hub' && raiser && now() - raisedAt > 900 && !players[0].hands.some(h => fresh(h) && h.y < reach(players[0]).y + 60)) { const f = raiser; players = [player(0)]; players[0].vb = { x: f.x, y: f.y, sw: f.sw }; players[0].rawX = f.x; players[0].rawY = f.y; players[0].at = now() - 60; players[0].seen = now(); raisedAt = 0; raiser = null; sfx.hover(); }
  if (state === 'pick') pickUpdate(); if (state === 'write') writeUpdate(dt); else if (state === 'hub' && shelfOn() && uiT > .35 && Sweep.watch(dt, shelfTurn)) { uiT += dt; steady(dt); for (const t of tiles) { t.in = t.arrow === Sweep.side && !!Sweep.side; t.hold = t.in ? Sweep.hold : 0; } grip = null; } else if (tiles.length) useTiles(dt);
  if (state !== 'join') lesson = null;
  if (state === 'join') {
    // put each character back on the right person before the countdown, never in the middle of it
    if (wardrobe.length && !party?.i && stateT > .7 && stateT < J() && !dressed9 && players.every(p => p.top)) { dressed9 = true; dress(); }
    if (lesson && stateT > J()) lesson = null; if (!lesson && !learned && !gathering() && !missing() && stateT >= L() && stateT < J()) { learned = true; if (teachFirst()) learnStart(); else { speak(lineOf(game)); tiles = tiles.filter(t => t.say === 'Back'); tiles.push(tile(W - 190, 80, 320, 116, () => learnStart(), label('Show me how', 42, 320), { col: '#0b6fae', slow: 1.1, say: 'Show me how' })); } } if (lesson && !missing()) learn(dt);
    // A second player joins by raising a hand, any time before the countdown ends
    if (L()) gatherTiles(); if (stateT < J()) { const n = ready2(); if (n) { newcomers = newcomers.filter(q => q !== n); addPlayer(n.f); if (L()) stateT = Math.min(stateT, L() - 6); } else if (L() && gathering() && newcomers.some(n => n.up)) stateT = Math.min(stateT, L() - 2); } if (L() && !gathering() && lastCount === 9) lastCount = 8;
    if (players.length > 1 && gone && stateT < J()) { switchT += dt; if (switchT > 5) { players = players.filter(p => now() - p.seen < 1500); if (!players.length) players = [player(0)]; players[0].i = 0; switchT = 0; } } else switchT = 0;
    if (!sorted && !missing() && players.length > 1 && players.some((p, i) => i && p.vb.x < players[i - 1].vb.x)) players.sort((a, b) => a.vb.x - b.vb.x).forEach((p, i) => { p.i = i; }); // number everyone from left to right
    if (missing()) stateT = Math.min(stateT, L() ? Math.max(1.6, L() - 3) : 1.6); const n = 3 - Math.floor(stateT - J()); if (stateT > J() && n !== lastCount && n > 0) { lastCount = n; sfx.tick(); tiles = []; } if (stateT > J() + 3) start();
  } else if (state === 'play') {
    if (players.some(p => p.cross && now() - p.cross > 1000)) { togglePause(); return; }
    if (comeAndGo(dt)) { music.sync(false); return; } if (watchStop(dt)) return;
    timeLeft -= dt; active += dt; const c = Math.ceil(timeLeft); if (c <= 5 && c > 0 && c !== lastCount) { lastCount = c; sfx.tick(); }
    if (timeLeft <= 0) finish(); else { const before = players.map(p => helped(p) ? p.score : -9e9); stopFor -= dt; game.update(stopFor > 0 ? dt * .06 : dt); players.forEach((p, i) => { if (p.score < before[i]) p.score = before[i]; }); if (state === 'play') { nudge(); unstick(dt); visit(dt); } }
  } else if (state === 'over') {
    if (result.shown < result.stars && stateT > .6 + result.shown * .45) sfx.star(result.shown++);
    const more = party && party.i < party.order.length; if (more && stateT > 9) { join(party.order[party.i]); return; }
    if (stateT > 2.2 && !tiles.length) { const w = Math.min(330, W * .4); for (const [i, s, f, col] of [[-1, more ? () => 'Next game: ' + Math.ceil(9 - stateT) : 'Play again', more ? () => join(party.order[party.i]) : () => { if (party) { party.i = 0; party.wins = Array(MOST).fill(0); party.stars = 0; join(party.order[0]); } else join(); }, '#7c5cff'], [1, 'All games', hub, '#2a1458']]) tiles.push(tile(W / 2 + i * (w / 2 + 14), 908, w, 116, f, label(s, 44, w), { col })); votes(); uiT = 0; }
  }
}
// Start tracking afresh: both hands on, everyone found again, and the camera engine restarted
function resetTracking() {
  save.way = 0; keep(); for (const p of players) { p.joints = p.top = null; p.hands = [hand(), hand()]; p.mv = freshMoves(); p.both = 0; } self.restartTracking?.(); say2('Tracking restarted. Stand in the center'); if (paused) togglePause();
}
function togglePause() {
  if (state === 'home') return; paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; for (const p of players) p.cross = 0;
  if (paused) { behind = tiles; const w = Math.min(360, W * .42); stopTiles(); speak('Do you want to stop, or keep playing?'); } else { tiles = behind; behind = []; }
  uiT = 0; focus = -1;
}

// ---- Drawing ----
const scenePic = { key: '', c: null }; let wipeAt = -1e9;
// Screens melt into each other: the new one comes up through a wash of color
function wipe(T) { const k = (T - wipeAt) / 380; if (k >= 1 || k < 0) return; g.globalAlpha = (1 - k) ** 2 * .9; g.fillStyle = game ? shade(game.bg[0], -.15) : '#2a1458'; g.fillRect(-10, -10, W + 20, H + 20); g.globalAlpha = 1; }
function scenery(t, [a, b]) { // backdrop when there is no camera picture
  if (artUp()) return;
  const place = sceneFor(); if (place) { // painted once, then reused until the place or the screen size changes
    const t = g.getTransform ? g.getTransform().a : 1, photo = Art.place(place), key = [place, place === 'show' && game.id, Math.round(W), t.toFixed(3), !!photo].join(); if (scenePic.key !== key) { const c = scenePic.c ||= document.createElement('canvas'), main = g; c.width = Math.ceil(W * t); c.height = Math.ceil(1000 * t); g = c.getContext('2d'); g.setTransform(t, 0, 0, t, 0, 0); try { if (photo) { const k = Math.max(W / photo.width, 1000 / photo.height), w = photo.width * k, h = photo.height * k; g.imageSmoothingQuality = 'high'; g.drawImage(photo, (W - w) / 2, (1000 - h) * .6, w, h); } else SCENES[place](); } finally { g = main; } scenePic.key = key; scenePic.made = (scenePic.made || 0) + 1; }
    g.drawImage(scenePic.c, 0, 0, W, 1000); return;
  }
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * .5); g.rotate(t * .03); g.fillStyle = b;
  for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(2400, -300); g.lineTo(2400, 300); g.fill(); } g.restore();
}
function drawTiles(T, only) {
  if (state === 'hub' && shelfOn()) return; for (const t of tiles) {
    if (only ? !only(t) : t.still) continue;
    const at = tiles.indexOf(t), k = clamp((uiT - at * .035) * 5, 0, 1), on = t.in || tiles[focus] === t, z = (1 + spring(t, 'sk', on ? 1 : 0, Math.min(drawStep, 1 / 30), 320, 19) * .07) * (.72 + popOut((uiT - at * .035) / .42) * .28); g.save(); g.translate(t.x, t.y); g.scale(z, z); g.globalAlpha = k;
    if (!t.flat) slab(t.w, t.h, t.col, { hot: t.in || tiles[focus] === t, hold: t.hold }); soft = true;
    t.face(T); soft = false;
    g.restore();
  }
}
function advice() { // the most useful thing to fix about the room, if anything
  if (useMouse) return ''; if (linkTip()) return linkTip(); const p = players[0], [vw] = vid(); if (now() - p.seen > 1500) return 'Stand in the center so the camera can see you';
  if (light < 42) return 'It is dark. Turn on a light to help the camera'; if (p.vb && p.vb.sw / vw < .035) return 'Come a little closer'; return '';
}
function draw(T) {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  if (state === 'home' || useMouse || cartoon) { scenery(T / 1000, game ? game.bg : ['#5b1a8c', '#6a23a0']); if (cartoon && state !== 'home') drawPeople(T); } else { g.clearRect(0, 0, W, H); if (!(P3.ready && game && (game.ownPeople && state === 'play' || coaching() || gathering()) || P3.ready && (state === 'pick' || state === 'over'))) { g.fillStyle = game ? game.tint : '#2a0a4455'; g.fillRect(0, 0, W, H); } }
  if (state === 'home') {
    return;
    const s = Math.min(1.2, W / 1400); GAMES.forEach((q, i) => { g.save(); g.translate(W * [.1, .9, .12, .88][i], 1000 * [.2, .2, .8, .8][i] + Math.sin(T / 700 + i) * 14); g.rotate(Math.sin(T / 1100 + i * 2) * .12); q.icon(0, 0, s, T); g.restore(); }); return;
  }
  const two = players.length > 1, tip = advice(); g.save(); if (shake) { const k = shake * shake * 30, a = T / 24; g.translate(W / 2 + Math.sin(a * 1.7) * k, 500 + Math.cos(a * 2.3) * k); g.rotate(Math.sin(a * 1.3) * k * .0004); g.scale(1 + k * .0032, 1 + k * .0032); g.translate(-W / 2, -500); } // zoomed in just enough that no edge shows // small knocks barely move it, big ones really do
  if (state === 'play') { game.draw(T); drawDrops(); if (!game.ownPeople) drawHands(T, game.blades); drawGuest(T); drawPops(); if (calls.length) drawCalls(drawStep); } g.restore(); if (state === 'play' && !paused && !lost) { drawComing(T); drawStop(T); drawStuck(T); }
  if (flash) { g.fillStyle = `rgba(255,255,255,${flash * .75})`; g.fillRect(0, 0, W, H); }
  if (state === 'hub' && shelfOn()) drawShelf(T, drawStep); else if (state === 'hub') { heading(titles()[0], 96, 110); if (tip || titles()[1]) words(tip || titles()[1], W / 2, 186, 40, tip ? '#ffe45c' : '#ffffffd0', 'center', W * .8); if (soundTip()) fit(soundTip(), 962, 34, '#ffe45c'); }
  if (state === 'join') {
    if (gathering() && !missing()) drawGather(T);
    else if (missing()) { fit(two ? (many() ? 'Everyone, step into view' : 'Both players, step into view') : 'Stand in the center, in view of the camera', 200, 80); if (two) fit(players.filter(p => !away(p)).length + ' of ' + players.length + ' found. Stand side by side', 290, 54, '#ffe45c'); cameraMap(W / 2, 350, Math.min(760, W * .6)); }
    else if (stateT > J()) { titleCard(stateT - J()); const q = stateT - J(), f = q % 1, k = popOut(f * 3.2), n = clamp(3 - Math.floor(q), 1, 3); g.save(); g.translate(W / 2, 585); g.scale(.82, .82); g.globalAlpha = clamp((1 - f) * 5, 0, 1); circle(0, 0, 210 * k, ['#ff5d73', '#ffb400', '#3ecf6b'][3 - n]); ring(0, 0, 210 + f * 130, '#ffffff' + Math.round((1 - f) * 150).toString(16).padStart(2, '0'), 12); g.scale(k, k); plainAt(n, 0, 10, 290, '#ffffff'); g.restore(); }
    else if (lesson) drawLearn(T);
    else if (lessonOf()) { heading((party ? 'Game ' + (party.i + 1) + ' of ' + party.order.length + ': ' : '') + game.title, 84, 104, W / 2, W * .62); note4(lessonOf()[0], 178, 46, '#ffe45c'); coach(watchOnly() && game.coach ? game.coach() : recapList(), T); note4(game.tip(), 905, 44); }
    else { if (party) fit('Game ' + (party.i + 1) + ' of ' + party.order.length, 70, 50, '#ffe45c'); const w = Math.min(760, W * .42); glass(W / 2 - w / 2, 130, w, 650); game.icon(W / 2, 330, 1.5, T); heading(game.title, 536, 104, W / 2, w - 60); fit(lineOf(game), 640, 48, '#fff', W / 2, w - 60); fit(game.tip(), 712, 40, '#ffe45c', W / 2, w - 60); }
    if (two && !missing() && !gathering() && !(lessonOf() && stateT < J())) { tags(); const cs = players.map(reach).sort((a, b) => a.x - b.x); if (cs.some((c, i) => i && c.x - cs[i - 1].x < Math.max(c.sw, cs[i - 1].sw) * (many() ? 2 : 2.6))) fit('Spread out a little so you do not bump', 910, 46, '#ff9aa5'); }
  }
  if (state === 'play') {
    if (!game.noScore) scoreboard(T); if (two && stateT < 4 && !game.big && game.id !== 'memory') tags();
    if (lost) { g.fillStyle = INK + 'c0'; g.fillRect(0, 0, W, H); fit('Come back!', 110, 120); cameraMap(W / 2, 190, Math.min(700, W * .5)); }
  }
  if (state === 'pick') drawPick(T); if (state === 'write' && ink) drawWrite(T);
  if (state === 'report') {
    heading('Your last rounds', 74, 82, W / 2, W * .42); words('Take a photo of this screen to share it', W / 2, 150, 32, '#ffffffc8', 'center'); words(`Graphics: ${gfx.chip || 'none'}, detail ${3 - lean}, sharpness ${Math.round((P3.sharp || 1) * 100)}%${P3.smooth === false ? ', edges plain' : ''}${gfx.notes.length ? ' (' + [...new Set(gfx.notes)].slice(-3).join(', ') + ')' : ''}`, W / 2, 952, 24, '#ffffffa0', 'center', W * .94); if (self.darkNote) words(darkNote(), W / 2, 984, 24, '#ffffffa0', 'center', W * .94); const rows = (save.log || []).slice(-6).reverse(), w = Math.min(1500, W * .94), x = W / 2 - w / 2; if (!rows.length) fit('Play a game first!', 500, 70);
    rows.forEach((e, i) => { const y = 205 + i * 124, q = GAMES.find(q => q.title === e.g); glass(x, y, w, 112, { r: 30 }); if (q) { g.save(); g.translate(x + 66, y + 56); g.scale(.4, .4); q.icon(0, 0, 1, T); g.restore(); } words(e.g, x + 130, y + 38, 40, '#fff', 'left', w * .3); words(e.hands ? 'Hands lost: ' + e.hands : e.sum, x + 130, y + 80, 26, '#cdbbe8', 'left', w * .36); for (let k = 0; k < 3; k++) star(x + w * .44 + k * 40, y + 38, 15, k < e.st ? '#ffd21f' : '#ffffff30'); words('Score ' + e.s, x + w * .44 - 16, y + 80, 28, '#fff', 'left', w * .2); if (e.r) chip(e.r === 1 ? 'Fun' : 'Not fun', x + w * .655, y + 40, 28, e.r === 1 ? '#1c9a4a' : '#b3172f'); words((e.n === 1 ? '1 player' : e.n + ' players') + ', ' + e.l, x + w * .625, y + 82, 24, '#cdbbe8', 'left', w * .17); words(`Screen ${e.d}/s, tracking ${e.t}/s`, x + w - 28, y + 38, 26, '#fff', 'right', w * .2); words(`Delay ${e.lag} ms, unseen ${e.away} s`, x + w - 28, y + 80, 26, '#cdbbe8', 'right', w * .2); });
  }
  if (state === 'over') {
    if (!P3.ready) { g.fillStyle = INK + 'a0'; g.fillRect(0, 0, W, H); }
    podium(); stage(T);
    for (let i = 0; i < 3; i++) { const on = i < result.shown, k = on ? 1 + .3 * Math.max(0, 1 - (stateT - .6 - i * .45) * 4) : 1; star(W / 2 + (i - 1) * 74, 796, 27 * k, on ? '#ffd21f' : '#ffffff38', '#00000000'); }
    fit(now() < notice[1] ? notice[0] : party ? (party.i === party.order.length ? 'Party over! ' : '') + (two ? 'Rounds won: ' + players.map(p => nameOf(p) + ' ' + party.wins[p.i]).join(', ') : `Party stars: ${party.stars} of ${party.i * 3}`) : result.fresh ? 'New best score!' : 'Best score: ' + result.best, 842, 30, '#ffffff'); if (result.rest) fit('Lots of moving! Time for a drink of water?', 965, 34, '#bdf4ff');
  }
  if (paused) { g.fillStyle = '#150830ec'; g.fillRect(0, 0, W, H); heading('Stop or play?', 120, 120); speedDots(); }
  drawGuide(); drawTiles(T); if (state !== 'play' && state !== 'join' || paused || lost || state === 'join' && tiles.some(t => t.in)) { if (state !== 'write') drawHands(T); } if (state !== 'write') drawGrip(); drawConfetti();
  wipe(T); if (showStats) text(`Tracking ${stats.fps.toFixed(0)} per second, ${stats.ms.toFixed(0)} ms, ${stats.mode}, delay ${stats.lag.toFixed(0)} ms, light ${light.toFixed(0)}`, 30, 975, 26, '#fff', 'left');
}
// Scores jump when they change and count up to the new number
const swell = p => 1 + .34 * Math.max(0, 1 - (stateT - (p.scoredAt ?? -9)) * 3.4), tally3 = p => { if (p.shownFor !== p.score) { if (p.shownFor !== undefined && p.score > p.shownFor) p.scoredAt = stateT; if (p.shownFor === undefined || p.score < p.shown || !p.score) p.shown = p.score; p.shownFor = p.score; } p.shown = p.shown < p.score ? Math.min(p.score, p.shown + Math.max(1, (p.score - p.shown) * .22)) : p.score; return Math.round(p.shown); };
// The scoreboard: one pill per player with their character's face, and the clock in the middle
function scoreboard(T) {
  const n = players.length, lead = Math.max(...players.map(p => p.score)), small = n > 2, h = small ? 78 : 92; for (const p of players) {
    const s = String(tally3(p)), i = players.indexOf(p), size = small ? 50 : 62, sw2 = swell(p); g.font = size + 'px Fredoka, sans-serif'; const w = h + Math.max(size * 1.15, g.measureText(s).width) + 38, x = small ? scoreAt(p) - w / 2 : i ? W - 34 - w : 34, y = 24; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(1 + (sw2 - 1) * .5, 1 + (sw2 - 1) * .5); if (away(p)) g.globalAlpha = .45; softShadow(-w / 2, -h / 2, w, h, 6, .5); g.fillStyle = COLORS[p.i]; rounded(-w / 2, -h / 2, w, h, h / 2); g.fill();
    circle(-w / 2 + h / 2, 0, h / 2 - 7, '#ffffff'); const f = portrait(p); if (f) { g.save(); g.beginPath(); g.arc(-w / 2 + h / 2, 0, h / 2 - 7, 0, TAU); g.clip(); g.drawImage(f, -w / 2 + h / 2 - h * .62, -h * .52, h * 1.24, h * 1.075); g.restore(); } g.fillStyle = '#1c0f38'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = size + 'px Fredoka, sans-serif'; g.fillText(s, h / 2 - 8, size * .05); if (n > 1 && lead > 0 && p.score === lead && !game.team) star(w / 2 - 6, -h / 2 + 8, 15, '#ffffff', '#1c0f38'); g.restore();
    if (away(p)) { const k = column(p); note4(nameOf(p) + ', step into the center', 860, 38, COLORS[p.i], clamp(k, 260, W - 260)); } }
  const c = Math.max(0, Math.ceil(timeLeft)), hot = c <= 10, r = 48, pulse = hot && c > 0 ? 1 + .16 * Math.max(0, 1 - (c - timeLeft) * 3) : 1; g.save(); g.translate(W / 2, 70); g.scale(pulse, pulse); circle(0, 0, r + 7, '#140830a6'); g.strokeStyle = '#ffffff33'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = hot ? '#ff5d73' : '#ffffff'; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * clamp(timeLeft / SECONDS, 0, 1)); g.stroke(); g.font = '46px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = hot ? '#ff8d9c' : '#ffffff'; g.fillText(c > 99 ? clock2(c) : c, 0, 3, 76); g.restore();
}
// Where each score goes when there are three or more: along the top, either side of the clock
const scoreAt = p => { const n = players.length, i = players.indexOf(p), l = Math.ceil(n / 2), gap = Math.min(190, (W / 2 - 130) / l); return i < l ? W / 2 - 150 - (l - 1 - i) * gap : W / 2 + 150 + (i - l) * gap; };
// Each game's name drops in, letter by letter, as the countdown runs
function titleCard(t) {
  const s = game.title.toUpperCase(), size = Math.min(190, W * (players.length > 1 && !many() ? .47 : .82) / s.length * 1.55); /* between two players, not over their faces */ g.save(); g.font = size + 'px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const wide = [...s].map(c => g.measureText(c).width * 1.03), all = wide.reduce((a, b) => a + b, 0); let x = W / 2 - all / 2;
  [...s].forEach((c, i) => { const k = popOut((t - .05 - i * .035) / .42), m = x + wide[i] / 2; x += wide[i]; if (t < .05 + i * .035 || c === ' ') return; g.save(); g.translate(m, 215 - (1 - k) * 130 + Math.sin(t * 3 + i * .6) * 4 + Math.abs(i - (s.length - 1) / 2) ** 2 * 26 / s.length); g.rotate((i - (s.length - 1) / 2) * .16 / s.length * 2 + (1 - k) * .5); g.scale(k, k); g.translate(-wide[i] / 2, 0);
    g.fillStyle = '#14083055'; g.strokeStyle = '#14083055'; g.lineWidth = size * .2; g.strokeText(c, 0, size * .09); g.strokeStyle = shade(game.bg[0], -.5); g.lineWidth = size * .2; g.strokeText(c, 0, 0); g.fillStyle = shade(game.bg[0], -.3); g.fillText(c, 0, size * .055); const f = g.createLinearGradient(0, -size * .45, 0, size * .4); f.addColorStop(0, '#ffffff'); f.addColorStop(.48, '#fff3b8'); f.addColorStop(.52, '#ffd94a'); f.addColorStop(1, '#ff9f1c'); g.fillStyle = f; g.fillText(c, 0, 0); g.restore(); }); g.restore();
}
function podium() { // who won
  const ended = party && party.i === party.order.length, val = p => ended ? party.wins[p.i] : p.score, list = [...players].sort((a, b) => val(b) - val(a)), top = val(list[0]), firsts = list.filter(p => val(p) === top), gap = Math.min(330, W * .9 / list.length);
  if (list.length === 1) heading(game.noParty ? 'Looking good!' : "Time's up!", 100, 120); else heading(game.noParty ? 'Looking good!' : game.team && !ended ? 'Great teamwork!' : firsts.length > 1 ? (ended ? 'The party is a tie!' : "It's a tie!") : nameOf(firsts[0]) + (ended ? ' wins the party!' : ' wins!'), 118, 150);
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
  if (!found && !many()) for (const p of players) if (!away(p)) p.hands.forEach((h, i) => { if (!armOff(i) && now() - h.t > 3000 && !found) found = [p, p.arms9 && p.arms9[i].why === 'edge' ? `Your ${i ? 'right' : 'left'} hand is out of the camera's view. Step ${i ? 'left' : 'right'}` : `I can't see your ${i ? 'right' : 'left'} hand. Step back a little`, 0]; });
  if (found) { badFor += dt; if (badFor > 1.1) hint = found; } else { badFor = Math.max(0, badFor - dt * 2); if (!badFor) hint = null; }
}
function drawGuide() {
  if (hint) { const [p, s, way] = hint, t = (players.length > 1 ? nameOf(p) + ': ' : '') + s; g.font = '50px Fredoka, sans-serif'; const w = Math.min(W - 60, g.measureText(t).width + (way ? 200 : 80)), y = 830; g.fillStyle = INK + 'e0'; g.beginPath(); g.roundRect(W / 2 - w / 2, y - 48, w, 96, 48); g.fill(); g.strokeStyle = COLORS[p.i]; g.lineWidth = 6; g.stroke(); fit(t, y + 2, 50, '#fff', W / 2, w - (way ? 170 : 50)); if (way) { const x = W / 2 + way * (w / 2 - 48) + Math.sin(now() / 150) * 8 * way; g.fillStyle = COLORS[p.i]; g.beginPath(); g.moveTo(x + way * 26, y); g.lineTo(x - way * 16, y - 28); g.lineTo(x - way * 16, y + 28); g.fill(); } }
  if (now() < notice[1] && state !== 'over') { const y = state === 'play' && game.noticeY || 940; g.font = '54px Fredoka, sans-serif'; const w = Math.min(g.measureText(notice[0]).width + 70, W - 30); if (state === 'play') { g.fillStyle = '#1a0b2ecc'; g.beginPath(); g.roundRect(W / 2 - w / 2, y - 42, w, 84, 42); g.fill(); } fit(notice[0], y, 54, '#7be04a'); }
}
function tags() { for (const p of players) if (p.vb) { const c = reach(p); const y = clamp(c.y + c.sw * (cartoon ? 1.2 : -1.75), 226, 900), z = many() ? 32 : 40; note4(nameOf(p), y, z, COLORS[p.i], c.x, 400); } }
let prev = now(), showStats = false;
const gathering = () => state === 'join' && L() > 0 && stateT < L(), coaching = () => state === 'join' && game && lessonOf() && !missing() && stateT <= J() && !gathering();
function show3D() {
  const own = game && game.ownPeople && state === 'play', c = game ? rgb(game.bg[0]) : [.2, .1, .3]; World.on = !!(own && game.needs3D && World.ready && World.vp); P3.back = c; P3.clear = World.on ? World.photo ? [0, 0, 0, 0] : [...World.hue(World.sky.low), 1] : own && !cartoon ? [...c, .94] : (coaching() || gathering() || state === 'pick' || state === 'over') && !cartoon ? [...c, .9] : null; P3.flush(); World.list.length = 0; World.photo = false;
}
function loop() {
  requestAnimationFrame(loop); // first, so one bad frame can never stop the game
  const T = now(), was = prev, dt = Math.min(.05, (T - prev) / 1000); prev = T; drawStep = dt; if (state === 'play' && !paused) { meter.frames++; meter.time += (T - was) / 1000; if (lost) meter.away += dt; } if (tracking && !useMouse) frameView(dt);
  Sound.pan = null; glide(dt); if (!paused) update(dt); else useTiles(dt); music.sync(held()); backdrop(); draw(T); show3D();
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
document.fonts.load('40px Fredoka'); { let i = 0; const early = setInterval(() => { if (P3.ready) { clearInterval(early); Sculpt.want(...save.looks.map((l, i) => LOOKS[l === ME ? STAND_IN[i] : l])); } else if (++i > 240) clearInterval(early); }, 250); } loop();
