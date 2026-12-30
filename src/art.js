// ---- Fruit art, drawn once into sprites ----
const FRUIT = {
  melon: { r: 98, pts: 1, skin: '#1f8a3b', stripe: '#0f5a26', rind: '#e9f7c8', flesh: '#ff3b56', juice: '#ff3b56' },
  orange: { r: 78, pts: 1, skin: '#ff8a00', rind: '#fff0cf', flesh: '#ffa726', juice: '#ff9a1f' },
  lime: { r: 68, pts: 2, skin: '#6cc51f', rind: '#f2ffd9', flesh: '#b6ea54', juice: '#a4e23a' },
  plum: { r: 66, pts: 2, skin: '#6b2bb5', rind: '#8e4bd6', flesh: '#ffc44d', juice: '#a855f7' },
  apple: { r: 76, pts: 1, skin: '#e3192d', rind: '#e3192d', flesh: '#fff6dc', juice: '#fff0b8' },
  kiwi: { r: 66, pts: 2, skin: '#8a5a2b', rind: '#c9e88a', flesh: '#6cc22b', juice: '#7ed53a' },
  gold: { r: 74, pts: 5, skin: '#ffd21f', rind: '#fff3a6', flesh: '#ffe45c', juice: '#ffe45c' },
  bomb: { r: 72, pts: 0, skin: '#1b1a24', juice: '#ffb020' },
};
const KINDS = ['melon', 'orange', 'lime', 'plum', 'apple', 'kiwi'], SPR = {};
function sprite(size, draw) {
  const c = document.createElement('canvas'), q = 1.5; c.width = c.height = size * 2 * q;
  const x = c.getContext('2d'); x.scale(q, q); x.translate(size, size); draw(x); c.half = size; return c;
}
const disc = (x, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
function starPath(x, r, inner = .62) {
  x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * inner : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath();
}
function whole(x, k, f) {
  const r = f.r;
  if (k === 'gold') {
    x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#f0a500'; starPath(x, r - 6); x.stroke(); x.fillStyle = f.skin; x.fill();
    x.fillStyle = '#fff8c4'; starPath(x, r * .5); x.fill(); return;
  }
  disc(x, r, f.skin); x.save(); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.clip();
  if (k === 'melon') { x.strokeStyle = f.stripe; x.lineWidth = 13; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(0, 0, Math.abs(i) * 31 + 1, r * 1.04, 0, i < 0 ? TAU / 4 : -TAU / 4, i < 0 ? TAU * .75 : TAU / 4); x.stroke(); } }
  if (k === 'orange' || k === 'lime') { x.fillStyle = '#0000001c'; for (let i = 0; i < 40; i++) { const a = i * 2.4, q = Math.sqrt(i / 40) * r; x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, 2.4, 0, TAU); x.fill(); } }
  if (k === 'kiwi') { x.strokeStyle = '#5f3b1880'; x.lineWidth = 2; for (let i = 0; i < 70; i++) { const a = i * 2.4, q = Math.sqrt(i / 70) * r; x.beginPath(); x.moveTo(Math.cos(a) * q, Math.sin(a) * q); x.lineTo(Math.cos(a) * q + 4, Math.sin(a) * q + 9); x.stroke(); } }
  if (k === 'plum') { x.strokeStyle = '#4a1788'; x.lineWidth = 5; x.beginPath(); x.ellipse(-8, 0, 26, r, 0, -TAU / 4, TAU / 4); x.stroke(); }
  let s = x.createRadialGradient(-r * .35, -r * .4, r * .2, 0, 0, r); s.addColorStop(0, '#ffffff38'); s.addColorStop(.55, '#ffffff00'); s.addColorStop(1, '#00000048');
  disc(x, r, s); x.fillStyle = '#ffffff90'; x.beginPath(); x.ellipse(-r * .42, -r * .5, r * .2, r * .1, -.7, 0, TAU); x.fill(); x.restore();
  if (k === 'bomb') {
    x.fillStyle = '#4a4860'; x.fillRect(-17, -r - 13, 34, 20); x.strokeStyle = '#d9b382'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, -r - 12); x.quadraticCurveTo(6, -r - 38, 30, -r - 34); x.stroke();
    x.strokeStyle = '#ff3340'; x.lineWidth = 15; x.beginPath(); x.moveTo(-25, -25); x.lineTo(25, 25); x.moveTo(25, -25); x.lineTo(-25, 25); x.stroke();
  } else if (k === 'apple' || k === 'orange' || k === 'plum') {
    x.strokeStyle = '#5b3517'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -r + 9); x.quadraticCurveTo(2, -r - 10, 11, -r - 17); x.stroke();
    x.fillStyle = '#3faa35'; x.beginPath(); x.ellipse(29, -r - 8, 22, 10, -.35, 0, TAU); x.fill();
  }
}
function inside(x, k, f) {
  const r = f.r;
  if (k === 'gold') { x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#f0a500'; starPath(x, r - 6); x.stroke(); x.fillStyle = f.flesh; x.fill(); x.fillStyle = '#d98a00'; for (let i = 0; i < 5; i++) { x.rotate(TAU / 5); x.beginPath(); x.ellipse(0, -22, 4, 10, 0, 0, TAU); x.fill(); } return; }
  disc(x, r, f.skin); disc(x, r * .92, f.rind); disc(x, r * .83, f.flesh);
  if (k === 'orange' || k === 'lime') { x.strokeStyle = f.rind; x.lineWidth = 5; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(i * TAU / 9) * r * .84, Math.sin(i * TAU / 9) * r * .84); x.stroke(); } }
  if (k === 'kiwi') { x.fillStyle = '#1c2a0c'; for (let i = 0; i < 18; i++) { x.save(); x.rotate(i * TAU / 18); x.beginPath(); x.ellipse(0, -r * .47, 2.8, 6, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#eef7c9'; x.beginPath(); x.ellipse(0, 0, 20, 15, 0, 0, TAU); x.fill(); }
  if (k === 'melon') { x.fillStyle = '#2a0a10'; for (let i = 0; i < 17; i++) { const n = i < 6 ? 6 : 11, q = i < 6 ? .34 : .64; x.save(); x.rotate((i + (i < 6 ? 0 : .5)) * TAU / n); x.beginPath(); x.ellipse(0, -r * q, 4, 7, 0, 0, TAU); x.fill(); x.restore(); } }
  if (k === 'plum') { x.fillStyle = '#7a3d16'; x.beginPath(); x.ellipse(0, 0, 14, 23, .3, 0, TAU); x.fill(); }
  if (k === 'apple') { x.fillStyle = '#5b2c12'; for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 5); x.beginPath(); x.ellipse(0, -16, 4, 8, 0, 0, TAU); x.fill(); x.restore(); } }
}
for (const [k, f] of Object.entries(FRUIT)) { SPR[k] = sprite(f.r + 52, x => whole(x, k, f)); if (k !== 'bomb') SPR[k + 'In'] = sprite(f.r + 20, x => inside(x, k, f)); }
const stamp = (s, scale = 1) => g.drawImage(s, -s.half * scale, -s.half * scale, s.half * 2 * scale, s.half * 2 * scale);

