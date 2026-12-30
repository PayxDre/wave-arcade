// Records a gameplay reel of the TV screen, played by simulated people: node record.js out.webm
const {chromium}=require('playwright');const fs=require('fs');const out=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--no-proxy-server','--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});let n=0;p.on('pageerror',e=>{if(n++<4)console.log('PAGEERR',e.message)});
await p.goto('http://localhost:8000/tv.html');
const src=fs.readFileSync(__dirname+'/bot.js','utf8');let fn=src.slice(src.indexOf('await p.evaluate(([')+17,src.indexOf('},[id,+lv')+1);
fn=fn.split('id!==(game&&game.id)').join('false').split('game.id===id').join('true').split('id===').join('(game&&game.id)===')
 .replace("let E,HH=B.h;","for(const[k,sx,yy]of[[25,-.36,2.7],[26,.36,2.7],[27,-.4,3.9],[28,.4,3.9]])set(k,B.x+sx*B.sw,B.y+yy*B.sw);let E,HH=B.h;");
await p.waitForFunction(()=>P3.ready,null,{timeout:20000});await p.evaluate(()=>{phones=1;setInterval(()=>{lastPose=now()},100);localStorage.clear();quality=1;ceiling=1;resize()});
await p.evaluate(`(${fn})(['x',1,2,.8,.12])`);await p.evaluate(()=>{vid=()=>[1280,720];save.looks=[0,1];document.getElementById('home').hidden=true;document.getElementById('bar').style.display='none';quality=1;calmUntil=1e12;resize();music.song=null;hub();soundTip=()=>''});
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=960;c.height=540;const x=c.getContext('2d'),dst=ac.createMediaStreamDestination();out.connect(dst);bus.connect(dst);
 (function f(){x.drawImage(back,0,0,960,540);x.globalAlpha=+document.getElementById('people').style.opacity||1;x.drawImage(document.getElementById('people'),0,0,960,540);x.globalAlpha=1;x.drawImage(canvas,0,0,960,540);requestAnimationFrame(f)})();const s=c.captureStream(30);dst.stream.getAudioTracks().forEach(t=>s.addTrack(t));window.chunks=[];window.rec=new MediaRecorder(s,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:5e6});rec.ondataavailable=e=>chunks.push(e.data);rec.start(1000)});
const w=t=>p.waitForTimeout(t);await w(1800);
await p.evaluate(()=>{window.goal=t=>state==='hub'&&t.game&&t.game.id==='juice'});await p.waitForFunction(()=>state==='join',null,{timeout:9000});await p.evaluate(()=>{window.goal=null});await p.waitForFunction(()=>players.length===2,null,{timeout:4000}).catch(()=>p.evaluate(()=>{save.people=2;join(GAMES[0])}));
await p.waitForFunction(()=>state==='play',null,{timeout:12000});await w(13000);
for(const [g,ms] of [[1,9000],[3,10500],[2,9000],[5,13000],[4,9500],[6,17000]]){await p.evaluate(g=>{save.people=2;join(GAMES[g]);stateT=1.6},g);await w(1500);await p.evaluate(g=>{start();timeLeft=game.id==='beat'?60:Math.min(timeLeft,40)},g);await w(ms+(g===2?1500:0))}
await p.evaluate(()=>{save.people=2;game=GAMES[0];players[0].score=128;players[1].score=104;players[0].cut=61;players[1].cut=52;players.forEach(p=>p.best=6);finish()});await w(4500);
const b64=await p.evaluate(()=>new Promise(r=>{rec.onstop=()=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob(chunks))};rec.stop()}));fs.writeFileSync(out,Buffer.from(b64,'base64'));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
