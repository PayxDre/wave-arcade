# Building blocks for the painted places behind the flat games. Needs Blender as a Python module (pip install bpy)
import bpy,bmesh,math,random,pathlib,sys
import numpy as np
from mathutils import Vector,Matrix
R=pathlib.Path(__file__).resolve().parent.parent; TEX=R/'src/tex'; pi=math.pi; rnd=random.Random(3)
def lin(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MATS={}
def mat(col,tex=None,size=1.,rough=.6,metal=0.,bump=.5,emit=0.,tone=1.,clear=0.,sheen=0.,turn=False,glass=0.,vary=0.,sss=0.):
    """A surface: a color, one of the game's own textures over it, and how shiny it is. vary: each copy gets its own shade"""
    key=(col,tex,size,rough,metal,bump,emit,tone,clear,sheen,turn,glass,vary,sss)
    if key in MATS: return MATS[key]
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=lin(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=clear; I['Coat Roughness'].default_value=.08; I['Sheen Weight'].default_value=sheen; I['Transmission Weight'].default_value=glass; I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.1,.05,.03)
    if glass>=.9: I['Transmission Weight'].default_value=0; I['Alpha'].default_value=.2 # thin clear glass
    if emit: I['Emission Color'].default_value=lin(col); I['Emission Strength'].default_value=emit
    last=None
    def mul(a,fac): # multiply the color so far
        nonlocal last
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1
        if last: l.new(last,x.inputs[6])
        else: x.inputs[6].default_value=lin(col)
        l.new(a,x.inputs[7]); last=x.outputs[2]
    if tex:
        g=n.new('ShaderNodeNewGeometry'); o=n.new('ShaderNodeObjectInfo'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=[1/size]*3
        if turn: mp.inputs['Rotation'].default_value=(0,pi/2,pi/2) if turn is True else turn
        l.new(g.outputs['Position'],mp.inputs['Vector']); i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(str(TEX/(tex+'.png')),check_existing=True); i.image.colorspace_settings.name='Non-Color'; i.projection='BOX'; i.projection_blend=.15; l.new(mp.outputs[0],i.inputs[0]); s=n.new('ShaderNodeSeparateColor'); l.new(i.outputs[0],s.inputs[0])
        t=n.new('ShaderNodeMath'); t.operation='POWER'; d=n.new('ShaderNodeMath'); d.operation='MULTIPLY'; d.inputs[1].default_value=2; l.new(s.outputs[0],d.inputs[0]); l.new(d.outputs[0],t.inputs[0]); t.inputs[1].default_value=1.7*tone; mul(t.outputs[0],1)
        bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02*size; l.new(s.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],I['Normal'])
    if vary:
        o=n.new('ShaderNodeObjectInfo'); r=n.new('ShaderNodeMapRange'); r.inputs[3].default_value=1-vary; r.inputs[4].default_value=1+vary*.5; l.new(o.outputs['Random'],r.inputs[0]); mul(r.outputs[0],1)
    if last: l.new(last,I['Base Color'])
    MATS[key]=m; return m
def obj(me,m,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),smooth=True):
    o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale
    if m and not me.materials: me.materials.append(m)
    if smooth and me.polygons and not me.polygons[0].use_smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def _use(key,make,m,loc,rot,scale): # each shape is made once, then copied
    if key not in MATS:
        me=bpy.data.meshes.new('p'); b=bmesh.new(); make(b); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); MATS[key]=me
    o=bpy.data.objects.new('o',MATS[key]); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale; o.material_slots[0].link='OBJECT'; o.material_slots[0].material=m; return o
def _sharp(b): # flat faces stay crisp while rounded ones are smooth
    for e in b.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>.7: e.smooth=False
def box(x,y,z,sx,sy,sz,m,bevel=.02,rot=(0,0,0)): # center and full sizes
    w=min(bevel,sx/2.1,sy/2.1,sz/2.1) if bevel else 0
    def make(b):
        bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=(sx,sy,sz),verts=b.verts)
        if w: bmesh.ops.bevel(b,geom=list(b.edges),offset=w,segments=3,profile=.5,affect='EDGES')
        b.normal_update()
        if not w: _sharp(b)
    o=_use(('box',round(sx,3),round(sy,3),round(sz,3),round(w,3)),make,m,(x,y,z),rot,(1,1,1)); return o
def cyl(x,y,z,r,h,m,rot=(0,0,0),bevel=.01,v=40,r2=None):
    def make(b):
        bmesh.ops.create_cone(b,cap_ends=True,segments=v,radius1=r,radius2=r if r2 is None else r2,depth=h); w=min(bevel,r/3,h/3)
        if w>.0015: bmesh.ops.bevel(b,geom=[e for e in b.edges if any(len(f.verts)>4 for f in e.link_faces)],offset=w,segments=2,profile=.5,affect='EDGES')
        b.normal_update(); _sharp(b)
    return _use(('cyl',round(r,3),round(h,3),v,r2 and round(r2,3),bevel),make,m,(x,y,z),rot,(1,1,1))
def ball(x,y,z,r,m,s=(1,1,1),rot=(0,0,0),seg=32): return _use(('ball',seg),lambda b:bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg//2,radius=1),m,(x,y,z),rot,tuple(r*q for q in s))
def ringo(x,y,z,r,t,m,rot=(pi/2,0,0)):
    def make(b):
        n,k=72,14; V=[[b.verts.new(((r+t*math.cos(2*pi*j/k))*math.cos(2*pi*i/n),(r+t*math.cos(2*pi*j/k))*math.sin(2*pi*i/n),t*math.sin(2*pi*j/k))) for j in range(k)] for i in range(n)]
        for i in range(n):
            for j in range(k): b.faces.new((V[i][j],V[(i+1)%n][j],V[(i+1)%n][(j+1)%k],V[i][(j+1)%k]))
    return _use(('ring',r,t),make,m,(x,y,z),rot,(1,1,1))
def tube(pts,r,m,cyc=False,res=12): # a bent pipe or neon tube through points
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; c.resolution_u=res; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    c.materials.append(m); o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); return o
def frame(x,y,z,w,h,r,m,c=.25): # a picture frame or sign outline with rounded corners
    P=[(x+sx*(w/2-c)+c*math.cos(a+q*pi/12),y,z+sz*(h/2-c)+c*math.sin(a+q*pi/12)) for sx,sz,a in ((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,1.5*pi)) for q in range(7)]; o=tube(P,r,m,True,4)
    for p in o.data.splines[0].bezier_points: p.handle_left_type=p.handle_right_type='VECTOR'
    return o
def stars(n,d=150): # pinpoints on the far side of the sky
    r=random.Random(21); ms=[mat(c,emit=e) for c in ('#ffffff','#ffe9b8','#cfe0ff') for e in (2.5,7)]
    for i in range(n): a=r.uniform(-.75,.75); u=r.uniform(.03,.62); ball(math.sin(a)*math.cos(u)*d,math.cos(a)*math.cos(u)*d,math.sin(u)*d,.13+.26*r.random()**3,r.choice(ms),seg=8)
def moon(x,y,z,r): m=mat('#fff4d2','rock',5,1,emit=.62,tone=.7); ball(x,y,z,r,m,seg=48); [ball(x,y+.4,z,r*(1.16+.2*k),mat('#fff4d2',emit=0),seg=8) for k in range(0)]
def words(s,x,y,z,size,m,depth=.03,rot=(pi/2,0,0),bevel=.01,outline=0):
    c=bpy.data.curves.new('w','FONT'); c.body=s; c.size=size; c.extrude=depth; c.bevel_depth=bevel; c.align_x='CENTER'; c.align_y='CENTER'; c.font=bpy.data.fonts.load(str(R/'vendor/font/fredoka-700.ttf'),check_existing=True); c.materials.append(m)
    if outline: c.fill_mode='NONE'; c.bevel_depth=outline; c.extrude=0
    o=bpy.data.objects.new('w',c); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; return o
def mesh(v,f): me=bpy.data.meshes.new('g'); me.from_pydata([tuple(p) for p in v],[],f); me.update(); return me
def ground(y0,y1,w,f,m,nx=160,ny=90): # rolling ground: f(x, y) is its height
    xs=np.linspace(-w,w,nx); ys=np.linspace(y0,y1,ny); v=[(x,y,f(x,y)) for y in ys for x in xs]; return obj(mesh(v,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]),m)
def turf(m,n=900,size=1.,h=.13,w=.012,seed=1): # a square of grass blades, to be copied around
    r=np.random.default_rng(seed); V=[];F=[]
    for i in range(n):
        x,y=(r.random(2)-.5)*size; a=r.random()*6.283; t=r.random()*6.283; L=h*r.uniform(.5,1.2); b=L*r.uniform(.1,.55); dx,dy=math.cos(a)*w,math.sin(a)*w; ex,ey=math.cos(t)*b,math.sin(t)*b; k=len(V); V+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x+dx*.7+ex*.35,y+dy*.7+ey*.35,L*.6),(x-dx*.7+ex*.35,y-dy*.7+ey*.35,L*.6),(x+ex,y+ey,L)]; F+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]
    me=mesh(V,F); me.materials.append(m); return me
def plant(me,x0,x1,y0,y1,f,gap=.9,scale=1.,clear=None):
    y=y0
    while y<y1:
        x=x0
        while x<x1:
            if not clear or clear(x,y): px,py=x+rnd.uniform(-.2,.2),y+rnd.uniform(-.2,.2); obj(me,None,(px,py,f(px,py)-.01),(0,0,rnd.random()*6.28),(scale,)*3)
            x+=gap
        y+=gap
def crown(balls,m,n=5200,leaf=.085,seed=2): # a tree top: real leaves laid over round clumps
    r=np.random.default_rng(seed); V=[];F=[]; A=np.array([b[3]**2 for b in balls]); A/=A.sum()
    for i in range(n):
        x,y,z,q=balls[r.choice(len(balls),p=A)]; d=r.normal(size=3); d/=np.linalg.norm(d); rr=q*r.uniform(.82,1.06); p=np.array([x,y,z])+d*rr; up=d+r.normal(size=3)*.55; up/=np.linalg.norm(up); t=np.cross(up,r.normal(size=3)); t/=np.linalg.norm(t); s=np.cross(up,t); L=leaf*r.uniform(.7,1.3); k=len(V); V+=[p-t*L,p+s*L*.5+up*L*.12,p+t*L,p-s*L*.5+up*L*.12,p]; F+=[(k,k+1,k+4),(k+1,k+2,k+4),(k+2,k+3,k+4),(k+3,k,k+4)]
    me=mesh(V,F); me.materials.append(m); return me
def tree(x,y,z,s,leaves,bark,fruit=None,seed=2,n=5200):
    B=[(0,0,2.5,.85),(.62,.1,2.1,.62),(-.62,0,2.15,.62),(.1,-.3,2.0,.6),(.25,.2,3.05,.55),(-.3,-.1,2.95,.52)]; key=('crown',seed,leaves.name,n)
    if key not in MATS: MATS[key]=crown(B,leaves,n,seed=seed)
    obj(MATS[key],None,(x,y,z),(0,0,seed*1.7),(s,)*3); inner=mat('#1f5a2a',rough=.9)
    for a,b,c,q in B: p=Matrix.Rotation(seed*1.7,3,'Z')@Vector((a,b,c)); ball(x+p.x*s,y+p.y*s,z+p.z*s,q*s*.86,inner,seg=16)
    for (a,b,r1,r2) in (((0,0,-.05),(.05,0,.9),.2,.13),((.05,0,.85),(0,0,1.9),.135,.1),((.02,0,1.1),(.5,.05,1.9),.08,.05),((.02,0,1.15),(-.5,0,1.95),.08,.05)):
        d=Vector(b)-Vector(a); c=(Vector(a)+Vector(b))/2*s; cyl(x+c.x,y+c.y,z+c.z,r1*s,d.length*s*1.06,bark,rot=d.to_track_quat('Z','Y').to_euler(),r2=r2*s,v=20)
    if fruit:
        rr=random.Random(seed*7+int(x*9))
        for i in range(26):
            a,b,c,q=rr.choice(B); t=rr.uniform(-2.9,-.2); u=rr.uniform(-.5,.6); ball(x+(a+math.cos(t)*math.cos(u)*q*1.02)*s,y+(b+math.sin(t)*math.cos(u)*q*1.02)*s,z+(c+math.sin(u)*q)*s,.085*s,fruit,seg=16)
def puff(x,y,z,s,m,seed=1,n=12): # a cloud of soft balls
    r=random.Random(seed)
    for i in range(n): a=(i/(n-1)-.5)*2; ball(x+a*1.7*s+r.uniform(-.1,.1)*s,y+r.uniform(-.3,.3)*s,z+(1-a*a)*.38*s+r.uniform(-.1,.14)*s,(.34+.4*(1-a*a)+r.uniform(-.06,.1))*s,m,seg=24)
def fan(x,y,z,rs,yaw=0,armsup=.35,s=1.): # one rounded little spectator
    SH=['#e8506e','#f2b632','#3fa9e0','#5fb56a','#ef8a3c','#9b6fd6','#f4f1fa','#2f6fb5']; SK=['#f2bd8f','#8d5a3a','#d9a077','#5e3a24']; HA=['#3a2417','#16100e','#c98a3a','#6b3a1c','#8d8d98']; a=mat(rs.choice(SH),'cloth',.5,.9); k=mat(rs.choice(SK),rough=.5,sss=.1); h=mat(rs.choice(HA),rough=.7)
    ball(x,y,z+.3*s,.24*s,a,(1,.8,1.45),seg=16); ball(x,y,z+.83*s,.185*s,k,(.95,.95,1.05),seg=16); ball(x,y+.03*s,z+.9*s,.19*s,h,(1.03,1,.86),seg=16)
    if rs.random()<armsup:
        for q in (-1,1): cyl(x+q*.28*s,y,z+.78*s,.05*s,.5*s,k,rot=(0,q*.3,0),v=10)
def light(kind,x,y,z,power,col='#ffffff',size=2.,at=None,sizey=None,spot=.8,blend=.5):
    L=bpy.data.lights.new('l',kind); L.energy=power; L.color=lin(col)[:3]
    if kind=='AREA': L.size=size; L.shape='RECTANGLE' if sizey else 'SQUARE'; L.size_y=sizey or size
    elif kind=='SUN': L.angle=size
    else: L.shadow_soft_size=size
    if kind=='SPOT': L.spot_size=spot; L.spot_blend=blend
    o=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector(at if at else (0,3,0))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler(); o.visible_glossy=kind!='AREA'; return o
def sky(stops,strength=1.): # colors from the horizon up
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; g=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); l.new(g.outputs['Generated'],s.inputs[0]); l.new(s.outputs['Z'],r.inputs[0]); e=r.color_ramp.elements
    for i,(p,c) in enumerate(stops): q=e[i] if i<2 else e.new(p); q.position=p; q.color=lin(c)
    l.new(r.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=strength
def haze(density,col='#ffffff',size=(40,40,12),at=(0,6,5)):
    m=bpy.data.materials.new('h'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); v=n.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=density; v.inputs['Color'].default_value=lin(col); o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(v.outputs[0],o.inputs['Volume']); bpy.ops.mesh.primitive_cube_add(size=1,location=at); bpy.context.object.scale=size; bpy.context.object.data.materials.append(m)
def start(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); rnd.seed(3)
def camera(y=-9.6,z=1.4,tilt=0.,fov=40,blur=0.,focus=9.,shift=0.):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(0,y,z); o.rotation_euler=(pi/2+tilt,0,0); c.sensor_fit='VERTICAL'; c.angle=math.radians(fov); c.shift_y=shift; bpy.context.scene.camera=o
    if blur: c.dof.use_dof=True; c.dof.focus_distance=focus; c.dof.aperture_fstop=blur
def shoot(path,w=1920,samples=128,exposure=0.,look='None'):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=3; c.sample_clamp_indirect=6; c.caustics_reflective=c.caustics_refractive=False; c.volume_bounces=0; c.volume_step_rate=2 if hasattr(c,'volume_step_rate') else 0
    v=s.view_settings; v.view_transform='Khronos PBR Neutral'; v.exposure=exposure; s.render.resolution_x=w; s.render.resolution_y=round(w*9/16); s.render.use_persistent_data=False; s.render.image_settings.file_format='JPEG'; s.render.image_settings.quality=93; s.render.filepath=str(path); bpy.ops.render.render(write_still=True)
