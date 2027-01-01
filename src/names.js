// ---- Names. Write one in the air, a letter at a time, and it stays with that player and their character ----
const nice = s => s ? s[0] + s.slice(1).toLowerCase() : '', nameOf = p => nice(save.names[p.i]) || NAMES[p.i];
// Everything a person chose, so it can move with them when people swap places
const CHOICES = ['looks', 'club', 'hats', 'help', 'names'], outfit = i => CHOICES.map(k => save[k][i]), putOn = (i, o) => CHOICES.forEach((k, n) => { save[k][i] = o[n]; });
function remember(p) { const n = save.names[p.i]; if (n) save.folk[n] = { ...save.folk[n], look: save.looks[p.i], club: save.club[p.i], hat: save.hats[p.i], help: save.help[p.i], at: Date.now() }; const all = Object.keys(save.folk); if (all.length > 24) delete save.folk[all.sort((a, b) => save.folk[a].at - save.folk[b].at)[0]]; keep(); }
function setName(p, n) {
  n = n.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12); save.names.forEach((q, i) => { if (q === n && i !== p.i) save.names[i] = ''; }); save.names[p.i] = n; const old = save.folk[n];
  if (n && old) { const other = old.look !== ME && players.find(q => q !== p && save.looks[q.i] === old.look); if (other) save.looks[other.i] = save.looks[p.i]; save.looks[p.i] = old.look; if (LOOKS[old.club]?.club) { const twin = players.find(q => q !== p && save.club[q.i] === old.club); if (twin) save.club[twin.i] = save.club[p.i]; save.club[p.i] = old.club; } save.hats[p.i] = old.hat || 0; save.help[p.i] = old.help || 0; speak('Welcome back, ' + nice(n) + '!'); say2('Welcome back, ' + nice(n) + '!'); } else if (n) { speak('Hi ' + nice(n) + '!'); say2('Hi ' + nice(n) + '!'); }
  remember(p);
}
save.names = ['', '', '', '', '']; // someone else may be playing today, so ask again; known names are one touch away
const opening = () => { page = HOME; if (!save.picked || Object.keys(save.folk).length) pickScreen(hub); else hub(); };
let ink = null; // the writing in progress
function writeScreen(p, back) {
  set('write'); wantPlayers = useMouse ? 1 : Math.max(2, players.length); ink = { p, back, reads: [], typed: false, path: [], pen: null, down: false, still: 0, x: 0, y: 0, vx: 0, vy: 0, hot: null, flash: 0, last: '' }; speak('Write your name in the air! One big letter at a time.'); writeTiles();
}
const BOARD = { y: 520, r: 235 };
const ideas = () => { const known = Object.keys(save.folk).sort((a, b) => save.folk[b].at - save.folk[a].at), n = ink.reads.length; if (!n) return known.slice(0, 3); const out = []; for (const k of known) if (k.length >= n) { let s = 0; for (let i = 0; i < n; i++) s += ink.reads[i][k.charCodeAt(i) - 65]; out.push({ name: k, s: s - .6 * (k.length > n) }); } return out.concat(Letters.guess(ink.reads, 6)).sort((a, b) => b.s - a.s).map(o => o.name).filter((q, i, a) => a.indexOf(q) === i).slice(0, 3); };
function writeTiles() {
  const x = Math.min(BOARD.r + 215, W / 2 - 150), w = Math.min(330, (W / 2 - BOARD.r - 40)), side = W / 2 + x, left = W / 2 - x, done = n => { const { p, back } = ink; if (n !== null) { setName(p, n); confettiRain(); sfx.gold(); } ink = null; back(); }; tiles = [];
  ink.ideas = ideas(); ink.ideas.forEach((n, i) => tiles.push(tile(side, 330 + i * 150, w, 130, () => done(n), () => fit(nice(n), 2, 62, '#fff', 0, w - 24), { col: ['#7c5cff', '#0b6fae', '#8b1fa0'][i], slow: 1 })));
  if (ink.reads.length) { const s = Letters.spelled(ink.reads); tiles.push(tile(left, 330, w, 130, () => { ink.reads.pop(); sfx.miss(); writeTiles(); }, label('Rub out', 50, w), { col: '#2a1458', slow: .9 })); if (!ink.ideas.includes(s)) tiles.push(tile(left, 480, w, 130, () => done(s), () => { fit('Exactly this:', -30, 32, '#ffe45c', 0, w - 20); fit(nice(s), 22, 52, '#fff', 0, w - 24); }, { col: '#2a1458', slow: 1.1 })); }
  else if (save.names[ink.p.i]) tiles.push(tile(left, 480, w, 130, () => done(''), label('No name', 46, w), { col: '#2a1458', slow: 1.2 }));
  tiles.push(tile(left, 630, w, 130, () => done(null), label('Back', 50, w), { col: '#2a1458', slow: 1.2 }));
}
function addLetter(read, sure) { ink.reads.push(read); if (ink.reads.length > 12) ink.reads.length = 12; const l = Letters.spelled([read]); ink.last = l; ink.flash = 1; sfx.gold(); writeTiles(); speak(l); }
function writeUpdate(dt) {
  uiT += dt; const q = ink, p = q.p; q.flash = Math.max(0, q.flash - dt * 1.2); if (!players.includes(p)) { const b = q.back; ink = null; b(); return; }
  // The higher hand writes. Its place is measured from the body, so it works near or far, tall or small
  const c = reach(p), hands = p.hands.filter((h, i) => fresh(h) && (useMouse || !armOff(i))), h = q.down ? (fresh(q.hand) ? q.hand : null) : hands.sort((a, b) => a.y - b.y)[0]; let x, y;
  if (h) { q.lost = 0; const hx = h.rx ?? h.x, hy = h.ry ?? h.y; if (useMouse) { x = hx; y = hy; } else { const k = 235 / c.sw; x = W / 2 + (hx - c.x) * k; y = BOARD.y + (hy - c.y + c.sw * .25) * k; } if (!q.pen || q.hand !== h) { q.x = x; q.y = y; q.pace = 0; q.past = []; } const v = Math.hypot(x - q.x, y - q.y) / Math.max(dt, .008); q.pace = lerp(q.pace, v, Math.min(1, dt * 9)); q.x = x; q.y = y; q.hand = h; q.pen = true; q.past.push([x, y, now()]); if (q.past.length > 200) q.past.shift(); } else { q.lost = (q.lost || 0) + dt; q.pen = false; if (q.lost < .5) return; }
  const dx = Math.abs(q.x - W / 2), dy = Math.abs(q.y - BOARD.y), inside = q.pen && dx < BOARD.r && dy < BOARD.r, far = !q.pen || dx > BOARD.r + 70 || dy > BOARD.r + 90;
  const over = q.down || inside ? null : tiles.find(t => q.pen && Math.abs(q.x - t.x) < t.w / 2 + 10 && Math.abs(q.y - t.y) < t.h / 2 + 8); for (const t of tiles.slice()) { t.in = t === over; if (t.in && q.pace < 420) { if (!t.hold) sfx.hover(); t.hold += dt / (t.slow || 1.2); } else if (!t.in) t.hold = Math.max(0, t.hold - dt * 2.4); if (t.hold >= 1) { t.hold = 0; sfx.choose(); t.act(); return; } }
  // Still means staying inside a small circle for a while. Hands always wobble, so speed alone says little
  q.still = 0; if (q.pen) for (let i = q.past.length - 1; i >= 0; i--) { const [a, b, t] = q.past[i]; if (Math.hypot(a - x, b - y) > 38) break; q.still = (now() - t) / 1000; }
  if (!q.down && !inside) q.still = 0;
  if (!q.down) { if (inside && q.still > .4) { q.down = true; q.path = [[q.x, q.y]]; q.long = 0; q.past = []; sfx.pad(2); } return; }
  if (q.pen) { const e = q.path[q.path.length - 1], d = Math.hypot(q.x - e[0], q.y - e[1]); if (d > 7) { q.path.push([q.x, q.y]); q.long += d; } }
  if (q.long > 150 && (q.still > .55 || far)) { const r = Letters.read(q.path); q.down = false; q.past = []; if (r) addLetter(r); q.old = q.path; q.path = []; } else if (far || q.long <= 150 && q.still > 2.5 || q.path.length > 900) { q.down = false; q.path = []; q.past = []; }
}
function drawWrite(T) {
  const q = ink, n = q.reads.length, best = q.ideas[0], word = n ? Letters.spelled(q.reads) : '', col = COLORS[q.p.i]; heading(n ? nice(word) : 'Write your name in the air', 80, n ? 116 : 88);
  words(q.down ? 'Now draw it. Hold still when the letter is done' : n ? 'Hold still to start the next letter, or pick a name' : 'Hold one hand still on the board to start. Capital letters work best', W / 2, 190, 40, '#ffffffd8', 'center', W * .9);
  softShadow(W / 2 - BOARD.r, BOARD.y - BOARD.r, BOARD.r * 2, BOARD.r * 2, 14, .6); g.fillStyle = '#2a1458'; rounded(W / 2 - BOARD.r, BOARD.y - BOARD.r, BOARD.r * 2, BOARD.r * 2, 56); g.fill(); if (q.down) { g.strokeStyle = '#7be04a'; g.lineWidth = 12; g.stroke(); }
  const line = (P, c, w) => { if (P.length < 2) return; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }; if (q.down) { line(q.path, '#ffffff40', 34); line(q.path, '#fff', 18); } else if (q.flash > 0) { g.globalAlpha = Math.min(1, q.flash * 1.5); if (q.old) line(q.old, '#ffffff60', 14); text(q.last, W / 2, BOARD.y, 330, col); g.globalAlpha = 1; } else if (!n) text('?', W / 2, BOARD.y, 260, '#ffffff1c');
  if (q.pen) { circle(q.x, q.y, q.down ? 20 : 28, col); ring(q.x, q.y, q.down ? 20 : 28, '#fff', 6); const k = q.down ? (q.long > 150 ? q.still / .55 : 0) : q.still / .4, t = tiles.find(t => t.in); if (t || k > 0) { g.strokeStyle = '#7be04a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(q.x, q.y, 48, -TAU / 4, -TAU / 4 + TAU * clamp(t ? t.hold : k, 0, 1)); g.stroke(); } }
  words((useMouse ? 'You can also type it. ' : '') + 'Names stay on this device', W / 2, 880, 32, '#ffffffa0', 'center');
}
// Typing works too, for grown-ups at the computer
addEventListener('keydown', e => { if (state !== 'write' || e.ctrlKey || e.metaKey) return; const k = e.key; if (/^[a-z]$/i.test(k)) { e.stopImmediatePropagation(); const r = Array(26).fill(-9); r[k.toUpperCase().charCodeAt(0) - 65] = 0; addLetter(r); } else if (k === 'Backspace') { e.preventDefault(); ink.reads.pop(); writeTiles(); } else if (k === 'Enter' && focus < 0 && ink.reads.length) { e.stopImmediatePropagation(); setName(ink.p, Letters.spelled(ink.reads)); const b = ink.back; ink = null; b(); } });
