// ---- Camera and body tracking, shared by the game page and the phone page ----
const clamp01 = x => Math.min(1, Math.max(0, x));
const Tracker = {
  light: 255, busy: false, sent: 0, frames: 0, last: -1, engine: null, files: null, loading: null, first: null, restarts: 0, pumping: false, stream: null, where: '',
  side: 640, small: 0, pace: () => 10, want: () => 1,
  // Fetch a file and save it for offline play
  async keep(url) { const c = self.caches ? await caches.open(ASSETS.STORE).catch(() => null) : null, hit = c && await c.match(url); if (hit) return hit.arrayBuffer(); const b = await (await fetch(url)).arrayBuffer(); if (c) c.put(url, new Response(b.slice(0))).catch(() => {}); return b; },
  active: () => true, onPose() {}, onProgress() {},
  saved() { try { return JSON.parse(localStorage.waveTrack || '{}'); } catch { return {}; } },
  remember(o) { try { localStorage.waveTrack = JSON.stringify(o); } catch {} },
  // Can start before the player taps anything, so the wait is shorter
  load() {
    return this.loading ||= (async () => {
      const f = {}, names = ['BUNDLE', 'LOADER', 'WASM', 'MODEL']; let got = 0;
      if (self.ASSETS) {
        const zip = !!self.DecompressionStream, list = names.map(k => k === 'WASM' && zip ? ASSETS.WASMZ : ASSETS[k]), total = list.reduce((a, x) => a + x[1], 0);
        await Promise.all(list.map(async ([url], i) => {
          const r = await fetch(url); if (!r.ok) throw new Error('part of the game did not download'); let b;
          if (r.body && r.body.getReader) { const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; this.onProgress(Math.min(1, got / total)); } b = await new Blob(parts).arrayBuffer(); } else b = await r.arrayBuffer();
          if (self.caches) caches.open(ASSETS.STORE).then(async c => { if (!await c.match(url)) await c.put(url, new Response(b)); }).catch(() => {}); // for offline play
          f[names[i]] = names[i] === 'WASM' && zip ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
        }));
        f.FULL_URL = new URL(ASSETS.FULL[0], location.href).href;
      } else for (const k of [...names, 'FULL']) {
        const s = atob($('d-' + k).textContent.trim()), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
        f[k] = await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      }
      this.files = f;
    })().catch(e => { this.loading = null; throw e; });
  },
  async boot(where) {
    await this.load(); this.shut(); this.where = where; const src = $('worker').textContent, me = {}; let ready; const up = new Promise((ok, no) => { ready = { ok, no }; });
    const hear = m => {
      if (this.engine !== me) return;
      if (m.ready) ready.ok(); else if (m.free) { this.busy = false; this.sent = Math.min(this.sent, now()); this.next(); } /* the patience given for loading ends as soon as loading does */ else if (m.wait) this.sent = now() + 15000;
      else if (m.error) { ready.no(new Error(m.error)); this.failed(new Error(m.error)); }
      else { this.restarts = 0; if (this.first) { this.first.ok(); this.first = null; this.remember({ where, delegate: m.mode.slice(0, 3) }); } if (this.active()) this.onPose(m); this.sharpen(m); }
    };
    if (where === 'worker') { const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onmessage = e => hear(e.data); w.onerror = e => ready.no(new Error(e.message || 'the tracking engine could not start')); me.send = (m, t) => w.postMessage(m, t); me.stop = () => w.terminate(); }
    else { const h = new Function(src + ';return createTracker')()(m => setTimeout(hear, 0, m), u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(new Error('the tracking engine could not load')); document.head.append(s); })); me.send = m => h(m); me.stop = () => {}; }
    this.engine = me; const was = this.saved(); me.send({ files: this.files, prefer: was.where === where ? was.delegate : '' }); await up; this.busy = false; this.up = true;
  },
  // Players far from the camera are only a few pixels tall, so send a bigger picture if there is time for it
  sharpen({ poses, ms, mode, group }) {
    if (group) { this.side = 1280; this.small = .99; return; }
    if (!poses.length) return; const p = poses[0], far = Math.hypot(p[11][0] - p[23][0], p[11][1] - p[23][1]) < .24; this.slow = (this.slow || ms) * .95 + ms * .05;
    this.small = clamp01(this.small + (far && mode.startsWith('GPU') && this.slow < 16 ? .02 : -.02)); if (this.small === 1) this.side = 1120; else if (this.small === 0) this.side = 640;
  },
  shut() { this.engine?.stop(); this.engine = null; this.up = false; this.busy = false; },
  async start() { // resolves once a camera picture has really been tracked
    const go = async where => { const p = new Promise((ok, no) => { this.first = { ok, no }; }); p.catch(() => {}); await this.boot(where); this.pump(); const slow = setTimeout(() => this.first && this.first.no(Object.assign(new Error(this.frames ? 'body tracking took too long. Close other apps, then try again.' : 'the camera is on but sends no picture. Unplug it or close other apps, then try again.'), { final: !this.frames })), 45000); try { await p; } finally { clearTimeout(slow); } }, tryFirst = this.saved().where === 'page' ? 'page' : 'worker';
    try { await go(tryFirst); } catch (e) { if (!this.files || e.final) throw e; console.warn('Tracking in the ' + tryFirst + ' failed, trying the other way', e); this.remember({}); await go(tryFirst === 'worker' ? 'page' : 'worker'); }
  },
  failed(e) { this.busy = false; if (this.first) { this.first.no(e); this.first = null; return; } console.error(e); if (this.restarts++ < 4) { this.up = false; setTimeout(() => this.boot(this.where).catch(x => this.failed(x)), 400); } },
  async camera(o = {}) {
    this.stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    const ask = v => navigator.mediaDevices.getUserMedia({ audio: false, video: v });
    const s = this.stream = await ask({ width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 }, ...o }).catch(e => { if (e.name === 'NotAllowedError') throw e; return ask(true); }); // take any camera if the preferred settings are refused
    video.srcObject = s; video.muted = true; await video.play(); return s.getVideoTracks()[0];
  },
  async grab() {
    const vw = video.videoWidth, vh = video.videoHeight, k = Math.min(1, this.side / Math.max(vw, vh)), w = Math.round(vw * k), h = Math.round(vh * k);
    if (!this.plain) try { return await createImageBitmap(video, { resizeWidth: w, resizeHeight: h }); } catch { this.plain = true; } // some browsers cannot shrink video directly
    const c = this.pad ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d').drawImage(video, 0, 0, w, h); return createImageBitmap(c);
  },
  measure(img) {
    if (!this.tiny) { this.tiny = document.createElement('canvas'); this.tiny.width = 16; this.tiny.height = 9; this.tg = this.tiny.getContext('2d', { willReadFrequently: true }); }
    this.tg.drawImage(img, 0, 0, 16, 9); const d = this.tg.getImageData(0, 0, 16, 9).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; this.light = s / 144;
  },
  // A new picture is used the moment both it and the engine are ready, whichever comes last
  pump() {
    if (this.pumping) return; this.pumping = true;
    const onFrame = (T, meta) => { this.signal = now(); const c = meta && meta.captureTime; this.frameAt = c && now() - c >= 0 && now() - c < 250 ? c : now(); this.fresh = true; this.next(); video.requestVideoFrameCallback(onFrame); };
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(onFrame);
    // Some browsers never send that signal, so keep checking as well. This also notices an engine that has frozen
    const check = () => { const quiet = now() - (this.signal || -1e9) > 700; if (quiet && video.currentTime !== this.last) this.frameAt = now(); this.next(); setTimeout(check, quiet ? 10 : 60); }; check();
  },
  async next() {
    if (!this.up || !(this.first || this.active())) return;
    if (this.busy && !this.first && now() - this.sent > 6000) { this.failed(new Error('Tracking stopped responding')); return; }
    if (this.busy || now() - this.sent < this.pace() || video.readyState < 2 || !video.videoWidth || !(now() - (this.signal || -1e9) < 700 ? this.fresh : video.currentTime !== this.last)) return;
    this.busy = true; this.fresh = false; this.last = video.currentTime; this.sent = now(); const t = Math.min(this.sent, this.frameAt || this.sent);
    try { const bmp = await this.grab(); if (this.frames++ % 30 === 0) this.measure(bmp); if (this.engine) this.engine.send({ bmp, t, n: this.want(), more: this.more ? this.more() : 0 }, [bmp]); } catch (e) { this.busy = false; }
  },
};
