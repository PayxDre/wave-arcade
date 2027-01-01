# The places behind the flat games, built as real 3D sets and photographed once. python3 tools/sets.py [draft] [names] -> src/sets/<name>.jpg
import sys,time; from setkit import *
SET={}
def scene(f): SET[f.__name__]=f; return f
@scene
def juice(): # a sunny orchard
    sky([(0,'#eaf7ff'),(.12,'#a9defc'),(.5,'#3f9fe8')],1.0); camera(-9.6,1.5,.02,blur=5,focus=11); light('SUN',-6,-8,9,4.2,'#fff0cf',.03,at=(0,2,0))
    f=lambda x,y:.10*math.sin(x*.5+y*.3)+.018*max(0,y-1)**1.55+(.05*math.sin(x*.9+1)*max(0,y))*.3; g=mat('#4f9a3a','grass',2.2,.9); ground(-9.6,40,34,f,g)
    a=turf(mat('#6fbf3f',rough=.6,vary=.25,sss=.15),1500,1.15,.17); b=turf(mat('#8ccf4f',rough=.6,vary=.25,sss=.15),900,1.15,.12,seed=5); plant(a,-8,8,-6.8,2,f,.8); plant(b,-8,8,-6.8,2,f,.9); plant(a,-16,16,2,10,f,1.,1.3)
    L1=mat('#4fa53a',rough=.5,vary=.2,sss=.2); L2=mat('#68b83c',rough=.5,vary=.2,sss=.2); bk=mat('#7a5233','bark',.8,.9,bump=.9); red=mat('#e0202e',rough=.22,clear=.6); org=mat('#ff8a12',rough=.35,clear=.3); yel=mat('#ffc81f',rough=.3,clear=.4)
    for i,(x,y,s,l,fr) in enumerate([(-6.1,1.2,1.55,L1,red),(6.2,1.6,1.6,L2,org),(-3.4,6.5,1.35,L2,org),(3.9,7,1.3,L1,red),(-9.5,6,1.6,L1,yel),(9.8,6.5,1.7,L1,yel),(.4,12,1.4,L2,red),(-6,13,1.5,L1,org),(6.6,13.5,1.5,L2,yel),(-12,14,1.6,L2,red),(13,14,1.6,L1,red)]): tree(x,y,f(x,y),s,l,bk,fr,seed=i%4+2)
    for i in range(22): x=rnd.uniform(-30,30); tree(x,24+rnd.random()*9,f(x,26)-.3,2.0+rnd.random(),L1 if i%2 else L2,bk,None,seed=i%4+2)
    w=mat('#b98250','planks',.9,.7,bump=.8)
    for sx,fr in ((-4.7,red),(4.9,org)):
        y=-3.4; z=f(sx,y)
        for k in range(3): box(sx,y-.42,z+.13+k*.2,1.5,.05,.16,w); box(sx,y+.42,z+.13+k*.2,1.5,.05,.16,w); box(sx-.75,y,z+.13+k*.2,.05,.86,.16,w); box(sx+.75,y,z+.13+k*.2,.05,.86,.16,w)
        for i in range(44): ball(sx+rnd.uniform(-.62,.62),y+rnd.uniform(-.32,.32),z+.5+rnd.random()*.2,.125,fr,seg=20)
    pal=[mat(c,rough=.5,sss=.2) for c in ('#ffffff','#ffd23f','#ff7fb5','#b692ff')]; mid=mat('#ffc21f',rough=.7); st=mat('#4f9a45')
    for i in range(70):
        x,y=rnd.uniform(-7,7),rnd.uniform(-6.3,1.5); z=f(x,y); h=rnd.uniform(.16,.3); cyl(x,y,z+h/2,.008,h,st,v=6); p=rnd.choice(pal); ball(x,y-.02,z+h,.026,mid,seg=8)
        for k in range(6): t=k*pi/3; ball(x+math.cos(t)*.045,y,z+h+math.sin(t)*.045,.03,p,(1,.4,1),seg=8)
    c=mat('#ffffff',rough=1,emit=.35)
    for i,(x,y,z,s) in enumerate([(-9,45,20,2.6),(7,48,23,3.1),(21,46,17,2.3),(-22,47,16,2.5)]): puff(x,y,z,s,c,i+1)
@scene
def saves(): # a floodlit stadium, seen from inside the goal
    sky([(0,'#3a5fae'),(.25,'#14296b'),(.7,'#070f33')],.7); camera(-9.6,1.9,-.035,blur=6,focus=14); g=mat('#2f9a3d','grass',1.6,.85); h=mat('#3fae4a','grass',1.6,.85)
    for i in range(14): box(0,-9+i*2.6,-.05,60,2.6,.1,g if i%2 else h,0)
    a=turf(mat('#3fae45',rough=.6,vary=.15,sss=.1),2600,1.05,.06,.008); b=turf(mat('#57c456',rough=.6,vary=.15,sss=.1),2600,1.05,.06,.008)
    for i in range(6): plant(b if i%2==0 else a,-9,9,-10.3+i*2.6+.4,-10.3+(i+1)*2.6,lambda x,y:0,.88)
    w=mat('#ffffff',rough=.8); box(0,2.4,.05,60,.15,.06,w,0); ringo(0,2.4,.05,3.4,.08,w,(0,0,0)); box(0,14.6,.04,60,.16,.06,w,0)
    brd=mat('#1a2a5c',rough=.3); cs=['#ffd21f','#35c9ff','#ff8fc0','#7be04a']
    for i in range(12): s=['CLAP','CHEER','HOORAY','WAVE','JUMP','PLAY','GOAL','CLAP','CHEER','WAVE','HOORAY','JUMP'][i]; x=(i-5.5)*4.1; box(x,16.5,.62,4.0,.15,1.1,brd,.04); words(s,x,16.4,.62,.85,mat(cs[i%4],emit=1.6),.01,bevel=0)
    rs=random.Random(5); con=mat('#5b6488','plaster',2,.9); seat=mat('#2f6fd0',rough=.5)
    for r in range(13):
        y=18.2+r*1.05; z=1.2+r*.72; box(0,y,z-.4,80,1.1,.75,con,.02)
        for i in range(-40,41):
            x=i*.78+(r%2)*.35
            if rs.random()<.93: fan(x,y-.1,z,rs,s=1.08)
            else: box(x,y+.1,z+.22,.5,.12,.5,seat)
    met=mat('#a8b2c8','metal',1,.35,.9); lam=mat('#fffbe8',emit=14)
    for s in (-1,1):
        x=s*12.2; cyl(x,30,9,.28,18,met); box(x,29.6,18.6,5.4,.3,2.8,met)
        for i in range(5):
            for k in range(3): cyl(x+(i-2)*1.02,29.35,17.75+k*.86,.34,.1,lam,rot=(pi/2,0,0))
        light('SPOT',x,24,17,26000,'#f3f6ff',1.2,at=(0,0,0),spot=1.3); light('AREA',s*9,-4,11,2600,'#eaf1ff',5,at=(0,8,0))
    light('AREA',0,6,15,5200,'#dfe9ff',14,at=(0,20,3))
    roof=mat('#26335f','metal',1.5,.5,.5); box(0,31,12.6,70,7,.4,roof)
@scene
def dance(): # mirror balls over a light-up floor
    sky([(0,'#1a0830'),(1,'#0c0418')],.35); camera(-9.6,1.55,.03,blur=7,focus=11); cs=['#ff3fa4','#7a3bff','#22b8ff','#ffb01f','#ff3fa4','#3fe0b0']
    gap=mat('#1a1028','metal',1,.3,.8); box(0,0,-.13,60,40,.2,gap,0); r=random.Random(9)
    for i in range(-11,12):
        for k in range(18): c=cs[(i*3+k*5)%6]; on=r.random()<.62; box(i*1.1,-8.9+k*1.1,-.04,1.03,1.03,.12,mat(c if on else '#2b1b44',emit=.6 if on else .04,rough=.12,clear=1),.025)
    wall=mat('#5a2a86','brick',2.1,.75,bump=.8); box(0,11,4,50,.4,12,wall,0)
    for i in range(-5,6): x=i*2.5; cyl(x+1.25,10.6,3.4,.16,6.8,mat('#c9a7ff','metal',1,.25,.9)); box(x+1.25,10.55,6.9,.5,.5,.14,mat('#d8b0ff',rough=.3,metal=.8))
    for i in range(-4,5,1):
        if abs(i)==4 or i%2: continue
        x=i*2.5; ringo(x,10.6,3.5,.92,.05,mat(cs[i%6],emit=7)); ringo(x,10.6,3.5,.66,.035,mat(cs[(i+2)%6],emit=7))
    mir=mat('#eef2ff',rough=.03,metal=1); dark=mat('#2a2438')
    for bx,by,bz,br in ((-5,3.5,5.1,.95),(5,3.5,5.1,.95),(0,8,6.3,.75)):
        ball(bx,by,bz,br*.97,dark); cyl(bx,by,bz+br+2,.02,4,dark); n=22
        for a in range(1,n): 
            th=pi*a/n; m=max(3,int(2*n*math.sin(th)))
            for b in range(m):
                p=2*pi*b/m; d=Vector((math.sin(th)*math.cos(p),math.sin(th)*math.sin(p),math.cos(th)))
                if d.y>.25: continue
                e=(d+Vector((r.gauss(0,.035),r.gauss(0,.035),r.gauss(0,.035)))).to_track_quat('Z','Y').to_euler(); s=br*pi/n*.9; key='tile%.2f'%br
                if key not in MATS: MATS[key]=mesh([(-s/2,-s/2,0),(s/2,-s/2,0),(s/2,s/2,0),(-s/2,s/2,0)],[(0,1,2,3)]); MATS[key].materials.append(mir)
                obj(MATS[key],None,tuple(Vector((bx,by,bz))+d*br),e,smooth=False)
    sp=mat('#17121f','leather',.6,.5); co=mat('#3a3346',rough=.35)
    for s in (-1,1):
        for k in range(3): x,z=s*8.3,.85+k*1.5; box(x,5.2,z,1.7,1.2,1.44,sp,.05); cyl(x,4.56,z-.15,.5,.1,co,rot=(pi/2,0,0)); ringo(x,4.5,z-.15,.5,.05,mat('#c8c2d8',rough=.25,metal=1)); cyl(x,4.5,z-.15,.16,.12,mat('#c8c2d8',rough=.2,metal=1),rot=(pi/2,0,0)); cyl(x,4.56,z+.5,.15,.08,co,rot=(pi/2,0,0))
    for i,(x,tx,c) in enumerate([(-7,-3,'#ff3fa4'),(-2.5,2,'#22b8ff'),(2.5,-2,'#ffc21f'),(7,3,'#8a4bff'),(-4.5,-7,'#3fe0b0'),(4.5,7,'#ff3fa4')]): light('SPOT',x,6,9,3800,c,.12,at=(tx,2,0),spot=.42,blend=.3); cyl(x,6,8.2,.28,.6,gap)
    for p in ((-5,1),(5,1),(0,4)): light('POINT',p[0],p[1],5.6,120,'#ffffff',.05)
    light('AREA',0,-6,7,520,'#ff9ae0',6,at=(0,9,3))
@scene
def bar(): # a cosy city bar at night. The front of the counter sits at three quarters of the way down
    sky([(0,'#2a1450'),(.3,'#120828')],.5); camera(-9.6,1.75,0,blur=4.5,focus=10.5); br=mat('#8a4436','brick',1.9,.85,bump=.9); wd=mat('#6b3a20','planks',1.3,.4,bump=.5,clear=.35); tp=mat('#8a4c26','wood',1.2,.16,clear=1,bump=.25); brass=mat('#e0a83f',rough=.2,metal=1)
    box(0,6,4,40,.4,12,br,0); box(0,0,-.1,40,30,.2,mat('#4a2a18','planks',1.4,.35,clear=.4),0)
    # windows with the city behind
    for s in (-1,1):
        x=s*5.9; box(x,5.75,3.9,3.9,.2,3.5,mat('#2a1710','wood',1,.5),.04); box(x,5.66,3.9,3.55,.1,3.15,mat('#150b30',emit=.6,rough=.1)); rr=random.Random(4+s)
        for i in range(9): w=rr.uniform(.3,.55); h=rr.uniform(.9,2.5); bx=x-1.6+i*.38; box(bx,5.6,2.35+h/2,w,.02,h,mat(rr.choice(['#1e1440','#281850','#191038']),emit=.35),0); [box(bx-w/2+.09+.13*(k%3),5.585,2.5+(k//3)*.22,.05,.01,.09,mat('#ffcf6a',emit=5),0) for k in range(int(h/.24)*3) if rr.random()<.42]
        box(x,5.55,3.9,.07,.08,3.2,wd); box(x,5.55,3.9,3.6,.08,.07,wd)
    # the shelves and their bottles
    glass=['#3fae5a','#e0902a','#4aa8e0','#e04f6a','#b06ae0','#f0e0b0','#c0522a']; rr=random.Random(8)
    box(0,5.7,3.3,6.3,.25,4.6,mat('#3a2012','planks',1.2,.5),.05)
    for k in range(4):
        z=1.75+k*1.02; box(0,5.35,z,6.1,.55,.08,tp); box(0,5.55,z+.07,5.9,.03,.03,mat('#ffc46a',emit=9),0)
        for i in range(17):
            x=-2.85+i*.355; c=rr.choice(glass); h=rr.uniform(.34,.5); r0=rr.uniform(.075,.11); m=mat(c,rough=.06,glass=.55,clear=1,emit=.12); cyl(x,5.3,z+.04+h/2,r0,h,m,v=20,bevel=.02); cyl(x,5.3,z+.04+h+.09,r0*.4,.2,m,v=14); cyl(x,5.3,z+.04+h+.21,r0*.48,.06,mat('#e8d8b0',rough=.4),v=14); cyl(x,5.3,z+.04+h*.45,r0*1.03,h*.42,mat(rr.choice(['#fff4dc','#ffe08a','#f4c0c0','#d0e8ff']),rough=.7),v=20,bevel=0)
    # neon
    for s,x,c in (('BAR',-5.9,'#ff3f9a'),('OPEN',5.9,'#25dcff')): m=mat(c,emit=13); words(s,x,5.3,6.1,.9,m,outline=.03); frame(x,5.3,6.1,2.9,1.15,.03,m); light('POINT',x,4.4,6.1,110,c,.5)
    # the counter
    box(0,-4.4,.31,30,1.1,.62,wd,.02); box(0,-4.45,.66,30,1.4,.1,tp,.045); tube([(-15,-5.15,.16),(0,-5.15,.16),(15,-5.15,.16)],.03,brass)
    for i in range(-7,8): box(i*1.35,-4.98,.31,1.16,.06,.46,mat('#7d4526','wood',1,.35,clear=.4),.03)
    for i in range(5):
        x=(i-2)*2.9; cyl(x,1.4,6.6,.012,3.4,mat('#1a1010')); cyl(x,1.4,4.75,.42,.34,brass,r2=.08); ball(x,1.4,4.6,.13,mat('#ffdf9a',emit=22)); light('POINT',x,1.2,4.35,330,'#ffc07a',.15)
    pts=[(-9+i*.9,.5+.2*math.sin(i),6.0+.28*abs(math.sin(i*.9))) for i in range(21)]; tube(pts,.012,mat('#20141a')); [ball(p[0],p[1],p[2]-.1,.07,mat(['#ffe08a','#ff8fb8','#8fe4ff'][i%3],emit=9),seg=14) for i,p in enumerate(pts)]
    light('AREA',0,-7,6.5,900,'#ffd2b0',6,at=(0,3,2)); light('AREA',-6,2,6.3,160,'#c06aff',3,at=(-6,6,3)); light('AREA',6,2,6.3,160,'#5a8aff',3,at=(6,6,3))

@scene
def beat(): # the front of a concert stage
    sky([(0,'#14062c'),(1,'#080214')],.3); camera(-9.6,1.5,.03,blur=7,focus=11); cs=['#ff3fa4','#22b8ff','#ffb01f','#3fe07a','#8a4bff']; met=mat('#aab2c6','metal',1,.3,.9); dark=mat('#191226','metal',1.2,.5,.3); sp=mat('#17121f','leather',.6,.5); co=mat('#3a3346',rough=.35); sil=mat('#c8c2d8',rough=.22,metal=1)
    box(0,2,-.1,40,26,.2,mat('#3a2352','planks',1.8,.22,clear=.8),0); box(0,9,4.5,40,.3,12,mat('#1c0f38','cloth',1.2,.9),0)
    for i in range(-7,8): # a wall of light bars, like the bars on a music player
        h=1.0+2.4*abs(math.sin(i*1.7+.6))*(1-.03*abs(i)); n=int(h/.3)
        for k in range(12): box(i*.92,8.6,1.25+k*.34,.74,.12,.25,mat(cs[(i+7)%5] if k<=n else '#2a1c48',emit=3.2 if k<=n else .05,rough=.2),.04)
    for s in (-1,1):
        for k,(w,z,r0) in enumerate([(2.3,1.1,.82),(2.3,3.25,.82),(1.9,5.1,.56)]):
            x=s*7.4; y=4.2; box(x,y,z,w,1.6,w*.9 if k<2 else 1.4,sp,.07)
            for t,q in ((1,0),(.72,.07),(.3,.12)): cyl(x,y-.8-q*.3,z-.1,r0*t,.12,[sil,co,sil][0 if t==1 else 1 if t>.5 else 2],rot=(pi/2,0,0),bevel=.03)
            for a in range(8): t=a*pi/4; ball(x+math.cos(t)*r0*.94,y-.87,z-.1+math.sin(t)*r0*.94,.03,co,seg=10)
            [cyl(x+d*.6,y-.82,z+(.8 if k<2 else .5),.14,.08,co,rot=(pi/2,0,0)) for d in (-1,1)]
    for y0,z0 in ((3.5,6.7),(3.5,7.2),(4.0,6.95)): tube([(-12,y0,z0),(12,y0,z0)],.05,met)
    for i in range(-20,21): a=i*.6; tube([(a,3.5,6.7),(a+.3,3.5,7.2),(a+.6,3.5,6.7)],.022,met,res=1); tube([(a,3.5,6.7),(a+.3,4.0,6.95),(a+.6,3.5,7.2)],.022,met,res=1)
    for i in range(7):
        x=(i-3)*2.3; c=cs[i%5]; cyl(x,3.4,6.35,.24,.5,dark,rot=(.35,0,0)); cyl(x,3.3,6.1,.2,.05,mat(c,emit=16),rot=(.35,0,0)); light('SPOT',x,3.2,6.0,2600,c,.1,at=(x*.35,-1,0),spot=.5,blend=.5)
    light('AREA',0,-8,6,1500,'#c9b0ff',7,at=(0,5,1)); light('AREA',-3,-3,6,500,'#ff7ac0',3,at=(-7.4,4,3)); light('AREA',3,-3,6,500,'#6ac8ff',3,at=(7.4,4,3)); light('AREA',0,7,8,300,'#ff7ad0',8,at=(0,9,3),sizey=1)
    rs=random.Random(3); k=mat('#120a22',rough=.7)
    for i in range(-15,16): x=i*.62+rs.uniform(-.1,.1); z=-.05+rs.uniform(-.1,.06); y=-5.6+rs.uniform(-.25,.25); ball(x,y,z,.17,k,seg=16); ball(x,y,z-.35,.25,k,(1,.7,1.1),seg=16); [cyl(x+q*.2,y,z+.1,.045,.5,k,rot=(0,q*.25,0),v=10) for q in (-1,1) if rs.random()<.4]
@scene
def shape(): # a glittering quiz-show stage
    sky([(0,'#0d3a50'),(1,'#06202e')],.5); camera(-9.6,1.5,.02,blur=7,focus=11); teal=mat('#158098',rough=.35,clear=.4); deep=mat('#0c5670',rough=.4,clear=.4); gold=mat('#ffc13a',rough=.18,metal=1); bulb=mat('#fff0b8',emit=11)
    for i in range(-9,10):
        for k in range(14): box(i*1.3+(.65 if k%2 else 0)*0,-8.6+k*1.3,-.05,1.27,1.27,.1,mat('#f2dcae' if (i+k)%2 else '#d9a860','wood',1,.14,clear=1,bump=.1,turn=bool(k%2)),.012)
    box(0,10,4,40,.3,12,mat('#0b4a60','plaster',2,.8),0)
    for i,r in enumerate((6.6,5.4,4.2,3.0,1.8)): cyl(0,9.7-i*.16,3.2,r,.18,teal if i%2 else deep,rot=(pi/2,0,0),bevel=.05,v=96); ringo(0,9.58-i*.16,3.2,r-.08,.05,gold)
    for i in range(40): t=i*2*pi/40; ball(math.cos(t)*5.95,9.3,3.2+math.sin(t)*5.95,.085,bulb,seg=12)
    for i in range(24): t=i*2*pi/24; ball(math.cos(t)*3.6,9.0,3.2+math.sin(t)*3.6,.075,bulb,seg=12)
    star=mat('#ffe08a',rough=.2,metal=.6,emit=.3); V=[(math.sin(k*pi/5)*(1.25 if k%2==0 else .56),0,math.cos(k*pi/5)*(1.25 if k%2==0 else .56)) for k in range(10)]; obj(mesh(V+[(0,-.35,0)],[(k,(k+1)%10,10) for k in range(10)]),star,(0,8.9,3.2),smooth=False)
    for s in (-1,1): # velvet curtains
        n=90; V=[]; H=14
        for j in range(H+1):
            for i in range(n+1): u=i/n; z=j/H*8; w=2.9+.5*(j/H)**2; x=s*(9.0-w*u); V.append((x,5.6+.24*math.sin(u*48+math.sin(j*.3)*.4)+.1*math.sin(u*19),z))
        obj(mesh(V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(H) for i in range(n)]),mat('#f07a1a','cloth',.35,.75,sheen=.8)); tube([(s*9,5.2,2.1),(s*7.4,5.05,1.9),(s*6.0,5.2,2.3)],.07,gold); ball(s*6.0,5.15,2.1,.14,gold)
    box(0,5,7.15,22,.5,1.0,mat('#c8401a','cloth',.35,.75,sheen=.6),.1)
    for i in range(-14,15): ball(i*.62,4.68,6.75,.1,bulb,seg=12)
    for s in (-1,1):
        for k in range(3): box(s*(4.9+k*.0),7.6-k*.7,.14+.28*(2-k)*0+k*0,1.6,.6,.28*(3-k),teal if k%2 else deep,.03)
    light('AREA',0,-7,7.5,1900,'#fff0d8',6,at=(0,4,1)); light('SPOT',-5,-2,8,2200,'#8ff0ff',.3,at=(-1,9,3),spot=.7); light('SPOT',5,-2,8,2200,'#ffd48a',.3,at=(1,9,3),spot=.7)
@scene
def quick(): # a school gym
    sky([(0,'#fff0dc'),(1,'#ffe0b8')],.5); camera(-9.6,1.5,.0,blur=7,focus=11); box(0,0,-.1,40,26,.2,mat('#d99a55','planks',2.3,.16,clear=1,bump=.18,tone=.7),0); ln=mat('#ffffff',rough=.4); blu=mat('#2f8fe8',rough=.4)
    ringo(0,-.6,.0,3.1,.045,ln,(0,0,0)); box(0,-.6,.004,40,.08,.02,ln,0); box(0,4.6,.004,15,.08,.02,blu,0); cyl(0,-.6,-.095,1.05,.2,mat('#ff8a3a',rough=.3,clear=1),v=64)
    box(0,8,4.6,40,.3,9,mat('#ffb765','brick',1.9,.8,bump=.6,tone=.45),0); box(0,7.8,.7,40,.12,1.4,mat('#e06a2a','wood',1.2,.4,clear=.4),.02); box(0,7.74,1.44,40,.16,.08,mat('#fff0d8',rough=.4),.02)
    wd=mat('#c07a3c','wood',.9,.35,clear=.5); dk=mat('#8a5028','wood',.9,.4)
    for s in (-1,1):
        for q in (-1,1): box(s*6.6+q*1.25,7.5,2.9,.14,.3,5.0,dk,.03)
        for k in range(13): cyl(s*6.6,7.42,.75+k*.38,.045,2.5,wd,rot=(0,pi/2,0))
    for x in (-2.55,0,2.55): box(x,7.8,5.2,2.1,.1,1.5,mat('#ffffff',rough=.4),.03); box(x,7.74,5.2,1.9,.06,1.3,mat('#bfe6ff',emit=1.7)); box(x,7.7,5.2,.06,.06,1.3,mat('#ffffff',rough=.4)); box(x,7.7,5.2,1.9,.06,.06,mat('#ffffff',rough=.4))
    bd=mat('#ffffff',rough=.15,clear=1); red=mat('#f0401f',rough=.3); box(0,7.3,3.55,2.1,.08,1.3,bd,.03); box(0,7.24,3.4,.7,.03,.5,red,0); box(0,7.235,3.4,.6,.03,.4,bd,0); ringo(0,6.85,3.1,.33,.03,mat('#ff6a1f',rough=.3,metal=.4),(0,0,0))
    for i in range(12): a=i*pi/6; b=a+pi/12; tube([(.33*math.cos(a),6.85+.33*math.sin(a),3.1),(.27*math.cos(b),6.85+.27*math.sin(b),2.88),(.2*math.cos(a),6.85+.2*math.sin(a),2.62)],.009,ln,res=4)
    def sball(x,y,r,m,l): ball(x,y,r,r,m,seg=40); [ringo(x,y,r,r*.995,r*.022,l,e) for e in ((pi/2,0,.4),(pi/2,0,.4+pi/2),(.35,0,0))]
    bl=mat('#2a1a12',rough=.6); sball(6.2,-1.9,.5,mat('#ff7a1c','leather',.35,.5,bump=.5),bl); sball(5.1,-.3,.42,mat('#2f9fff','leather',.5,.35),ln); sball(-6.1,-1.6,.46,mat('#ffd02a','leather',.5,.35),mat('#3a6fe0',rough=.4)); sball(-5.2,.5,.36,mat('#ff5f8f','leather',.5,.35),ln)
    for i,c in enumerate(['#ff5d73','#ffd23f','#35c9ff']): box(-7.1,3.4,.16+i*.3,2.6,1.7,.28,mat(c,'leather',.8,.45),.09)
    for i,c in enumerate(['#3ecf6b','#8a5cff','#ff8a3a','#35c9ff']): x=5.3+i*.62; cyl(x,3.8,.42,.24,.84,mat(c,rough=.35,clear=.3),r2=.05); box(x,3.8,.03,.58,.58,.06,mat(c,rough=.35))
    cs=['#ff4f79','#ffd21f','#35c9ff','#5fd04a','#b06aff']; pts=[(-10+i*.5,6.9,6.35-.42*math.sin((i%10)/10*pi)) for i in range(41)]; tube(pts,.016,ln)
    for i,p in enumerate(pts[:-1]): obj(mesh([(-.19,0,0),(.19,0,0),(0,-.03,-.42)],[(0,1,2)]),mat(cs[i%5],'cloth',.3,.8),(p[0]+.25,p[1],p[2]-.02),smooth=False)
    light('AREA',0,-5,8,1000,'#fff1dc',7,at=(0,3,1)); light('AREA',-7,1,7.5,350,'#ffe2b8',4,at=(0,6,1))
@scene
def mirror(): # a dressing room with one enormous gold mirror
    sky([(0,'#0f4a46'),(1,'#0a302e')],.5); camera(-9.6,1.6,0,blur=8,focus=12); gold=mat('#f0b53a',rough=.2,metal=1); bulb=mat('#fff3c8',emit=13); wall=mat('#14766c','cloth',1.1,.75,bump=.35); box(0,6,4,40,.3,12,wall,0)
    pat=mat('#1f8d80',rough=.35,metal=.3)
    for i in range(-8,9):
        for k in range(8):
            x=i*1.15+(k%2)*.57; z=.6+k*1.0
            if abs(x)<4.6 and .6<z<6.2: continue
            for a in range(4): t=a*pi/2+pi/4; ball(x+math.cos(t)*.13,5.84,z+math.sin(t)*.13,.13,pat,(1,.12,.55),(0,-t,0),seg=14)
            ball(x,5.83,z,.05,gold,seg=10)
    box(0,0,-.1,40,24,.2,mat('#7a4526','planks',1.7,.2,clear=.9,bump=.2),0); cyl(0,-.4,.02,4.6,.05,mat('#c2334f','carpet',.9,.95),v=96); ringo(0,-.4,.045,4.3,.06,mat('#f0c05a','cloth',.2,.8),(0,0,0))
    W2,H2=4.35,2.72; cz=3.35; box(0,5.72,cz,W2*2,.1,H2*2,mat('#a8fff0',rough=.05,metal=.0,emit=.10,clear=1),.3); g=mat('#1c9c90',rough=.1,emit=.25,clear=1); box(0,5.68,cz,W2*2-.3,.06,H2*2-.3,g,.3)
    for k,(d,r0) in enumerate(((0,.17),(.24,.09),(-.2,.07))): frame(0,5.55-k*.05,cz,(W2+d)*2,(H2+d)*2,r0,gold,.55)
    for i in range(26):
        for s in (-1,1): t=(i/25-.5)*2; tube([(t*W2*.93-.13,5.3,cz+s*(H2+.02)),(t*W2*.93,5.24,cz+s*(H2+.16)),(t*W2*.93+.13,5.3,cz+s*(H2+.02))],.03,gold,res=6)
    for i in range(9):
        for s in (-1,1): z=cz+(i/8-.5)*2*H2*.88; cyl(s*W2,5.28,z,.12,.16,gold,rot=(pi/2,0,0)); ball(s*W2,5.12,z,.15,bulb,seg=20)
    for k in range(7): t=(k/6-.5)*pi*.9; ball(math.sin(t)*.75,5.25,cz+H2+.25+math.cos(t)*.55,.2,gold,(.5,.4,1.3),(0,t,0))
    ball(0,5.2,cz+H2+.3,.26,mat('#ff3f78',rough=.05,clear=1,emit=.2))
    ve=mat('#c2334f','cloth',.3,.7,sheen=.9)
    for s in (-1,1):
        x=s*7.3; cyl(x,3.6,.45,.75,.34,ve,bevel=.14); [cyl(x+math.cos(t)*.5,3.6+math.sin(t)*.5,.15,.05,.3,gold) for t in (0.8,2.4,3.9,5.5)]
        for k,c in enumerate(('#ffd23f','#35c9ff','#ff7fb5')): cyl(x+(k-1)*.34,3.55,.74+k*0,.2,.24,mat(c,'cloth',.3,.7)); cyl(x+(k-1)*.34,3.55,.63,.3,.03,mat(c,'cloth',.3,.7))
        tube([(s*8.6,5.2,0),(s*8.6,5.2,3.4)],.05,gold); cyl(s*8.6,5.2,3.5,.55,.7,mat('#fff0d0','cloth',.3,.8,emit=1.6),r2=.3); light('POINT',s*8.4,4.3,3.2,160,'#ffd9a0',.3)
    light('AREA',0,-7,6.5,950,'#eafff9',6,at=(0,5,2.5))
@scene
def play(): # a playground at night
    sky([(0,'#5a4bb0'),(.16,'#2e2a80'),(.6,'#0d0b38')],1.0); camera(-9.6,1.5,.02,blur=6,focus=12); stars(190); moon(5.9,40,14.2,2.5); f=lambda x,y:.07*math.sin(x*.45+y*.3)+.012*max(0,y-2)**1.5; ground(-9.6,46,36,f,mat('#234a63','grass',2.2,.9)); t=turf(mat('#2f6f70',rough=.6,vary=.25,sss=.1),1400,1.15,.15); plant(t,-8,8,-7,3,f,.82); plant(t,-15,15,3,10,f,1.05,1.3)
    L=mat('#2c6a78',rough=.5,vary=.2,sss=.1); bk=mat('#3a2f58','bark',.8,.9)
    for i,(x,y,s) in enumerate([(-9.5,9,1.9),(9.8,10,2.0),(-5.4,15,1.7),(6.0,17,1.8),(0,20,1.7),(-13,17,2),(13,19,2)]): tree(x,y,f(x,y),s,L,bk,None,seed=i%3+2,n=3600)
    red=mat('#ff4f6a',rough=.3,clear=.6); blu=mat('#35b6ff',rough=.3,clear=.6); yel=mat('#ffc92e',rough=.3,clear=.6); wd=mat('#c98a4e','wood',.6,.5)
    for x0 in (-6.6,): # swings
        for s in (-1.7,1.7): [tube([(x0+s,3+q*1.0,0),(x0+s,3,3.3)],.075,red) for q in (-1,1)]
        tube([(x0-1.9,3,3.3),(x0+1.9,3,3.3)],.085,red)
        for q,a in ((-.75,.18),(.75,-.25)): [tube([(x0+q+d,3,3.3),(x0+q+d,3+math.sin(a)*2.4,3.3-math.cos(a)*2.4)],.018,mat('#d8dcf0',rough=.2,metal=1)) for d in (-.28,.28)]; box(x0+q,3+math.sin(a)*2.4,3.3-math.cos(a)*2.4,.72,.3,.06,wd,.025,(-a,0,0))
    x0=6.5; [cyl(x0+a,4+b,1.5,.085,3.0,yel) for a in (-.75,.75) for b in (-.7,.7)]; box(x0,4,1.75,1.7,1.6,.1,wd); V=[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0),(0,0,.95)]; obj(mesh(V,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]),mat('#8a5cff','planks',1,.5),(x0,4,3.0),smooth=False)
    for q in (-.75,.75): box(x0+q,4,2.15,.06,1.5,.5,blu,.03)
    n=14; V=[]
    for i in range(n+1): u=i/n; y=3.2-u*3.1; z=1.78-1.72*(1-math.cos(min(1,u*1.05)*pi))/2; V+=[(x0-.55,y,z+.3),(x0-.42,y,z),(x0+.42,y,z),(x0+.55,y,z+.3)]
    o=obj(mesh(V,[(i*4+k,i*4+k+1,i*4+k+5,i*4+k+4) for i in range(n) for k in range(3)]),red); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.06
    for k in range(6): box(x0+1.15,4.0,.25+k*.3,.06,.9,.05,wd)
    for s in (-1,1): tube([(s*3.6,6,0),(s*3.6,6,3.1)],.06,mat('#1c1a3a',metal=.6,rough=.4)); ball(s*3.6,6,3.3,.25,mat('#ffe9b0',emit=14)); light('POINT',s*3.6,5.5,3.2,700,'#ffcf8a',.3)
    box(0,5.5,.5,2.2,.5,.07,wd); box(0,5.75,.85,2.2,.07,.35,wd); [box(q,5.5,.25,.08,.4,.5,mat('#2a2a4a',metal=.5)) for q in (-.9,.9)]
    light('SUN',8,10,12,2.6,'#a9b8ff',.05,at=(0,0,0)); light('AREA',0,-8,8,1900,'#9fb0ff',8,at=(0,4,1))
@scene
def memory(): # floating above the clouds under a big moon
    sky([(0,'#8a72d8'),(.2,'#4a3fa8'),(.6,'#151048')],1.0); camera(-9.6,1.6,.06,blur=9,focus=14); stars(260); moon(-6.3,36,13.0,2.7); c=mat('#c3b4f5',rough=1,sss=.3); d=mat('#9a8ae0',rough=1,sss=.3); rs=random.Random(6)
    for i in range(46): y=rs.uniform(-4,26); x=rs.uniform(-1,1)*(8+y*.75); puff(x,y,-1.1-.02*y+rs.uniform(-.3,.25),rs.uniform(.9,1.6)+y*.03,c if i%3 else d,i+1)
    for i,(x,y,z,s) in enumerate([(8.2,16,7.8,1.3),(-10,20,5.0,1.1),(4,26,9.5,1.2)]): puff(x,y,z,s,d,i+60)
    gold=mat('#ffd75e',rough=.3,metal=.5,emit=.5)
    for x,y,z,s in ((5.6,6,5.2,.34),(7.6,7,3.6,.26),(-3.5,9,6.6,.28),(1.6,11,7.3,.26)): V=[(math.sin(k*pi/5)*(s if k%2==0 else s*.48),0,math.cos(k*pi/5)*(s if k%2==0 else s*.48)) for k in range(10)]; obj(mesh(V+[(0,-s*.35,0),(0,s*.35,0)],[(k,(k+1)%10,10) for k in range(10)]+[((k+1)%10,k,11) for k in range(10)]),gold,(x,y,z),(0,.2*x,0),smooth=False); tube([(x,y,z+s),(x,y,14)],.006,mat('#fff0c0'))
    light('SUN',-9,12,13,2.4,'#cfd4ff',.06,at=(0,0,0)); light('AREA',0,-7,7,500,'#c7a8ff',8,at=(0,6,0)); light('AREA',6,2,-1,160,'#ff9ae0',5,at=(2,6,3))
@scene
def abc(): # a bright classroom
    sky([(0,'#fff3dc'),(1,'#ffeccb')],.6); camera(-9.6,1.6,0,blur=8,focus=11); wd=mat('#b9783c','wood',1.1,.35,clear=.4); cs=['#ff5d73','#ffc92e','#35b6ff','#4fc95e','#a06bff','#ff8a3a']
    box(0,0,-.1,40,24,.2,mat('#d8a468','planks',1.9,.28,clear=.6,bump=.2),0); box(0,6,4,40,.3,10,mat('#ffe2a4','plaster',1.5,.9,bump=.25,tone=.3),0); box(0,5.82,.16,40,.1,.32,mat('#ffffff',rough=.5),.02)
    box(0,5.8,3.85,8.9,.16,4.2,wd,.06); box(0,5.7,3.85,8.5,.06,3.8,mat('#1f6b4d','plaster',1.6,.85,bump=.1,tone=.6),.01); ch=mat('#e8f2ea','dirt',.3,1,emit=.15); box(0,5.45,1.72,8.5,.3,.07,wd,.02); [cyl(x,5.4,1.79,.035,.3,mat(c,rough=.9),rot=(0,pi/2,0)) for x,c in ((-2,'#ffffff'),(-1.5,'#ffe45c'),(1.9,'#ff8fc0'))]; box(2.9,5.42,1.82,.5,.2,.14,mat('#3a5a9a','cloth',.2,.9),.03)
    for i,s in enumerate('Aa Bb Cc'.split()): words(s,-3.3+i*.0,5.66,5.1-i*.95,.72,ch,.002,bevel=0)
    for i,s in enumerate(('1 2 3','4 5 6')): words(s,3.1,5.66,5.0-i*.95,.62,ch,.002,bevel=0)
    for s in (-1,1): # windows full of sky
        x=s*7.15; box(x,5.8,4.0,3.0,.14,3.5,mat('#ffffff',rough=.4),.04)
        if s<0: box(x,5.7,4.0,2.7,.05,3.2,mat('#a8defc',emit=1.3)); box(x,5.66,2.75,2.7,.04,.7,mat('#6fc95e',emit=.7)); ball(x-.6,5.64,2.95,.6,mat('#4fae4a',emit=.5),(1,.05,.6)); ball(x+.7,5.63,4.9,.24,mat('#fff0a0',emit=3),(1,.1,1)); [ball(x-.5+q*.28,5.62,4.6+(.1 if q==1 else 0),.24,mat('#ffffff',emit=1.2),(1,.1,.75)) for q in range(3)]; box(x,5.58,4.0,.08,.08,3.2,mat('#ffffff',rough=.4)); box(x,5.58,4.0,2.7,.08,.08,mat('#ffffff',rough=.4)); box(x,5.5,2.28,3.2,.4,.08,mat('#ffffff',rough=.4))
        else: box(x,5.7,4.0,2.75,.05,3.25,mat('#d8a468','dirt',.5,.95)); [(box(x-.85+(i%3)*.85,5.64,4.95-(i//3)*.98,.72,.02,.82,mat('#ffffff',rough=.8),.003,(0,(i*37%7-3)*.02,0)),ball(x-.85+(i%3)*.85,5.6,4.95-(i//3)*.98,.2,mat(cs[i%6],rough=.6),(1,.1,1)),ball(x-.85+(i%3)*.85,5.6,5.32-(i//3)*.98,.035,mat(cs[(i+2)%6],rough=.2))) for i in range(9)]
    def block(x,y,z,s,c,q,r): box(x,y,z+s/2,s,s,s,mat('#f4d8a8','wood',.7,.5,bump=.2,tone=.5),.04,(0,0,r)); words(q,x-math.sin(-r)*-.0+math.sin(r)*s*.51,y-math.cos(r)*s*.51,z+s/2,s*.75,mat(c,rough=.4),.01,(pi/2,0,r),bevel=.004)
    block(-6.0,-.4,0,.8,cs[0],'A',.25); block(-5.05,-.1,0,.8,cs[2],'B',-.18); block(-5.55,-.25,.8,.8,cs[3],'C',.06); block(5.3,-.2,0,.8,cs[4],'1',.2); block(6.25,-.4,0,.8,cs[5],'2',-.15)
    for s,y in ((-1,3.9),(1,3.9)): # low shelf of books
        x=s*7.0; box(x,4.6,.5,3.0,.9,1.0,mat('#ffffff','wood',1,.5,bump=.15,tone=.25),.03); rr=random.Random(5+s); a=x-1.3
        while a<x+1.25: w=rr.uniform(.07,.16); h=rr.uniform(.38,.6); box(a+w/2,4.5,1.0+h/2,w*.94,.4,h,mat(rr.choice(cs),'cloth',.3,.7),.008,(0,rr.choice([0,0,0,.08]),0)); a+=w
    ball(6.1,4.4,1.5,.3,mat('#3f9fe8',rough=.25,clear=1)) if 0 else None
    cyl(-6.0,3.9,1.12,.13,.22,mat('#ff8a3a',rough=.3,clear=.5)) if 0 else None
    for i in range(3): cyl(-2.9+i*.0,0,-5,.1,.1,wd) if 0 else None
    rug=cyl(0,-.6,.02,3.9,.05,mat('#4f8fe8','carpet',.8,.95),v=96); cyl(0,-.6,.035,3.2,.05,mat('#ffd75e','carpet',.8,.95),v=96); cyl(0,-.6,.05,2.5,.05,mat('#ff8f9f','carpet',.8,.95),v=96)
    light('AREA',-7.1,4.6,4,380,'#fff4d8',3,at=(0,-2,0)); light('AREA',0,-6,7.6,850,'#fff3e0',7,at=(0,4,2))
@scene
def count(): # a bakery
    sky([(0,'#ffe2c0'),(1,'#ffd9b0')],.6); camera(-9.6,1.6,0,blur=8,focus=11); cs=['#ff8fb8','#8fd8ff','#ffe08a','#b8f0a8','#d8b8ff']; wd=mat('#b06a34','wood',1,.35,clear=.4); cream=mat('#fff6e4',rough=.5)
    box(0,0,-.1,40,24,.2,mat('#f0c090','tiles',2,.25,clear=.5,bump=.3),0); box(0,6,4,40,.3,10,mat('#ffa868','tiles',2.3,.5,bump=.4,tone=.6),0); box(0,5.75,1.0,40,.14,2.0,mat('#fff0dc','wood',1.4,.5,bump=.15,tone=.25),.02); box(0,5.66,2.04,40,.2,.1,wd,.02)
    ck=mat('#c98442','dirt',.35,.85,bump=.9); chip=mat('#4a2414',rough=.35,clear=.3); ic=mat('#fff4f8',rough=.3,clear=.3,sss=.2)
    def cookie(x,y,z,r,rot=(pi/2,0,0),q=1): cyl(x,y,z,r,r*.3,ck,rot=rot,bevel=r*.13); e=Matrix.Identity(3); rr=random.Random(int(x*99+z*77)); from mathutils import Euler; M=Euler(rot).to_matrix(); [(lambda p:ball(x+p.x,y+p.y,z+p.z,r*.13,chip,seg=10))(M@Vector((math.cos(t)*r*u,math.sin(t)*r*u,r*.15))) for t,u in ((.3,.55),(1.6,.5),(2.7,.62),(3.9,.5),(5.1,.6),(0,.02))]
    for s in (-1,1):
        for k in range(3):
            z=2.6+k*1.25; x=s*6.2; box(x,5.35,z,4.6,.75,.1,wd,.02); [box(x+q*1.9,5.5,z-.16,.08,.5,.26,wd) for q in (-1,1)]; rr=random.Random(k*7+s)
            for i in range(5):
                a=x-1.8+i*.9; t=(i+k+(s>0))%4; c=cs[(i*2+k)%5]
                if t==0: cyl(a,5.3,z+.4,.3,.68,mat('#eafaff',rough=.03,glass=.9),bevel=.05); [cookie(a+rr.uniform(-.1,.1),5.3-.02,z+.12+j*.13,.2,(rr.uniform(-.2,.2),rr.uniform(-.2,.2),0)) for j in range(4)]; cyl(a,5.3,z+.8,.27,.13,mat(c,'cloth',.3,.6),bevel=.04)
                elif t==1: cyl(a,5.3,z+.17,.17,.24,mat(c,rough=.6),r2=.24); [ball(a,5.3,z+.34+j*.11,.25-j*.07,ic,(1,1,.62)) for j in range(3)]; ball(a,5.3,z+.66,.07,mat('#e8203a',rough=.15,clear=1))
                elif t==2: cyl(a,5.3,z+.1,.36,.05,cream); cyl(a,5.3,z+.3,.3,.34,mat('#e0a060','dirt',.4,.8)); cyl(a,5.3,z+.46,.315,.12,mat(c,rough=.3,clear=.4),bevel=.05); [ball(a+math.cos(j*pi/4)*.24,5.3+math.sin(j*pi/4)*.24,z+.55,.055,ic,seg=12) for j in range(8)]
                else: ringo(a,5.25,z+.3,.17,.11,mat('#d8954e',rough=.6),(1.3,0,0)); ringo(a,5.21,z+.315,.17,.108,mat(c,rough=.2,clear=.6),(1.3,0,0)); ringo(a+.02,5.45,z+.3,.17,.11,mat('#8a4a24',rough=.4),(1.3,0,0))
    n=22 # the striped awning
    for i in range(n):
        x=(i-n/2+.5)*.92; m=mat('#ffffff' if i%2 else '#f03a56','cloth',.5,.8); V=[(-.46,0,1.0),(.46,0,1.0),(.46,-1.7,.1),(-.46,-1.7,.1)]; obj(mesh(V,[(0,1,2,3)]),m,(x,5.6,5.75),smooth=False); cyl(x,3.9,5.85,.46,.05,m,rot=(pi/2,0,0),v=40); 
    box(0,-3.6,.45,30,1.1,.95,mat('#e07a3a','planks',1.3,.45,clear=.3),.02); box(0,-3.65,.97,30,1.5,.11,mat('#fff2e0',rough=.12,clear=1),.05)
    cookie(-5.4,-3.4,1.13,.24,(0.1,0,0)); light('AREA',0,-7,7,900,'#fff0dc',7,at=(0,4,2)); light('AREA',0,2,6.6,260,'#ffe0b0',6,at=(0,6,3))
@scene
def trace(): # rooftops under the stars
    sky([(0,'#ffa9a0'),(.07,'#c08ad8'),(.2,'#5a50c0'),(.6,'#131050')],1.0); camera(-9.6,2.6,.075,blur=7,focus=13); stars(300); moon(7.0,40,15.0,1.8); rs=random.Random(12); cs=['#8a5fb0','#5f6fc0','#b06a98','#4f7fb0','#7a5fc0']; rf=['#4a2f78','#2f3f80','#7a2f58','#2f5f70']
    for row,(y,h0) in enumerate(((3,0),(8,1.5),(14,3.2))):
        x=-10-row*4
        while x<10+row*4:
            w=rs.uniform(1.9,2.9); h=h0+rs.uniform(1.0,2.0); xm=x+w/2; box(xm,y,h/2-1,w*.96,2.2,h+2,mat(rs.choice(cs),rs.choice(['brick','plaster']),1.4,.85),.02); m=mat(rs.choice(rf),'scales',.95,.6,bump=.8); H=w*.55; e=w*.58; V=[(-e,-1.3,0),(e,-1.3,0),(e,1.3,0),(-e,1.3,0),(0,-1.3,H),(0,1.3,H)]; obj(mesh(V,[(0,1,4),(2,3,5),(1,2,5,4),(3,0,4,5)]),m,(xm,y,h),smooth=False); box(xm+w*.25,y+.2,h+H*.75,.28,.3,.8,mat('#a05040','brick',.9,.9))
            for i in range(max(2,int(w/.75))):
                for k in range(3):
                    zz=h-.5-k*.85
                    if zz<-.6: continue
                    q=xm+(i+.5)/max(2,int(w/.75))*w*.9-w*.45; lit=rs.random()<.6; box(q,y-1.1,zz,.4,.06,.54,mat('#efe4ff',rough=.5)); box(q,y-1.13,zz,.31,.04,.45,mat('#ffcf70' if lit else '#1f1c50',emit=3.5 if lit else .1,rough=.1)); box(q,y-1.15,zz,.03,.03,.45,mat('#efe4ff',rough=.5)); box(q,y-1.15,zz,.31,.03,.03,mat('#efe4ff',rough=.5))
            x+=w
    for i,(x,y,z,s) in enumerate([(-9,34,11,2.0),(1,38,16,2.2),(-15,30,6.5,1.8)]): puff(x,y,z,s,mat('#a898e8',rough=1,emit=.12),i+1)
    light('SUN',9,-3,12,1.5,'#b9c4ff',.05,at=(0,6,0)); light('AREA',0,-8,7,420,'#c9a8ff',8,at=(0,4,1)); light('AREA',0,22,1,900,'#ffb0a0',18,at=(0,6,4))
@scene
def gym(): # a real gym with mirrors and weights
    sky([(0,'#cfeaf0'),(1,'#a8ccd8')],.35); camera(-9.6,1.5,.01,blur=8,focus=11); met=mat('#c8d0dc','metal',1,.25,1); blk=mat('#1d2126','leather',.5,.55); cs=['#ff6a4a','#ffc92e','#35b6ff','#4fc95e']
    box(0,0,-.1,40,24,.2,mat('#2f4248','court',1.2,.7,bump=.5),0); box(0,-.9,.0,9,6,.06,mat('#1f8f88','leather',1.2,.6),.02); box(0,7,4,40,.3,10,mat('#2a7478','brick',2,.8,bump=.6),0)
    for i in range(-3,4): x=i*2.55; box(x,6.8,3.15,2.5,.06,4.1,mat('#dff4f4',rough=.03,metal=1),.01)
    box(0,6.78,1.05,18,.12,.08,met); box(0,6.78,5.25,18,.12,.08,met)
    for s in (-1,1):
        x=s*6.3
        for q in (-1.7,1.7): [box(x+q,5.3+d,.95,.1,.1,1.9,blk) for d in (-.3,.3)]
        for k in range(3):
            z=.5+k*.62; box(x,5.25,z,3.5,.5,.06,met)
            for i in range(5): a=x-1.35+i*.68; c=mat(cs[(k+i)%4],rough=.35,clear=.4); cyl(a,5.1,z+.2,.035,.5,met,rot=(pi/2,0,0)); [cyl(a,5.1+d,z+.2,.16+.02*k,.16,c,rot=(pi/2,0,0),v=8,bevel=.02) for d in (-.24,.24)]
    for i,c in enumerate(cs): x=-3.6+i*2.4; ball(x,5.4,.55,.55,mat(c,rough=.3,clear=.4,sss=.1),seg=40); [ringo(x,5.4,.55,.55*math.cos(t),.012,mat(c,rough=.4),(0,0,0)).__setattr__('location',(x,5.4,.55+.55*math.sin(t))) for t in (-.6,-.3,0,.3,.6)]
    for s in (-1,1):
        x=s*8.2; cyl(x,2.2,2.6,.42,1.9,mat('#c0302a','leather',.7,.45),bevel=.1); [cyl(x,2.2,z,.43,.12,blk) for z in (2.0,3.2)]; tube([(x,2.2,3.5),(x,2.2,7)],.025,met)
        for k in range(2): cyl(s*(5.6+k*.0),1.4,.18+k*.3,.18,.2,blk,rot=(0,pi/2,0)) if 0 else None
        x=s*5.3; y=1.0; [(ball(x+q*.75,y+(.3 if q>0 else 0),.24,.25,mat(cs[(q+2)%4],rough=.4,clear=.3),(1,1,.95)),ringo(x+q*.75,y+(.3 if q>0 else 0),.52,.14,.035,blk)) for q in (0,1)]
    for i in range(-3,4): x=i*2.6; box(x,1,6.9,1.9,.34,.1,mat('#eafffc',emit=7),.03); light('AREA',x,1,6.8,90,'#eafffc',1.8,at=(x,1.001,0),sizey=.4)
    light('AREA',0,-7,6.5,1100,'#eafcff',7,at=(0,4,1.5)); light('AREA',-9,0,5,260,'#ff9a6a',3,at=(0,5,1)); light('AREA',9,0,5,260,'#6ad0ff',3,at=(0,5,1))
@scene
def dawn(): # a beach as the sun comes up
    sky([(0,'#ffd9a0'),(.05,'#ffb48c'),(.16,'#e08ab0'),(.4,'#7a68c0'),(1,'#3f3f98')],1.15); camera(-9.6,1.7,.035,blur=8,focus=12); ball(0,160,13,9.5,mat('#fff0c0',emit=5)); f=lambda x,y:-.10*max(0,y-.5)**1.15+.05*math.sin(x*.5+y*.4)+.03*math.sin(x*1.3-y); ground(-9.6,12,26,f,mat('#f0c890','sand',2.4,.95,bump=.9),220,130)
    m=mat('#3f78b8',rough=.06,clear=1); n=m.node_tree.nodes; l=m.node_tree.links; w=n.new('ShaderNodeTexNoise'); g=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.35,1.3,1); l.new(g.outputs['Position'],mp.inputs[0]); l.new(mp.outputs[0],w.inputs[0]); w.inputs['Detail'].default_value=5; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.5; b.inputs['Distance'].default_value=.35; l.new(w.outputs[0],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Coat Normal'])
    obj(mesh([(-200,.8,-.26),(200,.8,-.26),(200,400,-.26),(-200,400,-.26)],[(0,1,2,3)]),m,smooth=False)
    fo=mat('#ffffff',rough=.6,emit=.2); V=[];F=[]
    for k,(y0,wd0) in enumerate(((3.0,.42),(4.6,.24),(7.6,.26))):
        b0=len(V); N=300
        for i in range(N+1): x=-24+48*i/N; y=y0+.35*math.sin(x*.7+k)+.15*math.sin(x*2.3+k*2)+.05*math.sin(x*9); q=wd0*(.55+.45*math.sin(x*3.1+k)*math.sin(x*1.7)); V+=[(x,y-q/2,-.235),(x,y+q/2,-.235)]
        F+=[(b0+i*2,b0+i*2+2,b0+i*2+3,b0+i*2+1) for i in range(N)]
    obj(mesh(V,F),fo)
    bk=mat('#8a5c3a','bark',.5,.9); le=mat('#3f8a4a',rough=.45,vary=.15,sss=.15)
    for s,x0,y0,h,ln0 in ((-1,-7.4,1.2,5.0,1.3),(1,7.7,1.6,5.4,-1.2),(1,9.6,3.0,4.6,-.9),(-1,-9.5,3.0,4.4,1.0)):
        P=[(x0+ln0*(k/8)**1.8,y0,f(x0,y0)+h*k/8) for k in range(9)]; [cyl(*(Vector(P[k])+(Vector(P[k+1])-Vector(P[k]))/2),.19-.011*k,h/8*1.1,bk,rot=(Vector(P[k+1])-Vector(P[k])).to_track_quat('Z','Y').to_euler(),r2=.17-.011*k,v=20) for k in range(8)]; top=Vector(P[-1]); [ball(top.x+math.cos(t)*.17,top.y+math.sin(t)*.17,top.z-.12,.13,mat('#5a3a20',rough=.7),seg=14) for t in (0,2.1,4.2)]
        for j in range(11):
            a=j*2*pi/11+.2; up=rnd.uniform(.3,.9); L=rnd.uniform(1.7,2.3); V=[];F=[]; N=18
            for i in range(N):
                u=i/N; c=top+Vector((math.cos(a)*L*u,math.sin(a)*L*u,up*math.sin(u*2.0)-1.35*u*u)); d=Vector((-math.sin(a),math.cos(a),0)); fw=Vector((math.cos(a),math.sin(a),-.5*u)); q=.52*math.sin(min(1,u*1.15+.1)*pi)**.6
                for sd in (-1,1): k=len(V); V+=[tuple(c),tuple(c+fw*.085),tuple(c+d*sd*q+fw*.22+Vector((0,0,-.2*q-.1*u)))]; F.append((k,k+1,k+2))
            obj(mesh(V,F),le,smooth=False)
    sh=[mat(c,rough=.35,clear=.3) for c in ('#ffd9c8','#ff9a8a','#fff4e0','#d8a8e0')]
    for i in range(16): x,y=rnd.uniform(-6.5,6.5),rnd.uniform(-6,1.5); ball(x,y,f(x,y)+.02,.07,rnd.choice(sh),(1,.8,.5),(0,0,rnd.random()*6),seg=14)
    for x,y,c in ((-5.0,-1.8,'#ff7a5c'),(5.6,-1.2,'#ffd23f')): V=[(math.sin(k*pi/5)*(.3 if k%2==0 else .13),math.cos(k*pi/5)*(.3 if k%2==0 else .13),0) for k in range(10)]; obj(mesh(V+[(0,0,.09)],[((k+1)%10,k,10) for k in range(10)]),mat(c,'dirt',.3,.8),(x,y,f(x,y)+.03),(0,0,x),smooth=False)
    rs=random.Random(4); [puff(x,y,z,s,mat('#ffc6c0',rough=1,emit=.25),i+1) for i,(x,y,z,s) in enumerate([(-18,70,22,3.2),(16,76,27,3.6),(30,70,17,2.8),(-34,72,15,2.8)])]
    light('SUN',0,60,9,3.0,'#ffb880',.03,at=(0,0,0)); light('AREA',0,-9,7,900,'#ffd0c0',9,at=(0,2,0))

if __name__=='__main__':
    a=sys.argv[1:]; draft='draft' in a; a=[x for x in a if x!='draft'] or list(SET); out=pathlib.Path(__import__('tempfile').gettempdir()) if draft else R/'src/sets'
    for k in a: t=time.time(); start(); SET[k](); shoot(out/f'{"set-" if draft else ""}{k}.jpg',960 if draft else 1600,40 if draft else 90); print('DONE',k,round(time.time()-t),'s',flush=True)
