// ---- One look for every button, panel and label ----
const shades = {}, shade = (c, k) => { const id = c + k; if (shades[id]) return shades[id]; const n = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = k > 0 ? 255 : 0, a = Math.abs(k); return shades[id] = '#' + n.map(v => Math.round(v + (m - v) * a).toString(16).padStart(2, '0')).join(''); };
const rounded = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }, fade = (y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
let soft = false; // lighter outlines on buttons, where the background is plain
// One soft shadow, drawn once with a real blur and then stretched to fit anything that floats
let shadowPic = null; function softShadow(x, y, w, h, drop = 14, a = .6) {
  if (!shadowPic) { const c = shadowPic = document.createElement('canvas'); c.width = c.height = 240; const q = c.getContext('2d'); q.shadowColor = '#0d0426'; q.shadowBlur = 44; q.shadowOffsetX = 400; q.fillStyle = '#000'; q.beginPath(); q.roundRect(60 - 400, 60, 120, 120, 30); q.fill(); }
  const e = 60, m = Math.min(50, w / 2, h / 2), was = g.globalAlpha, X = [x - e, x + m, x + w - m, x + w + e], Y = [y - e + drop, y + m + drop, y + h - m + drop, y + h + e + drop], P = [0, 110, 130, 240]; g.globalAlpha = was * a * .62;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const dw = X[i + 1] - X[i], dh = Y[k + 1] - Y[k]; if (dw > .5 && dh > .5) g.drawImage(shadowPic, P[i], P[k], P[i + 1] - P[i], P[k + 1] - P[k], X[i], Y[k], dw, dh); } g.globalAlpha = was;
}
// A flat, solid button centered on 0, 0. hot: a hand is on it. hold: how far it has been held, 0 to 1
function slab(w, h, col, { hot = 0, hold = 0, r = Math.min(64, h * .42) } = {}) {
  const x = -w / 2, y = -h / 2; softShadow(x, y, w, h, 8, .55);
  if (hot) { g.fillStyle = '#ffffff'; rounded(x - 9, y - 9, w + 18, h + 18, r + 9); g.fill(); } g.fillStyle = shade(col, .1); rounded(x, y, w, h, r); g.fill(); if (hold > 0) { g.save(); g.clip(); g.fillStyle = '#ffffff4d'; g.fillRect(x, y, w * Math.min(1, hold), h); g.restore(); }
}
// A calm panel that text and pictures sit on
function glass(x, y, w, h, { r = 44, col = '#1b0b3a', a = 'c4', edge = null, wide = 3, clear = false } = {}) {
  if (clear) { g.fillStyle = '#ffffff24'; rounded(x, y, w, h, r); g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = wide; rounded(x + wide / 2, y + wide / 2, w - wide, h - wide, r - wide / 2); g.stroke(); } return; } /* characters stand behind this one */
  g.fillStyle = '#0d042620'; rounded(x + 3, y + 10, w - 6, h, r); g.fill(); g.fillStyle = col + a; rounded(x, y, w, h, r); g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = wide; rounded(x + wide / 2, y + wide / 2, w - wide, h - wide, r - wide / 2); g.stroke(); }
}
function heading(s, y, size, x = W / 2, max = W * .8) { // screen titles: large, flat and white
  g.font = size + 'px Fredoka, sans-serif'; const z = Math.min(size, size * max / g.measureText(s).width); g.font = z + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#14083038'; g.fillText(s, x, y + z * .055); g.fillStyle = '#ffffff'; g.fillText(s, x, y);
}
function note4(s, y, size = 38, col = '#ffffff', x = W / 2, max = W * .8, bg = '#1b0b3ab8') { if (!s) return; g.font = size + 'px Fredoka, sans-serif'; const w = Math.min(max, g.measureText(s).width + size * 1.7), h = size * 1.62; g.fillStyle = bg; rounded(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); const was = soft; soft = true; fit(s, y + 1, size, col, x, w - size); soft = was; } // a short line in a pill
const chip = (s, x, y, size, bg, col = '#fff', align = 'center') => { g.font = size + 'px Fredoka, sans-serif'; const w = g.measureText(s).width + size * 1.1, h = size * 1.55, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; g.fillStyle = bg; rounded(x0, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x0 + w / 2, y + size * .04); return w; };
const words = (s, x, y, size, col, align = 'left', max = 1e9) => { g.font = size + 'px Fredoka, sans-serif'; const k = Math.min(1, max / g.measureText(s).width); g.font = size * k + 'px Fredoka, sans-serif'; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }; // plain text with no outline
const toggleSwitch = (x, y, on) => { g.fillStyle = on ? '#3ecf6b' : '#5b4a80'; rounded(x - 52, y - 28, 104, 56, 28); g.fill(); circle(x + (on ? 24 : -24), y, 22, '#fff'); };
const ICON = { // small line pictures for settings
  teach: () => { g.beginPath(); g.moveTo(-30, -6); g.lineTo(0, -22); g.lineTo(30, -6); g.lineTo(0, 10); g.fill(); rounded(-16, 4, 32, 18, 7); g.fill(); },
  level: () => { [16, 30, 44].forEach((h, i) => { g.fillRect(-26 + i * 20, 24 - h, 13, h); }); }, people: () => { for (const [x, k] of [[-15, .85], [13, 1]]) { g.beginPath(); g.arc(x, -13 * k, 10 * k, 0, TAU); g.fill(); rounded(x - 14 * k, 2, 28 * k, 24, 12); g.fill(); } },
  hand: () => { rounded(-14, -4, 30, 30, 12); g.fill(); for (let i = 0; i < 4; i++) { rounded(-14 + i * 7.7, -26 + Math.abs(i - 1.5) * 5, 6.4, 34, 3.2); g.fill(); } g.save(); g.translate(18, 6); g.rotate(.7); rounded(-4, -16, 8, 24, 4); g.fill(); g.restore(); }, munch: () => { g.beginPath(); g.arc(0, 3, 21, 0, TAU); g.moveTo(-18, -10); g.lineTo(-12, -30); g.lineTo(-3, -17); g.moveTo(18, -10); g.lineTo(12, -30); g.lineTo(3, -17); g.fill(); }, fix: () => { g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 20, .7, 5.5); g.stroke(); g.beginPath(); g.moveTo(10, -28); g.lineTo(28, -14); g.lineTo(6, -6); g.fill(); }, report: () => { rounded(-21, -27, 42, 54, 7); g.fill(); g.fillStyle = '#3b1f6b'; for (let i = 0; i < 3; i++) g.fillRect(-12, -14 + i * 13, 24 - i * 5, 5); }, tv: () => { rounded(-29, -22, 58, 38, 6); g.fill(); g.fillRect(-13, 20, 26, 6); },
};
const setting = (icon, name, value, w, hot) => { if (hot) { g.fillStyle = '#ffffff26'; rounded(-w / 2, -48, w, 96, 34); g.fill(); } circle(-w / 2 + 62, 0, 36, { level: '#ff8f2e', people: '#35c9ff', hand: '#7be04a', munch: '#c77dff', fix: '#ffd21f', report: '#ff6fae', tv: '#4dd6b0', teach: '#ff6f5e' }[icon] || '#ffffff40'); g.save(); g.translate(-w / 2 + 62, 0); g.scale(.76, .76); g.fillStyle = g.strokeStyle = '#2a1458'; ICON[icon](); g.restore(); words(name, -w / 2 + 122, 0, 42, '#fff', 'left', w * .44); if (value === true || value === false) toggleSwitch(w / 2 - 76, 0, value); else if (value !== null) words(value, w / 2 - 26, 0, 34, '#ffffffc8', 'right', w * .46); };

// A soft round shadow on the floor, so characters stand on the ground instead of floating
let footPic = null; function footShade(x, y, w) { if (y > H + 40) return; if (!footPic) { const c = footPic = document.createElement('canvas'); c.width = 128; c.height = 32; const q = c.getContext('2d'), f = q.createRadialGradient(64, 64, 4, 64, 64, 62); f.addColorStop(0, '#0d042690'); f.addColorStop(1, '#0d042600'); q.scale(1, .25); q.fillStyle = f; q.fillRect(0, 0, 128, 128); } g.drawImage(footPic, x - w / 2, y - w * .1, w, w * .2); }
