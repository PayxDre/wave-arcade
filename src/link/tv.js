// ---- TV side: body positions arrive from the phone; nothing here needs a camera ----
cartoon = true;
/*LINK*/
let size = [1280, 720], phones = 0, offset = null, told = 0, lastPose = 0;
vid = () => size;
const KEYS = [0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28];
linkTip = () => !phones ? 'Waiting for the phone to connect' : now() - lastPose > 2500 ? 'Phone connected. Check that its page is open' : '';
// Asking the phone for its clock gives a true delay, not a guess
let clock = null, pings = [];
self.farVoice = s => { if (phones) link.send({ n: wantNow(), more: wantMore(), say: String(s).slice(0, 160) }); };
const ping = () => ({ ping: now() });
function heard(m) {
  if (m.phones !== undefined) { phones = m.phones; offset = clock = null; pings = []; if (phones) told = 0; showLink(); return; }
  const T = now(); if (num(m.pong) && num(m.at)) { pings.push({ rtt: T - m.pong, off: (T + m.pong) / 2 - m.at }); if (pings.length > 12) pings.shift(); const best = pings.reduce((a, b) => b.rtt < a.rtt ? b : a); clock = best.rtt < 40 ? best.off : null; return; } // a slow reply says little about the clock
  if (m.face) takeFace(m.face); if (!usable(m)) return;
  // Until the clock is known, line the two up using the fastest messages seen
  const gap = T - m.t; offset = offset === null || gap < offset || Math.abs(gap - offset) > 3000 ? gap : offset + .02; lastPose = T;
  size = m.size; light = +m.light || 0; tracking = true; if (!phones) { phones = 1; showLink(); }
  const t = Math.min(T, m.t + (clock !== null && Math.abs(clock - offset) < 1500 ? clock : offset - 45));
  onPoses({ poses: m.poses.map(p => { const a = []; for (let i = 0; i < 33; i++) a.push([.5, .5, 0]); KEYS.forEach((k, i) => { a[k] = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]]; }); return a; }), tops: Array.isArray(m.tops) ? m.tops.map(c => Array.isArray(c) && c.length === 3 && c.every(num) ? c : null) : null, t, ms: +m.ms || 0, mode: String(m.mode).slice(0, 20) + ' on phone' });
  if (state === 'home' && !entering) { entering = true; setTimeout(enterGame, 1200); }
}
// Compact form of a position update, about a quarter of the size of text. Must match pack() on the phone
function unpackPose(buf) {
  const v = new DataView(buf); if (buf.byteLength < 16 || v.getUint8(0) > 2) return null; const n = v.getUint8(1), poses = [], tops = [], old = v.getUint8(0) === 1;
  if (n > 7 || buf.byteLength !== 16 + n * (KEYS.length * 8 + (old ? 0 : 3))) return null; if (!old) for (let i = 0, o = 16 + n * KEYS.length * 8; i < n; i++, o += 3) tops.push([v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2)]);
  for (let i = 0, o = 16; i < n; i++) { const p = []; for (let k = 0; k < KEYS.length; k++, o += 8) p.push(v.getInt16(o) / 8000, v.getInt16(o + 2) / 8000, v.getInt16(o + 4) / 1000, v.getInt16(o + 6) / 8000); poses.push(p); }
  return { t: v.getFloat64(2), size: [v.getUint16(10), v.getUint16(12)], light: v.getUint8(14), ms: v.getUint8(15) & 127, mode: v.getUint8(15) & 128 ? 'GPU' : 'CPU', poses, tops };
}
// Anything could be on the other end, so accept only well-formed positions
const num = x => typeof x === 'number' && isFinite(x);
const usable = m => num(m.t) && Array.isArray(m.size) && m.size.length === 2 && m.size.every(x => num(x) && x > 15 && x < 9000) && Array.isArray(m.poses) && m.poses.length < 8 && m.poses.every(p => Array.isArray(p) && p.length === KEYS.length * 4 && p.every(num));
setInterval(() => { const k = wantNow() + wantMore() * 10 + wantFaces() * 100; if (told !== k && link.send({ n: wantNow(), more: wantMore(), face: wantFaces(), ...ping() })) told = k; }, 100);
const health = () => ({ fps: Math.round(stats.draw || 0), lag: Math.round(stats.lag), quality: Math.round(quality * 100) });
setInterval(() => { if (phones && pings.length < 8) link.send(ping()); }, 250); setInterval(() => link.send({ n: wantNow(), more: wantMore(), face: wantFaces(), ...ping() }), 2000);
self.restartTracking = () => link.send({ n: wantNow(), more: wantMore(), reset: 1 });
let entering = false;
function enterGame() { if (state === 'home') { $('home').hidden = true; opening(); } }
function showLink() { $('state').textContent = phones ? 'Phone connected!' : 'Waiting for your phone'; }
// The game starts by itself; TVs only allow sound after a button press
const wake = () => { if (!ac) { audioOn(); if (state === 'hub' || state === 'pick') { music.song = null; music.start('menu'); } } };
addEventListener('keydown', wake); addEventListener('mousedown', wake); $('go').onclick = wake; $('go').focus();
soundTip = () => ac ? '' : 'Press OK on the remote for sound and full screen';
function showCode(address, label) {
  const q = qrcode(0, 'M'); q.addData(address); q.make(); const n = q.getModuleCount(), c = $('qr'), x = c.getContext('2d'), z = Math.floor(480 / (n + 8)); c.width = c.height = z * (n + 8);
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#1c0826'; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) x.fillRect((b + 4) * z, (a + 4) * z, z, z);
  $('url').textContent = label;
}
link.start(); showLink();

// Redrawing a full screen background every frame is heavy for a TV, so it sits on its own layer and is painted once
let backKey = ''; const back = $('back'), liveScenery = scenery; sceneLag = .05;
scenery = (t, bg) => {
  g.clearRect(0, 0, W, H); if (artUp()) return;
  // In menus the tiles are painted here too, except one that is being chosen
  const menu = state === 'over' && !paused && uiT > .3, hot = i => tiles[i].in || tiles[i].hold > 0 || focus === i || state === 'over'; let sign = '';
  tiles.forEach((q, i) => { q.still = menu && !hot(i); if (q.still) sign += i + ','; });
  const key = [bg, sceneFor(), !!Art.place(sceneFor()), game && game.id, innerWidth, innerHeight, quality, state, sign, sign && [menuKey(), tiles.map(t => t.off), dayDone(), starTotal(), save.level, save.people, save.way, (save.log || []).length > 0, JSON.stringify(save.stars)]].join(); if (key === backKey) return; backKey = key;
  const k = sign ? dpr : clamp(dpr, .5, 1); back.width = innerWidth * k; back.height = innerHeight * k; const main = g; g = back.getContext('2d'); g.setTransform(S * k, 0, 0, S * k, 0, 0); liveScenery(4, bg); if (sign) drawTiles(now(), q => q.still); g = main;
};
// If the TV struggles, draw at a lower resolution instead of stuttering
// (declared early because the background needs it)
let quality = 1, ceiling = 1, slowFor = 0, fineFor = 0, count = 0, since = now(), calmUntil = now() + 3500; try { quality = clamp(+localStorage.waveQuality || .7, .4, 1); } catch { quality = .7; } try { lean = clamp(Math.round(+localStorage.waveLean || 0), 0, 2); } catch {} // start light, sharpen once the TV proves fast enough
const fullResize = resize;
resize = () => { fullResize(); const full = Math.min(devicePixelRatio || 1, 1.5), flat = Math.max(.72, quality); dpr = full * flat; P3.sharp = quality / flat; /* words and buttons stay crisp; only the 3D gets softer on a slow TV */ canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
addEventListener('resize', () => resize());
(function watch() {
  count++; const T = now();
  if (T - since > 1000) {
    const fps = count / (T - since) * 1000, change = q => { quality = q; quality3D = q < .62 ? .5 : 1; slowFor = fineFor = 0; calmUntil = T + 2500; resize(); try { localStorage.waveQuality = quality; } catch {} }; stats.draw = fps; count = 0; since = T;
    if (T > calmUntil && !document.hidden) { // ignore the stutter while things load
      slowFor = fps < 45 ? slowFor + 1 : 0; fineFor = fps > 56 ? fineFor + 1 : 0;
      if (slowFor >= 2 && quality > .42 && !lean) { ceiling = quality * .97; change(Math.max(.42, quality * clamp(Math.sqrt(fps / 50), .6, .9))); }
      else if (slowFor >= 4 && fps < 34 && lean < 2) { lean++; change(lean > 1 ? .34 : .42); gfx.notes.push('simpler drawing ' + lean); try { localStorage.waveLean = lean; } catch {} } // still slow: leave out surfaces, then use simpler shapes. Never flat characters, and never a game that cannot be picked
      else if (fineFor > 40 && lean) { lean--; change(.5); try { localStorage.waveLean = lean; } catch {} }
      else if (fineFor > (ceiling === 1 ? 5 : 25) && quality < ceiling) change(Math.min(ceiling, quality * 1.15)); // recover after a passing slowdown
    }
  }
  // Remembered for next time: a slow TV starts without edge smoothing, and a TV that turns out to have plenty to spare gets it back once
  if (count === 1 && T > calmUntil) try { const q = localStorage; if (P3.ready && P3.smooth && (lean || quality < .56)) q.waveAA = '0'; else if (P3.ready && !P3.smooth && !lean && quality === 1 && fineFor > 90 && !q.waveAAback) { q.waveAA = '1'; q.waveAAback = '1'; } } catch {}
  requestAnimationFrame(watch);
})();

resize();

Art.load(() => fetch(ART_URL).then(r => r.arrayBuffer())).catch(e => console.warn('No posters', e));
P3.load(() => fetch(PEOPLE_URL).then(r => r.arrayBuffer())).catch(e => console.warn('Flat players instead', e));
drawPeople = T => { const cover = World.on || artUp() ? 'hidden' : 'visible'; if (back.style.visibility !== cover) back.style.visibility = cover; const coached = coaching(); if (!coached && state !== 'hub' && state !== 'over' && state !== 'report' && state !== 'pick' && state !== 'write' && !gathering() && !(game && (game.ownPeople || game.wide && players.length < 3) && state === 'play')) for (const p of players) { const q = poseOf(p), l = q && q.j[27], r = q && q.j[28]; if (l && r) footShade((l.x + r.x) / 2, Math.max(l.y, r.y) + q.sw * .22, Math.abs(l.x - r.x) + q.sw * 2.1); drawPerson(p, T); } };
