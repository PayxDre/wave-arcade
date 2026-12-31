// A simulated person plays through the real tracking code: node bot.js <game> <level> <players> <skill 0..1> [shots]
const {chromium}=require('playwright');const [,,id,lv,np,skill,shots]=process.argv;const O=process.env.OUT||'.';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log(id,'PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(id,m.text())});
await p.goto('file://'+__dirname+'/../wave-arcade.html');
await p.evaluate(([id,lv,np,skill,MISS])=>{
 vid=()=>[1280,720];tracking=true;save.level=lv;menuReach=0;save.picked=1;save.people=np;save.music=true;audioOn();$('home').hidden=true;view.s=1000/720;
 const bodies=[0,1].map(i=>({x:np>1?(i?.7:.3)*1280:640,y:330,sw:np>1?82:105,h:[[0,0],[0,0]]}));window.bodies=bodies;
 for(const B of bodies)B.h=[[B.x-B.sw*.7,B.y+B.sw*1.4],[B.x+B.sw*.7,B.y+B.sw*1.4]];
 window.target=(pl,B)=>{ // returns desired hand positions in mirrored video coordinates
  const v=(x,y)=>[x/view.s+view.x,y/view.s+view.y],rest=[[B.x-B.sw*.7,B.y+B.sw*1.4],[B.x+B.sw*.7,B.y+B.sw*1.4]];
  if(state!=='play'){const t=tiles.find(t=>window.goal&&window.goal(t));if(t)rest[t.x<W/2?0:1]=v(t.x,t.y);return rest}
  if(skill<0)return rest;const miss=MISS,ok=o=>!(o.ig??=Math.random()<miss);
  if(id!==(game&&game.id))return rest;
  if(id==='juice'){const f=game.id===id&&game.peek().filter(o=>ok(o)&&o.kind!=='bomb'&&o.y<820&&Math.abs(o.x-reach(pl).x)<reach(pl).sw*2.3&&!game.peek().some(q=>q.kind==='bomb'&&Math.hypot(q.x-o.x,q.y-o.y)<260))[0];
   if(f){const s=f.x<reach(pl).x?0:1,w=Math.sin(now()/45)*130;rest[s]=v(f.x+w,f.y+w*.4)}}
  if(id==='saves')for(const o of game.peek().filter(o=>ok(o)&&o.p===pl&&!o.out&&o.t>.35))rest[o.tx<reach(pl).x?0:1]=v(o.tx,o.ty);
  if(id==='beat'){const B0=music.beat();for(const o of game.peek().filter(o=>ok(o)&&o.p===pl&&!o.done&&o.at&&o.beat-B0<.7).reverse())rest[o.at[0]<reach(pl).x?0:1]=v(...o.at)}
  if(id==='quick'&&skill>0&&game.peek()&&(!game.peek().c.trap)&&!(game.peek().c['ig'+pl.i+Math.round((now()-game.peek().t*1000)/400)]??=Math.random()<MISS)){const q=game.peek(),d=q.c.demo(q.t);window.shift=[d[1]||0,d[2]||0];if(q.t>.45-skill*.2)return d[0].map(h=>[B.x+(h[0]+(d[1]||0))*B.sw,B.y+(h[1]+(d[2]||0))*B.sw])}else window.shift=[0,0];
  if(id==='mirror'){const s=(Math.sin(now()/500)*.5+.5)*1.6+.1;return[[B.x-B.sw*s,B.y+20],[B.x+B.sw*s,B.y+20]]}
  if(id==='dance'&&skill>0&&game.peek().phase==='dance'){const s=Math.sin(now()/170)*B.sw;return[[B.x-B.sw*1.2,B.y+s*skill],[B.x+B.sw*1.2,B.y-s*skill]]}
  return rest};
 window.elbow=(sx,sy,hx,hy,L,s)=>{const d=Math.min(Math.hypot(hx-sx,hy-sy),L*1.98)||1,h=Math.sqrt(Math.max(0,L*L-d*d/4)),ux=(hx-sx)/d,uy=(hy-sy)/d;return[sx+ux*d/2-uy*h*-s*-1*(s>0?-1:1)*-1,sy+uy*d/2+Math.abs(ux)*h*.6]};
 window.extra=0;setInterval(()=>{if(window.gone)return;const t=now()-45,poses=[];bodies.slice(0,Math.max(np,window.extra)).forEach((_,i)=>{const pl=players[i]||players[0];const B=bodies[i];const goal=window.pose?window.pose(B):target(pl,B),dt=.033,max=(1.2+Math.abs(skill)*3)*B.sw*8*dt; // hand speed limit
   goal.forEach((q,k)=>{const h=B.h[k],d=Math.hypot(q[0]-h[0],q[1]-h[1]),m=Math.min(1,max/(d||1));h[0]+=(q[0]-h[0])*m*.75;h[1]+=(q[1]-h[1])*m*.75});
   const P=Array.from({length:33},()=>[.5,.5,.1]),n=()=>(Math.random()-.5)*B.sw*.03,set=(k,x,y)=>P[k]=[1-(x+n())/1280,(y+n())/720,.95];
   const w=B.sw/2,keep=[B.x,B.y];if(id==='quick'&&state==='play'&&window.shift){B.ox=(B.ox||0)*.6+shift[0]*.4;B.oy=(B.oy||0)*.6+shift[1]*.4;B.x+=B.ox*B.sw;B.y+=B.oy*B.sw}set(0,B.x,B.y-B.sw*.7);set(7,B.x-w*.4,B.y-B.sw*.7);set(8,B.x+w*.4,B.y-B.sw*.7);set(11,B.x-w,B.y);set(12,B.x+w,B.y);set(23,B.x-w*.7,B.y+B.sw*1.5);set(24,B.x+w*.7,B.y+B.sw*1.5);
   let E,HH=B.h;
   if(id==='shape'&&skill>0&&state==='play'&&game.peek()&&!(game.peek().ig??=Math.random()<MISS)&&game.peek().t>1.0-skill*.5){const A=game.peek().arms,L=B.sw*.8,r=a=>a*Math.PI/180;E=[-1,1].map((s,k)=>{const e=(1-skill)*50*(k?1:-1);return[B.x+s*w+s*Math.cos(r(A[k][0]+e))*L,B.y-Math.sin(r(A[k][0]+e))*L]});HH=E.map((e,k)=>{const s=k?1:-1;return[e[0]+s*Math.cos(r(A[k][1]))*L,e[1]-Math.sin(r(A[k][1]))*L]})}
   else E=HH.map((h,k)=>[(B.x+(k?w:-w)+h[0])/2+(k?8:-8),(B.y+h[1])/2+14]);
   [13,14].forEach((j,k)=>set(j,...E[k]));[15,16].forEach((j,k)=>set(j,...HH[k]));[19,20].forEach((j,k)=>set(j,...HH[k]));poses.push(P);B.x=keep[0];B.y=keep[1]});
  onPoses({poses,t,ms:12,mode:'BOT'})},33);
 page=placeOf(GAMES.find(q=>q.id===id));hub()},[id,+lv,+np,+skill,+(process.env.MISS||0)]);
await p.waitForTimeout(900);
if(shots)await p.screenshot({path:`${O}/${id}-hub.png`});
// choose by holding a hand over tiles, exactly as a player would
await p.evaluate(id=>{window.goal=t=>state==='hub'?t.game&&t.game.id===id:false},id);await p.waitForFunction(()=>state==='join',null,{timeout:9000});
await p.evaluate(()=>{window.goal=null});await p.waitForTimeout(700);if(shots)await p.screenshot({path:`${O}/${id}-join.png`});
await p.waitForFunction(()=>state==='play',null,{timeout:12000});
const T=[];for(let i=0;i<4&&shots;i++){await p.waitForTimeout(i?6000:9700);await p.screenshot({path:`${O}/${id}-play${i}.png`})}
await p.evaluate(()=>{window.fr=0;const f=()=>{fr++;requestAnimationFrame(f)};f();window.f0=now()});
await p.waitForFunction(()=>state==='over',null,{timeout:110000});const rate=await p.evaluate(()=>Math.round(fr/(now()-f0)*1000));await p.waitForTimeout(2900);if(shots)await p.screenshot({path:`${O}/${id}-over.png`});
console.log(id,'level',lv,'players',np,'skill',skill,'->',JSON.stringify(await p.evaluate(()=>({scores:players.map(p=>p.score),sum:players.map(p=>game.summary(p)),stars:result.stars,swMeasured:Math.round(reach(players[0]).sw)}))),'draw fps',rate);await b.close()})().catch(e=>{console.log(id,'FAIL',e.message.split('\n')[0]);process.exit(1)});
