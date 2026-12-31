// ---- Cartoon players: drawn from body positions, used on the TV, in demos and in Magic Mirror ----
const eyes = (x, y, r, gap = .33, size = .11) => { circle(x - r * gap, y, r * size, INK); circle(x + r * gap, y, r * size, INK); };
const smile = (x, y, r, w = .36) => { g.strokeStyle = INK; g.lineWidth = r * .1; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * w, .25, Math.PI - .25); g.stroke(); };
const shape = (col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); };
const hair = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y - r * .05, r * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill(); };
// back() is painted behind the head, face() on top of it
const LOOKS = [
  { name: 'Sunny', skin: '#f2bd8f', pants: '#7a2d14', face(x, y, r) { hair(x, y, r, '#6b3a17'); eyes(x, y + r * .05, r); smile(x, y + r * .25, r); } },
  { name: 'River', skin: '#8d5a3a', pants: '#1f3a7a', face(x, y, r) { hair(x, y, r, '#2b1a12'); eyes(x, y + r * .05, r); smile(x, y + r * .25, r); } },
  { name: 'Robot', skin: '#c3ccd8', pants: '#5b6678', back(x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .12; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 1.5); g.stroke(); circle(x, y - r * 1.55, r * .2, '#ff4f5e'); }, face(x, y, r, T) { g.fillStyle = '#1d2b3a'; g.beginPath(); g.roundRect(x - r * .72, y - r * .38, r * 1.44, r * .62, r * .2); g.fill(); const c = Math.sin(T / 900) > .96 ? '#1d2b3a' : '#4df3ff'; circle(x - r * .32, y - r * .07, r * .15, c); circle(x + r * .32, y - r * .07, r * .15, c); g.fillStyle = INK; for (let i = -2; i < 3; i++) g.fillRect(x + i * r * .17 - r * .05, y + r * .42, r * .1, r * .24); } },
  { name: 'Cat', skin: '#f59a3c', pants: '#c06a17', back(x, y, r) { for (const s of [-1, 1]) shape('#f59a3c', [[x + s * r * .25, y - r * .75], [x + s * r * .95, y - r * 1.45], [x + s * r * .98, y - r * .3]]); }, face(x, y, r) { eyes(x, y - r * .05, r, .36, .14); g.strokeStyle = INK; g.lineWidth = r * .06; for (const s of [-1, 1]) for (const k of [-.12, .06, .24]) { g.beginPath(); g.moveTo(x + s * r * .35, y + r * .3); g.lineTo(x + s * r * 1.15, y + r * (.3 + k * 1.4)); g.stroke(); } circle(x, y + r * .24, r * .1, '#ff7a9c'); smile(x - r * .15, y + r * .34, r, .16); smile(x + r * .15, y + r * .34, r, .16); } },
  { name: 'Dino', skin: '#58b947', pants: '#3b8a30', back(x, y, r) { for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * .48; shape('#ffd21f', [[x + Math.cos(a - .2) * r * .92, y + Math.sin(a - .2) * r * .92], [x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5], [x + Math.cos(a + .2) * r * .92, y + Math.sin(a + .2) * r * .92]]); } }, face(x, y, r) { circle(x - r * .36, y - r * .2, r * .24, '#fff'); circle(x + r * .36, y - r * .2, r * .24, '#fff'); eyes(x, y - r * .18, r, .36, .12); smile(x, y + r * .1, r, .55); g.fillStyle = '#fff'; for (const k of [-.3, 0, .3]) { g.beginPath(); g.moveTo(x + (k - .09) * r, y + r * .6); g.lineTo(x + (k + .09) * r, y + r * .6); g.lineTo(x + k * r, y + r * .8); g.fill(); } } },
  { name: 'Astronaut', skin: '#eef2f8', pants: '#cfd8e6', face(x, y, r) { circle(x, y + r * .02, r * .76, '#1f2f63'); circle(x, y + r * .08, r * .58, '#d9a077'); eyes(x, y + r * .05, r, .24, .09); smile(x, y + r * .18, r, .24); g.fillStyle = '#ffffff70'; g.beginPath(); g.ellipse(x - r * .38, y - r * .34, r * .2, r * .09, -.7, 0, TAU); g.fill(); } },
  { name: 'Bunny', skin: '#f7ecf5', pants: '#e3c4dc', back(x, y, r, T) { for (const s of [-1, 1]) { g.save(); g.translate(x + s * r * .42, y - r * .7); g.rotate(s * (.16 + Math.sin(T / 260) * .06)); g.fillStyle = '#f7ecf5'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -r * .7, r * .27, r * .85, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff9fc2'; g.beginPath(); g.ellipse(0, -r * .7, r * .13, r * .6, 0, 0, TAU); g.fill(); g.restore(); } }, face(x, y, r) { eyes(x, y - r * .05, r, .36, .13); circle(x, y + r * .22, r * .1, '#ff7a9c'); circle(x - r * .55, y + r * .3, r * .16, '#ffc4d8'); circle(x + r * .55, y + r * .3, r * .16, '#ffc4d8'); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = r * .05; g.beginPath(); g.rect(x - r * .14, y + r * .4, r * .28, r * .26); g.fill(); g.stroke(); } },
  { name: 'Alien', skin: '#a56bff', pants: '#6a35c9', back(x, y, r, T) { for (const s of [-1, 1]) { const ex = x + s * r * .75, ey = y - r * 1.45 + Math.sin(T / 200 + s) * r * .08; g.strokeStyle = INK; g.lineWidth = r * .14; g.beginPath(); g.moveTo(x + s * r * .3, y - r * .7); g.lineTo(ex, ey); g.stroke(); circle(ex, ey, r * .2, '#7be04a'); } }, face(x, y, r) { circle(x, y - r * .1, r * .42, '#fff'); circle(x, y - r * .08, r * .22, INK); circle(x - r * .08, y - r * .17, r * .07, '#fff'); smile(x, y + r * .35, r, .34); } },
];
// How each look is dressed in 3D: which person, what they wear, and a skin tint for the non-humans
[['Ava', 0], ['Marcus', 1], ['Robot', 'robot'], ['Kitty', 'cat'], ['Dino', 'dino'], ['Astronaut', 1, 'space'], ['Bunny', 'bunny'], ['Alien', 'alien']].forEach(([name, who, gear], i) => Object.assign(LOOKS[i], { name, big: 1.28 }, typeof who === 'string' ? { toy: who } : { who, gear }));
LOOKS.push({ ...LOOKS[0], name: 'Leo', who: 2 }, { ...LOOKS[1], name: 'Zoe', who: 3 }, { ...LOOKS[0], name: 'Royal', who: 1, gear: 'crown' }, { ...LOOKS[3], name: 'Puppy', toy: 'dog', skin: '#c98a52' }, { ...LOOKS[3], name: 'Panda', toy: 'panda', skin: '#fbfbfd', pants: '#23232e' }, { ...LOOKS[3], name: 'Bear', toy: 'bear', skin: '#8f5a34' }, { ...LOOKS[3], name: 'Fox', toy: 'fox', skin: '#ee6f2d' }, { ...LOOKS[3], name: 'Tiger', toy: 'tiger', skin: '#ff9f2e' }, { ...LOOKS[4], name: 'Frog', toy: 'frog', skin: '#57bf4b' },
  { ...LOOKS[6], name: 'Unicorn', toy: 'unicorn' }, { ...LOOKS[0], name: 'Penguin', toy: 'penguin', skin: '#ffffff', pants: '#27395e' }, { ...LOOKS[4], name: 'Shark', toy: 'shark', skin: '#5b8fb9' }, { ...LOOKS[2], name: 'Skeleton', toy: 'skeleton', skin: '#f7f3e6', pants: '#2b2540' }, { ...LOOKS[4], name: 'Pumpkin', toy: 'pumpkin', skin: '#ff8f2e' });
LOOKS.push({ ...LOOKS[2], name: 'Elephant', toy: 'elephant', skin: '#8fa3bf', back: undefined }, { ...LOOKS[3], name: 'Monkey', toy: 'monkey', skin: '#7a4a2b' }, { ...LOOKS[0], name: 'Duck', toy: 'duck', skin: '#ffd23f' }, { ...LOOKS[4], name: 'Dragon', toy: 'dragon', skin: '#d8433f' });
// Little legs and big tummies, or long and lanky: how far the hips drop toward the feet
for (const [n, k] of Object.entries({ Bunny: .22, Panda: .34, Bear: .3, Frog: .42, Dino: .26, Penguin: .5, Elephant: .34, Duck: .52, Alien: .12, Pumpkin: .1, Shark: .16, Dragon: .22, Puppy: .12, Monkey: .2, Robot: .14 })) LOOKS.find(l => l.name === n).legs = k;
// The order on the picking screen
const CAST = ['Kitty', 'Puppy', 'Bunny', 'Panda', 'Bear', 'Fox', 'Tiger', 'Elephant', 'Monkey', 'Frog', 'Duck', 'Penguin', 'Shark', 'Dino', 'Dragon', 'Unicorn', 'Skeleton', 'Robot', 'Alien', 'Pumpkin', 'Astronaut', 'Royal', 'Ava', 'Marcus', 'Leo', 'Zoe'].map(n => LOOKS.findIndex(l => l.name === n));
// Draws a player in 3D where the device can, or as a flat cartoon where it cannot
const drawBody = (pose, look, shirt, T, o = {}) => { if (P3.ready) P3.add(pose, look, shirt, o); else drawFigure(pose, look, shirt, T, o); };
let tryOn = null; const dressed = {}; const lookOf = p => { const club = inClub(), l = club ? save.club[p.i] : ((tryOn && tryOn[p.i]) ?? save.looks[p.i]) % KID_LOOKS, h = club ? 0 : Math.min(save.hats[p.i] || 0, hatsWon()); return h ? dressed[l + '-' + h] ||= Object.assign({}, LOOKS[l], { hat: h, gear: undefined }) : LOOKS[l]; };
// A pose is { sw, j: { jointNumber: {x, y} } }
function poseOf(p) {
  if (!p.joints || !p.vb || now() - p.seen > 700) return null; const j = {}, sw = reach(p).sw; for (const i of USED) { const q = joint(p, i); if (q && q.v > .25) j[i] = q; }
  const a = j[11], b = j[12], nose = joint(p, 0); if (!a || !b || !nose) return null; const e1 = j[7], e2 = j[8];
  j[0] = { x: nose.x, y: nose.y, z: nose.z }; j.head = e1 && e2 ? { x: (e1.x + e2.x + nose.x) / 3, y: (e1.y + e2.y + nose.y) / 3 } : { x: nose.x, y: nose.y }; const dx = b.x - a.x, dy = b.y - a.y;
  j[23] ||= { x: a.x + dx * .15 - dy * 1.5, y: a.y + sw * 1.55 }; j[24] ||= { x: b.x - dx * .15 - dy * 1.5, y: b.y + sw * 1.55 }; return { sw, j };
}
const bend = (pose, f, scale = 1) => { const j = {}; for (const i in pose.j) { const [x, y] = f(pose.j[i].x, pose.j[i].y, i); j[i] = { x, y, z: (pose.j[i].z || 0) * scale }; } return { sw: pose.sw * scale, j }; };
function drawFigure({ sw, j }, look, shirt, T, o = {}) {
  const line = (pts, c, w) => { if (pts.some(q => !q)) return; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(q => g.lineTo(q.x, q.y)); g.stroke(); };
  const a = j[11], b = j[12], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r = sw * .4 * (o.head || 1), hx = j.head.x, hy = j.head.y - sw * .06 - (r - sw * .4) * .7;
  g.save(); g.globalAlpha *= o.alpha ?? 1; g.lineCap = g.lineJoin = 'round';
  for (const [c, k] of [[INK, sw * .07], [null, 0]]) { // outline first, then colour
    line([j[23], j[25], j[27]], c || look.pants, sw * .34 + k); line([j[24], j[26], j[28]], c || look.pants, sw * .34 + k);
    line([mid, { x: hx, y: hy + sw * .26 }], c || look.skin, sw * .26 + k);
    g.fillStyle = g.strokeStyle = c || shirt; g.lineWidth = sw * .3 + k; g.beginPath(); for (const q of [a, b, j[24], j[23]]) g.lineTo(q.x, q.y); g.closePath(); g.fill(); g.stroke();
    if (c && look.back) look.back(hx, hy, r, T); circle(hx, hy, r + k / 2, c || look.skin);
    for (const [s, e, w] of [[a, j[13], j[15]], [b, j[14], j[16]]]) { line([s, e, w], c || look.skin, sw * .2 + k); if (e) line([s, { x: (s.x + e.x) / 2, y: (s.y + e.y) / 2 }], c || shirt, sw * .27 + k); if (w) circle(w.x, w.y, sw * .15 + k / 2, c || look.skin); }
  }
  look.face(hx, hy, r, T); g.restore();
}
function drawPerson(p, T) { const q = poseOf(p); if (q) drawBody(q, lookOf(p), COLORS[p.i], T); }
// A made-up pose for demonstrations. hands are in shoulder widths from the middle of the shoulders
function madePose(x, y, sw, [L, R], dx = 0, dy = 0) {
  x += dx * sw; y += dy * sw; const at = (a, b) => ({ x: x + a * sw, y: y + b * sw }), elbow = ([hx, hy], s) => { const mx = (hx + s * .5) / 2, my = hy / 2, d = Math.hypot(hx - s * .5, hy), h = Math.sqrt(Math.max(0, .64 - d * d / 4)); return at(mx + s * h * .75, my + h * .55); };
  const low = Math.max(0, dy) * .75, foot = 3.75 - Math.max(0, dy);
  return { sw, j: { 11: at(-.5, 0), 12: at(.5, 0), 13: elbow(L, -1), 14: elbow(R, 1), 15: at(...L), 16: at(...R), 23: at(-.35, 1.45), 24: at(.35, 1.45), 25: at(-.4 - low, 2.6 - low * .7), 26: at(.4 + low, 2.6 - low * .7), 27: at(-.42, foot), 28: at(.42, foot), 0: at(0, -.68), 7: at(-.24, -.72), 8: at(.24, -.72), head: at(0, -.72) } };
}

// Menu pictures use the 3D people when they are available
let photos = null;
function snapMenus() {
  const one = (hands, look, shirt, sw, y, o = {}) => P3.photo(190, 190, [{ pose: madePose(95, y, sw, hands), look: LOOKS[look], shirt, o }]);
  photos = { dash: [0, 1, 2, 3].map(i => { const s = Math.sin(i * TAU / 4) * .5, m = madePose(95, 62, 34, [[-.75, .55 + s], [.75, .55 - s]]); m.j[27].y -= Math.max(0, s) * 50; m.j[28].y -= Math.max(0, -s) * 50; return P3.photo(190, 190, [{ pose: m, look: LOOKS[3], shirt: COLORS[0], o: {} }]); }), quick: [one([[-.6, -1.55], [.6, -1.55]], 11, '#e0457b', 40, 100), one([[-1.95, 0], [1.95, 0]], 16, '#7c3aed', 40, 72), one([[-1.6, -.9], [1.6, -.9]], 12, '#0ea5b7', 40, 90), one([[-.6, -1.55], [.75, 1.35]], 14, '#e0457b', 40, 100)], mirror: [2, 13, 20, 6, 7, 17].map((l, i) => one([[-1, .5], [1, .5]], l, ['#e0457b', '#7c3aed', '#f97316'][i % 3], 58, 118)) };
}
// A head and shoulders picture of each character for the picking screen, made when first needed
const faces = {}; const faceOf = l => { if (!P3.ready) return null; return faces[l] ||= P3.photo(150, 130, [{ pose: madePose(75, LOOKS[l].toy ? 104 : 96, LOOKS[l].toy ? 42 : 62, [[-.9, 1], [.9, 1]]), look: LOOKS[l], shirt: '#8b7bd8', o: {} }]); };
const showPhoto = (list, i) => { const c = list[Math.floor(i) % list.length]; g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); };
