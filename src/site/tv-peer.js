// TV link for the website: the phone connects straight to this page
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ', newCode = () => Array.from({ length: 4 }, () => pick([...LETTERS])).join('');
const link = {
  peer: null, conn: null, code: '', key: '', tries: 0, heardAt: 0,
  start() {
    try { this.code = localStorage.waveCode || ''; } catch {}
    if (!/^[A-Z]{4}$/.test(this.code)) this.code = newCode();
    // The scanned code carries a private key, so nobody can guess four letters and take over a game in progress
    try { this.key = localStorage.waveKey || ''; } catch {} if (!/^[a-z0-9]{10}$/.test(this.key)) { this.key = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); try { localStorage.waveKey = this.key; } catch {} }
    if (WAVE_RELAY) { this.relay(); this.show(); }
    if (!self.RTCPeerConnection) { if (WAVE_RELAY) return; $('state').textContent = 'This TV browser cannot connect to a phone'; $('url').textContent = 'Try a streaming stick, or plug the phone in with a cable.'; return; }
    this.open();
    setInterval(() => { if (this.conn && now() - this.heardAt > 12000) this.drop(this.conn); }, 2000);
  },
  open() {
    const p = this.peer = new Peer('wave-arcade-' + this.code, WAVE_PEER || {}), again = t => { if (this.peer !== p) return; this.peer = null; p.destroy(); setTimeout(() => this.open(), t); };
    p.on('open', () => {
      this.tries = 0; try { localStorage.waveCode = this.code; } catch {}
      this.show();
    });
    p.on('connection', c => c.on('open', () => {
      if (this.conn && now() - this.heardAt < 6000 && !(c.metadata && c.metadata.key === this.key)) { c.send({ busy: 1 }); setTimeout(() => c.close(), 800); return; }
      if (this.conn) { const old = this.conn; old.send({ bye: 1 }); setTimeout(() => old.close(), 500); } // newest phone wins
      this.conn = c; this.heardAt = now(); heard({ phones: 1 }); c.send({ key: this.key, ...ping() });
      const take = m => { if (this.conn === c && m && typeof m === 'object') { this.viaRelay = false; this.heardAt = now(); if (m.poses || m.pong !== undefined || m.face) heard(m); } };
      // Positions use a lane that never resends: an old position is worthless, and waiting for one causes a hitch
      try { const f = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 200, ordered: false, maxRetransmits: 0 }); f.binaryType = 'arraybuffer'; f.onmessage = e => { if (e.data instanceof ArrayBuffer) take(unpackPose(e.data)); }; } catch (e) { console.warn('No fast lane', e); }
      c.on('data', take); c.on('close', () => this.drop(c));
    }));
    p.on('disconnected', () => setTimeout(() => { if (this.peer === p && !p.destroyed && p.disconnected) p.reconnect(); }, 2000)); // the phone link itself survives this
    p.on('error', e => {
      if (e.type === 'unavailable-id') { if (++this.tries > 3) { this.code = newCode(); this.tries = 0; if (this.sock) this.sock.close(); } again(1500); }
      else if (/network|server|socket/.test(e.type) && !this.conn) { if (!WAVE_RELAY) $('state').textContent = 'Cannot reach the pairing service. Trying again'; again(4000); }
    });
  },
  show() { const home = new URL('./', location.href); showCode(home.href + '#' + this.code + '-' + this.key, home.host + home.pathname.replace(/\/$/, '')); $('letters').textContent = this.code; showLink(); try { localStorage.waveCode = this.code; } catch {} },
  relay() { // stands by, and is used only if the phone cannot connect directly
    const code = this.code, s = this.sock = new WebSocket(WAVE_RELAY + '/' + code + '/tv?k=' + this.key);
    s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (this.conn) return; if (m.peer !== undefined) { this.viaRelay = !!m.peer; heard({ phones: m.peer ? 1 : 0 }); } else if (m.poses || m.pong !== undefined) { this.viaRelay = true; heard(m); } };
    s.onclose = () => { if (this.viaRelay && !this.conn) heard({ phones: 0 }); this.viaRelay = false; setTimeout(() => this.relay(), 3000); };
  },
  drop(c) { if (this.conn === c) { this.conn = null; heard({ phones: 0 }); } },
  send(m) { m = { tv: health(), ...m }; if (this.conn && this.conn.open) { this.conn.send(m); return true; } if (this.viaRelay && this.sock.readyState === 1) { this.sock.send(JSON.stringify(m)); return true; } return false; },
};
