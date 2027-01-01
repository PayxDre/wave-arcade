'use strict';
// Phone side: finds bodies in the camera picture and sends only joint positions to the TV.
const $ = id => document.getElementById(id), video = $('v'), over = $('o'), pen = over.getContext('2d'), now = () => performance.now();
/*TRACK*/
const KEYS = [0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28], BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];
let facing = 'user', live = false, want = 1, light = 255, fps = 0, lastDone = 0, seen = 0, wake, startedAt = 0;
const say = s => { $('msg').textContent = s; };
Object.assign(Tracker, { pace: () => now() - seen > 6000 && now() - startedAt > 15000 ? 110 : 20, want: () => want, more: () => more, active: () => live, onPose: m => { light = Tracker.light; result(m); }, onProgress: k => { if ($('go').disabled && k < 1) say('Getting ready: ' + Math.round(k * 100) + '%'); } });
if (self.ASSETS) Tracker.load().catch(() => {}); // fetch while the person is still reading
let revived = 0;
async function openCamera() { const t = await Tracker.camera({ facingMode: facing, frameRate: { ideal: 30 } });
  // iPhones sometimes drop the camera mid-stream, so bring it back without bothering anyone
  t.onended = () => { if (!live) return; if (revived++ < 5) setTimeout(() => { if (live) openCamera().catch(e => stop('The camera stopped: ' + e.message)); }, 600); else stop('The camera keeps stopping. Close other apps, then try again.'); }; setTimeout(() => { if (t.readyState === 'live') revived = 0; }, 20000);
  $('live').className = t.getSettings().facingMode === 'environment' ? '' : 'front'; }
// Short spoken help while the person walks back from the phone. Uses only voices stored on the phone.
let spoke = '', spokeAt = 0, settled = false, box = null;
function tell(s) { if (settled || s === spoke && now() - spokeAt < 7000 || now() - spokeAt < 2500) return; spoke = s; spokeAt = now(); try { const u = new SpeechSynthesisUtterance(s), v = speechSynthesis.getVoices().filter(v => v.localService && v.lang.startsWith('en')); if (!v.length) return; u.voice = v[0]; speechSynthesis.speak(u); } catch {} }
// Says what the TV asks for, when the TV has no voice of its own
function aloud(s) { try { const v = speechSynthesis.getVoices().filter(v => v.localService && v.lang.startsWith('en')); if (!v.length) return; const u = new SpeechSynthesisUtterance(s); u.voice = v[0]; u.pitch = 1.15; settled = true; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }
// ---- Link to the TV: see phone-ws.js (desktop program) and phone-peer.js (website) ----
let linked = false, tvs = 0, problem = '';
/*LINK*/
let tv = null, more = 0, faces = 0;
const heard = m => { if (m.reset && Tracker.up) Tracker.boot(Tracker.where).catch(e => Tracker.failed(e)); if (m.n) { want = m.n; more = m.more ? 1 : 0; } if (m.face !== undefined) faces = m.face ? 1 : 0; if (typeof m.say === 'string') aloud(m.say.slice(0, 160)); if (m.tv) tv = m.tv; if (m.ping !== undefined) send({ pong: m.ping, at: now() }); if (m.tvs !== undefined) tvs = m.tvs; };
function result({ poses, tops, t, ms, mode }) {
  if (!live) return; const T = now(), r = x => Math.round(x * 1e4) / 1e4; fps += (1000 / Math.max(1, T - lastDone) - fps) * .1; lastDone = T; if (poses.length) { seen = T; const p = poses[0]; box = Math.abs(p[11][0] - p[12][0]); }
  send({ t: Math.round(t * 10) / 10, size: [video.videoWidth, video.videoHeight], light: Math.round(light), ms: Math.round(ms), mode, tops, poses: poses.map(p => KEYS.flatMap(k => p[k].map(r))) });
  // Faces are sent only while someone on the TV is playing as themselves, and less often if the TV is struggling
  if (faces) Mugs.look(poses, tv && tv.fps && tv.fps < 24 ? 260 : 75, (c, x, y, done) => c.toBlob(b => { if (!b || b.size > 9000) { done(); return; } const f = new FileReader(); f.onloadend = () => { done(); if (live && faces && typeof f.result === 'string') sendFace({ face: [r(x), r(y), f.result.slice(f.result.indexOf(',') + 1)] }); }; f.readAsDataURL(b); }, 'image/jpeg', .62), t);
  if (!$('rest').hidden) return; const w = over.width = video.videoWidth, h = over.height = video.videoHeight; pen.lineCap = 'round';
  poses.forEach((p, i) => { pen.strokeStyle = ['#ffd21f', '#35e0ff', '#ff6fae', '#7be04a', '#ff8f2e'][i % 5]; pen.lineWidth = h / 70; for (const [a, b] of BONES) if (p[a][2] > .4 && p[b][2] > .4) { pen.beginPath(); pen.moveTo(p[a][0] * w, p[a][1] * h); pen.lineTo(p[b][0] * w, p[b][1] * h); pen.stroke(); } });
}
function advice() {
  if (!linked) return [problem || 'Connecting to the TV...', '']; if (!tvs) return ['Open the game on the TV', ''];
  if (innerHeight > innerWidth) return ['Turn the phone sideways', 'Turn the phone sideways']; if (light < 42) return ['It is dark. Turn on a light', 'It is dark. Turn on a light'];
  if (now() - seen > 1500) return ['Looking for you. Step back so I can see you', 'Step back so I can see you']; if (box && box > .34) return ['Move back a little', 'Move back a little'];
  return [`I can see you. Tracking ${Math.round(fps)} per second${tv ? `. TV: ${tv.fps} frames, ${tv.lag} ms behind${tv.quality < 100 ? `, detail ${tv.quality}%` : ''}` : ''}${fps < 15 && now() - startedAt > 8000 ? ' (slow: close other apps or let the phone cool)' : ''}`, 'Great. Look at the TV'];
}
setInterval(() => { if (!live) return; const [show, voice] = advice(); $('info').textContent = show; if (voice) { tell(voice); if (voice.startsWith('Great') && spoke === voice) settled = true; }
  // Once all is well, rest the screen: the preview costs power and heat
  if (settled && !restAt) restAt = now() + 9000; const rest = settled && now() > restAt && linked; $('rest').hidden = !rest; if (rest) $('rest').firstElementChild.textContent = show; }, 400);
let restAt = 0; $('rest').onclick = () => { restAt = now() + 15000; $('rest').hidden = true; };
const stayOn = () => navigator.wakeLock?.request('screen').then(w => { wake = w; }).catch(() => {});
function stop(why = '') { live = false; linked = false; unlink(); Tracker.stream?.getTracks().forEach(t => t.stop()); wake?.release?.(); $('live').hidden = true; $('menu').hidden = false; $('go').disabled = false; say(why); }
$('go').onclick = async () => {
  $('go').disabled = true;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
    linkReset(); try { speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch {} /* phones allow speech only after a tap */ say('Allow the camera when asked.'); await openCamera(); say('Warming up.'); await Tracker.start(); live = true; startedAt = now(); settled = false; link();
    stayOn(); $('live').hidden = false; $('menu').hidden = true; say('');
  } catch (e) { console.error(e); Tracker.shut(); stop({ NotAllowedError: 'The camera is blocked. Allow it for this page in your browser settings, then try again.', NoCamera: 'This browser will not share the camera here. Make sure the address starts with https, and use Chrome or Safari.', NotReadableError: 'Another app is using the camera. Close it, then try again.' }[e.name] || 'That did not start: ' + e.message); }
};
$('flip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; openCamera().catch(() => { facing = 'user'; openCamera().catch(e => stop('The camera stopped: ' + e.message)); }); };
$('stop').onclick = () => stop();
document.addEventListener('visibilitychange', () => { if (document.hidden || !live) return; stayOn(); const t = Tracker.stream && Tracker.stream.getVideoTracks()[0]; if (!t || t.readyState !== 'live') openCamera().catch(e => stop('The camera stopped: ' + e.message)); else video.play().catch(() => {}); });
