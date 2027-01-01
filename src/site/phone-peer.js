// ---- Link to the TV for the website: find it by its four letters, then send straight to it ----
let peer = null, conn = null, sock = null, code = '', heardAt = 0, attempt = 0;
let key = '', fast = null;
const field = $('code'), clean = s => s.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const readCode = () => { let m = location.hash.slice(1).match(/^([A-Za-z]{4})(?:-([a-z0-9]{10}))?$/); if (!m) try { m = (localStorage.waveTV || '').match(/^([A-Z]{4})(?:-([a-z0-9]{10}))?$/); } catch {} field.value = m ? m[1].toUpperCase() : ''; key = m && m[2] || ''; }; readCode(); addEventListener('hashchange', readCode);
field.oninput = () => { field.value = clean(field.value); key = ''; };
const remember = () => { try { localStorage.waveTV = code + (key ? '-' + key : ''); } catch {} };
// Compact position update. Must match unpackPose() on the TV
function pack(m) {
  const b = new ArrayBuffer(16 + m.poses.length * (KEYS.length * 8 + 3)), v = new DataView(b), c = (x, k) => Math.max(-32768, Math.min(32767, Math.round(x * k)));
  v.setUint8(0, 2); v.setUint8(1, m.poses.length); v.setFloat64(2, m.t); v.setUint16(10, m.size[0]); v.setUint16(12, m.size[1]); v.setUint8(14, Math.min(255, m.light)); v.setUint8(15, Math.min(127, m.ms) | (m.mode.startsWith('GPU') ? 128 : 0));
  let o = 16; for (const p of m.poses) for (let i = 0; i < p.length; i += 4, o += 8) { v.setInt16(o, c(p[i], 8000)); v.setInt16(o + 2, c(p[i + 1], 8000)); v.setInt16(o + 4, c(p[i + 2], 1000)); v.setInt16(o + 6, c(p[i + 3], 8000)); } m.poses.forEach((p, i) => { for (let k = 0; k < 3; k++) v.setUint8(o++, m.tops && m.tops[i] ? m.tops[i][k] : 128); }); return b;
}
function linkReset() { code = clean(field.value); if (code.length !== 4) throw new Error('type the four letters shown on the TV.'); problem = ''; }
function unlink() { attempt++; conn = fast = null; const s = sock; sock = null; s?.close(); const p = peer; peer = null; p?.destroy(); }
const missingTV = () => `No TV with code ${code}. Is the game open on the TV?`;
function link() {
  if (!live) return; unlink(); linked = false; const mine = attempt, p = peer = new Peer(WAVE_PEER || {}), current = () => live && mine === attempt;
  const again = (t, why) => { if (!current()) return; linked = false; if (why) problem = why; attempt++; setTimeout(() => { if (live && attempt === mine + 1) link(); }, t); };
  if (WAVE_RELAY) setTimeout(() => { // give the direct route a head start, then use the backup
    if (!current() || linked) return; const s = new WebSocket(WAVE_RELAY + '/' + code + '/phone?k=' + key); sock = s;
    s.onmessage = e => { if (!current() || sock !== s) { s.close(); return; } const m = JSON.parse(e.data); if (m.bye) { stop('Another phone took over as the camera.'); return; } if (m.peer !== undefined) { if (conn) return; if (!m.peer) { again(2500, linked ? 'The TV went away. Is the game still open?' : missingTV()); return; } linked = true; tvs = m.peer; heardAt = now(); problem = ''; remember(); return; } heardAt = now(); heard(m); };
    s.onclose = () => { if (sock === s) { sock = null; if (!conn) again(1500); } };
  }, 3500);
  p.on('open', () => {
    if (!current()) return; const c = p.connect('wave-arcade-' + code, { serialization: 'json', reliable: true, metadata: { key } });
    c.on('open', () => { if (!current()) return; conn = c; const s = sock; sock = null; s?.close(); linked = true; tvs = 1; problem = ''; heardAt = now(); remember(); try { fast = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 200, ordered: false, maxRetransmits: 0 }); } catch { fast = null; } });
    c.on('data', m => { if (!current() || !m) return; heardAt = now(); if (m.busy) { stop('Another phone is already the camera. Scan the code on the TV to take over.'); return; } if (m.key) { key = String(m.key); remember(); } if (m.bye) stop('Another phone took over as the camera.'); else heard(m); });
    c.on('close', () => again(1200)); setTimeout(() => { if (current() && !linked && !sock) again(200, 'Found the TV but could not connect. Put both on the same Wi-Fi'); }, 12000);
  });
  p.on('error', e => { if (WAVE_RELAY && !linked) { problem ||= 'Trying another way to reach the TV'; if (sock) return; } if (sock && linked) return; const slow = WAVE_RELAY ? 9000 : 2500; setTimeout(() => { if (current() && !linked) again(10, e.type === 'peer-unavailable' ? missingTV() : 'Cannot reach the pairing service. Check your internet'); }, slow - 10); });
  const beat = setInterval(() => { if (!current()) { clearInterval(beat); return; } if (linked && now() - heardAt > 7000) again(100); }, 1000);
}
function send(m) { if (linked && !conn && sock?.readyState === 1) { if (sock.bufferedAmount < 4000) sock.send(JSON.stringify(m)); return; } if (linked && m.poses && fast?.readyState === 'open') { if (fast.bufferedAmount < 1500) fast.send(pack(m)); return; } const d = conn?.dataChannel; if (linked && d?.readyState === 'open' && d.bufferedAmount < 4000) conn.send(m); }
const sendFace = m => { const d = conn?.dataChannel; if (linked && d?.readyState === 'open' && d.bufferedAmount === 0) conn.send(m); }; // straight to the TV or not at all: never through the backup relay
