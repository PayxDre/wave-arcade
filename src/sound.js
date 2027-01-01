// ---- Instruments. Every sound is worked out once and kept, so playing one costs almost nothing during a game ----
const Sound = {
  bank: {}, queue: [], rate: 24000, pan: null, waiting: [],
  // Each recipe fills a list of samples. f is the note in hertz, r the sample rate
  recipes: {
    kick: [.34, (t, m) => Math.sin(m.p += TAU * (46 + 130 * Math.exp(-t * 34)) / m.r) * Math.exp(-t * 11) + (t < .004 ? .5 * m.n() : 0)],
    snare: [.26, (t, m) => m.hp(m.n(), .35) * Math.exp(-t * 19) * .8 + Math.sin(TAU * 185 * t) * Math.exp(-t * 26) * .55],
    clap: [.28, (t, m) => m.bp(m.n(), 1500, .7) * 2.2 * (t < .034 ? Math.exp(-(t % .0113) * 260) : Math.exp(-(t - .034) * 22))],
    hat: [.07, (t, m) => m.hp(m.n(), .9) * Math.exp(-t * 85) * .7], open: [.3, (t, m) => m.hp(m.n(), .9) * Math.exp(-t * 14) * .55], shake: [.09, (t, m) => m.hp(m.n(), .7) * Math.sin(Math.min(1, t / .03) * Math.PI / 2) * Math.exp(-t * 46) * .6],
    crash: [1.5, (t, m) => (m.hp(m.n(), .82) * .6 + Math.sin(TAU * 3170 * t) * Math.sin(TAU * 1933 * t) * .16) * Math.exp(-t * 3.2)], tom: [.36, (t, m) => Math.sin(m.p += TAU * m.f * (1 + .7 * Math.exp(-t * 24)) / m.r) * Math.exp(-t * 9)],
    block: [.09, (t, m) => (Math.sin(TAU * 1040 * t) + .5 * Math.sin(TAU * 1560 * t)) * Math.exp(-t * 60) * .7],
    bass: [.5, (t, m) => { const q = (t * m.f) % 1, saw = 2 * q - 1; return (m.lp(saw, 260 + 1500 * Math.exp(-t * 16)) * .75 + Math.sin(TAU * m.f * t) * .6) * Math.min(1, t * 240) * Math.exp(-t * 4.6); }],
    warm: [.6, (t, m) => (Math.sin(TAU * m.f * t) + .25 * Math.sin(TAU * 2 * m.f * t)) * Math.min(1, t * 160) * Math.exp(-t * 4.4)],
    pluck: [.9, (t, m) => { // a plucked string: a burst of noise going round and round, losing its edge
      if (!m.s) { m.N = Math.max(2, Math.round(m.r / m.f)); m.s = Array.from({ length: m.N }, () => m.n()); m.i = 0; let a = 0; for (let k = 0; k < m.N; k++) { a += (m.s[k] - a) * .55; m.s[k] = a; } } const i = m.i++ % m.N, v = m.s[i]; m.s[i] = (v + m.s[(i + 1) % m.N]) * .4985; return v * 1.5 * Math.exp(-t * 1.6); }],
    wood: [.55, (t, m) => (Math.sin(TAU * m.f * t) * Math.exp(-t * 8) + .38 * Math.sin(TAU * m.f * 3.93 * t) * Math.exp(-t * 26) + .12 * Math.sin(TAU * m.f * 9.2 * t) * Math.exp(-t * 60)) * Math.min(1, t * 900)],
    chime: [1.3, (t, m) => Math.sin(TAU * m.f * t + 1.9 * Math.exp(-t * 5) * Math.sin(TAU * m.f * 3.51 * t)) * Math.exp(-t * 3.6) * .8 * Math.min(1, t * 700)],
    pad: [2.3, (t, m) => { let v = 0; for (const d of [.9965, 1, 1.0042]) { const q = (t * m.f * d + d) % 1; v += Math.abs(q * 4 - 2) - 1; } return m.lp(v / 3, 900 + 500 * Math.sin(t * 1.4)) * Math.min(1, t * 2.8) * Math.min(1, (2.3 - t) * 1.6); }],
    lead: [.42, (t, m) => { const f = m.f * (1 + .006 * Math.sin(TAU * 5.6 * t) * Math.min(1, t * 6)); m.p += TAU * f / m.r; return (Math.sin(m.p) + .33 * Math.sin(3 * m.p) + .16 * Math.sin(5 * m.p) + .2 * Math.sin(2 * m.p)) * .62 * Math.min(1, t * 90) * Math.exp(-t * 4.2); }],
    brass: [.75, (t, m) => { let v = 0; for (const d of [.997, 1.003]) v += 2 * ((t * m.f * d) % 1) - 1; return m.lp(v / 2, 500 + 2600 * Math.min(1, t * 9) * Math.exp(-t * 2.4)) * Math.min(1, t * 45) * Math.exp(-t * 2.6) * 1.1; }],
    // Effects
    swish: [.24, (t, m) => m.bp(m.n(), 700 + 3600 * Math.sin(Math.min(1, t / .2) * Math.PI) ** 2, .5) * 2.4 * Math.sin(Math.min(1, t / .22) * Math.PI)],
    squish: [.26, (t, m) => m.bp(m.n(), 420 + 900 * Math.exp(-t * 18) + 240 * Math.sin(t * 160), .28) * 3.2 * Math.exp(-t * 15) + Math.sin(m.p += TAU * (230 - 420 * t) / m.r) * Math.exp(-t * 17) * .7],
    thud: [.3, (t, m) => Math.sin(m.p += TAU * (62 + 150 * Math.exp(-t * 30)) / m.r) * Math.exp(-t * 13) + m.lp(m.n(), 1400 * Math.exp(-t * 20) + 90) * 1.7 * Math.exp(-t * 17)],
    smack: [.2, (t, m) => m.bp(m.n(), 1900 * Math.exp(-t * 12) + 300, .55) * 2.6 * Math.exp(-t * 32) + Math.sin(TAU * 118 * t) * Math.exp(-t * 20) * .7],
    blast: [1.1, (t, m) => Math.tanh(m.lp(m.n(), 2400 * Math.exp(-t * 5) + 70) * 4.2 * Math.exp(-t * 3.6) + Math.sin(m.p += TAU * (36 + 70 * Math.exp(-t * 9)) / m.r) * 1.2 * Math.exp(-t * 4))],
    boing: [.34, (t, m) => Math.sin(m.p += TAU * (240 + 620 * t + 46 * Math.sin(TAU * 21 * t)) / m.r) * Math.min(1, t * 90) * Math.exp(-t * 7) * .8], zap: [.2, (t, m) => { m.p += (1700 * Math.exp(-t * 13) + 170) / m.r; return (2 * Math.abs(2 * (m.p % 1) - 1) - 1) * Math.exp(-t * 15) * .7; }],
    rise: [.95, (t, m) => (m.bp(m.n(), 280 + 3600 * t * t, .45) * 1.6 + Math.sin(m.p += TAU * (130 + 560 * t * t) / m.r) * .45) * Math.min(1, t * 4) * Math.min(1, (.95 - t) * 9)],
    tock: [.12, (t, m) => Math.sin(m.p += TAU * (640 + 520 * Math.exp(-t * 60)) / m.r) * Math.exp(-t * 36) + m.hp(m.n(), .5) * Math.exp(-t * 130) * .6], womp: [.5, (t, m) => { const f = t < .2 ? 247 : 185; m.p += TAU * f * (1 - .05 * Math.max(0, t - .3)) / m.r; return m.lp(Math.sin(m.p) + .5 * Math.sin(2 * m.p) + .3 * Math.sin(3 * m.p), 900) * Math.min(1, t * 60) * Math.min(1, Math.abs(t - .2) * 70) * Math.exp(-t * 2.6) * .8; }],
    pins: [.75, (t, m) => { if (!m.h) m.h = Array.from({ length: 13 }, (_, i) => [.004 + Math.abs(m.n()) * (i < 6 ? .07 : .42), 760 + Math.abs(m.n()) * 1500, .4 + Math.abs(m.n()) * .6]); let v = 0; for (const [a, f, k] of m.h) if (t > a) { const u = t - a; v += k * Math.exp(-u * 42) * (Math.sin(TAU * f * u) + .6 * Math.sin(TAU * f * 2.71 * u)); } return v * .5; }],
    // A small crowd: many people clapping at their own pace, with voices swelling behind them
    crowd: [2.2, (t, m) => { if (!m.h) { m.h = Array.from({ length: 150 }, () => [Math.abs(m.n()) * 1.9, .3 + Math.abs(m.n()) * .7]).sort((a, b) => a[0] - b[0]); m.on = []; m.j = 0; m.v = [410, 560, 690].map(f => [f * (1 + m.n() * .06), 0]); } while (m.j < m.h.length && m.h[m.j][0] < t) m.on.push([t, m.h[m.j++][1]]); while (m.on.length && t - m.on[0][0] > .03) m.on.shift(); let c = 0; for (const [a, k] of m.on) c += k * Math.exp(-(t - a) * 210); let v = 0; for (const q of m.v) { q[1] += TAU * q[0] * (1 + .12 * Math.sin(t * 2.4 + q[0])) / m.r; v += Math.sin(q[1]) + .6 * Math.sin(q[1] * 2) + .35 * Math.sin(q[1] * 3); } return (m.bp(m.n(), 1500, .5) * c * .55 + m.bp(m.n() + v * .22, 950, .5) * .75) * Math.min(1, t * 6) * Math.min(1, (2.2 - t) * 1.1); }],
  },
  // Tools a recipe can use. The same seed every time, so each sound comes out the same
  tools(f, r) { let s = 12345, a = 0, b = 0, c = 0, l = 0, h = 0, x0 = 0; return { f, r, p: 0, n: () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }, lp: (x, hz) => l += (x - l) * Math.min(1, TAU * hz / r), hp: (x, k) => { h = k * (h + x - x0); x0 = x; return h; }, bp: (x, hz, q) => { const g = Math.min(.9, 2 * Math.sin(Math.PI * Math.min(hz, r / 6) / r)); a += g * b; c = x - a - q * b; b += g * c; return b * q; } }; },
  ROOM: { swish: 0, hat: 0, open: 0, shake: 0, kick: 0, bass: 0, warm: 0, pad: 0, crowd: 0 },
  make(kind, f = 440, r = this.rate) {
    const [len, fn] = this.recipes[kind], room = this.ROOM[kind] ?? .22, tail = room ? .16 : 0, N = Math.ceil((len + tail) * r), d = new Float32Array(N), m = this.tools(f, r), M = Math.floor(len * r); for (let i = 0; i < M; i++) d[i] = fn(i / r, m); for (let i = 0; i < 240 && i < M; i++) d[M - 1 - i] *= i / 240; // no click at the end
    if (room) for (const [ms, k] of [[151, .34], [97, .5], [61, .72], [31, 1]]) { const o = Math.round(ms / 1000 * r); for (let i = N - 1; i >= o; i--) d[i] += d[i - o] * room * k; } // a little room around it
    let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, Math.abs(d[i])); const g = .9 / (top || 1); for (let i = 0; i < N; i++) d[i] *= g; return d;
  },
  key: (kind, f) => kind + (f ? ':' + Math.round(12 * Math.log2(f / 440)) : ''),
  get(kind, f) { const k = this.key(kind, f); if (this.bank[k]) return this.bank[k]; const d = this.make(kind, f), b = ac.createBuffer(1, d.length, this.rate); b.getChannelData(0).set(d); return this.bank[k] = b; },
  // Notes above and below are made by playing a neighbor slightly faster or slower, so only every third note is stored
  near(f) { const n = Math.round(12 * Math.log2(f / 440)), base = Math.round(n / 3) * 3; return [440 * 2 ** (base / 12), 2 ** ((12 * Math.log2(f / 440) - base) / 12)]; },
  play(dest, kind, { f = 0, vol = .5, rate = 1, t = 0, pan = 0, len = 0 } = {}) {
    if (!ac) return; let q = rate, base = 0; if (f) { const [b, k] = this.near(f); base = b; q *= k; } const s = ac.createBufferSource(), a = ac.createGain(), at = Math.max(ac.currentTime, t || ac.currentTime); s.buffer = this.get(kind, base); s.playbackRate.value = q; a.gain.setValueAtTime(vol, at); if (len) a.gain.setTargetAtTime(0, at + len, .05); s.connect(a); let end = a; if (pan && ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = clamp(pan, -1, 1); a.connect(end); } end.connect(dest); s.start(at); if (len) s.stop(at + len + .3);
  },
  // Effects come from the side of the screen where they happened. They wait until the frame is done, when that is known
  fx(kind, o = {}) { if (!ac || !save.sound) return; if (!this.waiting.length) Promise.resolve().then(() => { const p = this.pan === null ? 0 : (this.pan / W * 2 - 1) * .65; for (const [k, q] of this.waiting) this.play(out, k, { ...q, vol: (q.vol ?? .5) * .62, pan: q.pan ?? p, t: ac.currentTime + (q.after || 0) }); this.waiting.length = 0; this.pan = null; }); this.waiting.push([kind, o]); },
  from(x) { this.pan = x; },
  warm(list) { for (const q of list) if (!this.bank[this.key(...q)] && !this.queue.some(w => this.key(...w) === this.key(...q))) this.queue.push(q); if (!this.busy) { this.busy = true; const step = () => { const q = this.queue.shift(); if (!q || !ac) { this.busy = false; return; } this.get(...q); setTimeout(step, 24); }; setTimeout(step, 60); } },
};
const slack = (k, by = .06) => 1 + rnd(-by, by), scale5 = [0, 2, 4, 7, 9, 12, 14, 16], hzOf = (root, n) => root * 2 ** (n / 12), sing = (kind, root, ns, gap, vol, more = {}) => ns.forEach((n, i) => Sound.fx(kind, { f: hzOf(root, n), vol, after: i * gap, ...more }));
Object.assign(sfx, {
  slice() { Sound.fx('swish', { vol: .5, rate: slack() * 1.15 }); Sound.fx('squish', { vol: .75, rate: slack(0, .14), after: .02 }); },
  boom() { Sound.fx('blast', { vol: .8, rate: slack() }); }, combo(n) { sing('wood', 440 * 2 ** (Math.min(n, 12) / 12), [0, 4, 7], .055, .55); sing('chime', 880 * 2 ** (Math.min(n, 12) / 12), [12], .05, .2, { after: .15 }); },
  gold() { sing('chime', 660, [0, 4, 7, 12], .065, .34); }, tick() { Sound.fx('block', { vol: .5, pan: 0 }); }, go() { sing('brass', 392, [0, 4, 7, 12], 0, .26, { pan: 0 }); Sound.fx('crash', { vol: .2, pan: 0 }); }, hover() { Sound.fx('wood', { f: 784, vol: .1 }); },
  choose() { sing('wood', 523, [0, 7], .07, .55); Sound.fx('chime', { f: 1568, vol: .14, after: .1 }); }, end() { sing('brass', 392, [0, 0, 0, 5], .13, .3, { pan: 0 }); for (const n of [9, 12]) Sound.fx('brass', { f: hzOf(392, n), vol: .26, after: .39, pan: 0 }); Sound.fx('crowd', { vol: .36, after: .3, pan: 0 }); },
  star(i) { sing('chime', 523 * 2 ** (i * 4 / 12), [0, 7, 12], .06, .4, { pan: (i - 1) * .3 }); }, kick() { Sound.fx('thud', { vol: .8, rate: slack() }); }, save() { Sound.fx('smack', { vol: .75, rate: slack() }); Sound.fx('wood', { f: 523, vol: .35, after: .04 }); },
  coin(n = 0) { const f = 988 * 2 ** (Math.min(n, 8) / 12); Sound.fx('chime', { f, vol: .2, len: .05 }); Sound.fx('chime', { f: f * 1.335, vol: .26, after: .055 }); }, jump() { Sound.fx('boing', { vol: .42, rate: slack() }); }, punch(k = 1) { Sound.fx('smack', { vol: .95 * k, rate: slack(0, .1) }); Sound.fx('thud', { vol: .7 * k, rate: slack(0, .1) * 1.1 }); },
  whoosh() { Sound.fx('swish', { vol: .42, rate: slack() * .85 }); }, laser() { Sound.fx('zap', { vol: .13, rate: slack(0, .08) }); }, power() { Sound.fx('rise', { vol: .42 }); }, pong() { Sound.fx('tock', { vol: .75, rate: slack() }); }, bell() { Sound.fx('chime', { f: 1320, vol: .5 }); }, cheer() { Sound.fx('crowd', { vol: .4, pan: 0 }); },
  miss() { Sound.fx('womp', { vol: .2 }); }, pad(n) { Sound.fx('wood', { f: hzOf(523, scale5[n % 8]), vol: .6 }); }, pass() { sing('wood', 523, [0, 4, 7], .05, .42); }, pins(k = 1) { Sound.fx('pins', { vol: .75 * k, rate: slack(0, .08) }); },
});
{ const on = audioOn; audioOn = () => { const first = !ac; on(); if (first && ac) Sound.warm(['kick', 'snare', 'clap', 'hat', 'open', 'shake', 'crash', 'block', 'swish', 'squish', 'thud', 'smack', 'womp', 'tock', 'boing', 'crowd', 'blast', 'pins'].map(k => [k])); }; }
// ---- The band ----
const BAND = { // drums, bass, chords and tune for each kind of song
  pop: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [], bass: 'bass', bassAt: [0, 3, 6, 8, 11, 14], chord: 'pluck', chordAt: [2, 6, 10, 14], tune: 'lead', v: .2 },
  disco: { kick: [0, 4, 8, 12], snare: [], clap: [4, 12], hat: [0, 4, 8, 12], open: [2, 6, 10, 14], bass: 'bass', bassAt: [0, 2, 4, 6, 8, 10, 12, 14], octave: true, chord: 'pluck', chordAt: [3, 6, 11, 14], tune: 'lead', v: .19 },
  rock: { kick: [0, 6, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [], bass: 'bass', bassAt: [0, 2, 4, 6, 8, 10, 12, 14], chord: 'brass', chordAt: [0, 6], chordV: .1, tune: 'lead', v: .2 },
  sunny: { kick: [0, 10], snare: [], clap: [4, 12], shake: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], hat: [], open: [], bass: 'warm', bassAt: [0, 6, 8, 14], chord: 'pluck', chordAt: [0, 3, 6, 10, 12], tune: 'wood', v: .34 },
  calm: { kick: [], snare: [], shake: [], hat: [], open: [], bass: 'warm', bassAt: [0, 8], chord: 'pluck', chordAt: [0, 2, 4, 6, 8, 10, 12, 14], roll: true, pad: true, tune: 'chime', v: .17 },
};
const STYLE = { pong: 'rock', brawl: 'rock', charades: 'sunny', kings: 'disco', danceoff: 'disco', walk: 'sunny', sweat: 'disco', reps: 'rock', flow: 'calm', sips: 'disco', tray: 'sunny', menu: 'sunny', juice: 'pop', saves: 'rock', beat: 'disco', dance: 'disco', dash: 'pop', ko: 'rock', rally: 'pop', hero: 'rock', cook: 'sunny', cookie: 'sunny', play: 'calm', memory: 'calm', sky: 'calm', bowl: 'disco', quick: 'pop', mirror: 'calm', abc: 'sunny', trace: 'calm', count: 'sunny', shape: 'pop' };
const styleOf = s => BAND[STYLE[Object.keys(SONGS).find(k => SONGS[k] === s)] || 'pop'];
music.play = function (n, t) {
  if (!save.music) return; const s = this.song, B = s.band ||= styleOf(s), q = n % 16, bar = Math.floor(n / 16), ch = s.chords[bar % 4], part = Math.floor(bar / 8) % 4, hz = m => 440 * 2 ** ((m - 69) / 12), hit = (kind, vol, o) => Sound.play(bus, kind, { vol, t, ...o }), last = bar % 8 === 7, hush = part === 2 && bar % 8 < 2, hot = state === 'play' && timeLeft < 10, has = (k, x = q) => B[k] && B[k].includes(x), human = 1 + (hash(n) - .5) * .16;
  // drums: they drop out for two bars now and then, with a fill to bring everyone back
  if (last && q >= 12 && B.kick.length) { hit('tom', .5, { f: [196, 165, 147, 123][q - 12], pan: (q - 13.5) * .3 }); hit('snare', .22 + (q - 12) * .06); } else if (!hush) { if (has('kick')) hit('kick', .95); if (has('snare')) hit('snare', .55 * human); if (has('clap')) hit('clap', .5); }
  if (has('hat')) hit('hat', (q % 4 ? .2 : .3) * human, { pan: .25 }); if (has('open') && !hush) hit('open', .16, { pan: .25 }); if (has('shake')) hit('shake', (q % 4 ? .16 : .26) * human, { pan: -.3 }); if (hot && B.kick.length && q % 2) hit('hat', .2, { pan: -.25 }); if (q === 0 && bar % 8 === 0 && bar && B.kick.length) hit('crash', .24, { pan: -.2 });
  if (B.bassAt.includes(q)) { const up = B.octave && q % 4 === 2 ? 12 : q === 14 && !B.octave ? 7 : 0; hit(B.bass, .62 * (q % 8 ? .85 : 1), { f: hz(s.root - 12 + ch[0] % 12 + up), len: B.octave ? .14 : .28 }); }
  if (B.pad && q === 0) for (const [i, c] of ch.entries()) hit('pad', .14, { f: hz(s.root + 12 + c), pan: (i - 1) * .5 });
  if (B.chordAt.includes(q)) { if (B.roll) hit(B.chord, .3 * human, { f: hz(s.root + 12 + [ch[0], ch[1], ch[2], ch[0] + 12][(q / 2) % 4]), pan: (q / 2 % 4 - 1.5) * .3 }); else ch.forEach((c, i) => hit(B.chord, B.chordV || .24, { f: hz(s.root + 12 + c), t: t + i * .012, pan: (i - 1) * .35, len: B.chord === 'brass' ? .2 : 0 })); }
  if (q % 2 === 0 && bar > 0) { const m = s.tune[(n / 2) % 32], k = parseInt(m, 16); if (m !== '.') { const high = part === 1 || part === 3 ? 12 : 0; hit(part === 3 && B.tune === 'lead' ? 'chime' : B.tune, B.v * (part === 3 ? 1.1 : 1), { f: hz(s.root + 12 + high + k + (B.tune === 'lead' ? 0 : 12 - high)), pan: .1 }); if (part === 1 || part === 3) hit('wood', .16, { f: hz(s.root + 24 + ch.reduce((a, c) => Math.abs(c % 12 - (k % 12)) < Math.abs(a % 12 - (k % 12)) || a % 12 === k % 12 ? c : a, ch[0])), pan: -.3 }); } }
};
{ const go = music.start; music.start = function (k) { go.call(this, k); const s = SONGS[k]; if (!s || !ac) return; const B = styleOf(s), hz = m => 440 * 2 ** ((m - 69) / 12), need = (kind, m) => [kind, Sound.near(hz(m))[0]], list = []; for (const c of s.chords) { list.push(need(B.bass, s.root - 12 + c[0] % 12)); for (const x of c) { list.push(need(B.chord, s.root + 12 + x)); if (B.pad) list.push(need('pad', s.root + 12 + x)); } } for (const m of new Set(s.tune)) if (m !== '.') { list.push(need(B.tune, s.root + (B.tune === 'lead' ? 12 : 24) + parseInt(m, 16))); } Sound.warm(list); }; }
