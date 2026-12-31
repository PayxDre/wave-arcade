// ---- Keep the TV awake. TV browsers show their screen saver over a page unless a video is playing, so a real one, with a
// silent sound track, plays full size behind the game. Where the browser offers a proper way to stay on, that is used as well ----
const Awake = { el: $('awake'), last: -1, stuck: 0, ok: false, lock: null,
  play() { const v = this.el; if (!v) return; if (ac && v.muted) v.muted = false; const p = v.play(); if (p && p.catch) p.catch(() => { if (!v.muted) { v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => {}); } }); },
  hold() { if (navigator.wakeLock && !document.hidden && !this.lock) navigator.wakeLock.request('screen').then(l => { this.lock = l; l.addEventListener('release', () => { this.lock = null; }); }, () => {}); },
  check() { const v = this.el; if (!v || document.hidden) return; this.ok = !v.paused && v.currentTime !== this.last; if (this.ok) this.stuck = 0; else { if (++this.stuck > 3) { this.stuck = 0; try { v.load(); } catch {} } this.play(); } this.last = v.currentTime; this.hold(); } };
setInterval(() => Awake.check(), 4000); Awake.play(); Awake.hold(); addEventListener('keydown', () => Awake.play()); addEventListener('mousedown', () => Awake.play()); document.addEventListener('visibilitychange', () => { if (!document.hidden) { Awake.play(); Awake.hold(); } });
self.tvAwake = () => Awake.lock ? 'On, by the browser' : Awake.ok ? (Awake.el.muted ? 'On. Press OK once to make it stronger' : 'On') : 'Not working on this TV';
