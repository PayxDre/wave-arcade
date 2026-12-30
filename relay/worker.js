// Optional backup route for TVs that cannot connect straight to a phone (many from before 2022).
// Runs on Cloudflare's free plan. It passes body positions between one TV and one phone that share
// a four-letter code, and stores nothing. Deploy: cd relay && npx wrangler deploy
const SITES = null; // to limit it to your own site: ['https://yourname.github.io']
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/([A-Z]{4})\/(tv|phone)$/); if (!m) return new Response('Wave Arcade relay is running');
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a socket', { status: 426 });
    if (SITES && !SITES.includes(req.headers.get('Origin'))) return new Response('Not allowed', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};
export class Room {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const u = new URL(req.url), role = u.pathname.endsWith('/tv') ? 'tv' : 'phone', key = (u.searchParams.get('k') || '').slice(0, 20), tv = this.state.getWebSockets('tv').find(s => s.readyState === 1);
    // Only the paired phone may replace a phone, and only the same TV may take back its room
    if (tv && !this.state.getTags(tv).includes('k:' + key) && (role === 'tv' || this.state.getWebSockets('phone').some(s => s.readyState === 1))) return new Response('Room in use', { status: 409 });
    const [mine, theirs] = Object.values(new WebSocketPair());
    for (const old of this.state.getWebSockets(role)) { try { old.send('{"bye":1}'); old.close(1000, 'replaced'); } catch {} } // newest wins
    this.state.acceptWebSocket(theirs, [role, 'k:' + key]); this.tell(role); if (!this.other(role).length) theirs.send('{"peer":0}'); return new Response(null, { status: 101, webSocket: mine });
  }
  other(role) { return this.state.getWebSockets(role === 'tv' ? 'phone' : 'tv').filter(s => s.readyState === 1); }
  tell(role, here = 1) { for (const s of this.other(role)) try { s.send(`{"peer":${here}}`); } catch {} if (here && this.other(role).length) for (const s of this.state.getWebSockets(role)) try { s.send('{"peer":1}'); } catch {} }
  webSocketMessage(ws, data) { if (typeof data !== 'string' || data.length > 8000) return; const role = this.state.getTags(ws)[0]; for (const s of this.other(role)) try { s.send(data); } catch {} }
  webSocketClose(ws) { const role = this.state.getTags(ws)[0]; if (!this.state.getWebSockets(role).some(s => s !== ws && s.readyState === 1)) this.tell(role, 0); }
  webSocketError(ws) { this.webSocketClose(ws); }
}
