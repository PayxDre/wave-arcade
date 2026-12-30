// TV link through the desktop program
const link = {
  ws: null,
  start() {
    fetch('/info').then(r => r.json()).then(i => showCode(i.phone, i.phone.replace(/\/$/, '')));
    const go = () => { const s = link.ws = new WebSocket('ws://' + location.host + '/tv'); s.onmessage = e => heard(JSON.parse(e.data)); s.onclose = () => { heard({ phones: 0 }); setTimeout(go, 1500); }; }; go();
  },
  send(m) { m = { tv: health(), ...m }; if (!this.ws || this.ws.readyState !== 1) return false; this.ws.send(JSON.stringify(m)); return true; },
};
