// Runs on the audio thread, one per singer: finds the note being sung, and shifts it.
class Voice extends AudioWorkletProcessor {
  constructor() {
    super(); this.N = 8192; this.b = new Float32Array(this.N); this.w = 0; this.fx = { tune: 0, robot: 0, deep: 0, high: 0, harmony: 0 }; this.scale = null; this.f = 0; this.sure = 0; this.ratio = 1; this.p = [0, 0]; this.gate = 0; this.n = 0; this.level = 0; this.win = 900;
    this.dec = new Float32Array(1200); // sound straight from the phone waits here for as short a time as the Wi-Fi allows
    this.q = new Float32Array(48000); this.qw = 0; this.qr = 0; this.raw = false; this.goal = .012; this.low = 1e9; this.calm = 0; this.dry = 0; this.step = 1; this.last = 0; this.seq = -1; this.depth = 0; this.listen = false; this.quiet = 0; this.heardAt = -1; this.hp = 0; this.px = 0;
    this.port.onmessage = e => { if (e.data.pcm) { this.take(e.data); return; } if ('listen' in e.data) { this.listen = e.data.listen; this.quiet = 0; this.heardAt = -1; } if (e.data.fx) this.fx = e.data.fx; if ('scale' in e.data) this.scale = e.data.scale; };
  }
  take({ pcm, sr, seq }) {
    if (this.seq >= 0) { const gap = seq - this.seq; if (gap <= 0 && gap > -500) return; for (let k = 1; k < gap && k < 12; k++) for (let i = 0; i < pcm.length; i++) this.q[this.qw++ % 48000] = 0; } this.seq = seq; this.raw = true; this.step = sr / sampleRate; for (let i = 0; i < pcm.length; i++) this.q[this.qw++ % 48000] = pcm[i] / 32768;
    if (this.qw - this.qr > sr * .15) this.qr = this.qw - sr * this.goal; // far behind: jump to the present
  }
  pull(out) { // read from the queue, running very slightly fast or slow to stay close behind the phone
    const sr = this.step * sampleRate, have = (this.qw - this.qr) / sr; this.low = Math.min(this.low, have - out.length / sampleRate); this.calm += out.length;
    if (have * sr < out.length * this.step * 1.05 + 2) { if (!this.starved) { this.starved = true; if (this.dry++ > 0) this.goal = Math.min(.06, this.goal + .004); } for (let i = 0; i < out.length; i++) out[i] = this.last *= .97; return; }
    if (this.starved) { if (have < this.goal) { for (let i = 0; i < out.length; i++) out[i] = this.last *= .97; return; } this.starved = false; }
    let extra = 0; if (this.calm > sampleRate * .5) { this.spare = this.low; if (this.spare > .02 && this.level < .008) this.qr = Math.max(this.qr, this.qw - sr * this.goal - out.length); if (this.calm > sampleRate * 6 && this.goal > .01) this.goal -= .001; this.low = 1e9; this.calm = 0; } if (this.spare > .008) extra = .006; else if (this.spare < .001) extra = -.003;
    const s = this.step * (1 + extra); for (let i = 0; i < out.length; i++) { const k = Math.floor(this.qr), t = this.qr - k, a = this.q[k % 48000], c = this.q[(k + 1) % 48000]; out[i] = this.last = a + (c - a) * t; this.qr += s; } this.depth = have;
  }
  hunt(x) { // for the delay check: when does a click arrive?
    for (let i = 0; i < x.length; i++) { this.hp = .82 * (this.hp + x[i] - this.px); this.px = x[i]; const v = Math.abs(this.hp); if (v > .02 && v > this.quiet * 7 && currentTime - this.heardAt > .3) { this.heardAt = currentTime; this.port.postMessage({ click: currentTime + i / sampleRate }); } this.quiet += (v - this.quiet) * .0004; }
  }
  find() { // autocorrelation on every other sample is plenty for a voice
    const L = 1100, d = this.dec, sr = sampleRate / 2; let e = 0; for (let i = 0; i < L; i++) { d[i] = this.b[(this.w - 2 * (L - i) + this.N) % this.N]; e += d[i] * d[i]; }
    this.level = Math.sqrt(e / L); if (this.level < .008) { this.sure = 0; return; }
    const lo = Math.floor(sr / 900), hi = Math.floor(sr / 75), W = L - hi, r = this.r ||= new Float32Array(hi + 2); let best = 0;
    for (let k = lo; k <= hi; k++) { let c = 0, a = 0, z = 0; for (let i = 0; i < W; i += 2) { const x = d[i], y = d[i + k]; c += x * y; a += x * x; z += y * y; } r[k] = c / Math.sqrt(a * z + 1e-9); if (r[k] > best) best = r[k]; }
    let k = lo + 1; for (; k < hi; k++) if (r[k] > best * .9 && r[k] >= r[k - 1] && r[k] >= r[k + 1]) break; // the first strong peak, so it does not land an octave low
    this.sure = best; if (best > .72 && k < hi) { const a = r[k - 1], b = r[k], c = r[k + 1], s = (a - c) / (2 * (a - 2 * b + c) || 1); this.f = sr / (k + Math.max(-.5, Math.min(.5, s))); } else this.sure = 0;
  }
  aim() { // how far to move the pitch
    const m = 69 + 12 * Math.log2(this.f / 440); let to = m; if (this.fx.tune) { let best = 99; for (let q = Math.floor(m) - 2; q <= Math.ceil(m) + 2; q++) if ((!this.scale || this.scale.includes(((q % 12) + 12) % 12)) && Math.abs(q - m) < best) { best = Math.abs(q - m); to = q; } } if (this.fx.robot) to = 45 + (this.scale ? this.scale[0] : 0) % 12; return 2 ** ((to - m) / 12);
  }
  tap(i, ratio) { // two overlapping readers whose spacing matches the voice's own cycle, which keeps the sound clean
    const W = this.win; this.p[i] += (1 - ratio) / W; this.p[i] -= Math.floor(this.p[i]); let out = 0;
    for (const o of [0, .5]) { const ph = (this.p[i] + o) % 1, x = this.w - 1 - 32 - ph * W, k = Math.floor(x), t = x - k, a = this.b[(k + this.N * 2) % this.N], c = this.b[(k + 1 + this.N * 2) % this.N]; out += (a + (c - a) * t) * (.5 - .5 * Math.cos(2 * Math.PI * ph)); } return out;
  }
  process([input], [output]) {
    const y = output[0]; let x = input[0]; if (this.raw) { x = this.tmp ||= new Float32Array(128); this.pull(x); } if (!x) { y.fill(0); return true; } if (this.listen) { this.hunt(x); y.fill(0); return true; } const fx = this.fx, any = fx.tune || fx.robot || fx.deep || fx.high;
    for (let i = 0; i < x.length; i++) {
      this.b[this.w] = x[i]; this.w = (this.w + 1) % this.N; if (++this.n % 384 === 0) { this.find(); if (this.sure) { const c = sampleRate / this.f; const w = c * 2 * Math.max(1, Math.round(700 / (c * 2))); this.win = Math.abs(w / this.win - 1) > .12 ? w : this.win + (w - this.win) * .12; } if (this.n % 3072 === 0) this.port.postMessage({ f: this.sure ? this.f : 0, level: this.level, depth: this.raw ? this.depth : -1 }); }
      this.gate += ((this.level > .01 ? 1 : 0) - this.gate) * .0015; let r = this.sure ? this.aim() : 1; if (fx.deep) r *= .72; if (fx.high) r *= 1.45; this.ratio += (r - this.ratio) * (fx.robot ? .05 : .012);
      let v = any ? this.tap(0, this.ratio) : x[i]; if (fx.harmony) v = v * .75 + this.tap(1, this.ratio * (this.third || 1.26)) * .5; y[i] = v * this.gate;
    } return true;
  }
}
registerProcessor('voice', Voice);
// On the phone: hands over the microphone in tiny pieces, about 5 thousandths of a second each
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Int16Array(256); this.n = 0; }
  process([input]) { const x = input[0]; if (x) for (let i = 0; i < x.length; i++) { this.b[this.n++] = Math.max(-32768, Math.min(32767, x[i] * 32768)); if (this.n === 256) { const o = this.b; this.b = new Int16Array(256); this.n = 0; this.port.postMessage(o.buffer, [o.buffer]); } } return true; }
}
registerProcessor('mic', Mic);
