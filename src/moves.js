// ---- Reading whole-body moves: leaning, jumping, ducking, running on the spot, punching, shielding ----
// Sizes are in shoulder widths, so it works the same for tall and small players, near or far. Called for every camera update
const freshMoves = () => ({ base: null, age: 0, x: 0, y: 0, vy: 0, lean: 0, steer: 0, run: 0, jumped: -1e9, ducked: -1e9, guard: false, cross: false, near: false, handsUp: false, bank: 0, lift: 0, spread: 0, arms: [{}, {}], step: {} });
function cadence(o, s, th, t) { // counts how often a movement changes direction, per second
  if (Math.abs(s) > th && Math.sign(s) !== o.side) { if (o.at && t - o.at < 900) o.rate = lerp(o.rate || 0, 1000 / Math.max(70, t - o.at), .45); o.side = Math.sign(s); o.at = t; }
  if (!o.at || t - o.at > 650) o.rate = (o.rate || 0) * .9; return o.rate || 0;
}
function sense(p, t, dt) {
  const m = p.mv ||= freshMoves(), v = p.vb, J = p.joints, sw = v.sw; if (!J || !J[11] || !J[12]) return;
  // Where this player normally stands. It follows slowly, so shuffling about does not throw it off
  const cx = (J[11].x + J[12].x) / 2, cy = (J[11].y + J[12].y) / 2; if (!m.base || m.gap) { m.base = { x: cx, y: cy }; m.age = 0; m.x = m.y = 0; m.gap = false; } m.age += dt; const b = m.base, young = m.age < .6, off = Math.abs(cy - b.y) / sw;
  m.tall = b.y - cy > sw * .2 ? (m.tall || 0) + dt : 0; // nobody hangs in the air: staying this high means they were crouching when we first looked
  b.y += (cy - b.y) * Math.min(1, dt * (young || m.tall > .62 ? 6 : off > .22 ? .14 : .9)); b.x += (cx - b.x) * Math.min(1, dt * (young ? 6 : .05));
  const y0 = m.y; m.x = (cx - b.x) / sw; m.y = (b.y - cy) / sw; m.vy = lerp(m.vy, (m.y - y0) / dt, .5);
  const h1 = J[23], h2 = J[24], seen = h1.v > .5 && h2.v > .5; m.lean = lerp(m.lean, seen ? clamp((cx - (h1.x + h2.x) / 2) / sw, -1, 1) : 0, .5); m.steer = clamp(m.x + m.lean * .9, -2, 2);
  if (m.y > lerp(.15, .23, clamp(m.run * 2.5, 0, 1)) && m.vy > .7) m.jumped = now(); if (m.y < -.31) m.ducked = now();
  const l = J[15], r = J[16], S = [J[11], J[12]], sure = l.v > .25 && r.v > .25;
  // Running on the spot shows up in the knees, the arms and the bounce of the shoulders. Use whichever is clearest
  const knees = J[25].v > .5 && J[26].v > .5 ? cadence(m.step.k ||= {}, (J[25].y - J[26].y) / sw, .13, t) : 0, swingA = sure ? cadence(m.step.a ||= {}, (l.y - r.y) / sw, .22, t) : 0; m.mid = lerp(m.mid ?? cy, cy, Math.min(1, dt * 5));
  const bob = cadence(m.step.b ||= {}, (cy - m.mid) / sw, .045, t); m.run = lerp(m.run, clamp(Math.max(knees / 3.2, swingA / 3.6, bob / 6.5), 0, 1), .15);
  if (sure) { // a clap is hands closing and then opening. Watching the whole motion catches quick ones that fall between two looks
    const d = Math.hypot(l.x - r.x, l.y - r.y) / sw;
    if (m.shut) { m.nearest = Math.min(m.nearest, d); if (d > m.nearest + .1) { m.shut = false; m.far = m.nearest = d; } } // closed: wait for them to open
    else if (d >= (m.far ?? 0)) m.far = m.nearest = d; // opening
    else { m.nearest = Math.min(m.nearest, d); if (m.far - m.nearest > .3 && (d < .55 || d > m.nearest + .14 && m.nearest < .95)) { m.claps = (m.claps || 0) + 1; m.clapAt = now(); m.shut = d < .55; m.far = m.nearest = d; } }
  }
  const n = J[0], mid = (l.x + r.x) / 2; m.near = sure && Math.hypot(l.x - r.x, l.y - r.y) < sw * .62; m.cross = sure && l.x > r.x + sw * .12 && [l, r].every(w => w.y > cy - sw * .45 && w.y < cy + sw * 1.35);
  m.guard = sure && [l, r].every(w => w.y < cy + sw * .28 && w.y > n.y - sw * .75 && Math.abs(w.x - n.x) < sw * 1.05); m.handsUp = sure && l.y < n.y - sw * .3 && r.y < n.y - sw * .3;
  if (sure) { const wide = Math.max(sw * .8, r.x - l.x); m.bank = lerp(m.bank, clamp((r.y - l.y) / wide, -1.2, 1.2), .5); m.lift = lerp(m.lift, clamp((cy - (l.y + r.y) / 2) / sw, -1.6, 1.8), .5); m.spread = (r.x - l.x) / sw; }
  // Punches: an arm shooting out in any direction, including straight at the camera
  [l, r].forEach((w, i) => {
    const a = m.arms[i], s = S[i], q = [(w.x - s.x) / sw, (w.y - s.y) / sw, ((w.rz ?? w.z ?? 0) - (s.rz ?? s.z ?? 0)) / sw * .7]; if (armOff(i) || w.v < .15) { a.q = null; return; } a.z = a.q ? lerp(a.z, q[2], clamp(dt * 17, .5, .9)) : q[2]; q[2] = a.z; if (!a.q || dt > .2) { a.q = q; a.v = [0, 0, 0]; a.ext = a.from = Math.hypot(...q); a.armed = true; return; }
    a.v = a.v.map((x, k) => lerp(x, clamp((q[k] - a.q[k]) / dt, -30, 30), k === 2 ? .4 : .6)); a.q = q; const ext = Math.hypot(...q), out = (ext - a.ext) / dt; a.ext = ext; a.from = Math.min(ext, a.from + dt * .9); /* how far back the arm was pulled */ const speed = Math.hypot(...a.v); a.speed = speed; a.reach = clamp(-q[2], 0, 2);
    if (a.armed && speed > [2, 2.3, 2.8][lvl()] && out > 1 && ext - a.from > .27 && !(a.v[1] > 0 && a.v[1] > -a.v[2] * 1.6 && a.v[1] > Math.abs(a.v[0]) * 1.2) /* just lowering the arm */ && now() - (a.hit || -1e9) > 200) { a.armed = false; a.hit = now(); const [vx, vy, vz] = a.v.map(Math.abs), low = q[1] + a.v[1] * .1 > .42; // judge by where the fist is heading
      if (state === 'play' && !held()) game.punch?.(p, i, { low, up: vy > vx && vy > vz && a.v[1] < 0, side: vx > vy && vx > vz, power: clamp(speed / 9, .5, 1.5) }); }
    else if (!a.armed && (speed < 1.6 || out < -1) && now() - a.hit > 130) a.armed = true;
  });
}
