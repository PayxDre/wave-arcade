// ---- "Me": a character whose head is the player's own live face ----
// The phone sends a small picture of each face, only while somebody is "Me". Each is shown, replaced by the next, and never saved
LOOKS.push({ ...LOOKS[0], name: 'Me', who: 2, me: true, big: 1.28 }); const ME = LOOKS.length - 1, STAND_IN = [3, 12, 6, 11, 14]; // with no picture, people are Kitty, Panda, Bunny, Puppy and Fox
save.looks = Array(MOST).fill(ME); save.hats = Array(MOST).fill(0); save.me9 = 1; // everyone starts as themselves, every time. Somebody who writes their name gets back the character they chose
if (!save.me10) { for (const n in save.folk) { save.folk[n].look = ME; save.folk[n].hat = 0; } save.me10 = 1; } // choices made by accident, when an arrow was too easy to touch
let facesAt = -1e9; const wantFaces = () => +(!useMouse && players.some(p => looksNow()[p.i] === ME));
const mine = {}; function meOf(p, h) { // this player's own version of the look, or null when there is no picture to show
  const c = p.cam; if (!(c ? now() - c.at < 8000 : now() - facesAt < 2500)) return null; const o = mine[p.i + '-' + h] ||= { ...LOOKS[ME], hat: h, gear: undefined }; o.cam = c || null; o.tint = c && c.tint || undefined; return o;
}
const MUG = 128, pad9 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let skin9 = null; function showFace(x, y, pic) { // give a picture to whoever is standing where it was taken
  const [vw] = vid(), T = now(), px = (1 - x) * vw, py = y * vid()[1]; let who = null, best = .9; for (const p of players) { const n = p.joints && p.joints[0]; if (!n || !p.vb || T - p.seen > 800) continue; const d = Math.hypot(n.x - px, n.y - py) / p.vb.sw; if (d < best) { best = d; who = p; } } facesAt = T; if (!who) return;
  const c = who.cam ||= (() => { const [round, r] = pad9(MUG, MUG), [card, k] = pad9(150, 130); card.w = 150; card.h = 130; return { round, r, card, k, at: 0, tinted: -1e9, tint: null }; })(); c.at = T;
  c.r.clearRect(0, 0, MUG, MUG); c.r.save(); c.r.beginPath(); c.r.arc(MUG / 2, MUG / 2, MUG / 2 - 1, 0, TAU); c.r.clip(); c.r.drawImage(pic, 0, 0, MUG, MUG); c.r.restore(); c.k.drawImage(pic, 10, 0, 130, 130);
  if (T - c.tinted > 900) { c.tinted = T; try { // hands and arms take the color of the cheeks
    skin9 ||= (() => { const [q, k] = [document.createElement('canvas')].map(q => { q.width = q.height = 4; return [q, q.getContext('2d', { willReadFrequently: true })]; })[0]; return { q, k }; })(); skin9.k.drawImage(c.round, MUG * .38, MUG * .5, MUG * .24, MUG * .14, 0, 0, 4, 4); const d = skin9.k.getImageData(0, 0, 4, 4).data, m = [0, 0, 0]; for (let i = 0; i < 64; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / 16 / 255; const was = c.tint; c.tint = [...m.map((v, k) => was ? lerp(was[k], v, .25) : v), .85]; } catch {} }
}
// A face arriving from the phone. Only one is unpacked at a time, so a slow TV skips pictures instead of falling behind
let opening9 = 0; function takeFace(f) {
  if (!Array.isArray(f) || !num9(f[0]) || !num9(f[1]) || typeof f[2] !== 'string' || f[2].length > 14000 || !/^[A-Za-z0-9+/]+=*$/.test(f[2]) || !wantFaces()) return; const T = now(); if (T - opening9 < 1000) return; opening9 = T;
  const i = new Image(); i.onload = () => { opening9 = 0; showFace(f[0], f[1], i); }; i.onerror = () => { opening9 = 0; }; i.src = 'data:image/jpeg;base64,' + f[2];
}
const num9 = x => typeof x === 'number' && isFinite(x);
// The face goes where the head would be. q is the canvas to paint on
function paintFace(q, pose, look, shirt, o = {}) {
  const h = pose.j.head || pose.j[0]; if (!h) return; const r = pose.sw * .74 * (o.head ? clamp(o.head, .6, 2.4) : 1), x = h.x, y = h.y - pose.sw * .2 - (r - pose.sw * .74) * .7;
  q.save(); q.globalAlpha *= o.alpha ?? 1; q.fillStyle = '#ffffff'; q.beginPath(); q.arc(x, y, r * 1.1, 0, TAU); q.fill(); q.fillStyle = shirt || '#8b7bd8'; q.beginPath(); q.arc(x, y, r * 1.06, 0, TAU); q.fill();
  if (look.cam) q.drawImage(look.cam.round, x - r, y - r, r * 2, r * 2); else { q.fillStyle = '#ffe2c2'; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.fillStyle = q.strokeStyle = INK; for (const s of [-1, 1]) { q.beginPath(); q.arc(x + s * r * .32, y - r * .08, r * .1, 0, TAU); q.fill(); } q.lineWidth = r * .09; q.lineCap = 'round'; q.beginPath(); q.arc(x, y + r * .12, r * .4, .3, Math.PI - .3); q.stroke(); } q.restore();
}
