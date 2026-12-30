// ---- Link to the TV: a live socket, or plain requests if the phone refuses the socket ----
let sock = null, viaPost = false, posting = false;
function link() {
  if (!live || viaPost) return; let opened = false; const s = sock = new WebSocket('wss://' + location.host + '/phone');
  const giveUp = setTimeout(() => { if (!opened) { viaPost = true; s.close(); } }, 3000);
  s.onopen = () => { opened = linked = true; clearTimeout(giveUp); };
  s.onmessage = e => heard(JSON.parse(e.data));
  s.onclose = e => { clearTimeout(giveUp); linked = false; if (e.code === 4001) { stop('Another phone took over as the camera.'); return; } if (!opened) viaPost = true; else setTimeout(link, 1200); };
}
function linkReset() { viaPost = false; }
function unlink() { sock?.close(); }
function send(m) {
  const s = JSON.stringify(m);
  if (!viaPost) { if (sock && sock.readyState === 1 && sock.bufferedAmount < 4000) sock.send(s); return; }
  if (posting) return; posting = true; fetch('/pose', { method: 'POST', body: s }).then(r => r.json()).then(m => { linked = true; heard(m); }).catch(() => { linked = false; }).finally(() => { posting = false; });
}
