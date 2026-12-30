// Body tracking engine. Normally runs in a background worker; the same code can run in the page
// itself for browsers (such as older Safari) that cannot use graphics in a worker.
function createTracker(post, load) {
  const inPage = typeof document !== 'undefined';
  let api, files, lm = null, mode = '', want = 1, current = 1, last = 0, prefer = '', since = 0, tried = false, slow = 0; const recent = [];
  const middle = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  async function make(delegate, which = 'MODEL') {
    // The engine consumes these URLs while loading, so make fresh ones each time
    const fileset = { wasmLoaderPath: URL.createObjectURL(new Blob([files.LOADER], { type: 'text/javascript' })), wasmBinaryPath: URL.createObjectURL(new Blob([files.WASM], { type: 'application/wasm' })) };
    return api.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetBuffer: new Uint8Array(files[which].slice(0)), delegate }, runningMode: 'VIDEO', numPoses: want, ...(inPage ? { canvas: document.createElement('canvas') } : {}), minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 });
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
        if (want !== current) { current = want; await lm.setOptions({ numPoses: want }); recent.length = 0; }
        const a = performance.now(), r = run(lm, data.bmp, data.t), ms = performance.now() - a, poses = r.landmarks.map(p => p.map(q => [q.x, q.y, q.visibility ?? 1, q.z || 0])); r.close?.();
        post({ poses, t: data.t, ms, mode }); await upgrade(ms, data.bmp); data.bmp.close?.(); post({ free: 1 });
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
