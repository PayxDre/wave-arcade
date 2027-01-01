// Smash Rally: tennis with a real swing. Timing and the direction of your hand steer the ball.
{
const FAR = -12, NETZ = -5.6, GRAV = 9.8;
const FOES = [{ name: 'Penguin', look: 18, shirt: '#0ea5b7' }, { name: 'Tiger', look: 15, shirt: '#e0457b' }, { name: 'Unicorn', look: 17, shirt: '#7c3aed' }, { name: 'Panda', look: 12, shirt: '#f97316' }];
const rule = () => [{ fly: 1.9, win: .36, r: 175, foe: 3.6, reach: 1.15 }, { fly: 1.5, win: .28, r: 145, foe: 5.0, reach: 1.25 }, { fly: 1.2, win: .22, r: 125, foe: 6.2, reach: 1.35 }][lvl()];
const BATS = ['racket', 'panbat', 'fishbat', 'noodle', 'guitar'], BATNAME = ['', 'a frying pan!', 'a floppy fish!', 'a pool noodle!', 'a guitar!']; let missed = 0, bat = 0;
let ball, foe, turnI, rally, rest, longest, trail;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function path(b) { // where the ball is now. It bounces once on the way to the player
  const k = b.t / b.fly, x = lerp(b.a[0], b.b[0], k), z = lerp(b.a[2], b.b[2], k); let y;
  if (b.bounce && k < 1.25) { const q = .68; if (k < q) { const u = k / q; y = lerp(b.a[1], .12, u) + Math.sin(u * Math.PI) * b.h; } else { const u = (k - q) / (1 - q); y = lerp(.12, b.b[1], u) + Math.sin(Math.min(1, u) * Math.PI) * .35; } }
  else y = lerp(b.a[1], b.b[1], k) + Math.sin(Math.min(1, k) * Math.PI) * b.h; return [x, Math.max(.12, y), z];
}
function toPlayer(from) { // the rival sends the ball to a spot this player can reach
  turnI = (turnI + 1) % players.length; const p = players[turnI] || players[0], R = rule(), s = oneHand() ? (save.way === 2 ? -1 : 1) : pick([-1, 1]), high = Math.random() < .22, [sx, sy] = spot(p, s * rnd(.8, 1.65), high ? -1.35 : rnd(-.45, .5), 150);
  ball = { to: 'you', p, sx, sy, high, a: from, b: World.from(sx, sy, 2.3), t: 0, fly: R.fly * (many() ? .68 : players.length > 1 ? .8 : 1) * (1 - Math.min(.28, rally * .018)) / pace(), h: 1.5 + rnd(0, .7), bounce: true }; foe.swing = 0; sfx.pong();
}
function toFoe(p, vx, power, smash) {
  const from = path(ball), tx = clamp(vx, -3.6, 3.6); ball = { to: 'foe', p, a: from, b: [tx, 1.1, FAR], t: 0, fly: smash ? .62 : lerp(1.25, .8, clamp(power, 0, 1)), h: smash ? .1 : 1.3 - clamp(power, 0, 1) * .7, bounce: false, smash }; foe.aim = tx + rnd(-.25, .25); foe.late = smash ? .2 : .08;
}
const serve = () => { rally = 0; turnI = players.length > 1 ? turnI : 0; toPlayer([foe.x + .5, 1.7, FAR]); };
GAMES.push({
  id: 'rally', cast: () => FOES.map(f => LOOKS[f.look]), title: 'Smash Rally', line: 'Swing as the ball reaches your ring', tip: () => 'Swing across to aim. Swing hard to smash!', bg: ['#1d4ed8', '#2a5ce6'], tint: '#0a1e5a55', stars: [[40, 80, 130], [50, 105, 175], [60, 130, 220]], needsBody: true, needs3D: true, ownPeople: true, big: true, seconds: 80,
  coach: () => [['Wait for the ring', () => [[[-.8, .6], [1.3, .1]]]], ['Swing through it', t => { const s = Math.sin(t * 7); return [[[-.8, .8], [.3 + s * 1.4, -.1 - Math.cos(t * 7) * .3]]]; }], ['Swing down to smash', t => { const k = .5 - .5 * Math.cos(t * 7); return [[[-.8, .8], [.8 - k * .4, -1.6 + k * 2]]]; }]],
  begin() { World.cam.x = 0; foe = { i: Math.floor(Math.random() * 4), x: 0, swing: 9, legs: 0, aim: 0, late: 0, sad: 0 }; ball = null; turnI = 1; rally = 0; longest = 0; rest = 1; missed = bat = 0; trail = []; for (const p of players) Object.assign(p, { hits: 0, wins: 0, sw2: [9, 9] }); },
  hand(p, h, x0, y0, x1, y1, fast) {
    const i = p.hands.indexOf(h); if (!ball || ball.to !== 'you' || ball.p !== p || ball.gone) return; const sw = reach(p).sw, sp = Math.hypot(h.vx, h.vy) / sw; if (!(fast || sp > 2.6)) return;
    const R = rule(), late = ball.t - ball.fly - clamp(stats.lag / 1000, 0, .12), W2 = R.win * aid(p); if (Math.abs(late) > W2) return;
    const dx = x1 - x0, dy = y1 - y0, k = clamp(((ball.sx - x0) * dx + (ball.sy - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(ball.sx - x0 - dx * k, ball.sy - y0 - dy * k) > R.r * aid(p)) return;
    const power = clamp((sp - 2.5) / 6, 0, 1), smash = ball.high && h.vy > Math.abs(h.vx) * .5 || power > .92, sweet = Math.abs(late) < W2 * .4; rally++; longest = Math.max(longest, rally); p.hits++; p.chain++; p.best = Math.max(p.best, p.chain); p.sw2[i] = 0; mark(p, true);
    const pts = 1 + (sweet ? 1 : 0) + (smash ? 2 : 0) + Math.min(3, Math.floor(rally / 5)); p.score += pts; sfx.pong(); missed = 0; if (rally % 5 === 0) { bat = (bat + 1) % BATS.length; sfx.gold(); if (bat) say2('Now you are playing with ' + BATNAME[bat], 2400); } if (smash) { hitStop(.06); sfx.punch(1); shake = Math.max(shake, .35); } splash(ball.sx, ball.sy, smash ? '#ff8a1f' : '#d9ff4a', smash ? 24 : 10, 1.1);
    pop(ball.sx, ball.sy - 90, (smash ? 'Smash!' : sweet ? 'Sweet hit!' : late < 0 ? 'Early' : 'Late') + ' +' + pts, smash ? '#ff8a1f' : sweet ? '#ffe45c' : COLORS[p.i], (smash ? 100 : 66) * (many() ? .7 : 1)); toFoe(p, clamp(h.vx / sw * .55, -3.2, 3.2) + (sweet ? 0 : late * 4), power, smash);
  },
  update(dt) {
    const R = rule(); foe.swing += dt; foe.sad = Math.max(0, foe.sad - dt); for (const p of players) p.sw2 = (p.sw2 || [9, 9]).map(v => v + dt);
    if (!ball) { rest -= dt; if (rest < 0 && timeLeft > 2) serve(); foe.x = lerp(foe.x, 0, dt * 2); foe.legs += dt * 4; return; }
    if (!players.includes(ball.p)) { ball = null; rest = .8; return; } const wait4 = ball.to === 'you' && (missed >= 2 || tiny()) && ball.t > ball.fly - .06 && !((ball.held = (ball.held || 0) + dt) > 6); if (!wait4) ball.t += dt; const at = path(ball); // after two misses the ball hangs in the air until you swing
    trail.push(at); if (trail.length > 9) trail.shift();
    if (ball.to === 'you') {
      const k = ball.t / ball.fly; if (!ball.hop && k > .68) { ball.hop = true; tone(300, .06, 'sine', .3, .6); } foe.x = lerp(foe.x, 0, dt * 1.4); foe.legs += dt * 5;
      if (ball.t > ball.fly + R.win * 1.2 + .12) { const p = ball.p; mark(p, false); p.chain = 0; missed++; sfx.miss(); pop(ball.sx, ball.sy, 'Missed!', '#ff9aa5', 80); ball = null; rest = 1.1; rally = 0; }
    } else {
      foe.late -= dt; const go = foe.aim - foe.x; if (foe.late < 0) { const v = R.foe * Math.max(.85, 1.6 - rally * .09) * dt, step = clamp(go, -v, v); foe.x += step; foe.legs += Math.abs(step) * 5 + dt * 2; }
      if (ball.t >= ball.fly && !ball.past) { if (Math.abs(ball.b[0] - foe.x) < R.reach) toPlayer([ball.b[0], 1.1, FAR]); else { const p = ball.p, n = 6 + Math.min(12, rally); ball.past = true; p.wins++; p.score += n; foe.sad = 1.6; sfx.cheer(); sfx.gold(); fitWin = ['Winner! +' + n, 1.7, COLORS[p.i]]; if (p.wins % 3 === 0) { foe.next = true; } } }
      if (ball && ball.past && ball.t > ball.fly + .7) { ball = null; rest = 1.1; rally = 0; if (foe.next) { foe.next = false; foe.i = (foe.i + 1) % 4; } }
    }
    if (fitWin[1] > 0) fitWin[1] -= dt;
  },
  scene() {
    const c = World.cam, m = players.length > 1 ? 0 : clamp(players[0].mv?.steer || 0, -1, 1); Object.assign(c, { x: ease(c.x, m * .35, .12), y: 2.15, z: 2.3, pitch: -.075, yaw: 0, roll: 0, fov: 56 });
    World.sky = { top: '#2a7be6', low: '#cfeaff', sun: [-.4, .6, .5], glow: '#fff2c0' }; World.fog = [45, 120]; World.look();
    World.put('box', 0, -.13, -10, { s: [60, .1, 50], col: '#2f9e64', alt: '#2b945d', mode: 5, every: 6, tex: 'grass' }); World.put('box', 0, -.1, -5.6, { s: [5.6, .1, 9], col: '#2f6ae6', tex: 'court' }); for (const x of [-4.4, 4.4, -3.3, 3.3]) World.put('box', x, .012, -5.6, { s: [.05, .01, 7.9], col: '#ffffff', glow: .4 }); for (const z of [-13.5, -9.6, -1.6, 2.3]) World.put('box', 0, .012, z, { s: [z === -9.6 || z === -1.6 ? 3.3 : 4.4, .01, .05], col: '#ffffff', glow: .4 }); World.put('box', 0, .012, -5.6, { s: [.05, .01, 4], col: '#ffffff', glow: .4 });
    for (const x of [-2.4, 2.4]) World.put('net', x, 0, NETZ, { s: [1.2, 1, 1] }); for (const s of [-1, 1]) World.put('post', s * 4.85, 0, NETZ, { s: [.07, 1.1, .07], col: '#1f2937' });
    const yay = foe.sad > 0 ? .3 : .05; for (let i = -2; i < 3; i++) World.put('crowd', i * 6.4, .5 + Math.abs(Math.sin(stateT * 5 + i)) * yay, -18.5, { s: 1.25, col: '#aeb4cc' }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) World.put('crowd', s * 11, .5 + Math.abs(Math.sin(stateT * 5.5 + i)) * yay, -3 - i * 6, { s: 1.25, ry: -s * Math.PI / 2, col: '#aeb4cc' }); World.put('box', 0, .35, -17.2, { s: [16, .5, .1], col: '#1e3a8a', tex: 'cloth' }); for (const s of [-1, 1]) World.put('box', s * 9.6, .35, -9, { s: [.1, .5, 14], col: '#1e3a8a', tex: 'cloth' });
    for (let i = 0; i < 4; i++) World.put('cloud', (i - 1.5) * 30, 19 + hash(i) * 6, -85, { s: 5, glow: .5 });
    // rival
    const f = FOES[foe.i], sw = foe.swing, k = sw < .4 ? sw / .4 : 1, L = foe.sad ? [-.5, -.75] : [-.75, .55], R = foe.sad ? [.5, -.75] : k < 1 ? [lerp(1.7, -.4, k), lerp(.2, -.5, k)] : [1.05, .35]; { const body = madePose(0, 0, 100, [L, R]); drawBody(inWorld(body, foe.x, 0, FAR, { back: false, phase: foe.sad ? null : foe.legs, tall: 1.12 }), LOOKS[f.look], f.shirt, 0, { racket: k < 1 ? 1.2 - k * 2.2 : -.5 }); World.shadow(foe.x, FAR, .6); }
    if (ball) {
      const b = path(ball), front = b[2] > -10; trail.forEach((q, i) => World.put('dot', ...q, { s: .05 + i * .008, col: ball.smash ? '#ff8a1f' : '#eaff8a', a: i / trail.length * .4, glow: 1, front: true })); World.put('ball', ...b, { s: ball.to === 'you' ? .15 : .17, col: '#d9ff4a', glow: .3, front }); World.shadow(b[0], b[2], .22, .03);
    }
    // each player's rackets follow their hands
    for (const p of players) p.hands.forEach((h, i) => { if (armOff(i) || !fresh(h)) return; const e = joint(p, 13 + i), x = h.rx ?? h.x, y = h.ry ?? h.y, a = e ? Math.atan2(x - e.x, e.y - y) : 0, v = World.from(x, y, 1.9); World.put(BATS[bat], ...v, { s: many() ? (ball && ball.p === p ? .46 : .2) : .62, rz: -clamp(a, -1.25, 1.25), rx: -.25, ry: clamp(h.vx / 3000, -.7, .7), col: COLORS[p.i], front: true }); });
  },
  draw() {
    this.scene(); if (ball && ball.to === 'you' && !ball.gone) { const k = clamp(ball.t / ball.fly, 0, 1), col = COLORS[ball.p.i], ready = Math.abs(ball.t - ball.fly) < rule().win * .6; g.globalAlpha = clamp(k * 4, 0, 1); circle(ball.sx, ball.sy, 74, ready ? '#7be04a66' : col + '30'); ring(ball.sx, ball.sy, 74, ready ? '#7be04a' : '#fff', 8); ring(ball.sx, ball.sy, 74 + (1 - k) * 200, col, 10); g.globalAlpha = 1; if (players.length > 1 && !ready) text(nameOf(ball.p) + '!', ball.sx, ball.sy - 125, 62, col); if (ready) text(ball.high ? 'Smash!' : 'Swing!', ball.sx, ball.sy + 120, 56, '#7be04a'); }
    if (fitWin[1] > 0) fit(fitWin[0], 230, 140, fitWin[2]); else if (rally >= 3) fit('Rally ' + rally, 200, 76 + Math.min(40, rally * 2), '#ffe45c'); else if (!ball && timeLeft > 3) fit('Get ready. ' + FOES[foe.i].name + ' serves', 220, 70);
  },
  summary: p => `${p.hits} hits, ${p.wins} winners, longest rally ${longest}`,
  icon(x, y, k, T) { g.save(); g.translate(x, y); g.scale(k, k); circle(0, 0, 92, '#2b62d9'); g.save(); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.clip(); g.strokeStyle = '#ffffff90'; g.lineWidth = 5; g.beginPath(); g.moveTo(-100, 40); g.lineTo(100, 40); g.moveTo(0, 40); g.lineTo(0, 100); g.stroke(); g.restore(); const s = Math.sin(T / 330); g.save(); g.translate(-14, 34); g.rotate(.45 + s * .45); g.strokeStyle = INK; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 42); g.lineTo(0, 0); g.stroke(); g.fillStyle = '#ffffff30'; g.strokeStyle = '#ffd21f'; g.lineWidth = 11; g.beginPath(); g.ellipse(0, -46, 36, 46, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); circle(46 + s * 12, -30 - Math.abs(s) * 16, 19, '#d9ff4a'); ring(0, 0, 92, '#fff', 8); g.restore(); },
  drop(p) { if (ball && ball.p === p) { ball = null; rest = .8; } }, peek: () => ball && { ...ball, left: ball.fly - ball.t },
});
let fitWin = ['', 0, '#fff'];
}
