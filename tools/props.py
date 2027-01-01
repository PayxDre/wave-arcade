# The things players touch in the flat games, photographed one by one on a clear background. python3 tools/props.py [names] -> src/props/<name>.webp
# One Blender unit is 100 units in the game, and every picture is centered on the middle of the object
import sys,time; from setkit import *; from PIL import Image
OUT=R/'src/props'; P={}
RAD=dict(melon=98,orange=78,lime=68,plum=66,apple=76,kiwi=66,gold=74,bomb=72)
def prop(half,name=None):
    def w(f): P[name or f.__name__]=(half,f); return f
    return w
def rgb(h): return np.array(lin(h)[:3])
def painted(V,F,C,rough=.4,clear=0.,sss=0.,bump=None,loc=(0,0,0),rot=(0,0,0)): # a shape with a color at every point
    me=mesh(V,F); a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[np.clip(C,0,1),np.ones(len(C))].astype(np.float32).ravel()); m=bpy.data.materials.new('v'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; I=n['Principled BSDF'].inputs; x=n.new('ShaderNodeVertexColor'); x.layer_name='c'; l.new(x.outputs[0],I['Base Color']); I['Roughness'].default_value=rough; I['Coat Weight'].default_value=clear; I['Coat Roughness'].default_value=.12; I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.15,.06,.03)
    if bump: t=n.new('ShaderNodeTexNoise' if bump[0]=='noise' else 'ShaderNodeTexVoronoi'); g=n.new('ShaderNodeTexCoord'); l.new(g.outputs['Object'],t.inputs['Vector']); t.inputs['Scale'].default_value=bump[1]; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump[2]; b.inputs['Distance'].default_value=.03; l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],I['Normal'])
    return obj(me,m,loc,rot)
def globe(r,shape,color,n=180,**k): # shape(direction) -> distance, color(direction) -> color
    t=np.linspace(0,pi,n//2+1); p=np.linspace(0,2*pi,n,endpoint=False); T,Q=np.meshgrid(t,p,indexing='ij'); D=np.stack([np.sin(T)*np.cos(Q),np.sin(T)*np.sin(Q),np.cos(T)],-1).reshape(-1,3); m=n//2+1
    return painted(D*shape(D)[:,None]*r,[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(m-1) for j in range(n)],color(D),**k)
def wob(D,f=3.,s=0): return (np.sin(D[:,0]*f+s)+np.sin(D[:,1]*f*1.3+s*2+D[:,2]*f)+np.sin(D[:,2]*f*1.7+D[:,0]*f*.8+s*3))/3
def mix(a,b,k): return a+(b-a)*np.clip(k,0,1)[:,None]
def stalk(z,lean=.14,h=.3,leaf=True,s=1.):
    bk=mat('#6b4423','bark',.3,.8); tube([(0,-.05,z-.08),(.02,-.06,z+h*.5),(lean,-.08,z+h)],.042*s,bk)
    if leaf:
        V=[];F=[];n=14
        for i in range(n+1): u=i/n; q=.13*math.sin(u*pi)**.8; c=Vector((.04+.42*u,-.14-.03*u,z+h*.35+.16*math.sin(u*2.3))); V+=[tuple(c+Vector((-.04,-.05*abs(q)*4,q))),tuple(c+Vector((0,.03,0))),tuple(c+Vector((.04,-.05*abs(q)*4,-q)))]
        for i in range(n): a=i*3; F+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
        obj(mesh(V,F),mat('#4fb53a',rough=.35,sss=.2,clear=.3))
def slab(r,f,rough=.25,clear=.9,bump=('noise',16,.25)): # a cut face: f(radius 0 to 1, angle) -> color, height
    a,b=110,360; V=[];q=np.linspace(0,1,a); t=np.linspace(0,2*pi,b,endpoint=False); Rr,T=np.meshgrid(q,t,indexing='ij'); C,h=f(Rr.ravel(),T.ravel()); V=np.stack([(Rr*np.cos(T)).ravel()*r,-h*r,(Rr*np.sin(T)).ravel()*r],-1); painted(V,[(i*b+j,i*b+(j+1)%b,(i+1)*b+(j+1)%b,(i+1)*b+j) for i in range(a-1) for j in range(b)],C,rough,clear,.25,bump)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
@prop(RAD['melon']+52)
def melon():
    def c(D): a=np.arctan2(D[:,1],D[:,0]); w=.35*np.sin(D[:,2]*9+np.round(a*3.5/pi*2)*2)+.22*np.sin(D[:,2]*23+a*3); k=np.cos(a*9+w*2.2)+.35*wob(D,14); return mix(mix(rgb('#a8dc5a'),rgb('#5fb53c'),ss(-.9,.1,k)),rgb('#0f5524'),ss(.05,.5,k))
    globe(.98,lambda D:1+.008*wob(D,5),c,260,rough=.28,clear=.5); tube([(0,-.02,.95),(.03,-.05,1.05),(.12,-.06,1.12)],.035,mat('#7a8a3a',rough=.8))
def citrus(k,a,b):
    globe(RAD[k]/100,lambda D:1+.01*wob(D,4)-.07*np.exp(-((1-D[:,2])/.02)),lambda D:mix(rgb(a),rgb(b),.5+.5*wob(D,3,1))*(1-.25*np.exp(-((1-D[:,2])/.03)))[:,None],rough=.34,clear=.45,sss=.12,bump=('cells',30,.5))
@prop(RAD['orange']+52)
def orange(): citrus('orange','#ff8a12','#ff6a00'); stalk(.72,.12,.17)
@prop(RAD['lime']+52)
def lime(): citrus('lime','#8ed43a','#58ad1c'); cyl(0,0,.66,.06,.06,mat('#c8b878',rough=.8))
@prop(RAD['plum']+52)
def plum(): globe(.66,lambda D:1-.07*np.exp(-(np.abs(D[:,0]+.12)/.05))*(D[:,1]<0)-.12*np.exp(-((1-D[:,2])/.03)),lambda D:mix(mix(rgb('#5a1fa8'),rgb('#a03ad0'),.5+.6*wob(D,2.5,2)),rgb('#b9a0ee'),.22*ss(-.1,.8,wob(D,4,3))),rough=.3,clear=.4,sss=.1); stalk(.56,.12,.26)
@prop(RAD['apple']+52)
def apple():
    def s(D): z=D[:,2]; return (1+.05*np.sqrt(np.clip(1-z*z,0,1))-.30*np.exp(-((1-z)/.05))-.16*np.exp(-((1+z)/.05)))*(1+.02*np.cos(np.arctan2(D[:,1],D[:,0])*5)*np.clip(-z,0,1))
    def c(D): a=np.arctan2(D[:,1],D[:,0]); k=.5+.5*np.sin(a*26+np.sin(a*7)*3)*np.sin(D[:,2]*4+a); b=mix(rgb('#d8101f'),rgb('#ff4a3a'),.55*k); return mix(b,rgb('#f2d24a'),.95*np.exp(-((1-D[:,2])/.07))+.25*ss(.5,1,wob(D,2,1)))
    globe(.74,s,c,rough=.2,clear=.8); stalk(.5,.1,.4)
@prop(RAD['kiwi']+52)
def kiwi():
    globe(.66,lambda D:1-.06*np.abs(D[:,2])+.012*wob(D,9),lambda D:mix(rgb('#8f6232'),rgb('#6a4320'),.5+.6*wob(D,5,1)),rough=.95,bump=('noise',34,.9)); r=np.random.default_rng(1); h=mat('#b98a52',rough=.9); V=[];F=[]
    for i in range(5200): d=r.normal(size=3); d/=np.linalg.norm(d); d[1]=-abs(d[1]); t=np.cross(d,r.normal(size=3)); t/=np.linalg.norm(t); p=d*.645*(1-.06*abs(d[2])); k=len(V); V+=[p-t*.004,p+t*.004,p+d*.045+r.normal(size=3)*.014]; F.append((k,k+1,k+2))
    obj(mesh(V,F),h,smooth=False); ball(0,0,.61,.06,mat('#4a2f16',rough=.9),(1,1,.5))
def starshape(s,col,emit=.12,rim='#ffb400'):
    n=240; ang=np.linspace(0,2*pi,n,endpoint=False); k=np.abs(((ang/(2*pi)*5)%1)*2-1); rr=s*(.60+.40*k**1.25); V=[];F=[]; L=[(0,.30),(.35,.27),(.62,.20),(.84,.11),(.96,.04),(1.0,0)]
    for q,h in L: V+=[(math.sin(a)*rr[i]*q,-h*s*(1-.0*k[i]),math.cos(a)*rr[i]*q) for i,a in enumerate(ang)]
    for j in range(len(L)-1): F+=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for i in range(n)]
    obj(mesh(V,F),mat(col,rough=.16,metal=.35,clear=1,emit=emit)); tube([(math.sin(a)*rr[i],0,math.cos(a)*rr[i]) for i,a in enumerate(ang)][::3],.055,mat(rim,rough=.18,metal=.8),True,2)
@prop(RAD['gold']+52)
def gold(): starshape(.80,'#ffcf1f',.18); [ball(s*.17,-.27,.08,.055,mat('#3a2410',rough=.15,clear=1),(1,.5,1.35)) for s in (-1,1)]; tube([(-.12,-.285,-.08),(0,-.30,-.13),(.12,-.285,-.08)],.02,mat('#3a2410',rough=.3))
@prop(RAD['bomb']+52)
def bomb():
    globe(.72,lambda D:1+0*D[:,0],lambda D:np.tile(rgb('#1c1b2a'),(len(D),1)),rough=.28,clear=.6,bump=('noise',9,.12)); cyl(0,0,.74,.18,.16,mat('#6a6880',rough=.3,metal=.9),bevel=.03); ro=mat('#d8b27a','cloth',.06,.9); tube([(0,0,.8),(.03,-.02,.98),(.17,-.04,1.07),(.3,-.04,1.02)],.035,ro); rd=mat('#ff2f45',rough=.3,clear=.6,emit=.25)
    for s in (-1,1): tube([(s*t*.27,-math.sqrt(max(0,.745**2-2*(t*.27)**2)),t*.27) for t in np.linspace(-1,1,9)],.07,rd)
    for i in range(9): a=i*.7; ball(.33+math.cos(a)*.07*(i%3),-.05,1.03+math.sin(a)*.07*(i%3),.035,mat(['#ffe45c','#ff9a1f','#ffffff'][i%3],emit=6),seg=10)
@prop(RAD['melon']+20)
def melonIn():
    r=np.random.default_rng(3); seeds=[(.36+.04*r.random(),(i+.2*r.random())*2*pi/7) for i in range(7)]+[(.62+.05*r.random(),(i+.5+.2*r.random())*2*pi/12) for i in range(12)]
    def f(q,t): C=mix(mix(mix(np.tile(rgb('#ff6a76'),(len(q),1)),rgb('#f4203f'),ss(.0,.5,q)),rgb('#f9f5d8'),ss(.80,.86,q)),rgb('#2f8f3c'),ss(.92,.95,q)); C*=(1+.07*np.sin(q*70+np.sin(t*11)*3)*np.sin(t*37))[:,None]; return C,.02*(1-q)+.006*np.sin(t*19+q*30)*(q<.8)
    slab(.98,f)
    for q,t in seeds: ball(math.cos(t)*q*.98,-.03,math.sin(t)*q*.98,.055,mat('#22090c',rough=.12,clear=1),(.55,.45,1),(0,pi/2-t,0),seg=16)
def segs(r,skin,pith,fl,fl2,n=10):
    def f(q,t): u=((t*n/(2*pi))%1)-.5; e=np.abs(u)*2*q; m=ss(.93*q-.06,.86*q-.10,e)*ss(.05,.14,q)*ss(.84,.79,q); ves=.5+.5*np.sin(q*38+np.sin(u*26)*2.2)*np.sin(u*42); C=mix(mix(np.tile(rgb(pith),(len(q),1)),mix(rgb(fl),rgb(fl2),ves),m),rgb(skin),ss(.91,.95,q)); return C,.05*m+.012*ves*m
    slab(r,f,.16,1,('cells',26,.2))
@prop(RAD['orange']+20)
def orangeIn(): segs(.78,'#ff7a00','#fff0cf','#ff9a12','#ffb640')
@prop(RAD['lime']+20)
def limeIn(): segs(.68,'#5fb31a','#f0fbd8','#a6e03c','#c9f070')
@prop(RAD['plum']+20)
def plumIn():
    slab(.66,lambda q,t:(mix(mix(np.tile(rgb('#ffb52e'),(len(q),1)),rgb('#ffd768'),ss(.3,.8,q+.05*np.sin(t*22))),rgb('#6a1fb0'),ss(.90,.95,q)),.03*(1-q)+.01*np.sin(t*30)*q)); ball(0,-.03,0,.24,mat('#8a4a1e','bark',.25,.5,clear=.5),(.72,.5,1.1))
@prop(RAD['apple']+20)
def appleIn():
    slab(.76,lambda q,t:(mix(mix(mix(np.tile(rgb('#f4e2a0'),(len(q),1)),rgb('#fffbea'),ss(.28,.4,q+.06*np.cos(t*5))),rgb('#fff2b8'),ss(.7,.9,q)),rgb('#dd1526'),ss(.93,.965,q)),.02*(1-q)-.05*np.exp(-((q-.2)/.08)**2)*(.5+.5*np.cos(t*5))),.3,.6)
    for i in range(5): t=i*2*pi/5; ball(math.cos(t)*.155,-.02,math.sin(t)*.155,.06,mat('#4a2410',rough=.15,clear=1),(.5,.5,1),(0,pi/2-t,0),seg=16)
@prop(RAD['kiwi']+20)
def kiwiIn():
    slab(.66,lambda q,t:(mix(mix(mix(np.tile(rgb('#f2f7cf'),(len(q),1)),rgb('#5fbf22'),ss(.20,.36,q+.03*np.sin(t*20))),rgb('#a8e052'),ss(.5,.9,q)*(.6+.4*np.sin(t*34))),rgb('#7a5228'),ss(.93,.96,q)),.02*(1-q)),.18,1); r=random.Random(5)
    for i in range(38): t=(i+r.uniform(-.25,.25))*2*pi/38; q=r.uniform(.25,.37); ball(math.cos(t)*q,-.02,math.sin(t)*q,.022,mat('#120c08',rough=.1,clear=1),(.6,.7,1.3),(0,pi/2-t,0),seg=10)
@prop(RAD['gold']+20)
def goldIn(): starshape(.80,'#ffe768',.15); [ball(math.sin(i*2*pi/5)*.2,-.22,math.cos(i*2*pi/5)*.2,.05,mat('#c97a10',rough=.2,clear=1),(.6,.5,1.3),(0,i*2*pi/5,0),seg=14) for i in range(5)]
def football(gold=False):
    g=(1+5**.5)/2; I=np.array([p for a in (-1,1) for b in (-g,g) for p in ((0,a,b),(a,b,0),(b,0,a))],float); I/=np.linalg.norm(I[0]); A=Matrix.Rotation(.42,3,'X')@Matrix.Rotation(.3,3,'Z'); I=I@np.array(A).T; near=[[j for j in range(12) if 0<np.linalg.norm(I[i]-I[j])<1.2] for i in range(12)]
    def field(D): # how far inside a dark panel, and how near a seam
        w=np.argmax(D@I.T,1); ins=np.full(len(D),9.); seam=np.full(len(D),9.)
        for i in range(12):
            m=w==i; v=I[i]; N=sorted(near[i],key=lambda j:math.atan2(np.dot(np.cross(v,I[near[i][0]]),I[j]),np.dot(I[near[i][0]],I[j])-np.dot(v,I[j])*np.dot(v,I[near[i][0]]))); q=[(2*v+I[j])/np.linalg.norm(2*v+I[j]) for j in N]
            for a,b in zip(q,q[1:]+q[:1]): c=np.cross(a,b); c/=np.linalg.norm(c); c=c if c@v>0 else -c; ins[m]=np.minimum(ins[m],D[m]@c)
            for j in N: c=np.cross(v,I[j]); c/=np.linalg.norm(c); ok=(D[m]@I[j]>.2); seam[m]=np.minimum(seam[m],np.where(ok,np.abs(D[m]@c),9))
        return ins,np.where(ins>0,ins,np.minimum(-ins,seam))
    wh,bl=('#ffe27a','#c98a00') if gold else ('#ffffff','#1d1b2b')
    globe(1,lambda D:1-.022*np.exp(-(field(D)[1]/.018)**2),lambda D:(lambda q:mix(mix(np.tile(rgb(wh),(len(D),1)),rgb(bl),ss(-.004,.004,q[0])),rgb('#8a8898' if not gold else '#9a6a00'),.7*np.exp(-(q[1]/.010)**2)*(q[0]<=0)))(field(D)),420,rough=.3,clear=.5,bump=('cells',46,.18))
prop(106,'ball')(lambda:football()); prop(106,'ballGold')(lambda:football(True))
def cup(col,full):
    o=mat(col,rough=.22,clear=.5,sss=.05); w=mat('#ffffff',rough=.3,clear=.4); n=96; prof=[(.34,-.60),(.355,-.585),(.37,-.38),(.384,-.375),(.39,-.20),(.402,-.195),(.408,-.02),(.42,-.015),(.455,.50),(.462,.575)]; V=[];F=[]
    for r,z in prof: V+=[(r*math.cos(i*2*pi/n),r*math.sin(i*2*pi/n),z) for i in range(n)]
    for r,z in ((.452,.575),(.44,.45),(.36,-.5),(0.01,-.5)): V+=[(r*math.cos(i*2*pi/n),r*math.sin(i*2*pi/n),z) for i in range(n)]
    k=len(V)//n; me=mesh(V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)]); me.materials.append(o); me.materials.append(w)
    for f in me.polygons: f.material_index=1 if f.index//n>=len(prof) else 0
    ob=obj(me,None); ringo(0,0,.58,.462,.026,w,(0,0,0))
    if full: cyl(0,0,.44,.435,.02,mat('#ffb02a',rough=.06,clear=1,emit=.15),v=64); r=random.Random(2); [ball(r.uniform(-.3,.3),r.uniform(-.3,.3),.455,r.uniform(.015,.04),mat('#fff2cf',rough=.2,clear=1),(1,1,.5),seg=10) for _ in range(40)]
for nm,c in (('Red','#dd2233'),('Gold','#e8b030')): prop(78,'cup'+nm)(lambda c=c:cup(c,0)); prop(78,'cup'+nm+'Full')(lambda c=c:cup(c,1))
@prop(108)
def cookie():
    globe(1,lambda D:1/np.maximum(np.abs(D[:,1])/.22,np.sqrt(D[:,0]**2+D[:,2]**2))**.96*(1+.012*wob(D,7)),lambda D:mix(rgb('#d99a52'),rgb('#b87434'),.5+.5*wob(D,6,2)+.4*(np.sqrt(D[:,0]**2+D[:,2]**2)>.985)),300,rough=.85,bump=('noise',9,.9)); r=random.Random(4)
    for a,b in ((-.4,-.3),(.35,-.45),(.05,.05),(-.45,.35),(.45,.3),(0,.6),(.72,-.05),(-.72,-.02),(-.02,-.68)): ball(a,-.235,-b,.125*r.uniform(.85,1.15),mat('#3f1d10',rough=.22,clear=.6),(1,.55,r.uniform(.8,1)),(0,r.random()*3,0),seg=18)
def furry(r,a,b,n=30000,L=.13,keep=None): # a ball of real fur
    g=np.random.default_rng(2); V=[];F=[];C=[]; ca,cb=rgb(a),rgb(b)
    for i in range(n):
        d=g.normal(size=3); d/=np.linalg.norm(d); d[1]=-abs(d[1]) if g.random()<.8 else d[1]
        if keep and not keep(d): continue
        t=np.cross(d,g.normal(size=3)); t/=np.linalg.norm(t); droop=np.array([0,0,-.45])+g.normal(size=3)*.22+.25*np.array([math.sin(d[0]*9+d[2]*5),0,math.cos(d[2]*8)]); p=d*r; l=L*g.uniform(.7,1.3); m=p+d*l*.6+droop*l*.25; e=p+d*l+droop*l*.8; k=len(V); w=.011; V+=[p-t*w,p+t*w,m+t*w*.7,m-t*w*.7,e]; F+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]; c=ca+(cb-ca)*g.random(); C+=[c*.55,c*.55,c,c,c*1.35]
    painted(V,F,np.array(C),.7,sss=.1); ball(0,0,0,r*.99,mat(a,rough=.9))
@prop(132)
def munch():
    furry(.80,'#6a45f0','#9a7cff',34000,.17); hn=mat('#ffc91f',rough=.25,clear=.6)
    for s in (-1,1):
        P=[(s*(.36+.20*u+.05*u*u),-.1,.66+.55*u) for u in np.linspace(0,1,9)]
        for i in range(8): a,b=Vector(P[i]),Vector(P[i+1]); cyl(*((a+b)/2),.135*(1-i/8.2),(b-a).length*1.2,hn if i%2==0 else mat('#ff9f1f',rough=.25,clear=.6),rot=(b-a).to_track_quat('Z','Y').to_euler(),r2=.135*(1-(i+1)/8.2),v=24)
        ball(s*.27,-.80,.24,.245,mat('#ffffff',rough=.08,clear=1),seg=40)
@prop(150)
def kicker():
    ball(0,0,0,1,mat('#e8283c','leather',.5,.35,clear=.5,bump=.5),seg=56); ringo(0,-.72,-.12,.66,.11,mat('#ffc92e',rough=.25,clear=.5)); cyl(0,-.60,-.12,.64,.3,mat('#160a1c',rough=.7),rot=(pi/2,0,0)); box(0,.2,-.95,2.3,1.1,.42,mat('#3a3f5c','metal',1,.35,.8),.1); [cyl(s*.85,-.45,-1.0,.2,.16,mat('#1c1c28',rough=.6),rot=(pi/2,0,0)) for s in (-1,1)]
    for s in (-1,1): ball(s*.36,-.62,.72,.25,mat('#ffffff',rough=.08,clear=1),seg=36); ball(s*.35,-.83,.73,.11,mat('#14101c',rough=.05,clear=1),seg=24)
def photo(k):
    half,f=P[k]; start(); sky([(0,'#dfe6ff'),(1,'#ffffff')],.55); f(); s=bpy.context.scene
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=half/50; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); up=.38 if k.startswith('cup') else 0; o.location=(0,-8*math.cos(up),8*math.sin(up)); o.rotation_euler=(pi/2-up,0,0); s.camera=o
    light('AREA',-3,-5,4.5,330,'#fff6e8',2.5,at=(0,0,0)); light('AREA',4,-4,1,90,'#dfe8ff',4,at=(0,0,0)); light('AREA',1,2.5,4,260,'#ffffff',2,at=(0,0,0)); s.render.film_transparent=True
    s.render.engine='CYCLES'; c=s.cycles; c.samples=110; c.use_denoising=True; c.max_bounces=6; s.view_settings.view_transform='Khronos PBR Neutral'; s.render.resolution_x=s.render.resolution_y=int(half*4); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=f'/tmp/prop-{k}.png'; bpy.ops.render.render(write_still=True); Image.open(f'/tmp/prop-{k}.png').save(OUT/f'{k}.webp',quality=90,method=6)
if __name__=='__main__':
    for k in sys.argv[1:] or list(P): t=time.time(); photo(k); print('DONE',k,round(time.time()-t,1),flush=True)
