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
const drawBody = (pose, look, shirt, T, o = {}) => { if (P3.ready) P3.add(pose, look, shirt, o); else drawFigure(pose, look, shirt, T, o); if (look.me) paintFace(g, pose, look, shirt, o); };
let tryOn = null; const dressed = {}; const lookOf = p => { const club = inClub(), pick9 = club ? save.club[p.i] : (tryOn && tryOn[p.i]) ?? save.looks[p.i], me9 = pick9 === ME, h9 = club ? 0 : Math.min(save.hats[p.i] || 0, hatsWon()), own = me9 && meOf(p, h9); if (own) return own; const l = me9 ? club ? CLUB_CAST[p.i] : STAND_IN[p.i] : club ? save.club[p.i] : ((tryOn && tryOn[p.i]) ?? save.looks[p.i]) % KID_LOOKS, h = club ? 0 : Math.min(save.hats[p.i] || 0, hatsWon()); return h ? dressed[l + '-' + h] ||= Object.assign({}, LOOKS[l], { hat: h, gear: undefined }) : LOOKS[l]; };
// A pose is { sw, j: { jointNumber: {x, y} } }
// The body a character is given. The camera is often unsure of a hand or a leg, and following it blindly makes limbs snap about.
// So each joint is trusted only while it has been clear for a moment, and otherwise eases to where a body would naturally hold it
const NATURAL = { 13: [-.72, .72], 14: [.72, .72], 15: [-.78, 1.42], 16: [.78, 1.42] }, READS = { 13: .3, 14: .3, 15: .25, 16: .25, 23: .5, 24: .5, 25: .55, 26: .55, 27: .55, 28: .55, 7: .4, 8: .4 };
function poseOf(p) {
  if (!p.joints || !p.vb || now() - p.seen > 1500) return null; const a = joint(p, 11), b = joint(p, 12), nose = joint(p, 0); if (!a || !b || !nose) return null; const T = now(), u = p.puppet && T - p.puppet.t < 400 ? p.puppet : null; if (u && u.t === T && u.view === view.s) return u.pose;
  const sw = reach(p).sw, c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dt = u ? clamp((T - u.t) / 1000, .001, .1) : 1, P = u || (p.puppet = { q: {}, feet: 0 }), m = p.mv || {}, out = {}; P.t = T; P.view = view.s;
  // small shakes are smoothed a lot, real movements hardly at all
  const go = (i, x, y, z, calm, quick, slowZ = .15) => { const q = P.q[i] ||= { x, y, z }, d = Math.hypot(x - q.x, y - q.y), k = 1 - Math.exp(-dt / lerp(calm, quick, clamp((d - .04) / .4, 0, 1))); q.x += (x - q.x) * k; q.y += (y - q.y) * k; q.z += (z - q.z) * (1 - Math.exp(-dt / slowZ)); out[i] = { x: c.x + q.x * sw, y: c.y + q.y * sw, z: q.z * sw }; };
  const trust = i => { const j = joint(p, i), v = j ? j.v : 0, w = P[i] ||= { on: v > READS[i], since: T, last: T }, want = w.on ? v > READS[i] * .7 : v > READS[i] * 1.15; if (want !== w.on) { if (T - w.since > (w.on ? 140 : i > 22 ? 350 : 90)) { w.on = want; w.since = T; } } else w.since = T; if (w.on && v > READS[i] * .7) w.last = T; return w.on ? j : null; }, rel = q => [(q.x - c.x) / sw, (q.y - c.y) / sw, (q.z || 0) / sw];
  for (const [i, q] of [[11, a], [12, b]]) go(i, ...rel(q), .05, .02); for (const i of [0, 7, 8]) { const q = i ? trust(i) : nose; if (q) go(i, ...rel(q), .06, .025); else { const n = P.q[0]; go(i, n.x + (i === 7 ? -.24 : .24), n.y - .04, n.z, .12, .12); } }
  for (const i of [13, 14, 15, 16]) { const q = trust(i); if (q) go(i, ...rel(q), .06, .018); else if (P.q[i] && T - P[i].last < 450) { const h = P.q[i]; go(i, h.x, h.y, h.z, .1, .1); } else go(i, ...NATURAL[i], 0, .22, .14); } // a hand lost for a moment waits where it was
  // Legs: measured ones when they are really in the picture, otherwise standing, bending and stepping along with the body
  const low = clamp(-(m.y || 0), 0, 1.3), run = m.run || 0; P.step = (P.step || 0) + dt * (5 + run * 7); const w = Math.sin(P.step), k = clamp((run - .1) * 4, 0, 1), out2 = low * .55, vh = vid()[1];
  for (const [s, hip, knee, foot] of [[-1, 23, 25, 27], [1, 24, 26, 28]]) {
    const h = trust(hip); if (h) go(hip, ...rel(h), .09, .04); else go(hip, s * .35, 1.5 - low * .12, 0, .14, .1); const H = P.q[hip], lift = Math.max(0, w * s) * k, n = trust(knee), f = n && trust(foot), inside = q => q && p.joints[q].y < vh * .99;
    const N = n && inside(knee) ? rel(n) : [H.x + s * (.06 + out2), 2.62 - low * .82 - lift * .55, lift * .5]; go(knee, ...N, .09, n ? .035 : .06); const K = P.q[knee]; go(foot, ...(f && inside(foot) ? rel(f) : [lerp(H.x + s * .07, K.x, n ? .75 : .15) + s * out2 * .3, Math.max(K.y + .85, 3.75 - low - lift * .9), 0]), .1, f ? .035 : .07);
  }
  const e1 = out[7], e2 = out[8], n = out[0]; out.head = { x: (e1.x + e2.x + n.x) / 3, y: (e1.y + e2.y + n.y) / 3 }; return P.pose = { sw, j: out };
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
const portrait = p => { const own = lookOf(p); if (own.cam) return own.cam.card; let l = looksNow()[p.i]; if (l === ME) l = inClub() ? CLUB_CAST[p.i] : STAND_IN[p.i]; if (!P3.ready) return null; if (faces[l]) return faces[l]; if (!Sculpt.ready(LOOKS[l])) { Sculpt.want(LOOKS[l]); return null; } return faceOf(l); };
const faces = {}; const faceOf = l => { if (!P3.ready) return null; return faces[l] ||= P3.photo(150, 130, [{ pose: madePose(75, LOOKS[l].toy ? 104 : 96, LOOKS[l].toy ? 42 : 62, [[-.9, 1], [.9, 1]]), look: LOOKS[l], shirt: '#8b7bd8', o: {} }]); };
const showPhoto = (list, i) => { const c = list[Math.floor(i) % list.length]; g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); };
