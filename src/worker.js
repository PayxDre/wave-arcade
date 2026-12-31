// Body tracking engine. Normally runs in a background worker; the same code can run in the page
// itself for browsers (such as older Safari) that cannot use graphics in a worker.
function createTracker(post, load) {
  const inPage = typeof document !== 'undefined';
  let api, files, lm = null, mode = '', want = 1, current = 1, last = 0, prefer = '', since = 0, tried = false, slow = 0; const recent = [];
  const middle = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  async function make(delegate, which = 'MODEL', still = false) {
    // The engine consumes these URLs while loading, so make fresh ones each time
    const fileset = { wasmLoaderPath: URL.createObjectURL(new Blob([files.LOADER], { type: 'text/javascript' })), wasmBinaryPath: URL.createObjectURL(new Blob([files.WASM], { type: 'application/wasm' })) };
    return api.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetBuffer: new Uint8Array(files[which].slice(0)), delegate }, runningMode: still ? 'IMAGE' : 'VIDEO', numPoses: still ? 1 : Math.min(2, want), ...(inPage ? { canvas: document.createElement('canvas') } : {}), minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 });
  }
  const run = (l, img, t) => { last = Math.max(last + 1, t); return l.detectForVideo(img, last); };
  const time = (l, img) => { const ts = []; for (let i = 0; i < 5; i++) { const a = performance.now(); run(l, img, last + 33).close?.(); if (i > 1) ts.push(performance.now() - a); } return middle(ts); };
  // Use what worked last time. Otherwise try the graphics card, and compare with the processor if it is slow.
  async function choose(img) {
    if (prefer) try { lm = await make(prefer); run(lm, img, last + 33).close?.(); mode = prefer; return; } catch (e) { console.warn('Saved tracking choice failed', e); lm = null; }
    let gpu = null, tg = Infinity, cpu = null, tc = Infinity;
    try { gpu = await make('GPU'); tg = time(gpu, img); } catch (e) { console.warn('GPU tracking unavailable', e); gpu = null; tg = Infinity; }
    if (tg < 25) { lm = gpu; mode = 'GPU'; return; }
    try { cpu = await make('CPU'); tc = time(cpu, img); } catch (e) { if (!gpu) throw e; }
    if (tc < tg) { gpu?.close(); lm = cpu; mode = 'CPU'; } else { cpu?.close(); lm = gpu; mode = 'GPU'; }
  }
  // Once running smoothly with time to spare, switch to the more accurate model
  async function upgrade(ms, img) {
    recent.push(ms); if (recent.length > 40) recent.shift();
    if (mode === 'GPU' && !tried && recent.length === 40 && performance.now() - since > 3000 && middle(recent) < 9) {
      // download it alongside play, and switch only once it has arrived
      if (!files.FULL) { if (!files.asked) { files.asked = true; fetch(files.FULL_URL).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) files.FULL = b; }).catch(() => {}); } return; }
      tried = true; post({ wait: 1 }); try { const full = await make('GPU', 'FULL'); if (time(full, img) < 15) { lm.close(); lm = full; mode = 'GPU, high detail'; recent.length = 0; } else full.close(); } catch (e) { console.warn('High detail tracking unavailable', e); } }
    else if (mode === 'GPU, high detail' && recent.length === 40 && middle(recent) > 24 && ++slow > 60) { lm.close(); lm = await make('GPU'); mode = 'GPU'; recent.length = 0; } // the phone got hot: step back down
  }
  // ---- Three or more people. The normal engine shrinks the whole picture, so a group becomes tiny and people get missed.
  // Instead, look closely at each person in turn, and use spare time to scout the picture for anyone new ----
  let one = null, folk = [], beat = 0, pad = null, px = null, dab = null, dx = null; const board = (w, h) => { if (inPage) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } return new OffscreenCanvas(w, h); };
  const SIDE = 288;
  function closeUp(img, x, y, L, hide) { // one square of the picture, with other people painted over. Returns the clearest person in it
    if (!pad) { pad = board(SIDE, SIDE); px = pad.getContext('2d'); } const k = SIDE / L; px.fillStyle = '#808080'; px.fillRect(0, 0, SIDE, SIDE); px.drawImage(img, -x * k, -y * k, img.width * k, img.height * k);
    px.fillStyle = '#808080'; for (const [a, b, c, d] of hide) if (c > a) px.fillRect((a - x) * k, (b - y) * k, (c - a) * k, (d - b) * k);
    const r = one.detect(pad), q = r.landmarks[0]; if (!q) { r.close?.(); return null; } const p = q.map(q => [(x + q.x * L) / img.width, (y + q.y * L) / img.height, q.visibility ?? 1, (q.z || 0) * L / img.width]); r.close?.(); return p;
  }
  function measure(p, img) { // where a body is, in pixels
    const W = img.width, H = img.height, a = p[11], b = p[12], h1 = p[23], h2 = p[24], x = (a[0] + b[0]) / 2 * W, y = (a[1] + b[1]) / 2 * H, torso = Math.min(h1[2], h2[2]) > .5 ? Math.hypot((h1[0] + h2[0]) / 2 * W - x, (h1[1] + h2[1]) / 2 * H - y) * .62 : 0;
    return { x, y, sw: Math.max(6, Math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H), torso), sure: Math.min(a[2], b[2]) };
  }
  const cover = (o, me) => { // the box to paint over a neighbour, leaving this person's own middle alone
    let a = o.x - o.sw * .95, c = o.x + o.sw * .95; if (me) { if (o.x > me.x) a = Math.max(a, me.x + me.sw * .75, (me.x + o.x) / 2); else c = Math.min(c, me.x - me.sw * .75, (me.x + o.x) / 2); } return [a, o.y - o.sw * 1.35, c, o.y + o.sw * 3.9]; };
  function crowd(img, want) {
    const W = img.width, H = img.height, t0 = performance.now(), few = Math.max(1, Math.min(folk.length, Math.floor(48 / each))), turn = []; beat++;
    // On a slower device, take turns: each picture is used for only some of the players, so nobody's position is old
    for (let i = 0; i < few && folk.length; i++) turn.push(folk[(next + i) % folk.length]); next += few;
    for (const f of turn) {
      const X = f.x + f.vx, Y = f.y + f.vy, L = f.sw * 5.6, q = closeUp(img, X - L / 2, Y - L * .27, L, folk.filter(o => o !== f && Math.abs(o.x - X) < L).map(o => cover(o, f))), m = q && measure(q, img);
      if (m && m.sure > .5 && m.sw > f.sw * .5 && m.sw < f.sw * 1.7 && Math.hypot(m.x - X, m.y - Y) < f.sw * 1.1) { f.next = { ...m, q }; } else f.next = null;
    }
    // If two close-ups found the same person, the one it fits best keeps it
    if (turn.length) each = each * .8 + (performance.now() - t0) / turn.length * .2;
    for (const f of turn) for (const o of turn) if (f !== o && f.next && o.next && Math.hypot(f.next.x - o.next.x, f.next.y - o.next.y) < Math.min(f.sw, o.sw) * .45) { const e = z => Math.hypot(z.next.x - z.x - z.vx, z.next.y - z.y - z.vy) / z.sw + Math.abs(Math.log(z.next.sw / z.sw)); if (e(f) > e(o)) f.next = null; else o.next = null; }
    for (const f of turn) { const n = f.next; if (n) { const c = v => Math.max(-f.sw, Math.min(f.sw, v)); f.vx = f.vx * .5 + c(n.x - f.x) * .5; f.vy = f.vy * .5 + c(n.y - f.y) * .5; f.x = n.x; f.y = n.y; f.sw = f.sw * .8 + n.sw * .2; f.q = n.q; f.miss = 0; f.hits++; } else { f.miss++; f.x += f.vx; f.y += f.vy; f.vx *= .7; f.vy *= .7; } }
    folk = folk.filter(f => f.miss < (f.hits > 5 ? 9 : 2));
    if (folk.length < want) for (let i = 0; i < (each > 24 ? 1 : 2); i++) { // scout: big squares side by side, then smaller ones for people farther away
      const n = Math.ceil(W / H * 2), m = Math.ceil(W / H * 3.2), k = scan++ % (n + m), big = k < n, L = big ? H * 1.02 : H * .62, j = big ? k : (k - n) * 2 % m, x = big ? (W - L) * j / (n - 1) : (W - L) * j / (m - 1), y = big ? 0 : H * (scan % (2 * (n + m)) < n + m ? .12 : .34), q = closeUp(img, x, y, L, folk.map(o => cover(o))), b = q && measure(q, img);
      if (b && b.sure > .6 && b.sw > W * .012 && b.x > x + L * .06 && b.x < x + L * .94 && !folk.some(o => Math.hypot(o.x - b.x, o.y - b.y) < Math.max(o.sw, b.sw) * .9)) folk.push({ ...b, q, vx: 0, vy: 0, miss: 0, hits: 1 }); if (folk.length >= want) break;
    }
    return [...turn, ...folk.filter(f => !turn.includes(f) && f.hits === 1)].filter(f => f.miss === 0 && f.hits > 1).map(f => f.q);
  }
  // While one or two people play on the quick engine, every so often look at one part of the picture for somebody new
  let spare = null, round = 0; async function seek(img, poses) {
    if (++round % 6) return; if (!one) { post({ wait: 1 }); one = await make(mode.slice(0, 3), 'MODEL', true); } const W = img.width, H = img.height, known = poses.map(p => measure(p, img)); const clash = b => known.some(o => Math.hypot(o.x - b.x, o.y - b.y) < Math.max(o.sw, b.sw) * .9); let q, b;
    if (spare) { const s = spare.sw * 5.6; q = closeUp(img, spare.x - s / 2, spare.y - s * .27, s, known.filter(o => Math.abs(o.x - spare.x) < s).map(o => cover(o, spare))); b = q && measure(q, img); if (b && b.sure > .5 && !clash(b) && Math.hypot(b.x - spare.x, b.y - spare.y) < spare.sw * 2) { spare = { ...b, miss: 0 }; poses.push(q); } else if (++spare.miss > 2 || b && clash(b)) spare = null; return; }
    const n = Math.ceil(W / H * 2), s = H * 1.02, x = (W - s) * (scan++ % n) / (n - 1); q = closeUp(img, x, 0, s, known.map(o => cover(o))); b = q && measure(q, img); if (b && b.sure > .6 && b.sw > W * .02 && !clash(b)) { spare = { ...b, miss: 0 }; poses.push(q); }
  }
  let away = 0, blank = 0, scan = 0, next = 0, each = 12;
  // The colour of each person's top helps tell players apart when they cross
  function shirt(img, p) {
    if (!dab) { dab = board(6, 6); dx = dab.getContext('2d', { willReadFrequently: true }); } const W = img.width, H = img.height, xs = [p[11], p[12], p[23], p[24]].map(q => q[0] * W), ys = [p[11], p[12], p[23], p[24]].map(q => q[1] * H), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(4, (x1 - x0) * .6), h = Math.max(4, (y1 - y0) * .6);
    try { dx.drawImage(img, (x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h, 0, 0, 6, 6); const d = dx.getImageData(0, 0, 6, 6).data, c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) c[k] += d[i + k] / 36; return c.map(Math.round); } catch { return null; }
  }
  return async data => {
    try {
      if (data.files) {
        if (!inPage && !(self.OffscreenCanvas && new OffscreenCanvas(8, 8).getContext('webgl2'))) throw new Error('no graphics in the background'); // the page takes over
        files = data.files; prefer = data.prefer || ''; self.exports = {}; self.module = { exports: self.exports };
        await load(URL.createObjectURL(new Blob([files.BUNDLE], { type: 'text/javascript' })));
        api = [self.module.exports, self.exports, self.Vision, self.vision, self].find(o => o && o.PoseLandmarker); delete self.exports; delete self.module;
        if (!api) throw new Error('Tracking engine did not load'); post({ ready: 1 }); return;
      }
      if (data.bmp) {
        want = data.n; if (!lm) { current = want; await choose(data.bmp); since = performance.now(); }
        if (!want) want = 1; const group = want > 2 || away > 0; if (!group && lm.looks !== want) { if (lm.looks !== undefined || Math.min(2, current) !== want) { await lm.setOptions({ numPoses: want }); recent.length = 0; } lm.looks = want; } if (want !== current) { if (!group) folk = []; current = want; } // the quick engine remembers how many it was last told to find
        if (group && !one) { post({ wait: 1 }); one = await make(mode.slice(0, 3), 'MODEL', true); }
        const a = performance.now(), r = group ? null : run(lm, data.bmp, data.t), poses = group ? crowd(data.bmp, want) : r.landmarks.map(p => p.map(q => [q.x, q.y, q.visibility ?? 1, q.z || 0])), ms = performance.now() - a; r?.close?.();
        if (!group && data.more && poses.length) { await seek(data.bmp, poses); }
        post({ poses, tops: want > 1 ? poses.map(p => shirt(data.bmp, p)) : [], t: data.t, ms, mode, group }); if (!group) await upgrade(ms, data.bmp); // Nobody found for a while: they may be too far off for the quick way, so look closer
        if (want < 3) { if (!group) { blank = poses.length ? 0 : blank + 1; if (blank > 5) { away = 1; blank = 0; } } else { const near = folk.some(f => f.sw > data.bmp.width * .072); away = !folk.length ? (away > 90 ? 0 : away + 1) : near ? (away > 40 ? 0 : away + 1) : 1; if (!away) folk = []; } } data.bmp.close?.(); post({ free: 1 });
      }
    } catch (e) { data.bmp?.close?.(); post({ error: String(e?.message || e) }); }
  };
}
if (typeof document === 'undefined') {
  // The engine tries to send usage reports to Google. Allow only this site's own files.
  const ownFile = u => { try { const x = new URL(u && u.url || u, self.location.origin === 'null' ? undefined : self.location.origin); return x.protocol === 'blob:' || x.protocol === 'data:' || x.origin === self.location.origin; } catch { return false; } };
  const realFetch = self.fetch.bind(self); self.fetch = (u, o) => ownFile(u) ? realFetch(u, o) : Promise.reject(new TypeError('Blocked: outside connection'));
  const realOpen = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, ...r) { if (!ownFile(u)) throw new Error('Blocked: outside connection'); return realOpen.call(this, m, u, ...r); };
  const handle = createTracker(m => postMessage(m), u => importScripts(u)); onmessage = e => handle(e.data);
}
