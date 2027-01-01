// ---- Startup for the page with its own camera ----
const say = t => { $('msg').textContent = t; };
Object.assign(Tracker, { want: () => wantNow(), more: () => wantMore(), active: () => tracking, onPose: m => { light = Tracker.light; onPoses(m); if (wantFaces()) Mugs.look(m.poses, 90, (c, x, y) => showFace(x, y, c), m.t); }, onProgress: k => { if ($('go').disabled && k < 1) say('Getting ready: ' + Math.round(k * 100) + '%'); } });
if (self.ASSETS) Tracker.load().catch(() => {});
const unpack = id => new Response(new Blob([Uint8Array.from(atob($(id).textContent.trim()), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
Art.load(async () => self.ASSETS ? Tracker.keep(ASSETS.ART[0]) : $('d-ART').textContent.trim() ? unpack('d-ART') : fetch('/art.bin').then(r => r.arrayBuffer())).catch(e => console.warn('No posters', e));
P3.load(async () => self.ASSETS ? Tracker.keep(ASSETS.PEOPLE[0]) : new Response(new Blob([Uint8Array.from(atob($('d-PEOPLE').textContent.trim()), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).catch(e => console.warn('Flat players instead', e));
const restartTracking = () => { if (Tracker.up) Tracker.boot(Tracker.where).catch(e => Tracker.failed(e)); }; self.restartTracking = restartTracking;
async function openCamera(id) {
  const track = await Tracker.camera(id ? { deviceId: { exact: id } } : { facingMode: 'user' }), cur = track.getSettings().deviceId;
  track.onended = () => { tracking = false; video.style.display = 'none'; $('home').hidden = false; $('bar').classList.remove('on'); $('go').disabled = false; music.stop(); if (paused) togglePause(); set('home'); say('The camera was disconnected. Plug it back in, then start again.'); };
  const cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
  $('cams').replaceChildren(...cams.map((c, i) => new Option(c.label || 'Camera ' + (i + 1), c.deviceId, false, c.deviceId === cur))); $('cams').hidden = cams.length < 2;
}
function enter() { $('home').hidden = true; say(''); wakeBar(); opening(); navigator.wakeLock?.request('screen').catch(() => {}); }
$('go').onclick = async () => {
  audioOn(); $('go').disabled = true;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
    say('Allow the camera when your browser asks.'); await openCamera(); say('Warming up body tracking.'); await Tracker.start();
    useMouse = false; tracking = true; video.style.display = 'block'; enter();
  } catch (e) {
    console.error(e); Tracker.shut(); Tracker.stream?.getTracks().forEach(t => t.stop());
    say({ NotAllowedError: 'The camera is blocked. Allow it from the icon by the address bar, then try again. If you are seeing this inside another app, download the file and open it in Chrome or Edge.', NotFoundError: 'No camera found. Plug it in, then try again.', NotReadableError: 'Another program is using the camera. Close it, then try again.', NoCamera: 'This window cannot use a camera. Download the file and open it in Chrome or Edge.' }[e.name] || 'Tracking did not start: ' + e.message);
    $('go').disabled = false;
  }
};
$('mouse').onclick = () => { audioOn(); useMouse = true; enter(); };
$('cams').onchange = () => openCamera($('cams').value).catch(() => openCamera());
