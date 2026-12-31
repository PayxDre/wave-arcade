// Reading letters drawn in the air. A letter is one unbroken path, because a hand in the air never lifts off the page.
// It is compared with real handwriting (UJI Pen Characters, 11 writers), then the letters so far are compared with common names
const Letters = {
  N: 32,
  // Same number of evenly spaced points for every path, centered and scaled, with the direction of travel at each
  prep(path) {
    const N = this.N, L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const all = L[L.length - 1]; if (!all) return null; const P = []; let k = 1;
    for (let i = 0; i < N; i++) { const at = all * i / (N - 1); while (k < L.length - 1 && L[k] < at) k++; const f = Math.min(1, Math.max(0, (at - L[k - 1]) / (L[k] - L[k - 1] || 1))); P.push([path[k - 1][0] + (path[k][0] - path[k - 1][0]) * f, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * f]); }
    return this.shape(P);
  },
  shape(P) {
    const N = P.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0, h = y1 - y0, s = Math.max(w, h) || 1, sx = Math.max(w, s * .4) ** .5 * s ** .5, sy = Math.max(h, s * .4) ** .5 * s ** .5, F = new Float32Array(N * 4); // half way to filling the box, so wide and narrow writers match
    for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; F[i * 4] = (P[i][0] - (x0 + x1) / 2) / sx; F[i * 4 + 1] = (P[i][1] - (y0 + y1) / 2) / sy; F[i * 4 + 2] = (b[0] - a[0]) / d; F[i * 4 + 3] = (b[1] - a[1]) / d; }
    return F;
  },
  turn: .035, // how much direction counts beside position
  // Distance between two paths, letting one run a little ahead of the other
  apart(a, b, stop) {
    const N = this.N, B = 5; let was = new Float32Array(N + 1).fill(1e9), is = new Float32Array(N + 1); was[0] = 0;
    for (let i = 1; i <= N; i++) { is.fill(1e9); let low = 1e9; for (let j = Math.max(1, i - B); j <= Math.min(N, i + B); j++) { const p = i * 4 - 4, q = j * 4 - 4, dx = a[p] - b[q], dy = a[p + 1] - b[q + 1], c = dx * dx + dy * dy + this.turn * (1 - a[p + 2] * b[q + 2] - a[p + 3] * b[q + 3]), v = c + Math.min(was[j - 1], was[j] + .004, is[j - 1] + .004); is[j] = v; if (v < low) low = v; } if (low > stop) return 1e9; const t = was; was = is; is = t; }
    return was[N];
  },
  known: [], // [letter number, path]
  // How likely each of the 26 letters is, as logarithms
  read(path) {
    const f = this.prep(path); if (!f) return null; const best = Array.from({ length: 26 }, () => [9, 9, 9]);
    for (const [l, t] of this.known) { const b = best[l], d = this.apart(f, t, b[2]); if (d < b[2]) { b[2] = d; b.sort((x, y) => x - y); } }
    const s = best.map(b => -(b[0] * .5 + b[1] * .3 + b[2] * .2) * this.sure), top = Math.max(...s), sum = Math.log(s.reduce((a, v) => a + Math.exp(v - top), 0)); return s.map(v => Math.max(-9, v - top - sum));
  },
  sure: 9,
  names: [], // most common first
  // The likeliest names for the letters so far. Finished names of the right length come first, longer ones may follow
  guess(reads, many = 3) {
    const n = reads.length; if (!n) return []; const out = [];
    this.names.forEach((name, rank) => { const m = name.length; if (m < n) return; let s = 0; for (let i = 0; i < n; i++) s += reads[i][name.charCodeAt(i) - 65]; s -= .33 * Math.log(rank + 12) + (m > n ? 1.1 + .12 * (m - n) : 0); out.push([s, name]); });
    return out.sort((a, b) => b[0] - a[0]).slice(0, many).map(o => ({ name: o[1], s: o[0] }));
  },
  spelled(reads) { return reads.map(r => String.fromCharCode(65 + r.indexOf(Math.max(...r)))).join(''); },
};
