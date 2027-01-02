# The ships and creatures of Star Guardian, and the view of space behind them. python3 tools/space.py [names | view] -> src/props/sp-<name><n>.webp, src/sets/space.jpg
# Each ship faces the player and is photographed three times: banking left, straight on, banking right
import sys,time; from props import *; from PIL import Image
S={}
def ship(half,px=360,yaws=(-.5,0,.5)):
    def w(f): S[f.__name__]=(half,px,yaws,f); return f
    return w
def steel(c='#8d97ad',r=.34,size=.7): return mat(c,'metal',size,r,.35,bump=.35,clear=.5)
def glow(c,e=9): return mat(c,emit=1.1+e*.16)
def wing(s,root,tip,c0,c1,th,m,sweep=.3): # root and tip: (x, z); c0, c1: how deep it is front to back
    (x0,z0),(x1,z1)=root,tip; V=[]
    for (x,z,c,t,dy) in ((x0,z0,c0,th,0),(x1,z1,c1,th*.35,sweep)): V+=[(s*x,dy-c/2,z),(s*x,dy-c*.1,z+t),(s*x,dy+c/2,z),(s*x,dy-c*.1,z-t)]
    F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(0,3,2,1),(4,5,6,7)]; return obj(mesh(V,F),m,smooth=False)
def pipe(a,b,r,m,r2=None,v=28): a,b=Vector(a),Vector(b); d=b-a; c=(a+b)/2; return cyl(*c,r,d.length,m,rot=d.to_track_quat('Z','Y').to_euler(),r2=r2,v=v)
@ship(150)
def scout(): # a watchful eye between two bent wings
    h=steel(); d=steel('#4a5270',.4); o=mat('#ff7a1a','metal',.8,.35,.5); ball(0,.1,0,.52,h,(1,1,.92)); ringo(0,-.30,0,.37,.085,d); ball(0,-.24,0,.33,mat('#14060a',rough=.05,clear=1)); ball(0,-.42,0,.17,glow('#ff2a1a',14)); ball(-.08,-.56,.09,.035,glow('#ffffff',20)); cyl(0,.05,.5,.16,.12,d); box(0,.05,.60,.05,.3,.2,o)
    for s in (-1,1):
        wing(s,(.42,.02),(1.0,.30),.62,.5,.10,h,.1); wing(s,(.96,.34),(1.34,-.50),.5,.2,.085,d,-.15); wing(s,(.98,.36),(1.2,.02),.53,.42,.05,o,-.03); pipe((s*.98,-.35,.28),(s*.98,.45,.28),.085,d); ball(s*.98,-.38,.28,.065,glow('#ff5a2a',16)); ball(s*.98,.46,.28,.08,glow('#57d4ff',12)); box(s*.66,-.24,.14,.2,.1,.04,o,rot=(0,-s*.45,0))
        for i in range(3): box(s*(.58+i*.11),-.05,.17+i*.05,.03,.34,.012,d,rot=(0,-s*.45,0))
@ship(132)
def dart(): # a needle-nosed racer
    h=steel('#c9d0e0',.25); r=mat('#e01f3c','metal',.7,.25,.4,clear=.8); d=steel('#485068',.4); ball(0,0,0,.24,h,(1,3.2,.85)); ball(0,-.35,.13,.14,mat('#0a1a2c',rough=.03,clear=1),(1,2.3,.8)); ball(0,-.80,0,.05,glow('#ffe06a',18))
    for s in (-1,1):
        wing(s,(.16,.0),(1.22,-.32),.95,.16,.06,r,.55); wing(s,(.14,.06),(.62,.56),.5,.14,.045,h,.5); pipe((s*.34,-.15,-.05),(s*.34,.75,-.05),.13,d,.15); pipe((s*.34,-.2,-.05),(s*.34,-.14,-.05),.10,glow('#ff8a2a',5)); ball(s*.34,.78,-.05,.12,glow('#7ae0ff',14)); pipe((s*.86,-.3,-.22),(s*.86,.35,-.22),.028,d); ball(s*.86,-.31,-.22,.03,glow('#ff4a3a',18)); box(s*.72,.18,-.15,.3,.06,.02,mat('#ffffff',emit=.6),rot=(0,s*.29,0))
@ship(175,420)
def gunship(): # heavy plates and two big cannons
    h=steel('#6d6490',.42,.9); d=steel('#45406a',.45); g=mat('#a13dff','metal',1,.35,.6); box(0,.15,0,1.05,1.0,.62,h,.16); box(0,-.1,.38,.7,.7,.28,g,.1); box(0,-.36,.12,.62,.12,.16,mat('#0b0614',rough=.06,clear=1),.05)
    for i in range(5): ball((i-2)*.115,-.43,.12,.032,glow('#ff3df0',18))
    for s in (-1,1):
        box(s*.78,.1,-.02,.5,.9,.5,d,.12); box(s*.80,-.02,.24,.42,.7,.1,g,.04); pipe((s*.84,-.25,-.06),(s*.84,-.98,-.06),.15,h,.12); pipe((s*.84,-.94,-.06),(s*.84,-1.04,-.06),.15,d); ball(s*.84,-.98,-.06,.085,glow('#ff5af4',14)); wing(s,(1.0,.05),(1.55,.55),.7,.3,.1,h,.2); wing(s,(1.0,-.1),(1.5,-.5),.7,.25,.09,d,.2); ball(s*1.55,.17,.56,.05,glow('#ffb03a',16))
        for k in range(4): cyl(s*.84,-.36-k*.14,-.06,.165,.045,d,rot=(pi/2,0,0))
    for x,z in ((-.3,-.34),(.3,-.34),(0,-.36)): cyl(x,-.1,z,.12,.14,d); ball(x,-.1,z-.07,.085,glow('#7a5cff',8))
@ship(150,360,(0,1.3,2.7))
def rock(): # a cracked asteroid, still hot inside
    g=np.random.default_rng(5); P=g.normal(size=(26,3)); P/=np.linalg.norm(P,axis=1)[:,None]; A=g.uniform(.05,.17,26); W=g.uniform(.25,.5,26)
    def sh(D):
        d=np.ones(len(D))*1.02+.07*wob(D,4)+.035*wob(D,9,2)
        for p,a,w in zip(P,A,W): q=np.arccos(np.clip(D@p,-1,1))/w; d-=a*np.exp(-(q*1.5)**2)-a*.45*np.exp(-((q-1.05)/.22)**2)
        return d
    def crack(D): return np.abs(wob(D+.18*np.stack([wob(D,7,1),wob(D,8,2),wob(D,6,3)],-1),5.5,4))
    o=globe(1.0,sh,lambda D:mix(mix(rgb('#8a7466'),rgb('#54433c'),.5+.6*wob(D,6,2)),rgb('#1a0d08'),ss(.13,.03,crack(D))),300,rough=.92,bump=('noise',16,.9)); globe(1.0,lambda D:sh(D)*(1-.05*ss(.02,.06,crack(D)))+.008*ss(.05,.0,crack(D)),lambda D:np.tile(rgb('#ff5a10'),(len(D),1)),300).data.materials[0]=glow('#ff6a14',7)
@ship(150)
def jelly(): # a drifting see-through creature full of light
    m=bpy.data.materials.new('j'); m.use_nodes=True; I=m.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value=lin('#ff6fe0'); I['Transmission Weight'].default_value=.55; I['Roughness'].default_value=.12; I['IOR'].default_value=1.2; I['Coat Weight'].default_value=1; I['Emission Color'].default_value=lin('#d02bff'); I['Emission Strength'].default_value=.55
    t=np.linspace(0,pi*.56,26); n=72; V=[];F=[]
    for a in t: V+=[(math.sin(a)*.86*(1+.05*math.cos(q*2*pi/n*8)*(a/2)**3),math.cos(q*2*pi/n)*0+math.sin(q*2*pi/n)*math.sin(a)*.86,0) if 0 else (math.sin(a)*.86*math.cos(q*2*pi/n)*(1+.05*math.cos(q*2*pi/n*8)*(a/1.7)**4),math.sin(a)*.86*math.sin(q*2*pi/n)*(1+.05*math.cos(q*2*pi/n*8)*(a/1.7)**4),.16+math.cos(a)*.78) for q in range(n)]
    for i in range(len(t)-1): F+=[(i*n+q,i*n+(q+1)%n,(i+1)*n+(q+1)%n,(i+1)*n+q) for q in range(n)]
    obj(mesh(V,F),m); ball(0,0,.34,.36,mat('#ffb3f4',emit=2.2),(1,1,.8)); [ball(s*.2,-.72,.40,.105,mat('#12041c',rough=.04,clear=1),(1,.6,1.25)) for s in (-1,1)]; [ball(s*.2-.03,-.79,.45,.03,glow('#ffffff',12)) for s in (-1,1)]
    for q in range(8): a=q*2*pi/8; ball(math.cos(a)*.78,math.sin(a)*.78,.12,.05,glow('#7af7ff',9))
    for q in range(11):
        a=q*2*pi/11; r=.58 if q%2 else .36; L=1.05+.25*math.sin(q*2.3); tube([(math.cos(a)*r+math.sin(u*5+q)*.09*u,math.sin(a)*r+math.cos(u*4+q)*.09*u,.12-u*L) for u in np.linspace(0,1,6)],.042 if q%2 else .065,mat('#ff8af0',rough=.2,sss=.3,emit=.7)); ball(math.cos(a)*r+math.sin(5+q)*.09,math.sin(a)*r+math.cos(4+q)*.09,.12-L,.06,glow('#7af7ff',9))
@ship(130,320,(0,.35,.7))
def mine(): # spikes around a burning core. Shoot it near the others!
    d=steel('#5a6178',.45); ball(0,0,0,.52,d,seg=48); r=glow('#ff2f1a',13)
    for a in ((0,0,0),(pi/2,0,0),(pi/2,0,pi/2)): ringo(0,0,0,.522,.035,r,a)
    for p in [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]+[(x,y,z) for x in(-.58,.58) for y in(-.58,.58) for z in(-.58,.58)]: v=Vector(p).normalized(); pipe(v*.46,v*.66,.13,steel('#6a7186',.3)); pipe(v*.64,v*1.06,.085,steel('#a7afc4',.25),.008)
    ball(0,-.50,0,.15,glow('#ffb02a',16))
@ship(130,320)
def gift(): # a golden supply pod with a star on it
    g=mat('#ffb60a',rough=.2,metal=.25,clear=1,emit=.22); w=mat('#f4f8ff',rough=.2,clear=1); ball(0,0,0,.66,g,(1,1,1),seg=56); ringo(0,0,0,.665,.07,w,(0,0,0)); ringo(0,0,0,.66,.05,w,(0,pi/2,0)); V=[(math.sin(i*pi/5)*(.34 if i%2==0 else .15),-.70,math.cos(i*pi/5)*(.34 if i%2==0 else .15)) for i in range(10)]; obj(mesh(V+[(0,-.80,0)],[(i,(i+1)%10,10) for i in range(10)]),glow('#8ff4ff',6),smooth=False)
    for s in (-1,1): wing(s,(.6,.1),(1.12,.34),.4,.14,.06,w,.1); ball(s*1.12,.1,.35,.06,glow('#57d4ff',16)); pipe((s*.4,.3,-.5),(s*.5,.35,-.82),.1,steel('#4a5168'),.14); ball(s*.5,.35,-.84,.11,glow('#57d4ff',10))
@ship(260,720,(-.28,0,.28))
def mother(): # the mothership
    h=steel('#7e88a3',.36,1.1); d=steel('#4a5478',.42); n=180; prof=[(.02,.62),(.5,.58),(.8,.44),(.92,.30),(1.5,.20),(2.28,.04),(2.42,-.06),(2.3,-.16),(1.5,-.30),(.95,-.42),(.7,-.62),(.3,-.70),(.02,-.70)]; V=[];F=[]
    for r,z in prof: V+=[(r*math.cos(i*2*pi/n),r*math.sin(i*2*pi/n),z) for i in range(n)]
    for j in range(len(prof)-1): F+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    obj(mesh(V,F),h); ball(0,0,.52,.62,mat('#0c1a33',rough=.04,clear=1,emit=.02),(1,1,.72),seg=56)
    for i in range(40): a=i*2*pi/40; ball(2.36*math.cos(a),2.36*math.sin(a),-.06,.06,glow('#ff3a2a' if i%2 else '#ffb43a',14),seg=12); box(1.9*math.cos(a),1.9*math.sin(a),.135,.30,.035,.03,d,.01,(0,.16,a))
    for i in range(22): a=i*2*pi/22; ball(1.2*math.cos(a),1.2*math.sin(a),.265,.042,glow('#6fe6ff',12),seg=12); box(1.15*math.cos(a),1.15*math.sin(a),-.36,.42,.16,.1,d,.02,(0,-.2,a))
    for a in (-2.45,-.69,-1.57): x,y=1.15*math.cos(a),1.15*math.sin(a); pipe((x,y,-.2),(x*1.05,y*1.35,-.52),.17,d); pipe((x*1.05,y*1.3,-.5),(x*1.08,y*1.75,-.58),.10,h,.085); ball(x*1.08,y*1.77,-.585,.085,glow('#ff4af0',16))
    cyl(0,0,-.74,.5,.16,d,v=64); ball(0,0,-.80,.40,glow('#ff5a2a',8),(1,1,.35)); [pipe((s*.34,.1,.9),(s*.62,.15,1.34),.03,d) for s in (-1,1)]; [ball(s*.62,.15,1.36,.055,glow('#ff3a2a',18)) for s in (-1,1)]
@ship(260,720,(-.28,0,.28))
def kraken(): # a machine with one great eye and many arms
    h=steel('#3f7f86',.36,1); d=steel('#35525e',.45); o=mat('#ffb020','metal',1,.3,.7); ball(0,.2,.45,1.02,h,(1,1,1.18),seg=64); ringo(0,-.60,.38,.58,.13,o); ball(0,-.48,.38,.55,mat('#0b0510',rough=.03,clear=1),seg=48); ball(0,-.82,.38,.27,glow('#a8ff2a',9)); ball(0,-1.0,.38,.11,mat('#08120a',rough=.05,clear=1),(.5,.6,1.6)); ball(-.12,-1.05,.52,.05,glow('#ffffff',16))
    for s in (-1,1): ball(s*.62,-.52,.98,.16,d); ball(s*.62,-.64,.98,.09,glow('#ff3a2a',14)); wing(s,(.55,1.35),(1.0,2.05),.5,.12,.13,o,.2)
    for i in range(6): a=i*.5-1.25; box(math.sin(a)*.86,-.05-math.cos(a)*.42,1.42-abs(a)*.16,.1,.1,.24,o,.03,(0,a*.5,0))
    for i in range(8):
        a=(i-3.5)*.42; x0=math.sin(a)*.8; L=1.75+.25*math.cos(i*2.1); y0=.1-(i%2)*.45; P=[(x0+math.sin(a)*1.35*u+math.sin(u*6+i)*.18*u,y0-.25*u,-.45-L*u*(1-.3*u)+.35*abs(a)*u*u) for u in np.linspace(0,1,13)]
        for k in range(12): r=.19*(1-k/15); pipe(P[k],P[k+1],r,h if k%2==0 else d,r*.94,20); 
        for k in range(1,12,2): ball(P[k][0],P[k][1]-.16*(1-k/15),P[k][2],.045,glow('#a8ff2a',9),seg=10)
        e=Vector(P[-1]); [pipe(e,e+Vector((q*.13,-.06,-.22)),.05,o,.01,12) for q in (-1,1)]
def turned(yaw,pitch=0):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o is not e and o.type in('MESH','CURVE') and not o.parent: o.parent=e
    e.rotation_euler=(pitch,-yaw*.35,yaw); return e
def shot(k):
    half,px,yaws,f=S[k]
    for i,y in enumerate(yaws):
        start(); sky([(0,'#4a5688'),(.5,'#8a9ad0'),(1,'#e6eeff')],.95); f(); turned(y,.10 if k in('mother',) else .04); s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=half/50; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(0,-9,0); o.rotation_euler=(pi/2,0,0); s.camera=o
        light('AREA',-4,-5,5,1150,'#fff1dc',2,at=(0,0,0)); light('AREA',5,-1,-2.5,420,'#4f7dff',3,at=(0,0,0)); light('AREA',3.5,4,3.5,900,'#a9c4ff',2,at=(0,0,0)); light('AREA',-4,4,-1,420,'#ff7ad0',2,at=(0,0,0)); s.render.film_transparent=True
        s.render.engine='CYCLES'; c=s.cycles; c.samples=72; c.use_adaptive_sampling=True; c.use_denoising=True; c.max_bounces=6; s.view_settings.view_transform='Khronos PBR Neutral'; s.render.resolution_x=s.render.resolution_y=px; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; p=f'/tmp/sp-{k}{i}.png'; s.render.filepath=p; bpy.ops.render.render(write_still=True); Image.open(p).save(OUT/f'sp-{k}{i}.webp',quality=86,method=6)
if __name__=='__main__':
    for k in sys.argv[1:] or list(S):
        t=time.time()
        if k=='view': import spaceview; spaceview.make()
        else: shot(k)
        print('DONE',k,round(time.time()-t,1),flush=True)
