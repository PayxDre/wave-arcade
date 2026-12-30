// Phone + TV through the real program: node link.js <clip.y4m> <one|two|post|play> <tvPort> <phonePort>
const {chromium,devices}=require('playwright');const [,,clip,c,tp,pp]=process.argv,O=process.env.OUT||'.';
(async()=>{const b=await chromium.launch({args:['--no-proxy-server','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+clip,'--autoplay-policy=no-user-gesture-required']});
const mk=async(o)=>{const x=await b.newContext({ignoreHTTPSErrors:true,...o}),p=await x.newPage();p.on('request',r=>{if(!/localhost|^blob|^data/.test(r.url()))console.log('OUTSIDE',r.url())});p.on('pageerror',e=>console.log(c,'PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error'&&!/XNNPACK/.test(m.text()))console.log(c,m.text().slice(0,200))});return p};
const phoneOpt={viewport:{width:844,height:390},hasTouch:true,isMobile:true};const W=(p,f,t=40000)=>p.waitForFunction(f,null,{timeout:t});
const ph=await mk(phoneOpt);
if(c==='play'){await ph.goto(`https://localhost:${pp}/`);await ph.screenshot({path:O+'/ph-menu.png'});await ph.click('a.pick');await ph.waitForTimeout(700);await ph.screenshot({path:O+'/play-home.png'});await ph.click('#go');await W(ph,()=>state==='hub',60000);await ph.waitForTimeout(1500);await ph.touchscreen.tap(...await ph.evaluate(()=>[tiles[3].x*S,tiles[3].y*S]));await W(ph,()=>state==='play');await ph.waitForTimeout(3000);await ph.screenshot({path:O+'/play-play.png'});console.log('phone alone: tracking',await ph.evaluate(()=>Math.round(stats.fps)),'state',await ph.evaluate(()=>state));await b.close();return}
if(c==='post')await ph.addInitScript(()=>{window.WebSocket=class{constructor(){setTimeout(()=>this.onclose&&this.onclose({code:1006}),50)}close(){}}});
const tv=await mk({viewport:{width:1920,height:1080}});await tv.goto(`http://localhost:${tp}/`);await tv.waitForTimeout(700);if(c==='one')await tv.screenshot({path:O+'/tv-pair.png'});
await ph.goto(`https://localhost:${pp}/`);await ph.click('#go');await W(tv,()=>state==='hub',60000);await tv.waitForTimeout(2500);
if(c==='one'){await tv.screenshot({path:O+'/tv-hub.png'});await ph.screenshot({path:O+'/ph-live.png'})}
await tv.evaluate(()=>{const op=onPoses;window.L=[];const s=heard;heard=m=>{if(m.t)L.push(performance.timeOrigin+performance.now()-m.t);s(m)}});const org=await ph.evaluate(()=>performance.timeOrigin);
await tv.evaluate(n=>{save.people=n;join(GAMES[n===2?1:3])},c==='two'?2:1);await W(tv,()=>state==='play',30000);await tv.waitForTimeout(3200);await tv.screenshot({path:`${O}/tv-${c}.png`});
const r=await tv.evaluate(o=>{const a=L.map(x=>x-o).sort((a,b)=>a-b);return{delayMs:Math.round(a[a.length>>1]),worst95:Math.round(a[Math.floor(a.length*.95)]),n:a.length,est:Math.round(stats.lag),perSec:Math.round(stats.fps),players:players.filter(p=>now()-p.seen<900).length,drawFps:Math.round(stats.draw),quality}},org);
let extra='';if(c==='one'){await ph.click('#stop');await tv.waitForTimeout(2300);const l=await tv.evaluate(()=>[lost,phones]);await ph.click('#go');await W(tv,()=>!lost,30000);
 const p2=await mk(phoneOpt);await p2.goto(`https://localhost:${pp}/`);await p2.click('#go');await W(ph,()=>/Another phone/.test(document.getElementById('msg').textContent),40000);await tv.waitForTimeout(2500);extra=`| stop phone -> paused ${l} | resumed true | second phone took over, still playing ${await tv.evaluate(()=>!lost)}`}
if(c==='post')extra='| fallback used '+await ph.evaluate(()=>viaPost);
console.log(c,JSON.stringify(r),extra);await b.close()})().catch(e=>{console.log(c,'FAIL',e.message.slice(0,900));process.exit(1)});
