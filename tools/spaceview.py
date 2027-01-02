# What Star Guardian looks out at: our planet below with seas, land and weather, a ringed giant, a moon and a glowing cloud of gas
from setkit import *
def nodes(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links
def noise(n,l,vec,scale,detail=10,rough=.58,dist=0.): t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=detail; t.inputs['Roughness'].default_value=rough; t.inputs['Distortion'].default_value=dist; l.new(vec,t.inputs['Vector']); return t.outputs['Fac']
def ramp(n,l,f,stops):
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    for i,(p,c) in enumerate(stops): q=e[i] if i<2 else e.new(p); q.position=p; q.color=lin(c) if isinstance(c,str) else (c,c,c,1)
    l.new(f,r.inputs[0]); return r.outputs[0]
def math2(n,l,op,a,b):
    m=n.new('ShaderNodeMath'); m.operation=op
    for i,v in enumerate((a,b)):
        if isinstance(v,(int,float)): m.inputs[i].default_value=v
        else: l.new(v,m.inputs[i])
    return m.outputs[0]
def rim(name,col,strength,power,lo=.0): # air glowing at the edge of a planet
    m,n,l=nodes(name); n.clear(); o=n.new('ShaderNodeOutputMaterial'); t=n.new('ShaderNodeBsdfTransparent'); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=lin(col); e.inputs[1].default_value=strength; x=n.new('ShaderNodeMixShader'); w=n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.5; q=w.outputs['Facing']; f=math2(n,l,'MULTIPLY',math2(n,l,'POWER',q,power),math2(n,l,'SUBTRACT',1.,math2(n,l,'POWER',q,power*5))); l.new(f,x.inputs[0]) # brightest just above the ground, fading out into space
    l.new(t.outputs[0],x.inputs[1]); l.new(e.outputs[0],x.inputs[2]); l.new(x.outputs[0],o.inputs[0]); return m
def make(path='../src/sets/space.jpg',wide=1920,samples=64):
    start(); w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; g=n.new('ShaderNodeTexCoord').outputs['Generated']; bg=n['Background']
    def mul(a,c): x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1; l.new(a,x.inputs[6]); l.new(c,x.inputs[7]); return x.outputs[2]
    def add(a,c): x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='ADD'; x.inputs['Factor'].default_value=1; l.new(a,x.inputs[6]); l.new(c,x.inputs[7]); return x.outputs[2]
    cloud=ramp(n,l,noise(n,l,g,2.3,12,.62,.9),[(.42,'#000000'),(.58,'#2a0f4a'),(.70,'#8a2a78'),(.84,'#ff8a5a')]); veil=ramp(n,l,noise(n,l,g,3.4,12,.6,.5),[(.40,.06),(.66,1.)]); blue=ramp(n,l,noise(n,l,g,1.7,10,.6,1.4),[(.44,'#02030a'),(.62,'#08204a'),(.80,'#1d78a8')]); sky9=add(mul(cloud,veil),blue)
    for sc,lo,c in ((240,.045,'#ffffff'),(120,.030,'#cfe2ff'),(60,.018,'#ffe2b0')):
        v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sc; l.new(g,v.inputs['Vector']); sky9=add(sky9,ramp(n,l,v.outputs['Distance'],[(0,c),(lo*3.2,'#000000')]))
    l.new(sky9,bg.inputs[0]); bg.inputs[1].default_value=1.35
    # the planet below
    m,n,l=nodes('earth'); b=n['Principled BSDF']; o=n.new('ShaderNodeTexCoord').outputs['Object']; land=noise(n,l,o,9,14,.60,.25); mask=ramp(n,l,land,[(.515,0.),(.535,1.)]); green=ramp(n,l,noise(n,l,o,26,10,.6),[(.30,'#1d5a2a'),(.48,'#3f8a3a'),(.60,'#a89a58'),(.74,'#e8dcb0')]); sea=ramp(n,l,land,[(.36,'#04184a'),(.49,'#0a4a96'),(.52,'#2aa0c0')])
    x=n.new('ShaderNodeMix'); x.data_type='RGBA'; l.new(mask,x.inputs['Factor']); l.new(sea,x.inputs[6]); l.new(green,x.inputs[7]); l.new(x.outputs[2],b.inputs['Base Color']); l.new(ramp(n,l,mask,[(0,.16),(1,.85)]),b.inputs['Roughness']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; l.new(math2(n,l,'MULTIPLY',mask,land),bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    E=(0,62,-127.5); ball(*E,120,m,rot=(.5,.3,1.1),seg=256)
    m,n,l=nodes('cloud'); b=n['Principled BSDF']; b.inputs['Base Color'].default_value=(1,1,1,1); b.inputs['Roughness'].default_value=1; o=n.new('ShaderNodeTexCoord').outputs['Object']; a=math2(n,l,'MULTIPLY',ramp(n,l,noise(n,l,o,11,15,.66,1.3),[(.50,0.),(.68,1.)]),ramp(n,l,noise(n,l,o,4,6,.5),[(.38,.1),(.60,1.)])); l.new(a,b.inputs['Alpha']); ball(*E,120.5,m,rot=(1.2,.1,.4),seg=256)
    ball(*E,121.1,rim('air','#7ac8ff',1.5,5.),seg=256); ball(*E,122.8,rim('air2','#3f8dff',.8,7.),seg=256)
    # a giant with rings
    m,n,l=nodes('giant'); b=n['Principled BSDF']; o=n.new('ShaderNodeTexCoord').outputs['Object']; s=n.new('ShaderNodeSeparateXYZ'); l.new(o,s.inputs[0]); z=math2(n,l,'ADD',math2(n,l,'MULTIPLY',s.outputs[2],.5),math2(n,l,'MULTIPLY',noise(n,l,o,5,10,.65,2.2),.075)); z=math2(n,l,'ADD',z,.46)
    l.new(ramp(n,l,z,[(0,'#7a3a22'),(.12,'#c87a48'),(.22,'#f0c890'),(.30,'#b8663a'),(.38,'#f5d9a8'),(.47,'#d98a4e'),(.53,'#fae6c4'),(.60,'#a85a34'),(.68,'#e8b074'),(.78,'#f4dcb0'),(.88,'#b06a40'),(1,'#6a3420')]),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8; G=(44,150,27); R=(.42,.30,0); ball(*G,19,m,rot=R,seg=128); ball(*G,19.7,rim('haze','#ffc890',.9,4.),seg=96)
    V=[];F=[];N=220
    for r in (25,42): V+=[(r*math.cos(i*2*pi/N),r*math.sin(i*2*pi/N),0) for i in range(N)]
    F=[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]; m,n,l=nodes('ring'); b=n['Principled BSDF']; o=n.new('ShaderNodeTexCoord').outputs['Object']; L=n.new('ShaderNodeVectorMath'); L.operation='LENGTH'; l.new(o,L.inputs[0]); c=n.new('ShaderNodeCombineXYZ'); l.new(L.outputs['Value'],c.inputs[0]); q=noise(n,l,c.outputs[0],.55,12,.8); l.new(ramp(n,l,q,[(.3,'#7a5a48'),(.55,'#e8cfa8'),(.7,'#fff2d8')]),b.inputs['Base Color']); l.new(ramp(n,l,q,[(.36,.05),(.46,.85),(.55,.25),(.62,.95)]),b.inputs['Alpha']); b.inputs['Roughness'].default_value=1; obj(mesh(V,F),m,G,(R[0]+.1,R[1]+.12,0))
    ball(-66,175,23,8.5,mat('#c9ccd8','rock',4,1,bump=1,tone=1.2),seg=96)
    light('SUN',-60,-40,60,5.2,'#fff3dd',.02,at=(0,60,-10)); light('SUN',60,90,20,.5,'#5f8cff',.1,at=(0,60,-20)); camera(0,0,.02,60); bpy.context.scene.camera.data.clip_end=3000; shoot(path,wide,samples,.1)
if __name__=='__main__': make(*([sys.argv[1],int(sys.argv[2]),int(sys.argv[3])] if len(sys.argv)>3 else []))
