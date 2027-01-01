// ---- Turning pages by moving. Two ways, both unlike anything people do by accident:
// 1. a straight arm held out to one side, level with the shoulder, while the other arm is down
// 2. both hands pressed together and swept to one side, like pushing a curtain. The page moves the way the hands do
const Sweep = {
  side: 0, hold: 0, rest: 0, used: 0, who: null,
  // 1 or -1 while this person points a straight arm to that side
  pointing(p) {
    const sw = reach(p).sw, up = i => { const s = joint(p, 11 + i), e = joint(p, 13 + i), w = joint(p, 15 + i); if (!s || !e || !w || w.v < .35 || e.v < .25) return 0; const a = Math.hypot(e.x - s.x, e.y - s.y), b = Math.hypot(w.x - e.x, w.y - e.y), out = (w.x - s.x) * (i ? 1 : -1) / sw; return out > 1.0 && Math.hypot(w.x - s.x, w.y - s.y) > (a + b) * .93 && Math.abs(w.y - s.y) < sw * .5 ? i ? 1 : -1 : 0; }, down = i => { const s = joint(p, 11 + i), w = joint(p, 15 + i); return !s || !w || w.v < .35 || w.y > s.y + sw * .6; };
    const l = armOff(0) ? 0 : up(0), r = armOff(1) ? 0 : up(1); return l && !r && down(1) ? l : r && !l && down(0) ? r : 0;
  },
  // Which way a pair of joined hands has just been swept: -1, 1 or 0
  swept(p, T) {
    const c = reach(p), l = joint(p, 15), r = joint(p, 16), a = p.push ||= []; if (!l || !r || Math.min(l.v, r.v) < .4 || Math.hypot(l.x - r.x, l.y - r.y) > c.sw * .8) { if (a.length && T - a[a.length - 1][1] > 130) a.length = 0; return 0; }
    const x = ((l.x + r.x) / 2 - c.x) / c.sw, y = ((l.y + r.y) / 2 - c.y) / c.sw; if (y < -.9 || y > 1.35) { a.length = 0; return 0; } a.push([x, T, y]); while (a.length && T - a[0][1] > 520) a.shift();
    const f = a.reduce((m, q) => Math.abs(q[0] - x) > Math.abs(m[0] - x) ? q : m, a[0]), dx = x - f[0]; if (Math.abs(dx) > 1.15 && Math.abs(y - f[2]) < Math.abs(dx) * .6) { a.length = 0; return Math.sign(dx); } return 0;
  },
  // turn(d): d is 1 for the next page. Returns true while an arm is held out, so nothing else is chosen meanwhile
  watch(dt, turn, only) { // only: just the two-handed push, for places where arms are often held out
    if (useMouse || !only && !mapped()) return false; const T = now(); this.rest = Math.max(0, this.rest - dt); let side = 0; this.who = null;
    for (const p of players) { if (!p.joints || !p.vb || T - p.seen > 300) continue; const s = this.swept(p, T); if (s && !this.rest) { this.rest = .8; this.hold = 0; this.used++; turn(-s); return true; } const q = only ? 0 : this.pointing(p); if (q && !side) { side = q; this.who = p; } }
    if (side !== this.side) { this.side = side; this.hold = 0; } if (!side) return false; if (!this.rest) this.hold += dt / .6; if (this.hold >= 1) { this.hold = 0; this.rest = .75; this.used++; turn(side); } return true;
  },
};
