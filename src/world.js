// ---- 3D worlds. Games place simple solids each frame; the players' bodies are drawn among them by people3d.js ----
// Distances are in metres: x right, y up, and the camera looks toward -z
let quality3D = 1; // below 1 on a TV that is struggling
const World = {
  ready: false, on: false, list: [], mesh: {}, cam: { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 58 }, sky: { top: '#3aa0ff', low: '#cfefff', sun: [.4, .5, -.75], glow: '#fff2c0' }, fog: [40, 110], sent: 0,
  init(P) {
    const gl = this.gl = P.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = this.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec4 nb, cb; uniform mat4 vp, m; uniform vec3 s; varying vec3 n, c, w;
      void main() { vec4 q = m * vec4(p / 8000. * s, 1.); vec3 z = (nb.xyz - step(.502, nb.xyz) * (256. / 255.)) * (255. / 127.); n = mat3(m[0].xyz, m[1].xyz, m[2].xyz) * (z / s); c = cb.rgb; w = q.xyz; gl_Position = vp * q; }`));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec3 n, c, w; uniform vec4 tint, o; uniform vec3 low, top, eye, sun, lit0, glow, alt; uniform vec2 fog; uniform float time;
      void main() { vec3 d = w - eye; float far = length(d); d /= far;
        if (o.y > .5 && o.y < 1.5) { vec3 a = mix(low, top, smoothstep(-.02, .6, d.y)); float k = max(dot(d, sun), 0.); gl_FragColor = vec4(a + glow * (pow(k, 350.) * .9 + pow(k, 9.) * .28), 1.); return; }
        vec3 base = c * tint.rgb;
        if (o.y > 3.5 && o.y < 4.5) { // water: crossing ripples, the sky's reflection, and sunlight dancing on top
          vec2 q = vec2(w.x, w.z + o.z); float near = 1. - smoothstep(12., 120., far), a = sin(q.x * .52 + time * 1.1 + sin(q.y * .33 + time * .6) * 1.7), b = sin(q.y * .74 - time * 1.3 + sin(q.x * .41) * 1.9), e = sin((q.x + q.y) * 1.9 + time * 2.1 + a * 2.);
          vec3 N = normalize(vec3((a + e * .4) * .10 * near, 1., (b + e * .4) * .10 * near)); float fr = pow(1. - max(dot(-d, N), 0.), 4.), sp = pow(max(dot(reflect(d, N), sun), 0.), 70.); base *= .93 + .10 * a * b * near; vec3 lit = mix(base, mix(low, top, .25), clamp(fr * .8, 0., .8)); lit += glow * sp * 1.3 + vec3(.5) * smoothstep(.86, 1., a * b) * near * .5; gl_FragColor = vec4(mix(lit, low, smoothstep(fog.x, fog.y, far)), 1.); return; }
        if (o.y > 4.5 && o.y < 5.5) { vec2 q = vec2(w.x, w.z + o.z); float k = 1. - smoothstep(fog.x * .3, fog.y * .7, far), a = sin(q.x * 1.7 + sin(q.y * 2.3) * 1.3) * sin(q.y * 1.9 + sin(q.x * 2.9)), b = sin(q.x * 6.1 + sin(q.y * 5.3) * 2.) * sin(q.y * 6.7 + a), t = smoothstep(.42, .58, abs(fract(q.y / o.w) - .5) * 2.); base = mix(base, c * alt, t * .6 * k); base *= 1. + (a * .07 + b * .05) * k; } // grass and earth: soft patches instead of hard bands
        else if (o.y > 5.5 && o.y < 6.5) { float id = floor(w.x / o.w), v = fract(sin(id * 12.99) * 43758.5), e = abs(fract(w.x / o.w) - .5); base *= .90 + .16 * v + .03 * sin(w.z * 9. + v * 40. + sin(w.x * 31.) * 1.5); base *= 1. - .35 * smoothstep(.45, .5, e) * (1. - smoothstep(6., 22., far)); vec3 R2 = reflect(d, vec3(0., 1., 0.)); float fr = pow(1. - max(-d.y, 0.), 3.); base += mix(low, vec3(1.), .35) * fr * .55 + glow * (pow(max(1. - abs(fract(w.x * .5 + R2.x) - .5) * 5., 0.), 2.)) * .05; } // polished boards
        else if (o.y > 6.5) { vec3 u = normalize(n) * o.w; float a = sin(u.x * 5. + sin(u.y * 7. + 1.) * 1.4) + sin(u.z * 6. + sin(u.x * 8.) * 1.2) + sin(u.y * 9. + u.z * 4.) * .6, e = sin(u.x * 11. + sin(u.z * 9.) * 2. + time * .03) * sin(u.y * 13. + sin(u.x * 7.) * 2.); base = mix(base, c * alt, smoothstep(.35, .55, a)); base = mix(base, vec3(.95), smoothstep(.45, .8, e) * .75); } // a planet with land and cloud
        else if (o.y > 1.5) { float t = step(.5, fract((w.z + o.z) / o.w)); if (o.y > 2.5) t = abs(t - step(.5, fract(w.x / o.w))); base = mix(base, c * alt, t * (1. - smoothstep(fog.x * .5, fog.y * .8, far))); }
        vec3 N = normalize(n); float k = clamp((dot(N, lit0) + .35) / 1.35, 0., 1.), rim = pow(1. - abs(dot(N, d)), 3.);
        vec3 lit = base * (mix(vec3(.36, .36, .46), vec3(.55, .57, .62), N.y * .5 + .5) + vec3(.72, .67, .58) * k) + rim * .12 * low; lit = mix(lit, base, o.x);
        gl_FragColor = vec4(mix(lit, low, smoothstep(fog.x, fog.y, far)), tint.a); }`));
    ['p', 'nb', 'cb'].forEach(x => gl.bindAttribLocation(pr, P[x], x)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    this.P = P; this.u = {}; for (const x of ['vp', 'm', 's', 'tint', 'o', 'low', 'top', 'eye', 'sun', 'lit0', 'glow', 'alt', 'fog', 'time']) this.u[x] = gl.getUniformLocation(pr, x);
    const put = (kind, d) => { const x = gl.createBuffer(); gl.bindBuffer(kind, x); gl.bufferData(kind, d, gl.STATIC_DRAW); return x; }, upload = q => ({ vb: put(gl.ARRAY_BUFFER, q.v), ib: put(gl.ELEMENT_ARRAY_BUFFER, q.i), n: q.i.length });
    for (const [k, f] of Object.entries(SOLIDS)) { const q = solid(f), v = new DataView(q.v); let far = 0; for (let o = 0; o < q.v.byteLength; o += 20) far = Math.max(far, Math.hypot(v.getInt16(o, true), v.getInt16(o + 2, true), v.getInt16(o + 4, true))); this.mesh[k] = upload(q); this.mesh[k].r = far / 8000; if (q.i.length > 240 && k !== 'dome' && k !== 'stars') this.mesh[k].lite = upload(solid(f, k === 'pin' ? .62 : .45)); } // a simpler twin of each shape, for when it is far away
    this.ready = true;
  },
  // o: s size (number or [x, y, z]), rx ry rz turns, col tint, a see-through, glow 0 to 1, front (drawn over the players), add (light), nofog
  put(mesh, x, y, z, o = {}) { this.list.push({ mesh, x, y, z, o }); },
  shadow(x, z, r, y = .03) { this.put('blob', x, y, z, { s: [r, 1, r], a: .3, glow: 1 }); },
  look() { // works out the view once per frame; also used to line up flat drawings with the world
    const c = this.cam, f = this.f = 1 / Math.tan(c.fov * Math.PI / 360), as = W / H, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cr = Math.cos(c.roll), sr = Math.sin(c.roll);
    const r = [cy, 0, -sy], u = [sy * sp, cp, cy * sp], b = [sy * cp, -sp, cy * cp], R = [0, 1, 2].map(i => r[i] * cr + u[i] * sr), U = [0, 1, 2].map(i => u[i] * cr - r[i] * sr), e = [c.x, c.y, c.z]; this.R = R; this.U = U; this.B = b;
    const near = .1, far = 900, A = (far + near) / (near - far), D = 2 * far * near / (near - far), v = [...R, -dot(R, e)], v2 = [...U, -dot(U, e)], v3 = [...b, -dot(b, e)], M = new Float32Array(16);
    for (let i = 0; i < 4; i++) { M[i * 4] = v[i] * f / as; M[i * 4 + 1] = v2[i] * f; M[i * 4 + 2] = v3[i] * A + (i === 3 ? D : 0); M[i * 4 + 3] = -v3[i]; } this.vp = M;
  },
  // Where a spot in the world shows on screen, and how many screen units one metre covers there
  at(x, y, z) { const c = this.cam, d = [x - c.x, y - c.y, z - c.z], w = -dot(this.B, d), k = this.f * H / 2 / Math.max(.05, w); return { x: W / 2 + dot(this.R, d) * k, y: H / 2 - dot(this.U, d) * k, k, w }; },
  // The spot in the world seen at a screen position, a given distance ahead
  from(sx, sy, far) { const c = this.cam, k = this.f * H / 2 / far, a = (sx - W / 2) / k, b = (H / 2 - sy) / k, q = i => a * this.R[i] + b * this.U[i] - far * this.B[i]; return [c.x + q(0), c.y + q(1), c.z + q(2)]; },
  draw(front) {
    const gl = this.gl, u = this.u, c = this.cam, s = this.sky, v3 = (k, a) => gl.uniform3f(u[k], a[0], a[1], a[2]), hue = this.hue; gl.useProgram(this.pr); gl.disableVertexAttribArray(this.P.mw); gl.disableVertexAttribArray(this.P.uv);
    gl.uniformMatrix4fv(u.vp, false, this.vp); v3('low', hue(s.low)); v3('top', hue(s.top)); v3('eye', [c.x, c.y, c.z]); v3('sun', unit(s.sun)); v3('lit0', unit([s.sun[0], s.sun[1], Math.abs(s.sun[2]) * .7])); // light comes from behind the viewer, so nothing important is in shadow
    v3('glow', hue(s.glow)); gl.uniform2f(u.fog, ...this.fog); gl.uniform1f(u.time, now() / 1000 % 600);
    const order = []; for (const q of this.list) if (!!q.o.front === front && this.seen(q)) { q.far = Math.min(6, Math.floor(Math.sqrt(this.away(q)) / 5)); order.push(q); } gl.enable(gl.CULL_FACE); // near things first, so whatever they cover is skipped
    order.sort((a, b) => this.rank(a) - this.rank(b) || (a.o.a !== undefined || a.o.add ? this.away(b) - this.away(a) : a.far - b.far || (a.mesh < b.mesh ? -1 : a.mesh > b.mesh ? 1 : 0))); let was = null, wasLite = false, soft = false; const m = new Float32Array(16);
    // The sky goes in after everything solid, so it is only worked out where it can be seen
    let sky = front; const dome = () => { sky = true; gl.disable(gl.CULL_FACE); gl.depthMask(false); this.one('dome', { x: c.x, y: c.y, z: c.z, o: { s: 200, mode: 1 } }, m); was = 'dome'; wasLite = false; gl.depthMask(true); gl.enable(gl.CULL_FACE); };
    for (const q of order) {
      const see = q.o.a !== undefined || q.o.add; if (see && !sky) dome(); if (see !== soft) { soft = see; if (see) { gl.enable(gl.BLEND); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } }
      if (see) gl.blendFuncSeparate(gl.SRC_ALPHA, q.o.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      this.one(q.mesh, q, m, q.mesh === was && q.lite === wasLite); was = q.mesh; wasLite = q.lite;
    }
    if (!sky) dome(); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true); gl.enableVertexAttribArray(this.P.mw); gl.enableVertexAttribArray(this.P.uv); gl.useProgram(this.P.pr);
  },
  // Skips anything outside the picture, and picks the simpler shape for anything small on screen
  seen(q) {
    const M = this.mesh[q.mesh], s = q.o.s ?? 1, R = this.R, U = this.U, B = this.B, c = this.cam, x = q.x - c.x, y = q.y - c.y, z = q.z - c.z, rad = M.r * (typeof s === 'number' ? Math.abs(s) : Math.max(Math.abs(s[0]), Math.abs(s[1]), Math.abs(s[2]))), w = -(B[0] * x + B[1] * y + B[2] * z); if (w < -rad) return false;
    const as = W / H, f = this.f, a = Math.abs(R[0] * x + R[1] * y + R[2] * z), b = Math.abs(U[0] * x + U[1] * y + U[2] * z), kx = as / f, ky = 1 / f; if (a > w * kx + rad * Math.sqrt(1 + kx * kx) || b > w * ky + rad * Math.sqrt(1 + ky * ky)) return false;
    q.lite = !!M.lite && rad * f * H / 2 / Math.max(.1, w) * S * dpr < (quality3D < 1 ? 70 : 44); return true;
  },
  rank: q => q.o.a !== undefined || q.o.add ? 1 : 0, away(q) { const c = this.cam; return (q.x - c.x) ** 2 + (q.y - c.y) ** 2 + (q.z - c.z) ** 2; },
  hues: {}, hue(h) { return Array.isArray(h) ? h : World.hues[h] ||= rgb(h); },
  one(name, { x, y, z, o, lite }, m, same) {
    const gl = this.gl, u = this.u, q = lite ? this.mesh[name].lite : this.mesh[name], s = o.s ?? 1, cx = Math.cos(o.rx || 0), sx = Math.sin(o.rx || 0), cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0), cz = Math.cos(o.rz || 0), sz = Math.sin(o.rz || 0);
    if (!same) { gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.vertexAttribPointer(this.P.p, 3, gl.SHORT, false, 20, 0); gl.vertexAttribPointer(this.P.nb, 4, gl.UNSIGNED_BYTE, true, 20, 8); gl.vertexAttribPointer(this.P.cb, 4, gl.UNSIGNED_BYTE, true, 20, 12); }
    // turn about z, then x, then y
    m[0] = cy * cz + sy * sx * sz; m[1] = cx * sz; m[2] = -sy * cz + cy * sx * sz; m[4] = -cy * sz + sy * sx * cz; m[5] = cx * cz; m[6] = sy * sz + cy * sx * cz; m[8] = sy * cx; m[9] = -sx; m[10] = cy * cx; m[12] = x; m[13] = y; m[14] = z; m[15] = 1;
    gl.uniformMatrix4fv(u.m, false, m); if (Array.isArray(s)) gl.uniform3f(u.s, s[0], s[1], s[2]); else gl.uniform3f(u.s, s, s, s);
    const c = o.col ? this.hue(o.col) : [1, 1, 1]; gl.uniform4f(u.tint, c[0], c[1], c[2], o.a ?? 1); gl.uniform4f(u.o, o.glow || 0, o.mode || 0, o.slide || 0, o.every || 1); if (o.alt) gl.uniform3f(u.alt, ...this.hue(o.alt)); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0);
  },
};
// Repeatable "random" number for a whole number, so scenery stays put
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Everything the worlds are built from, about one metre in size. White parts take the colour given when placed
const SOLIDS = {
  dome: a => a.ball([0, 0, 0], [4, 4, 4], '#ffffff'), box: a => a.box([0, 0, 0], [1, 1, 1], '#ffffff'), ball: a => a.ball([0, 0, 0], [1, 1, 1], '#ffffff'), dot: a => a.lump([0, 0, 0], [1, 1, 1], '#ffffff', 14, 9),
  globe: a => a.ball([0, 0, 0], [1, 1, 1], '#ffffff', 0, 3),
  blob: a => a.disc([0, 0, 0], 1, '#0a0614'), plate: a => a.disc([0, 0, 0], 1, '#ffffff'), post: a => a.tube([0, 0, 0], 1, 1, '#ffffff'), spike: a => a.cone([0, 0, 0], [0, 1, 0], 1, '#ffffff'),
  hoop: a => a.ring([0, 0, -.86], 1, .09, '#ffffff'), thin: a => a.ring([0, 0, -.86], 1, .035, '#ffffff'),
  palm: a => { for (let i = 0; i < 5; i++) a.tube([.05 * i * i * .4, i * .62, 0], .17 - i * .015, .66, i % 2 ? '#9a6a3c' : '#86592f'); for (let i = 0; i < 8; i++) { const t = i * TAU / 8, c = i % 2 ? '#35a64a' : '#2a8f45'; a.cone([.32, 3.05, 0], [.32 + Math.cos(t) * .95, 3.3, Math.sin(t) * .95], .2, c); a.cone([.32 + Math.cos(t) * .8, 3.3, Math.sin(t) * .8], [.32 + Math.cos(t) * 1.75, 2.55, Math.sin(t) * 1.75], .22, c); } a.lump([.42, 2.95, .15], [.13, .13, .13], '#5d3a1c'); a.lump([.2, 2.93, .1], [.13, .13, .13], '#5d3a1c'); },
  tree: a => { a.tube([0, 0, 0], .2, 1.4, '#7a4d2a'); a.lump([0, 2.3, 0], [1.1, 1, 1.1], '#3fae4d'); a.lump([.65, 1.8, .3], [.75, .65, .75], '#359c46'); a.lump([-.6, 1.9, -.2], [.8, .7, .8], '#4bbf58'); a.lump([.1, 3, .1], [.7, .6, .7], '#5bcd63'); },
  fern: a => { for (let i = 0; i < 7; i++) { const t = i * TAU / 7; a.cone([0, 0, 0], [Math.cos(t) * .9, .75, Math.sin(t) * .9], .17, i % 2 ? '#2f9a48' : '#47b85a'); } },
  pine: a => { a.tube([0, 0, 0], .16, .8, '#6b452a'); [[.6, 1.15], [1.35, .92], [2.05, .68]].forEach(([y, r]) => { a.cone([0, y, 0], [0, y + 1.35, 0], r, '#2f7d5b'); a.cone([0, y + .5, 0], [0, y + 1.42, 0], r * .66, '#f3fbff'); }); },
  cactus: a => { a.tube([0, 0, 0], .26, 2, '#3f9b57'); a.lump([0, 2, 0], [.26, .24, .26], '#3f9b57'); for (const s of [-1, 1]) { a.lump([s * .45, 1.0 + s * .15, 0], [.36, .16, .17], '#49a862'); a.tube([s * .72, 1.0 + s * .15, 0], .16, .65, '#49a862'); a.lump([s * .72, 1.65 + s * .15, 0], [.16, .16, .16], '#49a862'); } a.lump([0, 2.24, 0], [.12, .08, .12], '#ff6fa8'); },
  rock: a => { a.lump([0, .42, 0], [.95, .72, .85], '#8b8794'); a.lump([.45, .25, .35], [.5, .42, .45], '#9d99a6'); a.lump([-.5, .3, .25], [.45, .4, .4], '#7a7684'); },
  log: a => { a.roll([-1, .34, 0], [1, .34, 0], .34, '#8a5a30'); for (const s of [-1, 1]) { a.roll([s * 1.0, .34, 0], [s * 1.03, .34, 0], .3, '#e0b377'); a.roll([s * .62, .34, 0], [s * .66, .34, 0], .37, '#5fae46'); } },
  gate: a => { for (const s of [-1, 1]) { a.box([s * 1.08, 1.3, 0], [.16, 1.3, .22], '#a8916c'); a.box([s * 1.08, 2.65, 0], [.24, .1, .3], '#8f7855'); } a.box([0, 1.98, 0], [1.02, .42, .18], '#c0392b'); for (let i = -2; i <= 2; i++) a.box([i * .4, 1.98, .19], [.1, .42, .02], '#ffd21f'); a.box([0, 1.53, 0], [1.02, .05, .2], '#7d1f16'); },
  column: a => { a.box([0, .15, 0], [.5, .15, .5], '#d9c39a'); a.tube([0, .3, 0], .34, 2.4, '#ecd9b3'); a.box([0, 2.8, 0], [.52, .14, .52], '#d9c39a'); },
  coin: a => { a.ball([0, 0, 0], [.3, .3, .06], '#ffc928'); a.ball([0, 0, 0], [.2, .2, .085], '#fff0a0'); }, gem: a => { a.cone([0, 0, 0], [0, .42, 0], .3, '#ffffff'); a.cone([0, 0, 0], [0, -.42, 0], .3, '#ffffff'); },
  star: a => { for (let i = 0; i < 5; i++) { const t = i * TAU / 5 + TAU / 4; a.cone([0, 0, 0], [Math.cos(t) * .5, Math.sin(t) * .5, 0], .2, '#ffd21f'); } a.lump([0, 0, 0], [.24, .24, .2], '#fff0a0'); },
  cloud: a => { a.lump([0, 0, 0], [1.2, .6, .7], '#ffffff'); a.lump([.95, -.1, .1], [.8, .45, .6], '#ffffff'); a.lump([-.95, -.08, 0], [.85, .48, .6], '#ffffff'); a.lump([.3, .4, 0], [.7, .5, .55], '#ffffff'); },
  storm: a => { a.lump([0, 0, 0], [1.2, .6, .7], '#5a5470'); a.lump([.95, -.1, .1], [.8, .45, .6], '#4c4762'); a.lump([-.95, -.08, 0], [.85, .48, .6], '#4c4762'); a.lump([.3, .4, 0], [.7, .5, .55], '#6a6484'); a.cone([.1, -.4, .2], [-.25, -1.05, .2], .16, '#ffe45c'); a.cone([.05, -.9, .2], [.1, -1.8, .2], .13, '#ffe45c'); },
  isle: a => { a.lump([0, -.25, 0], [3.4, .9, 3], '#f0d9a0'); a.lump([-.2, .1, 0], [2.6, .9, 2.3], '#57b85c'); a.lump([.5, .8, -.4], [1.5, 1.1, 1.3], '#46a552'); },
  peak: a => { a.cone([0, 0, 0], [0, 3.6, 0], 2.4, '#7f86a6'); a.cone([0, 2.35, 0], [0, 3.68, 0], .9, '#ffffff'); },
  wing: a => { for (const s of [-1, 1]) { a.fan([[0, .1, 0], [s * 1.9, .32, .25], [s * 1.55, .02, .75], [0, -.02, .7]], '#ffffff'); a.fan([[s * .2, .13, .02], [s * 1.86, .35, .27], [s * 1.74, .27, .42], [s * .2, .08, .2]], '#ffffff'); } a.lump([0, .08, .3], [.12, .1, .55], '#ffd21f'); },
  glove: a => { a.ball([0, 0, 0], [1, .95, 1], '#ffffff'); a.ball([-.78, .1, .25], [.38, .55, .4], '#ffffff'); a.tube([0, -1.5, 0], .72, .8, '#f4f4f8'); },
  racket: a => { a.ring([0, .62, -.86], .34, .045, '#ffffff'); a.roll([0, -.3, 0], [0, .28, 0], .045, '#2a2433'); for (let i = -3; i <= 3; i++) { const h = Math.sqrt(1 - (i / 4) ** 2) * .32; a.box([i * .08, .62, 0], [.006, h, .006], '#ffffff'); a.box([0, .62 + i * .08, 0], [h, .006, .006], '#ffffff'); } },
  net: a => { for (let i = -20; i <= 20; i++) a.box([i * .1, .45, 0], [.008, .45, .008], '#e8ecf4'); for (let i = 0; i < 6; i++) a.box([0, .1 + i * .14, 0], [2, .008, .008], '#e8ecf4'); a.box([0, .94, 0], [2, .05, .02], '#ffffff'); },
  fans: a => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .66 + (r % 2) * .3, k = Math.floor(hash(r * 31 + i) * 6), y = r * .5, col = ['#ff4f79', '#ffd21f', '#35c9ff', '#7be04a', '#f97316', '#c77dff'][k]; a.cone([x, y - .12, -r * .7], [x, y + .66, -r * .7], .26, col, 6, 1); a.lump([x, y + .66, -r * .7], [.17, .2, .17], ['#f2bd8f', '#8d5a3a', '#d9a077', '#5e3a24'][Math.floor(hash(r * 7 + i * 3) * 4)], 6, 4); } for (let r = 1; r < 3; r++) a.box([0, r * .5 - .22, -r * .7], [2.2, .1, .34], '#3b3358'); }, // a small, light crowd for busy scenes
  crowd: a => { for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const x = (i - 6) * .6 + (r % 2) * .3, k = Math.floor(hash(r * 31 + i) * 6), y = r * .62; a.box([x, y + .22, -r * .8], [.2, .24, .14], ['#ff4f79', '#ffd21f', '#35c9ff', '#7be04a', '#f97316', '#c77dff'][k]); a.lump([x, y + .62, -r * .8], [.16, .18, .16], ['#f2bd8f', '#8d5a3a', '#d9a077', '#5e3a24'][Math.floor(hash(r * 7 + i * 3) * 4)], 6, 4); } for (let r = 0; r < 4; r++) a.box([0, r * .62 - .12, -r * .8], [4, .1, .4], '#3b3358'); },
  drone: a => { a.ball([0, 0, 0], [.62, .46, .62], '#ffffff'); a.ball([0, .02, .42], [.3, .26, .3], '#1c1430'); a.ball([0, .02, .6], [.15, .15, .15], '#ff4f5e'); for (const s of [-1, 1]) { a.cone([s * .5, 0, 0], [s * 1.25, .28, -.1], .2, '#8a86b8'); a.lump([s * 1.2, .26, -.1], [.17, .1, .3], '#4df3ff'); } a.cone([0, .3, -.1], [0, .85, -.25], .12, '#8a86b8'); },
  brute: a => { a.ball([0, 0, 0], [.95, .8, .8], '#ffffff'); for (const s of [-1, 1]) { a.ball([s * .36, .12, .62], [.2, .24, .2], '#ffe45c'); a.ball([s * .36, .12, .79], [.09, .12, .07], '#1c1430'); a.cone([s * .55, .5, 0], [s * .95, 1.25, .1], .24, '#efe8ff'); a.lump([s * 1.0, -.25, .2], [.36, .36, .36], '#6b5aa8'); } for (let i = -2; i <= 2; i++) a.cone([i * .19, -.22, .7], [i * .19, -.44, .78], .09, '#ffffff'); },
  boss: a => { a.ball([0, 0, 0], [2.6, .8, 1.9], '#ffffff'); a.ball([0, .62, 0], [1.25, .85, 1.1], '#7be8ff'); a.lump([0, .55, .25], [.5, .6, .5], '#7be04a'); for (const s of [-1, 1]) { a.lump([s * .19, .85, .7], [.11, .15, .08], '#1c1430'); a.cone([s * 2, 0, .2], [s * 3.7, -.8, .9], .45, '#8a86b8'); a.lump([s * 3.6, -.75, .9], [.35, .35, .35], '#ff4f5e'); } for (let i = 0; i < 12; i++) { const t = i * TAU / 12; a.lump([Math.cos(t) * 2.45, -.12, Math.sin(t) * 1.8], [.18, .18, .18], i % 2 ? '#ffd21f' : '#ff4f79'); } a.tube([0, -1.0, 0], .7, .35, '#57508a'); },
  munch: a => { a.ball([0, 0, 0], [1.25, 1.2, 1], '#7c5cff'); for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + .5) / 90, r = Math.sqrt(1 - y * y), t = i * 2.4, x = Math.cos(t) * r, z = Math.sin(t) * r; if (z > .55 && y > -.8 && y < .75) continue; a.cone([x * 1.15, y * 1.1, z * .92], [x * 1.42, y * 1.32 - .1, z * 1.14], .2, i % 3 ? '#7c5cff' : '#9479ff', 7, 1); } for (const s of [-1, 1]) { a.ball([s * .42, .72, .72], [.36, .38, .3], '#ffffff'); a.ball([s * .38, .72, .98], [.15, .17, .08], '#221238'); a.ball([s * .33, .79, 1.04], [.05, .05, .04], '#ffffff'); a.cone([s * .66, 1.0, 0], [s * .95, 1.65, .05], .2, '#ffd21f'); a.lump([s * 1.35, -.35, .3], [.34, .3, .3], '#9479ff'); } },
  biscuit: a => { a.roll([0, 0, -.16], [0, 0, .16], 1, '#ffffff'); a.ball([0, 0, .1], [.97, .97, .2], '#ffffff'); }, chips: a => { for (const [x, y] of [[-.42, .3], [.3, .46], [.05, -.02], [-.3, -.42], [.46, -.3], [-.62, -.1], [.62, .14]]) a.lump([x, y, .27], [.14, .13, .09], '#ffffff'); },
  roller: a => a.roll([0, 0, -1], [0, 0, 1], 1, '#ffffff'), coil: a => a.ring([0, 0, -.86], 1, .13, '#ffffff'),
  chef: a => { a.tube([0, 0, 0], .62, .5, '#ffffff'); a.melt([0, .95, 0], [[0, .85, 0, .72, .42, .72], [.42, 1.0, .2, .42, .4, .4], [-.42, 1.0, .2, .42, .4, .4], [0, 1.05, -.35, .45, .42, .42], [0, 1.1, .35, .4, .36, .36]], '#ffffff', 26, 16); },
  bowl: a => { const q = [[.2, .02], [.36, .06], [.48, .18], [.54, .36]]; for (let i = 0; i < 3; i++) a.wall([0, 0, 0], q[i], q[i + 1], '#ffffff'); }, pat: a => { a.melt([0, 0, 0], [[0, 0, 0, 1, .13, 1]], '#ffffff', 26, 10); }, rod: a => a.roll([-1, 0, 0], [1, 0, 0], 1, '#ffffff'), leaf: a => { for (let i = 0; i < 8; i++) { const t = i * TAU / 8; a.ball([Math.cos(t) * .6, i % 2 ? .05 : -.03, Math.sin(t) * .6], [.42, .05, .42], '#ffffff'); } },
  knife: a => { a.box([0, .1, .12], [.012, .1, .3], '#dfe7f0'); a.box([0, .2, .12], [.02, .02, .3], '#aab8c8'); a.box([0, .16, .56], [.035, .05, .16], '#3a2a2a'); }, spoon: a => { a.roll([0, 0, 0], [0, .95, 0], .035, '#a8683a'); a.ball([0, -.05, 0], [.1, .14, .05], '#8f5530'); a.ball([0, .95, 0], [.045, .045, .045], '#a8683a'); },
  pan: a => { a.disc([0, 0, 0], .44, '#2b2f38'); a.wall([0, 0, 0], [.42, 0], [.5, .11], '#3a404c'); a.roll([.46, .06, 0], [1.15, .16, 0], .045, '#1c1f26'); }, stove: a => { a.box([0, .03, 0], [.55, .03, .4], '#4a5160'); for (let i = 0; i < 9; i++) { const t = i * TAU / 9; a.cone([Math.cos(t) * .24, .06, Math.sin(t) * .2], [Math.cos(t) * .2, .24, Math.sin(t) * .17], .05, i % 2 ? '#5cc8ff' : '#ffb03a'); } },
  shaker: a => { a.tube([0, -.2, 0], .15, .36, '#ffffff'); a.ball([0, .16, 0], [.155, .1, .155], '#8a94a3'); a.disc([0, -.2, 0], .15, '#ffffff'); }, jug: a => { a.tube([0, -.28, 0], .24, .56, '#ffffff'); a.disc([0, -.28, 0], .24, '#ffffff'); a.ball([0, .28, 0], [.24, .02, .24], '#3a4660'); a.limb([[-.22, .18, 0, .035], [-.44, .12, 0, .035], [-.42, -.14, 0, .035], [-.22, -.18, 0, .035]], '#ffffff', 8, 18); },
  panbat: a => { a.roll([0, -.3, 0], [0, .24, 0], .05, '#1c1f26'); a.roll([0, .62, -.05], [0, .62, .02], .4, '#2b2f38'); a.ring([0, .62, -.82], .4, .035, '#4a5160'); }, fishbat: a => { a.melt([0, .55, 0], [[0, .5, 0, .2, .42, .1], [0, .82, 0, .17, .2, .1], [.13, .02, 0, .15, .12, .04], [-.13, .02, 0, .15, .12, .04]], '#5cb8d9', 24, 26); a.melt([0, .5, .06], [[0, .5, .07, .1, .3, .05]], '#d9f3fb', 14, 14); for (const s of [-1, 1]) { a.ball([s * .07, .88, .08], [.05, .05, .03], '#ffffff'); a.ball([s * .07, .88, .11], [.025, .025, .02], '#1c1430'); } a.roll([0, -.3, 0], [0, .1, 0], .05, '#4aa3c4'); }, noodle: a => a.limb([[0, -.35, 0, .1], [.03, .1, 0, .1], [-.04, .55, 0, .1], [.05, 1.15, 0, .1]], p => Math.sin(p[1] * 16) > 0 ? [255, 111, 174] : [255, 228, 92], 14, 30), guitar: a => { a.melt([0, .5, 0], [[0, .82, 0, .3, .24, .09], [0, .5, 0, .22, .2, .09], [0, .28, 0, .2, .14, .08]], '#d9632b', 26, 22); a.ball([0, .7, .08], [.1, .1, .02], '#3a1a0a'); a.box([0, .1, .05], [.035, .5, .03], '#5a3216'); a.box([0, -.42, .04], [.06, .08, .03], '#2a1608'); for (const x of [-.02, 0, .02]) a.box([x, .3, .09], [.003, .6, .003], '#f4f4f4'); },
  pin: a => { a.melt([0, .42, 0], [[0, .3, 0, .155, .3, .155], [0, .62, 0, .075, .26, .075], [0, .8, 0, .092, .11, .092]], '#ffffff', 20, 22); a.tube([0, .56, 0], .085, .035, '#e8415a'); a.tube([0, .63, 0], .08, .025, '#e8415a'); }, orb: a => { a.ball([0, 0, 0], [1, 1, 1], '#ffffff', 0, 1.6); for (const [x, y, z] of [[.16, .3, .92], [-.16, .3, .92], [0, .02, .98]]) a.ball([x, y, z], [.11, .11, .06], '#1c1430'); a.ring([0, 0, -.86], 1.0, .05, '#dddddd'); },
  boat: a => { a.ball([0, .1, 0], [1.1, .34, .42], '#b3472e'); a.box([0, .3, 0], [.9, .05, .34], '#e8c58a'); a.tube([0, .3, 0], .045, 2.3, '#6b452a'); a.fan([[.08, .6, 0], [.08, 2.5, 0], [1.05, .65, 0], [1.05, .65, 0]], '#ffffff'); a.fan([[1.05, .65, .01], [.08, 2.5, .01], [.08, .6, .01], [.08, .6, .01]], '#ffffff'); a.fan([[-.08, .6, 0], [-.08, 2.1, 0], [-.8, .65, 0], [-.8, .65, 0]], '#ff8f5a'); a.fan([[-.8, .65, .01], [-.08, 2.1, .01], [-.08, .6, .01], [-.08, .6, .01]], '#ff8f5a'); },
  whale: a => { a.melt([0, .1, 0], [[0, .1, 0, 1.5, .75, .85], [-1.35, .25, 0, .7, .34, .4], [-1.95, .55, 0, .35, .22, .3]], '#3b6fb5', 34, 22); for (const s of [-1, 1]) { a.ball([-2.2, .75, s * .38], [.3, .08, .36], '#3b6fb5'); a.ball([.95, .25, s * .66], [.09, .1, .07], '#ffffff'); a.ball([.99, .25, s * .71], [.045, .06, .04], '#1c1430'); } a.ball([.4, -.22, 0], [1.05, .45, .72], '#dcebfa'); },
  tower: a => { for (let i = 0; i < 5; i++) a.tube([0, i * .7, 0], .55 - i * .055, .7, i % 2 ? '#e8415a' : '#ffffff'); a.tube([0, 3.5, 0], .42, .1, '#3a4660'); a.ball([0, 3.8, 0], [.24, .26, .24], '#fff2a8'); a.cone([0, 4.0, 0], [0, 4.6, 0], .4, '#a3162c'); }, bird: a => { for (const s of [-1, 1]) { a.limb([[0, 0, 0, .07], [s * .4, .2, 0, .05], [s * .85, .04, 0, .015]], '#ffffff', 6, 10); } a.ball([0, 0, 0], [.12, .1, .26], '#ffffff'); },
  stars: a => { for (let i = 0; i < 260; i++) { const t = hash(i) * TAU, y = hash(i + 500) * 1.7 - .7, r = Math.sqrt(Math.max(.05, 1 - Math.min(1, y * y))), s = .006 + hash(i + 900) * .011; a.box([Math.cos(t) * r * 3.8, y * 3.8, Math.sin(t) * r * 3.8], [s, s, s], ['#ffffff', '#bfe8ff', '#ffe9b8'][i % 3]); } },
};
// ---- Putting a player's body into a world ----
// Upper body copies the player exactly. The legs are worked out here, because cameras often cannot see feet
const SWAP = { 11: 12, 12: 11, 13: 14, 14: 13, 15: 16, 16: 15, 23: 24, 24: 23, 25: 26, 26: 25, 27: 28, 28: 27, 7: 8, 8: 7 };
function inWorld(q, x, y, z, { back = true, phase = null, crouch = 0, tall = 1, tilt = 0, tuck = 0 } = {}) {
  const a = World.at(x, y, z), k = a.k * tall, sw = k * .43, r = sw / q.sw, m = { x: (q.j[11].x + q.j[12].x) / 2, y: (q.j[11].y + q.j[12].y) / 2 }, top = 1.4 - crouch * .62, hipY = .93 - crouch * .5, lean = clamp((m.x - (q.j[23].x + q.j[24].x) / 2) / q.sw, -.7, .7), ct = Math.cos(tilt), st = Math.sin(tilt), out = { sw, j: {} };
  const P = (dx, up, zz = 0) => { const X = dx, Y = up * k; return { x: a.x + X * ct + Y * st, y: a.y - Y * ct + X * st, z: zz }; };
  for (const i of [0, 7, 8, 11, 12, 13, 14, 15, 16, 'head']) { const s = q.j[i]; if (s) { const v = P((s.x - m.x) * r + lean * sw * .8, top - (s.y - m.y) * r / k, (s.z || 0) * r); out.j[i] = v; } }
  for (const [s, h, kn, f] of [[-1, 23, 25, 27], [1, 24, 26, 28]]) {
    const w = phase === null ? 0 : Math.sin(phase + (s > 0 ? Math.PI : 0)), lift = phase === null ? 0 : Math.max(0, w) * .36, ft = Math.max(lift, tuck * .5); out.j[h] = P(s * k * .1, hipY); out.j[kn] = P(s * k * (.12 + crouch * .22), Math.min(hipY - .1, .5 + ft * .55 - crouch * .06), -ft * k * .5); out.j[f] = P(s * k * (.12 + crouch * .12), .07 + ft);
  }
  if (back) { const j = {}; for (const i in out.j) j[SWAP[i] || i] = out.j[i]; out.j = j; } return out;
}
const gauge = (x, y, w, k, col, h = 30) => { g.fillStyle = '#14083085'; g.beginPath(); g.roundRect(x - 5, y - 5, w + 10, h + 10, h / 2 + 5); g.fill(); if (k > 0) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); g.fill(); } };
// Eases toward a value at the same speed however fast the screen is drawing
let drawStep = 1 / 60; const ease = (a, b, k) => lerp(a, b, 1 - (1 - k) ** (drawStep * 60));
const mix3 = (a, b, k) => { a = World.hue(a); b = World.hue(b); return [0, 1, 2].map(i => lerp(a[i], b[i], k)); };
// Draws up to four moves on the ready screen, so nobody has to read instructions
function coach(list, T) {
  const n = list.length, gap = Math.min(400, W * .95 / n); list.forEach(([say, f], i) => { const x = W / 2 + (i - (n - 1) / 2) * gap; glass(x - gap / 2 + 12, 238, gap - 24, 606, { clear: true, edge: '#ffffffb0', wide: 4 }); chip(String(i + 1), x - gap / 2 + 58, 286, 36, '#ffd21f', '#3a1200'); const t = T / 1000, d = f(t), pose = madePose(x, 440, 78, d[0], d[1] || 0, d[2] || 0); if (P3.ready) P3.add(pose, LOOKS[[11, 6, 12, 14][i % 4]], ['#e0457b', '#0ea5b7', '#f97316', '#7c3aed'][i % 4], {}); else drawFigure(pose, LOOKS[[11, 6, 12, 14][i % 4]], '#e0457b', T); fit(say, 794, 44, '#fff', x, gap - 60); });
}
const HANG = [[-.75, 1.35], [.75, 1.35]];
