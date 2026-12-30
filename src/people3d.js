// ---- 3D players. People are built by tools/people.py from public domain data; this file poses and draws them ----
const P3 = {
  ready: false, list: [], people: [], toys: {}, had: false,
  async load(get) {
    const el = $('people'), gl = this.gl = el && el.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) < 70) return;
    const buf = await get(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = ([o, l]) => new Uint8Array(buf, 4 + n + o, l); this.bones = head.bones;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = this.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec2 mw; attribute vec4 nb; attribute vec4 cb; attribute vec2 uv; uniform vec4 b[57]; uniform float k; uniform vec4 v; uniform vec4 pc; varying vec3 n, c, r; varying vec2 t; varying float m, y;
      vec3 go(int i, vec4 q) { return vec3(dot(b[i], q), dot(b[i + 1], q), dot(b[i + 2], q)); }
      void main() { vec4 q = vec4(p * k, 1.); int i = int(nb.w * 255. + .5) * 3, j = int(cb.w * 255. + .5) * 3; float w = mw.y; vec3 a = go(i, q) * w + go(j, q) * (1. - w); vec4 z = vec4((nb.xyz - step(.502, nb.xyz) * (256. / 255.)) * (255. / 127.), 0.);
        n = go(i, z) * w + go(j, z) * (1. - w); c = cb.rgb; r = p * k; t = uv; m = mw.x * 255.; y = a.y; float g = 1. / max(.25, 1. - a.z * pc.z); a.xy = pc.xy + (a.xy - pc.xy) * g; gl_Position = vec4(a.x * v.x - 1., a.y * v.y + 1., -a.z * v.z, 1.); }`));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec3 n, c, r; varying vec2 t; varying float m, y;
      float h3(vec3 p) { p = fract(p * vec3(.1031, .1130, .0973)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
      float no(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float cell(vec3 p) { vec3 i = floor(p), f = fract(p); float d = 1., e = 1.; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int k = -1; k <= 1; k++) { vec3 g = vec3(float(a), float(b), float(k)), o = g + .5 + .35 * (h3(i + g) - .5) - f; float q = dot(o, o); if (q < d) { e = d; d = q; } else if (q < e) e = q; } return sqrt(e) - sqrt(d); } uniform sampler2D face, eye; uniform vec3 shirt; uniform vec4 skin, fade; uniform float fine;
      void main() { vec3 N = normalize(n); if (N.z < 0.) N = -N; vec3 L = normalize(vec3(-.45, .62, .68)), base = c; float gloss = .04, pw = 18., wrap = .32, fuzz = 0.;
        if (m < .5) { base *= texture2D(face, t).rgb; } else if (m > 2.5 && m < 3.5) { base *= texture2D(eye, t).rgb; gloss = .5; pw = 60.; } else if (m > 8.5) { base *= shirt; if (fine > .5) { vec3 q = r * 88.; base *= .95 + .035 * sin(q.x + sin(q.y) * .9) + .02 * sin(q.y * 2.) + .07 * (no(r * 5.) - .5); } wrap = .45; }
        else if (m > 5.5 && m < 6.5) { if (fine > .5) { float f = no(vec3(r.x * 30., r.y * 8., r.z * 30.)), f2 = no(vec3(r.x * 62., r.y * 15., r.z * 62.)); base *= .82 + .24 * f + .14 * f2; wrap = .55; gloss = .02; N = normalize(N + (f2 - .5) * .28 * vec3(1., .3, .4)); } wrap = .55; gloss = .02; fuzz = 1.; }
        else if (m > 6.5 && m < 7.5) { if (fine > .5) { float e = cell(r * 6.5); base *= mix(.74, 1.06, smoothstep(.02, .22, e)); } gloss = .2; pw = 22.; }
        else if (m > 7.5 && m < 8.5) { gloss = .55; pw = 34.; base *= .9 + .12 * no(r * vec3(3., 40., 3.)); }
        else if (m > 1.5 && m < 2.5) { base *= shirt; vec2 q = (t - .5) * 4.; float r = length(q), a = atan(q.x, q.y), e = abs(mod(a + .6283, 1.2566) - .6283), edge = .62 * cos(.94) / cos(.94 - e * .98 + .02) ; if (t.x > .02 && r < edge * .98) base = mix(base, vec3(.97) * dot(c, vec3(.34)), .94); } else if (m > 3.5 && m < 4.5) { gloss = .22; pw = 26.; }
        bool flesh = m < 1.5; if (flesh) { base = mix(base, skin.rgb * (.35 + dot(base, vec3(.5, .4, .3))), skin.a); gloss = .10 + skin.a * .15; wrap = .45; }
        float d = clamp((dot(N, L) + wrap) / (1. + wrap), 0., 1.), rim = pow(1. - N.z, 3.); vec3 lit = base * (mix(vec3(.34, .33, .40), vec3(.52, .52, .56), N.y * .5 + .5) + vec3(.80, .76, .70) * d);
        if (flesh) lit += base * vec3(.16, .04, .02) * (1. - d) * d * 2.; float s = pow(max(dot(N, normalize(L + vec3(0., 0., 1.))), 0.), pw); lit += gloss * s + rim * vec3(.22, .24, .30) * (.4 + .6 * N.y * .5 + .3);
        lit += base * fuzz * pow(1. - N.z, 2.2) * (.55 + .5 * N.y) * vec3(1.05, 1., .95); if (m > 5.5) lit += base * vec3(.10, .05, .02) * (1. - d);
        lit = mix(lit, fade.rgb, fade.a); gl_FragColor = vec4(lit, 1.); }`));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    this.u = {}; for (const x of ['b', 'k', 'v', 'face', 'eye', 'shirt', 'skin', 'fade', 'pc', 'fine']) this.u[x] = gl.getUniformLocation(pr, x); ['p', 'mw', 'nb', 'cb', 'uv'].forEach((x, i) => { this[x] = gl.getAttribLocation(pr, x); gl.enableVertexAttribArray(this[x]); });
    const tex = (r, unit) => new Promise((ok, no) => { const im = new Image(), url = URL.createObjectURL(new Blob([at(r)], { type: 'image/jpeg' })); im.onload = () => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); URL.revokeObjectURL(url); ok(x); }; im.onerror = no; im.src = url; });
    const put = (kind, d) => { const x = gl.createBuffer(); gl.bindBuffer(kind, x); gl.bufferData(kind, d, gl.STATIC_DRAW); return x; };
    for (const q of head.people) this.people.push({ ...q, vb: put(gl.ARRAY_BUFFER, at(q.v)), ib: put(gl.ELEMENT_ARRAY_BUFFER, at(q.i)), n: q.i[1] / 2, low: { vb: put(gl.ARRAY_BUFFER, at(q.low.v)), ib: put(gl.ELEMENT_ARRAY_BUFFER, at(q.low.i)), n: q.low.i[1] / 2, scale: q.low.scale }, tex: await tex(q.face, 0) });
    await tex(head.eye, 1); gl.uniform1i(this.u.face, 0); gl.uniform1i(this.u.eye, 1); gl.enable(gl.DEPTH_TEST); this.gear = Object.fromEntries(Object.entries(GEAR).map(([k, f]) => { const g = solid(f); return [k, { vb: put(gl.ARRAY_BUFFER, g.v), ib: put(gl.ELEMENT_ARRAY_BUFFER, g.i), n: g.i.length }]; }));
    el.addEventListener('webglcontextlost', () => { this.ready = false; }); this.toy = k => { const f = TOYS[k], build = d => { const g = solid(f, d); return { vb: put(gl.ARRAY_BUFFER, g.v), ib: put(gl.ELEMENT_ARRAY_BUFFER, g.i), n: g.i.length, scale: 1 / 8000 }; }, t = { toy: k, get high() { return this.h ||= build(1); }, get low() { return this.l ||= build(.52); }, eyeLine: f.eyeLine, lip: f.lip, joints: TOY, tex: this.people[0].tex }; return this.toys[k] = t; }; // sculpted when first needed, so the page opens quickly
    try { World.init(this); } catch (e) { console.warn('No 3D worlds', e); } this.ready = true; try { snapMenus(); } catch (e) { console.warn(e); }
  },
  add(pose, look, shirt, o) { this.list.push({ pose, look, shirt, o }); },
  flush() {
    if (!this.ready) return; frameNo++; const gl = this.gl, el = gl.canvas; const world = World.on && !this.fixed; if (!this.list.length && !this.had && !world) return; this.had = this.list.length > 0 || world;
    if (!this.fixed && (el.width !== canvas.width || el.height !== canvas.height)) { el.width = canvas.width; el.height = canvas.height; } gl.viewport(0, 0, el.width, el.height);
    const bg = this.clear || [0, 0, 0, 0]; gl.clearColor(bg[0] * bg[3], bg[1] * bg[3], bg[2] * bg[3], bg[3]); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (world) World.draw(false); gl.uniform4f(this.u.v, 2 / W, 2 / H, 1 / 4000, 0);
    for (const q of this.list) { gl.clear(gl.DEPTH_BUFFER_BIT); const man = q.look.toy ? (this.toys[q.look.toy] || this.toy(q.look.toy)) : this.people[q.look.who % this.people.length], b = solve(man.toy ? reshape(q.pose, q.look) : q.pose, man, q.look.big && !q.o.head ? { ...q.o, big: q.look.big } : q.o), sk = q.look.tint || [0, 0, 0, 0], f = q.o.alpha ?? 1; gl.uniform3fv(this.u.shirt, rgb(q.shirt)); gl.uniform4fv(this.u.skin, sk); gl.uniform4f(this.u.fade, ...(world ? World.hue(World.sky.low) : this.back || [.2, .1, .3]), 1 - f); { const a = q.pose.j[11], c = q.pose.j[12]; gl.uniform4f(this.u.pc, (a.x + c.x) / 2, -(a.y + c.y) / 2, q.o.deep ? q.o.deep / q.pose.sw : 0, 0); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, man.tex); const light = !this.fixed && (q.pose.sw * S * dpr < 75 || dpr < .8 || this.list.length > 3), m0 = q.look.toy ? (light ? man.low : man.high) : !this.fixed && (q.pose.sw * S * dpr < 62 || dpr < .55 || this.list.length > 4) ? man.low : man; gl.uniform1f(this.u.fine, light ? 0 : 1); this.mesh(m0, b, m0.scale);
      const w = q.look.gear && this.gear[q.look.gear]; if (w) { const h = b.subarray(4 * 12, 5 * 12), e = man.joints, m = place(h, 0, e.eye[1], e.head[2] + .2), all = new Float32Array(228); for (let i = 0; i < 19; i++) all.set(m, i * 12); this.mesh(w, all, 1 / 8000); }
      if (q.o.gloves) for (const [i, k, n] of [[0, 10, -1], [1, 7, 1]]) { const h = b.subarray(k * 12, k * 12 + 12), w = man.joints.wrL, v = man.joints.elL, e = w.map((x, i) => x + (x - v[i]) * .3), m = place(h, e[0] * n, e[1], e[2]), z = q.pose.sw * .3 * (q.o.gloves[i] || 1), all = new Float32Array(228); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[r * 4 + c] = r === c ? z : 0; for (let j = 0; j < 19; j++) all.set(m, j * 12); this.mesh(this.gear.glove, all, 1 / 8000); }
      if (q.o.racket) { const h = b.subarray(84, 96), e = man.joints.wrL, m = place(h, e[0], e[1], e[2]), z = q.pose.sw * 1.5, c = Math.cos(q.o.racket), s = Math.sin(q.o.racket), all = new Float32Array(228); m.set([c * z, -s * z, 0], 0); m.set([s * z, c * z, 0], 4); m.set([0, 0, z], 8); for (let j = 0; j < 19; j++) all.set(m, j * 12); this.mesh(this.gear.bat, all, 1 / 8000); } }
    this.list.length = 0; if (world && World.list.some(q => q.o.front)) { gl.clear(gl.DEPTH_BUFFER_BIT); World.draw(true); }
  },
  // Small pictures of the players for menus
  photo(w, h, list) {
    const keep = [this.list, this.clear, W, H], el = this.gl.canvas, c = document.createElement('canvas'), k = 1.5; c.width = w * k; c.height = h * k; el.width = c.width; el.height = c.height; 
    W = w; H = h; this.clear = null; this.list = list; this.fixed = true; this.flush(); this.fixed = false; c.getContext('2d').drawImage(el, 0, 0); [this.list, this.clear, W, H] = keep; this.had = true; c.w = w; c.h = h; return c;
  },
  mesh(m, bones, k) {
    const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.vertexAttribPointer(this.p, 3, gl.SHORT, false, 20, 0); gl.vertexAttribPointer(this.mw, 2, gl.UNSIGNED_BYTE, true, 20, 6); gl.vertexAttribPointer(this.nb, 4, gl.UNSIGNED_BYTE, true, 20, 8); gl.vertexAttribPointer(this.cb, 4, gl.UNSIGNED_BYTE, true, 20, 12); gl.vertexAttribPointer(this.uv, 2, gl.UNSIGNED_SHORT, true, 20, 16);
    gl.uniform4fv(this.u.b, bones); gl.uniform1f(this.u.k, k); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  },
};
const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.15);
// Small vector helpers. A bone is 3 rows of 4: turn and stretch, then move
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const turn = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)], times = (A, B) => A.map(r => [0, 1, 2].map(i => r[0] * B[0][i] + r[1] * B[1][i] + r[2] * B[2][i]));
const frame = (x, up) => { x = unit(x); const z = unit(cross(x, up)), y = cross(z, x); return [[x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]]]; };
function swing(a, b) { // smallest turn that takes direction a to direction b
  const v = cross(a, b), c = dot(a, b); if (c < -.9995) return [[-1, 0, 0], [0, -1, 0], [0, 0, 1]]; const k = 1 / (1 + c); return [[v[0] * v[0] * k + c, v[0] * v[1] * k - v[2], v[0] * v[2] * k + v[1]], [v[0] * v[1] * k + v[2], v[1] * v[1] * k + c, v[1] * v[2] * k - v[0]], [v[0] * v[2] * k - v[1], v[1] * v[2] * k + v[0], v[2] * v[2] * k + c]];
}
function bone(out, i, R, s, from, to, along, stretch = 1) { // scale s, stretched along one direction, taking point from to point to
  const M = R.map(r => { const q = r.map(x => x * s); if (along) { const k = dot(r, along) * s * (stretch - 1); return [q[0] + along[0] * k, q[1] + along[1] * k, q[2] + along[2] * k]; } return q; }), t = sub(to, turn(M, from)); for (let r = 0; r < 3; r++) { out[i * 12 + r * 4] = M[r][0]; out[i * 12 + r * 4 + 1] = M[r][1]; out[i * 12 + r * 4 + 2] = M[r][2]; out[i * 12 + r * 4 + 3] = t[r]; }
}
const place = (m, x, y, z) => { const o = new Float32Array(m); for (let r = 0; r < 3; r++) o[r * 4 + 3] += m[r * 4] * x + m[r * 4 + 1] * y + m[r * 4 + 2] * z; return o; };
function solve({ sw, j }, man, o) {
  const away = o.back ? -1 : 1, out = new Float32Array(228), Q = man.joints, side = (n, s) => { const q = Q[n]; return s > 0 ? q : [-q[0], q[1], q[2]]; }, at = i => j[i] && [j[i].x, -j[i].y, -(j[i].z || 0) * .7 * away], S = sw / (2 * Q.shL[0]) * .97;
  // The picture is a mirror: the player's left side is on the left of the screen
  const a = at(11), b = at(12), h1 = at(23), h2 = at(24), top = half(a, b), hip = half(h1, h2), up = unit(sub(top, hip)), level = (p, q, most) => { const d = sub(q, p); d[2] = clamp(d[2], -most, most); return d; };
  const Rc = frame(level(a, b, Math.abs(b[0] - a[0]) * .9), up), Rp = frame(plus(level(h1, h2, Math.abs(h2[0] - h1[0]) * .7), level(a, b, sw * .3), .25), unit(plus([0, 1, 0], up))), c0 = [0, Q.shL[1], Q.shL[2]], p0 = [0, Q.hpL[1], Q.hpL[2]];
  top[2] = hip[2] = 0; bone(out, 2, Rc, S, c0, top); bone(out, 0, Rp, S, p0, hip); for (let i = 0; i < 12; i++) out[12 + i] = (out[i] + out[24 + i]) / 2;
  const limb = (from, to, z, L, lean) => { // keep limbs their true length: whatever is missing on screen points toward or away from the viewer
    const d = [to[0] - from[0], to[1] - from[1], 0], flat = Math.hypot(d[0], d[1]), deep = Math.sqrt(Math.max(0, L * L - flat * flat)); d[2] = deep * clamp(z / (L * .35) + lean * away, -1, 1); return plus(from, d); };
  for (const [s, e, w, t, k] of [[-1, 13, 15, 19, 8], [1, 14, 16, 20, 5]]) {
    const n = side('shL', s), m = side('elL', s), q = side('wrL', s), A = plus(top, turn(Rc, sub(n, c0)), S), sj = at(s < 0 ? 11 : 12); A[0] = lerp(A[0], sj[0], .6); A[1] = lerp(A[1], sj[1], .6);
    const L1 = len(sub(m, n)) * S, L2 = len(sub(q, m)) * S, r1 = unit(sub(m, n)), r2 = unit(sub(q, m)), E = at(e) || plus(A, turn(Rc, r1), L1), X = limb(A, E, at(e) ? E[2] - sj[2] : 0, L1, .1), wr = at(w) || plus(X, turn(Rc, r2), L2), Y = limb(X, wr, at(w) && at(e) ? wr[2] - E[2] : 0, L2, .45);
    // hands and arms crossing the body pass in front of it, not through it
    const over = q => clamp(1.25 - Math.abs(q[0] - (top[0] + hip[0]) / 2) / (sw * .62), 0, 1) * clamp((top[1] + sw * .25 - q[1]) / (sw * .3), 0, 1) * clamp((q[1] - hip[1] + sw * .5) / (sw * .3), 0, 1); Y[2] = away * Math.max(away * Y[2], sw * .72 * over(Y)); X[2] = away * Math.max(away * X[2], sw * .42 * over(X));
    const d1 = sub(X, A), d2 = sub(Y, X), R1 = times(swing(unit(turn(Rc, r1)), unit(d1)), Rc), R2 = times(swing(unit(turn(R1, r2)), unit(d2)), R1); bone(out, k, R1, S, n, A, r1, len(d1) / L1); bone(out, k + 1, R2, S, m, X, r2, clamp(len(d2) / L2, .3, 2.6)); bone(out, k + 2, R2, S * 1.08, q, Y);
  }
  for (const [s, e, w, k, hh] of [[-1, 25, 27, 14, h1], [1, 26, 28, 11, h2]]) {
    const n = side('hpL', s), m = side('knL', s), q = side('anL', s), A = plus(hip, turn(Rp, sub(n, p0)), S), L1 = len(sub(m, n)) * S, L2 = len(sub(q, m)) * S, r1 = unit(sub(m, n)), r2 = unit(sub(q, m)), E = at(e) || plus(A, [s * .06, -1, 0], L1), X = limb(A, E, at(e) ? (j[e].z ? E[2] : .1 * L1 * away) : 0, L1, .3), F = at(w) || plus(X, [s * .03, -1, 0], L2), Y = limb(X, F, 0, L2, -.3);
    const d1 = sub(X, A), d2 = sub(Y, X), R1 = times(swing(unit(turn(Rp, r1)), unit(d1)), Rp), R2 = times(swing(unit(turn(R1, r2)), unit(d2)), R1); bone(out, k, R1, S, n, A, r1, clamp(len(d1) / L1, .4, 1.6)); bone(out, k + 1, R2, S, m, X, r2, clamp(len(d2) / L2, .4, 1.6)); bone(out, k + 2, Rp, S, q, Y);
  }
  // head: tilt and turn from the ears and nose, sitting on the neck
  const e1 = at(7), e2 = at(8), nose = at(0), tilt = e1 && e2 && Math.abs(e2[0] - e1[0]) > sw * .12 ? [e2[0] - e1[0], e2[1] - e1[1], 0] : [away, 0, 0]; if (e1 && e2 && nose) tilt[2] = -clamp((nose[0] - (e1[0] + e2[0]) / 2) / Math.max(sw * .2, Math.abs(e2[0] - e1[0]) * .6), -.9, .9) * Math.hypot(tilt[0], tilt[1]);
  const Rh = frame(tilt, unit(plus(up, [0, 1, 0], .8))), n0 = Q.neck, N = plus(top, turn(Rc, sub(man.toy ? [0, n0[1] - .3, 0] : n0, c0)), S), hs = S * (man.toy ? 1.15 : 1.05) * (o.head ? o.head * .8 : o.big || 1); bone(out, 4, Rh, hs, n0, N); for (let i = 0; i < 12; i++) out[36 + i] = lerp(out[24 + i], out[48 + i], .5);
  if (man.toy) { // ears and tail swing behind the body, and eyes blink
    const still = P3.fixed, id = (still ? 'photo' : o.key || '') + man.toy, w = SWAY[id] ||= { x: N[0], y: N[1], a: 0, va: 0, b: 0, vb: 0, blink: Math.random() * 4, t: 0 }, dt = clamp(drawStep, .004, .05), vx = clamp((N[0] - w.x) / sw / dt, -12, 12), vy = clamp((N[1] - w.y) / sw / dt, -12, 12); if (still) { w.a = w.b = w.va = w.vb = 0; w.blink = 1; w.x = N[0]; w.y = N[1]; } else if (w.t !== frameNo) { w.t = frameNo; w.x = N[0]; w.y = N[1]; w.va += (-vx * 3.2 - w.a * 190 - w.va * 11) * dt; w.a += w.va * dt * 6; w.vb += (-vy * 3.2 - w.b * 190 - w.vb * 11) * dt; w.b += w.vb * dt * 6; w.a = clamp(w.a, -.55, .55); w.b = clamp(w.b, -.5, .5); w.blink -= dt; if (w.blink < -.16) w.blink = 1.8 + Math.random() * 3.4; }
    const tilt3 = (z, x) => { const c = Math.cos(z), s = Math.sin(z), p = Math.cos(x), q = Math.sin(x); return times([[c, -s, 0], [s, c, 0], [0, 0, 1]], [[1, 0, 0], [0, p, -q], [0, q, p]]); }, at2 = p => plus(N, turn(Rh, sub(p, n0)), hs), top2 = [0, 2.35, -.05], eye2 = [0, man.eyeLine || 1.95, .6], shut = w.blink < 0 ? .12 : 1;
    const lively = still ? 0 : clamp((Math.hypot(vx, vy) - 1.2) / 5, 0, 1), armsUp = !still && j[15] && j[16] && j[0] && j[15].y < j[0].y && j[16].y < j[0].y ? 1 : 0; w.joy = lerp(w.joy || 0, Math.max(lively, armsUp, o.joy || 0), Math.min(1, dt * (Math.max(lively, armsUp) > (w.joy || 0) ? 9 : 2.2)));
    { const nod = times(Rh, tilt3(w.a * .3, w.b * .35 + Math.sin(now() / 900) * .012)); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Rh[r][c] = nod[r][c]; const sq = 1 + clamp(w.b * .16, -.07, .07) + Math.sin(now() / 700) * .006; bone(out, 4, Rh, hs, n0, N, [0, 1, 0], sq); bone(out, 2, Rc, S, c0, top, [0, 0, 1], 1 + Math.sin(now() / 700) * .02); } // the head follows with a little weight, and the chest breathes
    const lip = man.lip || [0, 1.56, .8]; bone(out, 3, Rh, hs * (.35 + .65 * w.joy), lip, at2(lip), [0, 1, 0], Math.max(.02, w.joy * 1.05)); bone(out, 17, times(Rh, tilt3(w.a, w.b)), hs, top2, at2(top2)); bone(out, 18, Rh, hs, eye2, at2(eye2), [0, 1, 0], shut * (1 - .28 * (w.joy || 0) * (man.toy === 'skeleton' ? 0 : 1))); const root = [0, -1, -.35]; bone(out, 1, times(Rp, tilt3(w.a * 1.2 + Math.sin(now() / 230) * .16, w.b * .8)), S, root, plus(hip, turn(Rp, sub(root, p0)), S));
  }
  return out;
}
const SWAY = {}; let frameNo = 0;
// Characters have their own proportions: some are all tummy with little legs, some are long and lanky
function reshape(pose, look) {
  const k = look.legs; if (!k || !pose.j[23] || !pose.j[24]) return pose; const j = { ...pose.j }, sw = pose.sw; for (const [h, kn, f, s] of [[23, 25, 27, -1], [24, 26, 28, 1]]) { const H = j[h], sh = j[h - 12], F = j[f] || { x: H.x + (H.x - sh.x) * .1, y: H.y + sw * 2.3, z: H.z }, K = j[kn] || { x: (H.x + F.x) / 2, y: (H.y + F.y) / 2, z: 0 }, mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z || 0, b.z || 0, t) }), mid = mix(H, F, .5); j[h] = mix(H, F, k); j[f] = F; const bendX = K.x - mid.x, bendY = K.y - mid.y, m2 = mix(j[h], F, .5); j[kn] = { x: m2.x + bendX * (1 - k), y: m2.y + bendY * (1 - k), z: K.z }; } return { sw, j };
}
// ---- Things to wear, made of simple solids. Sizes are around the eyes, in the same units as the head ----
const GEAR = {
  cat: a => { for (const s of [-1, 1]) { a.cone([s * .62, 1.12, 0], [s * .92, 1.95, .02], .36, '#e8893a'); a.cone([s * .64, 1.14, .13], [s * .88, 1.78, .14], .22, '#ffb3c1'); } a.band(1.06, '#3a2a22'); },
  bunny: a => { for (const s of [-1, 1]) { a.ball([s * .42, 1.95, -.05], [.21, .85, .12], '#f5eef4', s * -.12); a.ball([s * .42, 1.95, .05], [.12, .68, .06], '#ff9fc2', s * -.12); } a.band(1.06, '#f5eef4'); },
  robot: a => { a.box([0, .06, .92], [1.02, .27, .20], '#1c2836'); a.box([0, .06, 1.10], [.86, .16, .05], '#39e6ff'); for (const s of [-1, 1]) { a.ball([s * 1.06, -.05, 0], [.20, .36, .36], '#8793a6'); } a.cone([0, 1.1, 0], [0, 1.95, 0], .09, '#8793a6'); a.ball([0, 1.98, 0], [.17, .17, .17], '#ff4f5e'); a.band(1.08, '#8793a6'); },
  dino: a => { for (let i = 0; i < 6; i++) { const t = -.5 + i * .5; a.cone([0, Math.cos(t) * 1.22 + .12, Math.sin(-t) * 1.1], [0, Math.cos(t) * 1.95 + .12, Math.sin(-t) * 1.75], .27, i % 2 ? '#ffd21f' : '#ff9a1f'); } },
  space: a => { a.shell([0, .18, .05], 1.62, '#f1f4f9'); a.ring([0, .18, .05], 1.36, .13, '#ff8a1f'); for (const s of [-1, 1]) a.ball([s * 1.58, .1, 0], [.2, .36, .36], '#ff8a1f'); },
  alien: a => { for (const s of [-1, 1]) { a.cone([s * .38, 1.05, .05], [s * .72, 1.95, .1], .08, '#7be04a'); a.ball([s * .73, 2.0, .1], [.2, .2, .2], '#c9ff5c'); } },
  glove: a => { a.ball([0, 0, 0], [1, .95, 1], '#e02f3f'); a.ball([-.7, .15, .4], [.4, .5, .4], '#c92536'); },
  bat: a => { a.ring([0, .62, -.86], .34, .05, '#ffd21f'); a.roll([0, -.2, 0], [0, .28, 0], .05, '#2a2433'); for (let i = -3; i <= 3; i++) { const h = Math.sqrt(1 - (i / 4) ** 2) * .32; a.box([i * .08, .62, 0], [.008, h, .008], '#ffffff'); a.box([0, .62 + i * .08, 0], [h, .008, .008], '#ffffff'); } },
  crown: a => { a.tube([0, 1.0, 0], 1.0, .34, '#ffc928'); for (let i = 0; i < 9; i++) { const t = i * TAU / 9; a.cone([Math.sin(t) * .98, 1.3, Math.cos(t) * .98], [Math.sin(t) * 1.05, 1.78, Math.cos(t) * 1.05], .22, '#ffc928'); a.ball([Math.sin(t) * 1.06, 1.8, Math.cos(t) * 1.06], [.09, .09, .09], i % 2 ? '#ff4f79' : '#35c9ff'); } },
};
function solid(make, detail = 1) { // detail below 1 makes a lighter version for small or slow screens
  const P = [], N = [], C = [], I = [], B = []; let part = { m: 5, i: 4, j: 4, w: () => 1 }; const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; const grid = (nu, nv, f, col) => { if (detail < 1 && nu * nv > 70) { nu = Math.max(8, Math.round(nu * detail)); nv = Math.max(6, Math.round(nv * detail)); } const o = P.length, c0 = typeof col === 'string' ? hex(col) : null; for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) { const [p, n] = f(i / nu, k / nv); P.push(p); N.push(unit(n)); C.push(c0 || col(p)); const q = part.f ? part.f(p) : [part.i, part.j, part.w(p)]; B.push([part.m, clamp(q[2], 0, 1) * 255, q[0], q[1]]); } for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = o + i * (nv + 1) + k; I.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } };
  const api = {
    skin: (f, m = 5) => { part = { m, f }; }, hex, soft, // skin() lets each point choose its own two bones, so joints bend smoothly
    // Several soft balls melted into one smooth surface, seen from a point inside them
    melt(O, parts, col, nu = 34, nv = 24, k = 2.4) {
      const F = p => { let f = 0; for (const [x, y, z, a, b, c] of parts) { const u = (p[0] - x) / a, v = (p[1] - y) / b, w = (p[2] - z) / c; f += Math.exp(k * (1 - u * u - v * v - w * w)); } return f; };
      const hit = d => { let far = 3.4, t = far; while (t > .05 && F(plus(O, d, t)) < 1) t -= .09; let a = t, b = t + .09; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (F(plus(O, d, m)) < 1) b = m; else a = m; } return plus(O, d, a); };
      const slope = p => { const n = [0, 0, 0]; for (const [x, y, z, a, b, c] of parts) { const u = (p[0] - x) / a, v = (p[1] - y) / b, w = (p[2] - z) / c, e = Math.exp(k * (1 - u * u - v * v - w * w)); n[0] += e * u / a; n[1] += e * v / b; n[2] += e * w / c; } return n; };
      grid(nu, nv, (u, v) => { const a = u * TAU, b = v * Math.PI, p = hit([Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)]); return [p, slope(p)]; }, col);
      return (x, y) => { let z = 2.4; while (z > -.5 && F([x, y, z]) < 1) z -= .02; return z; }; // how far forward the surface is at a spot on the face
    },
    // A tapering tube with round ends along a list of [x, y, z, radius]
    limb(pts, col, nu = 14, nv = 22) {
      const L = pts.length - 1; grid(nu, nv, (u, v) => { const t = clamp((v - .1) / .8, 0, 1) * L, i = Math.min(L - 1, Math.floor(t)), q = t - i, s = q * q * (3 - 2 * q), A = pts[i], Z = pts[i + 1], c = [0, 1, 2].map(k => lerp(A[k], Z[k], q)), rr = lerp(A[3], Z[3], s), d = unit(sub(Z, A)), x = unit(cross(d, Math.abs(d[2]) > .8 ? [0, 1, 0] : [0, 0, 1])), y = cross(d, x), end = v < .1 ? 1 - v / .1 : v > .9 ? (v - .9) / .1 : 0, g = Math.cos(end * Math.PI / 2), h = Math.sin(end * Math.PI / 2) * (v < .5 ? -1 : 1), a = u * TAU, n = plus([x[0] * Math.cos(a), x[1] * Math.cos(a), x[2] * Math.cos(a)], y, Math.sin(a)); return [plus(plus(c, n, rr * g), d, rr * h), plus([n[0] * g, n[1] * g, n[2] * g], d, h)]; }, col);
    },
    on: (i, m = 5, j = i, w = () => 1) => { part = { m, i, j, w }; }, // what follows belongs to bone i, shading toward bone j
    rope: (pts, r, col) => grid((pts.length - 1) * 3, 6, (u, v) => { const x = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(x)), t = x - k, p = plus(pts[k], sub(pts[k + 1], pts[k]), t), d = unit(sub(pts[k + 1], pts[k])), a = unit(cross(d, [0, 0, 1])), b = cross(d, a), n = plus([a[0] * Math.cos(v * TAU), a[1] * Math.cos(v * TAU), a[2] * Math.cos(v * TAU)], b, Math.sin(v * TAU)); return [plus(p, n, r), n]; }, col),
    ball: (c, r, col, lean = 0, fine = 1) => grid(18 * fine, 12 * fine, (u, v) => { const a = u * TAU, b = v * Math.PI, d = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)], x = d[0] * r[0], y = d[1] * r[1], co = Math.cos(lean), si = Math.sin(lean); return [[c[0] + x * co - y * si, c[1] + x * si + y * co, c[2] + d[2] * r[2]], [d[0] / r[0], d[1] / r[1], d[2] / r[2]]]; }, col),
    cone: (a, b, r, col) => { const d = unit(sub(b, a)), x = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), y = cross(d, x); grid(14, 4, (u, v) => { const t = u * TAU, n = plus([x[0] * Math.cos(t), x[1] * Math.cos(t), x[2] * Math.cos(t)], y, Math.sin(t)); return [plus(plus(a, sub(b, a), v), n, r * (1 - v * .94)), plus(n, d, .3)]; }, col); },
    lump: (c, r, col) => grid(9, 6, (u, v) => { const a = u * TAU, b = v * Math.PI, d = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)]; return [[c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]], [d[0] / r[0], d[1] / r[1], d[2] / r[2]]]; }, col),
    roll: (a, b, r, col) => { const d = unit(sub(b, a)), x = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), y = cross(d, x), n = t => plus([x[0] * Math.cos(t), x[1] * Math.cos(t), x[2] * Math.cos(t)], y, Math.sin(t)); grid(12, 1, (u, v) => [plus(v ? b : a, n(u * TAU), r), n(u * TAU)], col); for (const [e, s] of [[a, -1], [b, 1]]) grid(12, 1, (u, v) => [plus(e, n(u * TAU), r * v), [d[0] * s, d[1] * s, d[2] * s]], col); },
    wall: (c, [r0, y0], [r1, y1], col) => grid(28, 1, (u, v) => { const a = u * TAU, r = v ? r1 : r0, n = y1 - y0, m = r0 - r1; return [[c[0] + Math.cos(a) * r, c[1] + (v ? y1 : y0), c[2] + Math.sin(a) * r], [Math.cos(a) * n, m, Math.sin(a) * n]]; }, col), // one band of a bowl or pan
    disc: (c, r, col) => grid(22, 1, (u, v) => [[c[0] + Math.cos(u * TAU) * r * v, c[1], c[2] + Math.sin(u * TAU) * r * v], [0, 1, 0]], col),
    fan: (q, col) => grid(1, 1, (u, v) => { const a = u ? 1 : 0, p = v ? (a ? q[2] : q[3]) : (a ? q[1] : q[0]); return [p, [0, .35, 1]]; }, col),
    box: (c, s, col) => { for (const [i, k, m] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const z of [-1, 1]) grid(1, 1, (u, v) => { const p = [...c], n = [0, 0, 0]; p[i] += (u * 2 - 1) * s[i]; p[k] += (v * 2 - 1) * s[k]; p[m] += z * s[m]; n[m] = z; return [p, n]; }, col); },
    band: (y, col) => grid(26, 2, (u, v) => { const t = (u - .5) * Math.PI * 1.1; return [[Math.sin(t) * 1.16, Math.cos(t) * 1.24 + .04 + (y - 1.06), -.05 + (v - .5) * .16], [Math.sin(t), Math.cos(t), 0]]; }, col),
    tube: (c, r, h, col) => grid(30, 1, (u, v) => [[c[0] + Math.sin(u * TAU) * r, c[1] + v * h, c[2] + Math.cos(u * TAU) * r], [Math.sin(u * TAU), .1, Math.cos(u * TAU)]], col),
    ring: (c, r, w, col) => grid(36, 8, (u, v) => { const a = u * TAU, b = v * TAU, d = [Math.cos(a), Math.sin(a), 0]; return [[c[0] + d[0] * (r + w * Math.cos(b)), c[1] + d[1] * (r + w * Math.cos(b)), c[2] + .86 + w * Math.sin(b)], [d[0] * Math.cos(b), d[1] * Math.cos(b), Math.sin(b)]]; }, col),
    shell: (c, r, col) => grid(30, 18, (u, v) => { const a = u * TAU, b = 1.0 + v * (Math.PI - 1.0), d = [Math.cos(a) * Math.sin(b), Math.sin(a) * Math.sin(b), Math.cos(b)]; return [plus(c, d, r), d]; }, col),
  };
  make(api);
  if (make.shade) { // soft shadow where parts come together: under the chin, inside the arms, between the legs
    const G = .15, key = (x, y, z) => ((x + 60) << 14) + ((y + 60) << 7) + z + 60, full = new Set(), dirs = []; for (let i = 0; i < 20; i++) { const y = 1 - 2 * (i + .5) / 20, q = Math.sqrt(1 - y * y), a = i * 2.4; dirs.push([Math.cos(a) * q, y, Math.sin(a) * q]); } for (const p of P) full.add(key(Math.round(p[0] / G), Math.round(p[1] / G), Math.round(p[2] / G)));
    P.forEach((p, i) => { if (B[i][0] === 4) return; const n = N[i]; let hit = 0, all = 0; for (const d of dirs) { const c = dot(d, n); if (c < .3) continue; all += c; for (const s of [.34, .55, .85]) if (full.has(key(Math.round((p[0] + d[0] * s) / G), Math.round((p[1] + d[1] * s) / G), Math.round((p[2] + d[2] * s) / G)))) { hit += c * (1.1 - s * .7); break; } } const k = 1 - Math.min(.5, .62 * hit / (all || 1)); C[i] = [C[i][0] * k, C[i][1] * k * .985, C[i][2] * k]; });
  }
  const v = new ArrayBuffer(P.length * 20), d = new DataView(v); P.forEach((p, i) => { const o = i * 20; for (let k = 0; k < 3; k++) { d.setInt16(o + k * 2, clamp(p[k] * 8000, -32767, 32767), true); d.setInt8(o + 8 + k, N[i][k] * 127); d.setUint8(o + 12 + k, C[i][k]); } const [m, w, a, b] = B[i]; d.setUint8(o + 6, m); d.setUint8(o + 7, w); d.setUint8(o + 11, a); d.setUint8(o + 15, b); }); return { v, i: new Uint16Array(I) };
}
