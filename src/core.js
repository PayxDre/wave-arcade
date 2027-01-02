'use strict';
const $ = id => document.getElementById(id), video = $('v'), canvas = $('c');
let g = canvas.getContext('2d');
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pick = a => a[Math.floor(Math.random() * a.length)], lerp = (a, b, k) => a + (b - a) * k, now = () => performance.now();
const MOST = 5, COLORS = ['#ffd21f', '#35e0ff', '#ff6fae', '#7be04a', '#ff8f2e'], NAMES = ['Yellow', 'Blue', 'Pink', 'Green', 'Orange'], LEVELS = ['Easy', 'Normal', 'Hard', 'Auto', 'Little kids'], WAYS = ['Standing', 'Sitting', 'Left hand', 'Right hand'], INK = '#260a2e';

// ---- Saved settings and best scores ----
let save = { level: 3, way: 0, skill: {}, people: 0, looks: [], hats: [0, 0, 0, 0, 0], tempo: 2, fit: 0, dry: 0, teach: 0, knows: {}, help: [0, 0, 0, 0, 0], names: ['', '', '', '', ''], folk: {}, bonus: 0, daily: '', picked: 0, days: {}, music: true, sound: true, best: {}, stars: {} };
try { save = { ...save, ...JSON.parse(localStorage.waveArcade || '{}') }; } catch {}
if (!save.picked || save.looks.length < MOST) save.looks = [3, 4, 6, 11, 14]; // Kitty, Dino, Bunny, Puppy and Fox until people choose for themselves
const keep = () => { try { localStorage.waveArcade = JSON.stringify(save); } catch {} };

// ---- Fitting the game to the player ----
// Auto starts gently, follows how each round goes, and quietly helps whoever is behind
const auto = () => save.level === 3, tiny = () => save.level === 4, lvl = () => tiny() ? 0 : auto() ? clamp(Math.round(save.skill[game && game.id] ?? .4), 0, 2) : save.level;
const mark = (p, ok) => { if (ok) p.goodAt = now(); p.form = lerp(p.form ?? .8, ok ? 1 : 0, .12); };
let slowBy = 1; // games slow themselves down when people keep missing
const pace = () => pace0() * [.55, .8, 1, 1.2][save.tempo ?? 2] * (players.some(p => save.help[p.i]) && !tiny() ? .62 : 1) / slowBy, pace0 = () => tiny() ? .6 : auto() ? clamp(1 + (players.reduce((a, p) => a + (p.form ?? .8), 0) / players.length - .8) * 1.1, .78, 1.25) : 1;
const helped = p => tiny() || !!save.help[p.i]; // everyone on the Little kids level, or just this player
const aid = p => helped(p) ? 1.55 : auto() ? 1 + clamp((.72 - (p.form ?? .8)) * 1.1, 0, .5) : 1;
const sitting = () => save.way === 1, oneHand = () => save.way > 1, armOff = i => save.way === 2 ? i === 1 : save.way === 3 ? i === 0 : false;
// Fewer big flashes and no shaking for people who ask their device for less motion
const calm = self.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Screen. The world is always 1000 units tall. ----
let W = 1600, H = 1000, S = 1, dpr = 1;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; S = innerHeight / 1000; W = innerWidth / S;
}
addEventListener('resize', resize); resize();

// ---- Sound effects ----
let ac, out, bus, noiseBuf;
function audioOn() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new AudioContext(); const lim = ac.createDynamicsCompressor(); lim.connect(ac.destination);
    out = ac.createGain(); out.gain.value = .5; out.connect(lim);
    bus = ac.createGain(); bus.gain.value = save.music ? .3 : 0; bus.connect(lim);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch { ac = null; }
}
function voice(dest, t, f, len, type, vol, slide = 1) {
  const o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(a).connect(dest); o.start(t); o.stop(t + len);
}
function hiss(dest, t, len, f0, f1, vol, type) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + len);
  s.connect(f).connect(a).connect(dest); s.start(t, Math.random() * .4, len);
}
const tone = (f, len, type = 'triangle', vol = .3, slide = 1, delay = 0) => { if (ac && save.sound) voice(out, ac.currentTime + delay, f, len, type, vol, slide); };
const noise = (len, f0, f1, vol, type = 'bandpass') => { const k = rnd(.9, 1.1); if (ac && save.sound) hiss(out, ac.currentTime, len, f0 * k, f1 * k, vol, type); }; // never quite the same twice
const run = (root, ns, gap, type = 'triangle', vol = .3) => ns.forEach((n, i) => tone(root * 2 ** (n / 12), .28, type, vol, 1, i * gap));
const sfx = {
  slice() { noise(.16, 2600, 500, .7); tone(rnd(170, 230), .14, 'sine', .4, .5); },
  boom() { noise(.6, 900, 60, 1.2, 'lowpass'); tone(110, .5, 'sawtooth', .35, .3); },
  combo(n) { run(440 * 2 ** (Math.min(n, 12) / 12), [0, 4, 8], .06); }, gold() { run(660, [0, 4, 7, 12], .07, 'sine'); },
  tick() { tone(520, .12, 'square', .12); }, go() { tone(780, .4, 'square', .16); }, hover() { tone(620, .06, 'sine', .12); },
  choose() { run(523, [0, 7], .07); }, end() { run(392, [0, 4, 7, 12, 7, 12], .12, 'triangle', .35); }, star(i) { run(523 * 2 ** (i * 4 / 12), [0, 12], .06, 'sine', .35); },
  kick() { noise(.12, 500, 90, .8, 'lowpass'); tone(150, .16, 'sine', .5, .4); }, save() { noise(.12, 1600, 500, .7); tone(260, .15, 'sine', .5, 1.6); },
  coin(n = 0) { tone(988 * 2 ** (Math.min(n, 8) / 12), .07, 'square', .1); tone(1319 * 2 ** (Math.min(n, 8) / 12), .2, 'square', .1, 1, .06); }, jump() { tone(260, .22, 'sine', .35, 2.2); }, punch(k = 1) { noise(.12, 1100, 120, .9 * k, 'lowpass'); tone(130, .14, 'square', .25 * k, .4); }, whoosh() { noise(.28, 400, 2600, .35); }, laser() { tone(1500, .1, 'sawtooth', .06, .25); }, power() { tone(180, .7, 'sawtooth', .25, 4); noise(.7, 300, 3500, .6); }, pong() { tone(720, .07, 'triangle', .45, .7); noise(.05, 2600, 1200, .5); }, bell() { tone(1320, .9, 'sine', .4); tone(1980, .6, 'sine', .16); }, cheer() { noise(1.3, 900, 1500, .35); },
  miss() { tone(210, .3, 'sawtooth', .13, .6); }, pad(n) { tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12), .22, 'sine', .4); }, pass() { run(523, [0, 4, 7], .05, 'triangle', .3); },
};
// Spoken prompts help players who cannot read yet. Only voices stored on this computer are used.
let spokeAt = -9e9; const hush = (ms = 3000) => now() - spokeAt > ms; // hush(): nothing has been said for a while, so a hint will not cut anyone off
function speak(s) {
  spokeAt = now();
  try {
    if (!save.sound) return; if (!self.speechSynthesis) { self.farVoice?.(s); return; } // a TV without a voice asks the phone to talk
    const v = (speechSynthesis.getVoices() || []).filter(v => v.localService && v.lang.startsWith('en')); if (!v.length) { self.farVoice?.(s); return; }
    const u = new SpeechSynthesisUtterance(s); u.voice = v[0]; u.rate = 1.1; u.pitch = 1.2; const low = on => { if (bus && save.music && !music.quiet) bus.gain.setTargetAtTime(on ? .09 : .3, ac.currentTime, .08); }; u.onstart = () => low(true); u.onend = u.onerror = () => low(false); speechSynthesis.cancel(); speechSynthesis.speak(u); // the music dips so words are heard
  } catch {}
}

// ---- Music: small songs played live by a step sequencer ----
const SONGS = { // chords are semitones above the root; melody has one entry per eighth note, '.' is a rest
  menu: { bpm: 96, root: 48, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], tune: '0.4.7.4.9.7.4...5.9.7.5.7.b.e...', soft: 1 },
  juice: { bpm: 124, root: 50, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], tune: '4.2.0.24.7.b...9.7.4.79.5...45.7' },
  saves: { bpm: 112, root: 45, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], tune: '0..0..3.5.3.0...7..7..5.3.5.7.a.' },
  beat: { bpm: 116, root: 53, chords: [[0, 4, 7], [9, 12, 16], [2, 5, 9], [7, 11, 14]], tune: '7.4.7.9.c.9.7.4.5.9.e.c.b.7.b.e.' },
  dance: { bpm: 126, root: 48, chords: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], tune: 'c.c.9.7.9.c...5.9.9.7.5.7.b.e.b.' },
  dash: { bpm: 138, root: 45, chords: [[0, 3, 7], [5, 8, 12], [10, 14, 17], [7, 11, 14]], tune: 'c.a.7.a.c.f.c...a.7.5.7.b.7.e...' },
  ko: { bpm: 108, root: 43, chords: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [10, 14, 17]], tune: '0.0.3.0.5.0.3...0.0.7.5.a...8.7.' },
  rally: { bpm: 118, root: 52, chords: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]], tune: '7...9.c...9.7...5.9...e...b...7.' },
  hero: { bpm: 132, root: 40, chords: [[0, 3, 7], [8, 12, 15], [10, 14, 17], [3, 7, 10]], tune: '0.7.c.7.f.c.7...8.c.f.c.e.a.b.e.' },
  cook: { bpm: 122, root: 53, chords: [[0, 4, 7], [2, 5, 9], [7, 11, 14], [0, 4, 7]], tune: '7.9.7.4.0.4.7...9.b.9.5.2.5.7...' },
  cookie: { bpm: 114, root: 48, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], tune: '0.0.4.7.c...9.7.5.5.9.c.b.7.c...' },
  play: { bpm: 88, root: 50, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], tune: '7...4...9...7...5...9...b...7...', soft: 1 },
  memory: { bpm: 70, root: 45, chords: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]], tune: '................................', soft: 1 },
  sky: { bpm: 100, root: 50, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], tune: '4...7...c.b.7...9...c...e.c.9...', soft: 0 },
  sweat: { bpm: 128, root: 45, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], tune: '0.c.a.7.8.c.a.8.3.7.a.7.a.e.c.a.' },
  reps: { bpm: 140, root: 43, chords: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [7, 11, 14]], tune: 'c.c.a.c.a.7.a...8.8.7.5.7.b.e.b.' },
  flow: { bpm: 62, root: 48, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], tune: 'c...7...9.......5...9...b.......', soft: 1 },
  sips: { bpm: 106, root: 46, chords: [[0, 4, 7], [9, 12, 16], [2, 5, 9], [7, 11, 14]], tune: '7.9.c.9.7...4...5.9.c.9.b...7...' },
  tray: { bpm: 116, root: 41, chords: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]], tune: '0.4.7.9.a.9.7.4.5.9.c.9.7.5.2.b.' },
  pong: { bpm: 122, root: 45, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], tune: 'c.7.9.7.c.e.c.9.5.9.c.9.7.b.e.b.' },
  brawl: { bpm: 134, root: 43, chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], tune: '7.7.9.7.5.4.5.7.c.c.9.7.b.9.7.b.' },
  kings: { bpm: 104, root: 41, chords: [[0, 3, 7], [5, 8, 12], [8, 12, 15], [7, 11, 14]], tune: 'c...8.7.5.3...5.8.c.f.c.b...7...' },
  danceoff: { bpm: 118, root: 45, chords: [[0, 3, 7], [10, 14, 17], [5, 8, 12], [8, 12, 15]], tune: '0.3.7.a.7.3.a.7.5.8.c.8.3.8.c.f.' },
  charades: { bpm: 104, root: 48, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], tune: '7.c.e.c.9.5.9.c.b.7.b.e.c.7.4.7.' },
  walk: { bpm: 96, root: 40, chords: [[0, 4, 7], [9, 13, 16], [2, 5, 9], [7, 11, 14]], tune: '7..6.7..9..7.4..5..4.5..b..9.7..' },
  bowl: { bpm: 110, root: 48, chords: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14]], tune: '0.4.7.9.a.9.7.4.5.9.c.9.7.b.e.b.' },
  quick: { bpm: 134, root: 52, chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], tune: '7.7.9.7.c.b.9.7.4.4.5.4.2.5.b.7.' },
  mirror: { bpm: 92, root: 53, chords: [[0, 4, 7], [4, 7, 11], [9, 12, 16], [5, 9, 12]], tune: '7...b...c...b...9...7...5.7.9...', soft: 1 },
  abc: { bpm: 100, root: 53, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], tune: '0.4.7.4.5.9.5...7.b.7.5.4...0...', soft: 1 },
  trace: { bpm: 76, root: 50, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], tune: '7...c...9...7...5...9...b.......', soft: 1 },
  count: { bpm: 104, root: 48, chords: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14]], tune: '0.2.4...4.5.7...9.7.5.4.2...7...', soft: 1 },
  shape: { bpm: 104, root: 48, chords: [[0, 3, 7], [5, 8, 12], [10, 14, 17], [7, 11, 14]], tune: '0.3.7...5.8.7...a.8.5...7.b.e...' },
};
const music = {
  song: null, step: 0, next: 0, rate: 1, soft: 0, last: now(), off: null, held: false,
  // A steady clock that stops while the game is paused
  time() { return this.soft + (this.held ? 0 : Math.min(1, (now() - this.last) / 1000)); },
  sync(held) { const t = this.time(); this.soft = t; this.last = now(); this.held = held; },
  start(k) { const s = SONGS[k]; if (this.song === s && k === 'menu') return; this.song = s; this.step = 0; this.rate = 1; this.next = this.time() + .12; },
  stop() { this.song = null; this.cut(false); },
  cut(off) { this.quiet = off; if (bus) bus.gain.setTargetAtTime(off || !save.music ? 0 : .3, ac.currentTime, .015); }, // instant silence for Freeze Dance
  get dur() { return 60 / (this.song.bpm * this.rate) / 4; },
  beat() { return this.song ? (this.step - (this.next - this.time()) / this.dur) / 4 : 0; },
  tick() {
    if (!this.song || this.held) return;
    const t = this.time(); if (ac) { const o = ac.currentTime - t; this.off = this.off === null || Math.abs(o - this.off) > .06 ? o : lerp(this.off, o, .05); }
    while (this.next < t + .14) { if (ac && this.next > t - .02) this.play(this.step, Math.max(ac.currentTime, this.next + this.off)); this.next += this.dur; this.step++; }
  },
  play(n, t) {
    if (!save.music) return;
    const s = this.song, q = n % 16, bar = Math.floor(n / 16), ch = s.chords[bar % 4], hz = m => 440 * 2 ** ((m - 69) / 12), full = bar >= 2 || s !== SONGS.juice;
    if (!s.soft) {
      if (q % 4 === 0) voice(bus, t, 140, .2, 'sine', 1, .3);
      if (q === 4 || q === 12) hiss(bus, t, .14, 1900, 900, .6, 'bandpass');
      if (q % 4 === 2) hiss(bus, t, .05, 8000, 7000, .3, 'highpass');
    }
    if ([0, 3, 6, 8, 11, 14].includes(q)) voice(bus, t, hz(s.root - 12 + ch[0] % 12), .2, s.soft ? 'sine' : 'triangle', .75);
    if (q % 4 === 2) for (const c of ch) voice(bus, t, hz(s.root + 12 + c), .16, 'triangle', .13);
    if (full && q % 2 === 0) { const m = s.tune[(n / 2) % 32]; if (m !== '.') voice(bus, t, hz(s.root + 24 + parseInt(m, 16)), .24, s.soft ? 'sine' : 'square', s.soft ? .3 : .1); }
  },
};
setInterval(() => music.tick(), 25);

// ---- Players and body tracking ----
// Smoothing settings come from test/motion.js, which measures how closely the drawn hand follows a real one
class Smooth { // One Euro filter: steady when still, quick when moving. scale is the size of a shoulder width / 100
  constructor(scale = 1) { this.x = null; this.p = 0; this.d = 0; this.scale = scale; }
  next(x, dt) {
    if (this.x === null) { this.x = this.p = x; return x; }
    const a = c => { const r = TAU * c * dt; return r / (r + 1); };
    this.d += a(20) * ((x - this.p) / dt - this.d); this.p = x; this.x += a(1 + .02 * Math.abs(this.d) / this.scale) * (x - this.x); return this.x;
  }
  // where it should be drawn now: carried forward while moving, left alone while still
  ahead(sec) { return this.x + this.d * sec * clamp((Math.abs(this.d) / this.scale - 100) / 200, 0, 1); }
}
const hand = () => ({ fx: new Smooth(), fy: new Smooth(), x: 0, y: 0, vx: 0, vy: 0, t: -1e9, trail: [] });
const player = i => ({ i, hands: [hand(), hand()], vb: null, joints: null, seen: -1e9, score: 0, chain: 0, best: 0, vx: 0 });
let players = [player(0)], useMouse = false, tracking = false, view = { x: 0, y: 0, s: 0 }, vid = () => [video.videoWidth, video.videoHeight];
let others = [], raisedAt = 0, raiser = null, sceneLag = .02;
let stats = { ms: 0, fps: 0, lag: 0, mode: '', last: 0 }, light = 255, settled = true;
const fresh = h => now() - h.t < 260;
let notice = ['', 0]; const say2 = (s, ms = 3500) => { notice = [s, now() + ms]; }; // a short message along the bottom
// A hand hanging at the player's side is resting, not choosing
const resting = (p, i, h) => { const s = joint(p, 11 + i), w = reach(p).sw; return !useMouse && s && h.y > s.y + w && Math.abs(h.x - s.x) < w * .32; };
// What would help the camera see this player better, and which way to move (-1 left, 1 right)
function placing(p) {
  if (useMouse || !p.vb) return null; const [vw, vh] = vid(), b = p.vb, room = players.length > 1 ? .75 : 1.25;
  if (b.x - b.sw * room < 0) return ['Move right, toward the center', 1]; if (b.x + b.sw * room > vw) return ['Move left, toward the center', -1];
  if (players.length < 3 && b.sw / vw > .3 || b.y - b.sw * .95 < 0) return ['Step back a little', 0]; if (b.y + b.sw * .9 > vh) return ['Step back, or tilt the camera down', 0]; return null;
}

// Zooms the camera picture in on the players, so distant players can still reach everything.
const placeMid = p => p.even ? p.even.at + p.even.y + (p.vb.y - p.even.at) * p.even.k : p.vb.y; // the height of someone's shoulders in the picture, after evening out
function frameView(dt) {
  const [vw, vh] = vid(); if (!vw) return;
  const base = Math.max(W / vw, H / vh), live = players.filter(p => p.vb && now() - p.seen < 3000 && !(p.joined && now() - p.joined < 800 && players.length > 1));
  let s = base, cx = vw / 2, cy = vh / 2; evenOut(dt); const midY = p => placeMid(p);
  if (live.length) {
    const x0 = Math.min(...live.map(p => p.vb.x - sizeOf(p) * 2.7)), x1 = Math.max(...live.map(p => p.vb.x + sizeOf(p) * 2.7));
    const y0 = Math.min(...live.map(p => midY(p) - sizeOf(p) * 2.5)), y1 = Math.max(...live.map(p => midY(p) + sizeOf(p) * 1.7));
    s = clamp(Math.min(W / (x1 - x0), H / (y1 - y0)), base, base * 2.6); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
  }
  const k = 1 - Math.exp(-dt * (settled ? 2.5 : .5));
  view.s = Math.max(base, view.s + (s - view.s) * k);
  const mx = Math.max(0, vw - W / view.s), my = Math.max(0, vh - H / view.s);
  view.x = clamp(lerp(view.x, clamp(cx - W / view.s / 2, 0, mx), k), 0, mx); view.y = clamp(lerp(view.y, clamp(cy - H / view.s / 2, 0, my), k), 0, my);
  const z = view.s * S; video.style.width = vw + 'px'; video.style.height = vh + 'px';
  video.style.transform = `matrix(${-z},0,0,${z},${(vw - view.x) * z},${-view.y * z})`; // mirrored
}
const toWorld = (x, y) => [(x - view.x) * view.s, (y - view.y) * view.s];
// A parent near the camera and a small child behind would be a giant and a dot. On the TV, everyone is brought to nearly the same size,
// with their feet on the same floor. A smaller person stays a little smaller. Hands, targets and bodies all go through here, so they stay together
function evenOut(dt) {
  const live = cartoon && !useMouse ? players.filter(p => p.vb && now() - p.seen < 3000) : [], k9 = 1 - Math.exp(-dt * (settled ? 3 : 1.4)); const most9 = view.s ? 138 / view.s : 1e9; if (live.length < 2 && !(live[0] && live[0].vb.sw > most9 * 1.06)) { for (const p of players) { if (p.even) { p.even.k = lerp(p.even.k, 1, k9); p.even.y = lerp(p.even.y, 0, k9); if (Math.abs(p.even.k - 1) < .01) p.even = null; } } return 0; }
  const mid = Math.exp(live.reduce((a, p) => a + Math.log(p.vb.sw), 0) / live.length), want = live.map(p => mid * Math.min(1, most9 / mid) * clamp(p.vb.sw / mid, .4, 2.5) ** .2), stand = live.map(p => p.mv?.base?.y ?? p.vb.y), n = live.length, floor = view.s ? clamp(stand.reduce((a, b) => a + b, 0) / n + 3.75 * want.reduce((a, b) => a + b, 0) / n, view.y + 70 / view.s + 5.7 * Math.max(...want), view.y + 985 / view.s) : stand[0] + 3.75 * want[0]; // nobody fills the screen, and heads stay in the picture
  live.forEach((p, i) => { const k = want[i] / p.vb.sw, y = floor - 3.75 * want[i] - stand[i], e = p.even; if (!e) p.even = { k, y, at: stand[i] }; else { e.k = lerp(e.k, k, k9); e.y = lerp(e.y, y, k9); e.at = lerp(e.at, stand[i], k9); } }); return Math.max(...want);
}
// Some games show only the hands. There, arms reach across the person's whole share of the screen, however small they are or far away they stand
const wideOf = p => { if (!(cartoon && game && game.wide && state === 'play' && !useMouse && p.vb && players.length < 3)) return null; const n = players.length, sw = n > 1 ? 238 : 380, g = sw / p.vb.sw, by = p.mv?.base?.y ?? p.vb.y, mid = vid()[0] / 2, own = (p.vb.x - (p.mv?.base?.x ?? p.vb.x)) / p.vb.sw; return { g, sw, by, x: n > 1 ? column(p) + clamp(own, -1, 1) * 150 : W / 2 + clamp(own, -1.5, 1.5) * 170, y: n > 1 ? 590 : 640 }; };
const placeOn = (p, x, y) => { const e = p.even, q = wideOf(p); if (q) return [q.x + (x - p.vb.x) * q.g, q.y + (y - q.by) * q.g]; return e && p.vb ? toWorld(p.vb.x + (x - p.vb.x) * e.k, e.at + e.y + (y - e.at) * e.k) : toWorld(x, y); }, sizeOf = p => p.vb.sw * (p.even ? p.even.k : 1);
const USED = [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

// Only someone standing or sitting up, whole head and shoulders in the picture, with an arm clearly raised is asking to play.
// Small children spend half their time bent over, crawling or lying on the floor, where a hand is easily "above" the head
function sittingUp(f) {
  const [vw, vh] = vid(), n = f.q(0), a = f.q(11), b = f.q(12), h1 = f.q(23), h2 = f.q(24), sw = f.sw; if (f.y - n[1] < sw * .3 || Math.abs(n[0] - f.x) > sw * .6 || Math.abs(a[1] - b[1]) > sw * .5) return false; if (n[1] < 4 || n[0] < 4 || n[0] > vw - 4 || f.y > vh * .84) return false;
  if (Math.min(h1[2], h2[2]) > .5) { const x = (h1[0] + h2[0]) / 2 - f.x, y = (h1[1] + h2[1]) / 2 - f.y; if (y < sw * .7 || Math.abs(x) > y * .7) return false; } return true;
}
const armUp = f => { if (!sittingUp(f)) return false; const n = f.q(0); return [[15, 13, 11], [16, 14, 12]].some(([w, e, s]) => { const h = f.q(w), b = f.q(e); return h[2] > .45 && h[1] < n[1] - f.sw * .2 && (b[2] < .35 || b[1] < f.q(s)[1] + f.sw * .45); }); };
// A moving hand blurs in a dim room, and the camera becomes unsure of it for a moment. Dropping it each time is what makes a hand "keep getting lost".
// So a doubtful reading is checked against the arm: is it where this forearm could reach, and not on top of the other hand? If so it is used.
// If not, the hand is carried along by its elbow for a moment. A hand that has truly gone is still let go
let handTally = [{ n: 0 }, { n: 0 }]; // for the Report: how often each hand was lost this round, and why
const handNote = () => handTally.map((h, i) => { const e = h.edge || 0, u = h.unsure || 0, k = h.n ? Math.round(100 * (e + u) / h.n) : 0; return (i ? 'right' : 'left') + ' ' + k + '%' + (k > 2 ? e > u ? ' (out of view)' : ' (hard to see)' : ''); }).join(', ');
function steadyArms(p, f, t) {
  const sw = f.sw, arms = p.arms9 ||= [{ sure: -1e9 }, { sure: -1e9 }], fix = {}, [vw, vh] = vid();
  [[11, 13, 15, 19], [12, 14, 16, 20]].forEach(([s, e, w, n], i) => {
    const a = arms[i], W9 = f.q(w), E9 = f.q(e), S9 = f.q(s), O9 = f.q(i ? 15 : 16), v = W9[2], near = Math.hypot(W9[0] - E9[0], W9[1] - E9[1]) / sw, other = Math.hypot(W9[0] - O9[0], W9[1] - O9[1]) / sw, ago = t - a.sure, elbow = E9[2] > .28, inside = W9[0] > -.12 * vw && W9[0] < 1.12 * vw && W9[1] > -.12 * vh && W9[1] < 1.12 * vh;
    // mixed up with the other hand: it was well apart a moment ago, and its own elbow is nowhere near
    const stolen = v < .6 && other < .28 && ago < 900 && a.apart > .9 && O9[2] > v + .15, fits = near < 1.35 && near > .05 && !stolen && inside, guess = a.dx !== undefined && elbow ? [E9[0] + a.dx * sw, E9[1] + a.dy * sw] : null, off = guess ? Math.hypot(W9[0] - guess[0], W9[1] - guess[1]) / sw : 0;
    const good = !stolen && inside && (v >= .45 || fits && elbow && (ago < 1500 ? v >= .04 && off < 1.5 : v >= .25 && E9[2] > .4) || ago < 150 && v >= .2);
    if (good) { const k = v >= .4 || !guess || ago > 600 ? 1 : lerp(.55, 1, clamp(v / .4, 0, 1)), x = guess && k < 1 ? lerp(guess[0], W9[0], k) : W9[0], y = guess && k < 1 ? lerp(guess[1], W9[1], k) : W9[1], F9 = f.q(n); fix[w] = [x, y, Math.max(v, .5), W9[3]]; fix[n] = [F9[0] + x - W9[0], F9[1] + y - W9[1], F9[2], F9[3]]; a.dx = (x - E9[0]) / sw; a.dy = (y - E9[1]) / sw; a.apart = other; if (v >= .25) a.sure = t; }
    else if (guess && ago < 700) { fix[w] = [guess[0], guess[1], .46, W9[3]]; fix[n] = [guess[0], guess[1], .46, W9[3]]; }
    else fix[w] = [W9[0], W9[1], Math.min(v, .14), W9[3]];
    a.why = fix[w][2] >= .45 ? '' : !inside || W9[0] < vw * .03 || W9[0] > vw * .97 ? 'edge' : 'unsure'; if (state === 'play' && !paused && !armOff(i)) { handTally[i].n++; if (a.why) handTally[i][a.why] = (handTally[i][a.why] || 0) + 1; }
  });
  const q = f.q; f.q = i => fix[i] || q(i);
}
let menuReach = .3, upSeen = -1e9;
function onPoses({ poses, tops, t, ms, mode }) {
  const T = now(), [vw, vh] = vid(); if (!vw || !view.s) return;
  stats.fps += ((1000 / Math.max(1, T - stats.last)) - stats.fps) * .1; stats.last = T; stats.ms = ms; stats.mode = mode; stats.lag += (T - t - stats.lag) * .1;
  const found = poses.map((p, n) => {
    const q = i => [(1 - p[i][0]) * vw, p[i][1] * vh, p[i][2], (p[i][3] || 0) * vw], a = q(11), b = q(12), h1 = q(23), h2 = q(24), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    const torso = Math.min(h1[2], h2[2]) > .6 ? Math.hypot((h1[0] + h2[0]) / 2 - x, (h1[1] + h2[1]) / 2 - y) * .62 : 0;
    return { x, y, sw: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]), torso), q, top: tops && tops[n] || null };
  });
  // Drop doubles of the same person
  // Now and then the tracker sees someone back to front for a moment. Skip those rather than swap their hands
  for (const f of [...found]) { const l = f.q(11), r = f.q(12), p = players.find(p => p.vb && p.joints && Math.hypot(p.vb.x - f.x, p.vb.y - f.y) < f.sw * .7); if (!p) continue; const was = p.joints[12].x - p.joints[11].x, is = r[0] - l[0]; if (was > f.sw * .45 && is < -f.sw * .3 && (p.flips = (p.flips || 0) + 1) < 9) found.splice(found.indexOf(f), 1); else p.flips = 0; }
  const uniq = found.filter((f, i) => !found.slice(0, i).some(o => Math.hypot(o.x - f.x, o.y - f.y) < Math.min(o.sw, f.sw) * .6));
  // Keep each player attached to the same body. Where they should be by now, their size and the colour of their top all count,
  // and the best fit for everyone together wins, so players keep their identity when they cross or hide behind each other
  const free = new Set(uniq), got = new Map(), known = players.filter(p => p.vb), fits = known.map(p => {
    const gap = Math.min(4, Math.max(0, (t - (p.at || t)) / 1000)), k = Math.min(gap, .35), X = (p.rawX ?? p.vb.x) + (p.sx || 0) * k, Y = (p.rawY ?? p.vb.y) + (p.sy || 0) * k * .5;
    return uniq.map(f => { const d = Math.hypot(X - f.x, Y - f.y) / f.sw, z = f.sw / p.vb.sw; if (d > 2.6 + gap * 5 || z > 1.9 || z < .5) return 99; const c = p.top && f.top ? clamp((Math.hypot(...p.top.map((v, i) => v - f.top[i])) - 22) / 90, 0, 1.4) : .3; return d + Math.abs(Math.log(z)) * 1.2 + c * 2.2; });
  });
  let best = 1e9, plan = []; const tryAll = (i, sum, used, pick) => { if (sum >= best) return; if (i === known.length) { best = sum; plan = pick.slice(); return; } fits[i].forEach((c, j) => { if (c < 90 && !used.has(j)) { used.add(j); pick.push(j); tryAll(i + 1, sum + c, used, pick); pick.pop(); used.delete(j); } }); pick.push(-1); tryAll(i + 1, sum + 9, used, pick); pick.pop(); };
  tryAll(0, 0, new Set(), []); plan.forEach((j, i) => { if (j >= 0) { got.set(known[i], uniq[j]); free.delete(uniq[j]); } });
  // Anyone not placed yet takes a body nobody has claimed, left to right
  const waiting = players.filter(p => !got.has(p) && (!p.vb || T - p.seen > (players.length > 2 ? 2500 : 600))), rest = [...free].sort((a, b) => b.sw - a.sw).slice(0, waiting.length).sort((a, b) => a.x - b.x);
  rest.forEach((f, i) => { if (state !== 'play' || !waiting[i].vb || !f.top || !waiting[i].top || Math.hypot(...f.top.map((v, k) => v - waiting[i].top[k])) < 90) { got.set(waiting[i], f); free.delete(f); } });
  // Someone else in view can join, or take over the menu, by raising a hand. People just watching are ignored
  others = [...free].filter(f => ![...got.values()].includes(f)); notice3(others, T); const up = others.find(armUp);
  if (up) { raisedAt = raisedAt || T; raiser = up; upSeen = T; } else if (T - upSeen > 700) { raisedAt = 0; raiser = null; }
  for (const [p, f] of got) {
    if (t <= (p.at || -1e9) && t > p.at - 3000) continue; // an old position that arrived late
    const recent = T - p.seen < 600, old = recent && p.vb, dt = clamp((t - (p.at || 0)) / 1000, .005, .1), real = clamp((t - (p.at || 0)) / 1000, .01, .6), near = 1 - Math.exp(-real * 21); p.at = t;
    p.vx = old ? (f.x - old.x) * .5 : 0;
    p.sx = old ? lerp(p.sx || 0, clamp((f.x - (p.rawX ?? old.x)) / real, -9 * f.sw, 9 * f.sw), Math.max(.3, near * .8)) : 0; p.sy = old ? lerp(p.sy || 0, clamp((f.y - (p.rawY ?? old.y)) / real, -9 * f.sw, 9 * f.sw), Math.max(.3, near * .8)) : 0; p.rawX = f.x; p.rawY = f.y;
    if (f.top && (!p.top || !uniq.some(o => o !== f && Math.abs(o.x - f.x) < (o.sw + f.sw) * .75) && !players.some(o => o !== p && o.vb && Math.abs(o.vb.x - f.x) < (o.vb.sw + f.sw) * .75))) p.top = p.top ? p.top.map((v, i) => lerp(v, f.top[i], .06)) : f.top; // learn the colour only while standing clear of others
    p.vb = { x: old ? lerp(old.x, f.x, near) : f.x, y: old ? lerp(old.y, f.y, near) : f.y, sw: old ? lerp(old.sw, f.sw, .08) : f.sw }; p.seen = T;
    if (!recent) p.arms9 = null; steadyArms(p, f, t); if (!recent || !p.joints) p.joints = {};
    for (const i of USED) { const j = p.joints[i] ||= { fx: new Smooth(p.vb.sw / 100), fy: new Smooth(p.vb.sw / 100), sp: 0 }, [x, y, v, z] = f.q(i), ox = j.x, oy = j.y; j.x = j.fx.next(x, dt); j.y = j.fy.next(y, dt); j.v = v; j.rz = z; j.z = lerp(j.z || 0, z, .3); if (ox !== undefined) j.sp = lerp(j.sp, Math.hypot(j.x - ox, j.y - oy) / dt, .35); }
    let e = 0, n = 0; for (const i of [0, 11, 12, 13, 14, 15, 16]) { const j = p.joints[i]; if (j.v > .35) { e += Math.min(12, j.sp / p.vb.sw); n++; } } p.energy = lerp(p.energy || 0, n ? e / n : 0, .4);
    // Arms crossed in an X above the head asks for a pause
    const l = p.joints[15], r = p.joints[16], top = p.joints[0]; p.cross = l.v > .4 && r.v > .4 && l.x > r.x + p.vb.sw * .12 && Math.max(l.y, r.y) < top.y - p.vb.sw * .15 ? p.cross || T : 0;
    if (p.mv && !recent) p.mv.gap = true; sense(p, t, dt);
    [[15, 19], [16, 20]].forEach(([w, n], i) => {
      if (armOff(i)) { // set to one hand, but the other one is clearly playing too: the setting must be a mistake
        const j = p.joints[w]; if (j.v > .6 && j.y < p.joints[11 + i].y + p.vb.sw * .5 && j.sp > p.vb.sw * 1.6) { p.both = (p.both || 0) + dt; if (p.both > 1.6) { p.both = 0; save.way = 0; keep(); say2('Both hands are on'); } } return; }
      const a = f.q(w), b = f.q(n), known = t - p.hands[i].t < 150; // fast swings blur, so trust a hand we already had
      if (a[2] < (known ? .2 : .45) || a[0] < -.12 * vw || a[0] > 1.12 * vw || a[1] < -.12 * vh || a[1] > 1.12 * vh) return;
      const odd = Math.hypot(b[0] - a[0], b[1] - a[1]) > p.vb.sw * .9 ? 0 : .6; /* fingers that far from the wrist are a misread */ let hx = lerp(a[0], b[0], odd), hy = lerp(a[1], b[1], odd); if (state !== 'play') { const dx = hx - p.vb.x, dy = hy - p.vb.y, k = 1 + clamp((Math.hypot(dx, dy) / p.vb.sw - 1) * menuReach, 0, .35); hx = p.vb.x + dx * k; hy = p.vb.y + dy * k; } // in menus, a stretched arm reaches a little farther than it really does
      moveHand(p, i, ...placeOn(p, hx, hy), t);
    });
  }
}
function moveHand(p, i, rx, ry, t) {
  const h = p.hands[i], dt = (t - h.t) / 1000; if (dt <= 0) return;
  if (dt > .2) { // hand was lost: start fresh so it cannot cut across the gap
    const k = useMouse ? .01 : reach(p).sw / 100; h.fx = new Smooth(k); h.fy = new Smooth(k); h.x = h.fx.next(rx, .03); h.y = h.fy.next(ry, .03); h.vx = h.vy = 0; h.t = t; h.trail = []; return;
  }
  const x0 = h.x, y0 = h.y; h.x = h.fx.next(rx, dt); h.y = h.fy.next(ry, dt); h.t = t; h.vx = h.fx.d; h.vy = h.fy.d;
  const sp = Math.hypot(h.x - x0, h.y - y0) / dt, ok = sp < 16000, fast = ok && sp > sliceSpeed(p);
  h.trail.push({ x: h.x, y: h.y, t: now(), fast });
  // Aim slightly ahead to make up for camera delay
  const lead = useMouse ? 0 : clamp(stats.lag / 1000, 0, .04);
  Sound.from(h.x); if (ok && state === 'play' && !held()) game.hand?.(p, h, x0, y0, h.x + h.vx * lead, h.y + h.vy * lead, fast);
}
const sliceSpeed = p => [1.7, 2.5, 3][lvl()] * clamp(useMouse ? 260 : reach(p).sw, 110, 330) * (sitting() || oneHand() ? .8 : 1);
// Players side by side: their place in the row, and the middle of their share of the screen
const lane = p => Math.max(0, players.indexOf(p)) - (players.length - 1) / 2, column = p => W * (.5 + lane(p) / players.length), many = () => players.length > 2;
function reach(p) { // the player's shoulder centre and shoulder width, in world units
  if (useMouse || !p.vb) return { x: column(p), y: 560, sw: Math.min(230, W / 7) };
  const [x, y] = placeOn(p, p.vb.x, p.vb.y), q = wideOf(p); return { x, y, sw: q ? q.sw : sizeOf(p) * view.s };
}
// A spot beside the player's body, kept on screen and on their own side
function spot(p, dx, dy, edge = 110) {
  const c = reach(p); let a = edge, b = W - edge;
  if (sitting()) { dx = clamp(dx, -1.4, 1.4); dy = Math.max(dy, -1.25); } else if (save.way === 2 && dx > .6 || save.way === 3 && dx < -.6) dx = -dx; // keep targets where this player can reach
  if (players.length > 1) { // stay between the neighbours
    let l = -1e9, r = 1e9; for (const q of players) if (q !== p) { const x = reach(q).x; if (x < c.x || x === c.x && q.i < p.i) l = Math.max(l, x); else r = Math.min(r, x); }
    if (l > -1e9) a = Math.max(a, clamp((l + c.x) / 2, W * .1, W * .9) + 20); if (r < 1e9) b = Math.min(b, clamp((r + c.x) / 2, W * .1, W * .9) - 20); if (b < a) a = b = (a + b) / 2;
  }
  return [clamp(c.x + dx * c.sw, a, b), clamp(c.y + dy * c.sw, 210, 890)];
}
function joint(p, i) { const j = p.joints?.[i]; if (!j) return null; const [x, y] = j.rx === undefined ? placeOn(p, j.x, j.y) : placeOn(p, j.rx, j.ry); return { x, y, v: j.v, z: (j.z || 0) * view.s * (p.even ? p.even.k : 1) }; }
// The camera updates 20 to 30 times a second but the screen draws 60, so carry each movement forward in between
function glide(dt) {
  const k = 1 - Math.exp(-dt * 110), T = now(), near = (o, tx, ty, far) => { if (o.rx === undefined || Math.hypot(tx - o.rx, ty - o.ry) > far) { o.rx = tx; o.ry = ty; } else { o.rx += (tx - o.rx) * k; o.ry += (ty - o.ry) * k; } };
  for (const p of players) {
    if (!p.vb) continue; const age = clamp((T - (p.at || T)) / 1000, 0, .04);
    for (const i in p.joints || {}) { const j = p.joints[i]; near(j, j.fx.ahead(age), j.fy.ahead(age), p.vb.sw * 1.5); }
    for (const h of p.hands) if (h.fx.x !== null) { if (useMouse) { h.rx = h.x; h.ry = h.y; } else near(h, h.fx.ahead(age), h.fy.ahead(age), 400); }
  }
}

// ---- Shared effects ----
let stopFor = 0; const hitStop = s => { if (!calm) stopFor = Math.max(stopFor, s); }; // the world holds its breath for an instant on a big hit
let drops = [], pops = [], confetti = [], shake = 0, flash = 0;
let flashedAt = -1e9; const bigFlash = () => { if (calm || now() - flashedAt < 1500) return; flashedAt = now(); flash = .6; }; // never more than one a second
function splash(x, y, col, n, power = 1) {
  Sound.from(x);
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(80, 620) * power; drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: rnd(4, 15), col, star: i % 4 === 0, life: rnd(.4, .95) }); }
  if (drops.length > 260) drops.splice(0, drops.length - 260);
}
let calls = []; const callout = (x, y, big, small, hue9 = ['#fff6b0', '#ffc21f', '#ff7a1f'], size = 110) => { calls = calls.filter(c => Math.hypot(c.x - x, c.y - y) > 360); calls.push({ x: clamp(x, 260, W - 260), y: clamp(y, 250, 820), big, small, hue9, size, t: 0 }); if (calls.length > 3) calls.shift(); };
function drawCalls(dt) {
  for (const c of calls) { c.t += dt; const k = c.t < .22 ? 1.5 - c.t / .22 * .5 : 1 + Math.sin(Math.min(1, (c.t - .22) * 5) * Math.PI) * .05, a = clamp((1.15 - c.t) * 4, 0, 1); g.save(); g.globalAlpha = a * Math.min(1, c.t * 12); g.translate(c.x, c.y - c.t * 34); g.scale(k, k); g.rotate(-.05); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const [s, y, z] of [[c.small, -c.size * .62, c.size * .5], [c.big, c.size * .14, c.size]]) { if (!s) continue; g.font = z + 'px Fredoka, sans-serif'; const f = g.createLinearGradient(0, y - z * .45, 0, y + z * .42); f.addColorStop(0, c.hue9[0]); f.addColorStop(.5, c.hue9[1]); f.addColorStop(1, c.hue9[2]); g.strokeStyle = '#2a0d18'; g.lineWidth = z * .2; g.strokeText(s, 0, y + z * .05); g.strokeStyle = '#7a1f12'; g.lineWidth = z * .11; g.strokeText(s, 0, y); g.fillStyle = f; g.fillText(s, 0, y); } g.restore(); }
  calls = calls.filter(c => c.t < 1.15);
}
function pop(x, y, s, color, size = 60) {
  Sound.from(x);
  if (players.length > 3) size *= .7;
  g.font = size + 'px Fredoka, sans-serif'; const half = g.measureText(s).width / 2 + 24;
  for (const q of pops) if (q.t < .4 && Math.abs(q.y - y) < 60 && Math.abs(q.x - x) < 220) y -= 64; // stack, do not overlap
  pops.push({ x: clamp(x, half, Math.max(half, W - half)), y: clamp(y, 370, 900), s, color, size, t: 0 });
}
function confettiRain() { for (let i = 0; i < 130; i++) confetti.push({ x: rnd(0, W), y: rnd(-700, -20), v: rnd(230, 480), a: rnd(0, TAU), w: rnd(12, 26), col: pick(['#ffd21f', '#35e0ff', '#ff4f79', '#7be04a', '#fff']) }); }
function effects(dt) {
  if (calm) shake = 0; shake = Math.max(0, shake - dt * 2); flash = Math.max(0, flash - dt * 3);
  for (const q of drops) { q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; } for (const q of pops) q.t += dt;
  for (const q of confetti) { q.y += q.v * dt; q.a += dt * 4; q.x += Math.sin(q.a) * 60 * dt; }
  drops = drops.filter(q => q.life > 0); pops = pops.filter(q => q.t < 1); confetti = confetti.filter(q => q.y < 1040);
}
const circle = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ring = (x, y, r, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
function drawDrops() { for (const q of drops) { const k = clamp(q.life * 2.2, 0, 1); g.globalAlpha = k; if (q.star) { g.save(); g.translate(q.x, q.y); g.rotate(q.life * 7); g.fillStyle = q.col; starPath(g, q.r * 1.5 * k, .5); g.fill(); g.restore(); } else circle(q.x, q.y, q.r * (.35 + .65 * k), q.col); } g.globalAlpha = 1; } // sparks shrink as they fade
function drawPops() { for (const q of pops) { const k = popOut(q.t * 4.2), up = 1 - (1 - q.t) ** 3; g.save(); g.globalAlpha = clamp((1 - q.t) * 3.5, 0, 1); g.translate(q.x, q.y - up * 70); g.rotate((q.lean ??= rnd(-.06, .06)) * k); g.scale(Math.max(.01, k), Math.max(.01, k)); text(q.s, 0, 0, q.size * 1.05, q.color); g.restore(); } g.globalAlpha = 1; }
function drawConfetti() { for (const q of confetti) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, Math.cos(q.a * 1.7)); g.fillStyle = q.col; g.fillRect(-q.w / 2, -q.w / 3, q.w, q.w * .66); g.restore(); } }
// Words over a moving picture: clean letters, a thin dark edge and a soft shadow underneath
function text(s, x, y, size, col = '#fff', align = 'center') {
  g.font = size + 'px Fredoka, sans-serif'; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (!soft) { g.fillStyle = '#1408305c'; g.fillText(s, x, y + size * .07); g.strokeStyle = '#1c0b3ab0'; g.lineWidth = Math.max(4, size * .085); g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
}
function fit(s, y, size, col, x = W / 2, max = W * .92) { g.font = size + 'px Fredoka, sans-serif'; text(s, x, y, Math.min(size, size * max / g.measureText(s).width), col); }
function star(x, y, r, col, line = INK) { g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = r * .3; g.strokeStyle = line; starPath(g, r, .5); g.stroke(); g.fillStyle = col; g.fill(); g.restore(); }
function drawHands(T, bladed) {
  for (const p of players) for (const h of p.hands) {
    h.trail = h.trail.filter(q => T - q.t < 190); const n = h.trail.length; g.lineCap = 'round';
    if (bladed) { let i = n - 1; while (i > 0 && h.trail[i].fast) i--; const t = h.trail.slice(i); if (t.length > 2) { const m = t.length - 1, side = (w, s) => t.map((q, j) => { const a = t[Math.max(0, j - 1)], b = t[Math.min(m, j + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = w * Math.sin(Math.min(1, (j / m) * 1.06) * Math.PI * .62); return [q.x - (b.y - a.y) / L * k * s, q.y + (b.x - a.x) / L * k * s]; }), blade = (w, col, al) => { const A = side(w, 1), B = side(w, -1).reverse(); g.globalAlpha = al; g.fillStyle = col; g.beginPath(); [...A, ...B].forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); }; blade(34, COLORS[p.i], .35); blade(20, shade(COLORS[p.i], .25), .95); blade(9, '#ffffff', 1); g.globalAlpha = 1; } }
    if (!bladed) for (let i = 1; i < n; i++) if (h.trail[i].fast) { g.globalAlpha = i / n * .5; circle(h.trail[i].x, h.trail[i].y, 7 + 17 * i / n, COLORS[p.i]); g.globalAlpha = 1; } // quick hands leave a glow behind them
    if (T - h.t < 300 && mapped()) { if (!h.low && h.cx !== undefined) mitten(h.cx, h.cy, COLORS[p.i], h === p.hands[1]); continue; }
    if (T - h.t < 300) { const x = h.rx ?? h.x, y = h.ry ?? h.y; circle(x, y, 30, COLORS[p.i] + '55'); ring(x, y, 30, COLORS[p.i], 6); circle(x, y, 8, '#fff'); }
  }
}
