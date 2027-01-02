import gzip,base64,pathlib
R=pathlib.Path(__file__).parent; V=R/'vendor'
h=(R/'src/index.html').read_text()
GAME='\n'.join((R/'src'/f).read_text() for f in ['core.js','ui.js','sound.js','art.js','people3d.js','toys.js','world.js','moves.js','people.js','clubcast.js','me.js','letters.js','letters-data.js','names.js','setup.js','games/juice.js','games/saves.js','games/beat.js','games/shape.js','games/dance.js','games/quick.js','games/mirror.js','games/dash.js','games/ko.js','games/rally.js','games/homer.js','games/hero.js','games/sky.js','games/cookie.js','games/cook.js','games/play.js','games/memory.js','games/school.js','games/bowl.js','games/adult.js','games/party.js','games/night.js','lessons.js','lobby.js','scenes.js','sweep.js','shelf.js','town.js','main.js'])
# The characters are sculpted on a background thread, which gets its own copy of the shapes
_S=lambda f:(R/'src'/f).read_text(); _L=lambda f,k:next(l for l in _S(f).splitlines() if l.startswith(k))
SCULPT='\n'.join([_L('core.js','const TAU'),_L('core.js','const pick = '),_L('ui.js','const shades'),_L('world.js','const hash'),_S('people3d.js'),_S('toys.js'),_S('clubcast.js').split('const KID_LOOKS')[0],"self.onmessage = e => { const [k, d] = e.data; try { const g = solid(TOYS[k], d); postMessage([k, d, g.v, g.i], [g.v, g.i.buffer]); } catch (x) { postMessage([k, d, null, String(x)]); } };"])
# Posters and menu backgrounds (made by tools/art.js) in one file: a small list, then the pictures
def art():
    import json,struct
    L={};D=b'';ids=sorted(f.name[:-7] for f in (R/'src/art').glob('*-bg.jpg'))
    for i in ids:
        a=(R/f'src/art/{i}-card.webp').read_bytes(); c=(R/f'src/art/{i}-bg.jpg').read_bytes(); L[i]=[len(D),len(a),len(D)+len(a),len(c)]; D+=a+c
    for k,d,x in (('tex','src/tex','png'),('set','src/sets','jpg'),('prop','src/props','webp')):
        for f in sorted((R/d).glob('*.'+x)): b=f.read_bytes(); L[f'{k}/{f.stem}']=[len(D),len(b)]; D+=b
    h=json.dumps(L).encode(); return struct.pack('<I',len(h))+h+D
ART=art(); (R/'dist').mkdir(exist_ok=True); ARTF=R/'dist/art.bin'; ARTF.write_bytes(ART)
TRACK=(R/'src/track.js').read_text()
SCULPT_AT="'/*SCULPT*/'"; assert GAME.count(SCULPT_AT)==1; GAME0=GAME; GAME=GAME0.replace(SCULPT_AT,__import__('json').dumps(SCULPT).replace('</','<\\/'))
GAME_TV=GAME0.replace('/*STARTUP*/','')
GAME_TV+='\n'+(R/'src/link/tv.js').read_text()+'\n'+(R/'src/link/awake.js').read_text()
GAME=GAME.replace('/*STARTUP*/',TRACK+(R/'src/startup.js').read_text())
b=lambda p:base64.b64encode(gzip.compress(p.read_bytes(),9,mtime=0)).decode()
for k,p in {'BUNDLE':V/'package/vision_bundle.js','LOADER':V/'package/wasm/vision_wasm_internal.js','WASM':V/'package/wasm/vision_wasm_internal.wasm','MODEL':V/'pose_lite.task','FULL':V/'pose_full.task','PEOPLE':R/'src/people.bin','ART':ARTF}.items(): h=h.replace('@@'+k+'@@',b(p))
h=h.replace('@@FONT@@',base64.b64encode((V/'font/fredoka/files/fredoka-latin-700-normal.woff2').read_bytes()).decode())
h=h.replace('@@GAME@@',GAME).replace('@@WORKER@@',(R/'src/worker.js').read_text())
assert '@@' not in h.split('id="d-')[0]
o=R/'wave-arcade.html'; o.write_text(h); print(o,round(o.stat().st_size/1e6,1),'MB')

# ---- Phone and TV pages, served by the desktop program ----
import subprocess,sys
def fill(name,**x):
    t=(R/'src/link'/name).read_text().replace('@@FONT@@',base64.b64encode((V/'font/fredoka/files/fredoka-latin-700-normal.woff2').read_bytes()).decode())
    for k,v in x.items(): t=t.replace('@@'+k+'@@',v)
    (R/'server/web'/(name+'.gz')).write_bytes(gzip.compress(t.encode(),9,mtime=0))
P={'BUNDLE':V/'package/vision_bundle.js','LOADER':V/'package/wasm/vision_wasm_internal.js','WASM':V/'package/wasm/vision_wasm_internal.wasm','MODEL':V/'pose_lite.task','FULL':V/'pose_full.task'}
L=lambda n:(R/'src/link'/n).read_text()
Q=lambda n:(R/'src/site'/n).read_text()
fill('phone.html',WORKER=(R/'src/worker.js').read_text(),PHONE=L('phone.js').replace('/*TRACK*/',TRACK).replace('/*LINK*/',L('phone-ws.js')),CODE='',HEAD='',CONNECT='',PLAY='/play',**{k:b(p) for k,p in P.items()})
fill('setup.html')
poly=(R/'src/link/old-browsers.js').read_text()
def old(code): # TV browsers can be years old, so translate the code down to older JavaScript
    r=subprocess.run([str(V/'node_modules/.bin/esbuild'),'--target=chrome63','--loader=js','--log-level=warning'],input=code,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr)
    return r.stdout
QR=(V/'node_modules/qrcode-generator/dist/qrcode.js').read_text()
SRV="<li>Scan the code with your phone's camera.</li><li>If a privacy warning appears, choose Advanced or Show Details, then continue. It is your own computer.</li><li>Tap <b>Be the TV's camera</b> and stand the phone sideways under the TV.</li>"
GAME_TV=GAME_TV.replace(SCULPT_AT,__import__('json').dumps(old(SCULPT)).replace('</','<\\/')) # translated for old TV browsers too
fill('tv.html',QRLIB=QR,TV=old(poly+GAME_TV.replace('/*LINK*/',"const PEOPLE_URL = '/people.bin', ART_URL = '/art.bin';\n"+L('tv-ws.js'))),STEPS=SRV)
(R/'server/web/art.bin.gz').write_bytes(gzip.compress(ART,1,mtime=0)); (R/'server/web/people.bin.gz').write_bytes(gzip.compress((R/'src/people.bin').read_bytes(),9,mtime=0)); (R/'server/web/play.html.gz').write_bytes(gzip.compress(h.replace('id="d-ART">'+b(ARTF),'id="d-ART">').replace("connect-src blob: data:","connect-src 'self' blob: data:").encode(),6,mtime=0)) # the program serves the pictures separately, so this page opens sooner

# ---- Website: static files for any free host ----
import hashlib,shutil,re
D=R/'docs'; shutil.rmtree(D,ignore_errors=True); (D/'engine').mkdir(parents=True)
N={'BUNDLE':'vision.js','LOADER':'vision-loader.js','WASM':'vision.wasm','MODEL':'pose-fast.bin','FULL':'pose-detailed.bin'}
for k,p in P.items(): shutil.copyfile(p,D/'engine'/N[k])
N['WASMZ']='vision-packed.bin'; N['PEOPLE']='people.bin'; N['ART']='art.bin'; (D/'engine/art.bin').write_bytes(ART); shutil.copyfile(R/'src/people.bin',D/'engine/people.bin'); (D/'engine'/N['WASMZ']).write_bytes(gzip.compress(P['WASM'].read_bytes(),9,mtime=0)) # a third of the size
E=hashlib.sha256(b''.join(p.read_bytes() for p in P.values())).hexdigest()[:8]
FONT=base64.b64encode((V/'font/fredoka/files/fredoka-latin-700-normal.woff2').read_bytes()).decode()
ASSET='<script>self.ASSETS = '+__import__('json').dumps({k:['engine/'+n+'?'+E,(D/'engine'/n).stat().st_size] for k,n in N.items()}|{'STORE':'wave-engine-'+E})+";if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});</script>"
HEAD='<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon.png"><link rel="icon" href="icon.png">'
inline=re.compile(r'<script type="text/plain" id="d-[A-Z]+">@@[A-Z]+@@</script>\s*')
def site(name,t,**x):
    for k,v in x.items(): t=t.replace('@@'+k+'@@',v)
    t=t.replace('@@FONT@@',FONT); assert not re.search('@@[A-Z]+@@',t),(name,re.findall('@@[A-Z]+@@',t)); (D/name).write_text(t)
PEER=(V/'node_modules/peerjs/dist/peerjs.min.js').read_text().replace('//# sourceMappingURL','// map')
W=(R/'src/worker.js').read_text()
CODE='<label>Letters on the TV<input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="4" placeholder="ABCD"></label>'
site('phone.html',inline.sub('',L('phone.html')),HEAD=HEAD,CODE=CODE,CONNECT=' https://0.peerjs.com wss://0.peerjs.com wss://*.workers.dev',PLAY='play.html',WORKER=W,PHONE='</script>'+ASSET+'<script src="config.js"></script><script>'+PEER+'</script><script>'+L('phone.js').replace('/*TRACK*/',TRACK).replace('/*LINK*/',Q('phone-peer.js')))
site('play.html',inline.sub('',(R/'src/index.html').read_text()).replace('connect-src blob: data:',"connect-src 'self' blob: data:").replace("img-src data: blob:","img-src 'self' data: blob:; manifest-src 'self'").replace('worker-src blob:',"worker-src 'self' blob:").replace('</title>','</title>'+HEAD),WORKER=W,GAME='</script>'+ASSET+'<script>'+GAME)
STEPS="<li>Point your phone's camera at the code.</li><li>Tap <b>Be the TV's camera</b>.</li><li>Clear some space, stand the phone sideways under the TV and step back.</li>"
site('tv.html',L('tv.html').replace('<p id="url"></p>','<p id="url"></p><p id="letters"></p>').replace('</style>','#letters{font:400 7vh/1.1 Fredoka,sans-serif;letter-spacing:.18em;margin:0;color:#6a23a0}#qr{width:38vh;height:38vh}</style>'+HEAD),STEPS=STEPS,QRLIB=QR+'</script><script src="config.js"></script><script>'+old(PEER),TV=old(poly+GAME_TV.replace('/*LINK*/',"const ART_URL = 'engine/art.bin', PEOPLE_URL = 'engine/people.bin';\n"+Q('tv-peer.js'))))
KA=lambda n:(R/'src/karaoke'/n).read_text()
site('karaoke.html',KA('karaoke.html'),VOICE=KA('voice.js'),QRLIB=QR,PEER=PEER,APP=KA('karaoke.js'))
site('index.html',Q('index.html')); shutil.copyfile(R/'src/site/config.js',D/'config.js'); shutil.copyfile(R/'src/site/icon.png',D/'icon.png'); shutil.copyfile(R/'src/site/manifest.webmanifest',D/'manifest.webmanifest'); (D/'.nojekyll').write_text(''); shutil.copytree(R/'licenses',D/'licenses')
ver=hashlib.sha256(b''.join(sorted(f.read_bytes() for f in D.glob('*.*') if f.is_file()))).hexdigest()[:8]
site('sw.js',Q('sw.js'),VERSION=ver,ENGINE=E)
shutil.copyfile(R/'src/link/awake.mp4',D/'awake.mp4'); shutil.copyfile(R/'src/link/awake.mp4',R/'server/web/awake.mp4')
print('website built in docs/',round(sum(f.stat().st_size for f in D.rglob('*') if f.is_file())/1e6,1),'MB')
