#!/usr/bin/env python3
"""Builds the 3D players from MakeHuman's public domain (CC0) human data.
Adults only. Skin that clothes cover is removed before anything is drawn or saved: only head, neck, forearms and hands remain.
Usage: people.py <makehuman/makehuman/data> [preview folder]"""
import sys, json, struct, base64, pathlib, numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
DATA=pathlib.Path(sys.argv[1]); VIEW=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else None

# ---------- source data ----------
V=[];UV=[];F={};g=None
for l in open(DATA/'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': UV.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': F.setdefault(g,[]).append([[int(y or 0)-1 for y in (x.split('/')+['0'])[:2]] for x in p[1:]])
V=np.array(V);UV=np.array(UV)
def target(name):
    d=np.zeros_like(V)
    for l in open(DATA/'targets'/(name+'.target')):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
SKEL=json.load(open(DATA/'rigs/default.mhskel')); WTS=json.load(open(DATA/'rigs/default_weights.mhw'))['weights']
# our short list of bones
BONES=['pelvis','spine','chest','neck','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR']; B={b:i for i,b in enumerate(BONES)}
def bone_of(n):
    s=n[-1] if n[-2:] in('.L','.R') else ''; b=n[:-2] if s else n
    if b.startswith(('finger','metacarpal','wrist')): return 'hand'+s
    if b.startswith('lowerarm'): return 'farm'+s
    if b.startswith('upperarm'): return 'uarm'+s
    if b.startswith(('clavicle','shoulder','breast')) or b in('spine01','spine02'): return 'chest'
    if b in('spine03','spine04'): return 'spine'
    if b in('spine05','root','pelvis'): return 'pelvis'
    if b.startswith('upperleg'): return 'thigh'+s
    if b.startswith('lowerleg'): return 'shin'+s
    if b.startswith(('foot','toe')): return 'foot'+s
    if b in('neck01','neck02'): return 'neck'
    return 'head'
W=np.zeros((len(V),len(BONES)))
for n,l in WTS.items():
    k=B[bone_of(n)]
    for i,w in l: W[i,k]+=w
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def tris(groups,keep=None):
    out=[]
    for g in groups:
        for f in F[g]:
            v=[x[0] for x in f]
            if keep is not None and not all(keep[i] for i in v): continue
            for k in range(1,len(f)-1): out.append([f[0],f[k],f[k+1]])
    a=np.array(out); return a[:,:,0],a[:,:,1]
def normals(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
    for k in range(3): np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def lap(T,n):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr(); A.data[:]=1
    return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def smooth(P,T,k,amt=.5,pin=None):
    L=lap(T,len(P)); P=P.copy()
    for _ in range(k):
        Q=P+(L@P-P)*amt; P=Q if pin is None else np.where(pin[:,None],P,Q)
    return P
def compact(P,T,*more):
    u,inv=np.unique(T,return_inverse=True); return (P[u],inv.reshape(T.shape))+tuple(m[u] for m in more)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
rng=np.random.default_rng(3); _w=rng.normal(size=(40,3)); _ph=rng.uniform(0,6.28,40)
def noise(P,f,k=0,n=9): # smooth 3D noise from summed waves
    s=0
    for i in range(k,k+n): w=_w[i%40]/np.linalg.norm(_w[i%40]); s=s+np.sin((P@w)*f*(1+.37*((i*7)%5))+_ph[i%40])
    return s/n**.5

def render(parts,path,size=(520,900),yaw=0,box=None):
    """Quick shaded preview using ray casting."""
    import trimesh; from PIL import Image
    P=np.concatenate([p['P'] for p in parts]); o=np.cumsum([0]+[len(p['P']) for p in parts]); T=np.concatenate([p['T']+o[i] for i,p in enumerate(parts)]); C=np.concatenate([p['C'] for p in parts]); N=np.concatenate([p.get('N') if p.get('N') is not None else normals(p['P'],p['T']) for p in parts])
    c,s=np.cos(yaw),np.sin(yaw); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); P=P@R.T; N=N@R.T
    lo,hi=(P.min(0),P.max(0)) if box is None else (np.array(box[0]),np.array(box[1])); w,h=size; k=max((hi[0]-lo[0])/w,(hi[1]-lo[1])/h)*1.04; cx,cy=(lo+hi)[:2]/2
    xs=cx+(np.arange(w)-w/2)*k; ys=cy-(np.arange(h)-h/2)*k; X,Y=np.meshgrid(xs,ys); O=np.stack([X.ravel(),Y.ravel(),np.full(w*h,50.)],1); D=np.tile([0,0,-1.],(w*h,1))
    m=trimesh.Trimesh(P,T,process=False); loc,ri,ti=m.ray.intersects_location(O,D,multiple_hits=False)
    b=trimesh.triangles.points_to_barycentric(P[T[ti]],loc); n=(N[T[ti]]*b[:,:,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; col=(C[T[ti]]*b[:,:,None]).sum(1)
    k0=0
    for q in parts:
        f=(ti>=k0)&(ti<k0+len(q['T'])); k0+=len(q['T'])
        if 'tex' in q or 'EU' in q:
            uv=q['U'] if 'tex' in q else q['EU']*.5+.5; img=q['tex'] if 'tex' in q else EYE; tt=q['T'][ti[f]-(k0-len(q['T']))]; x=(uv[tt]*b[f][:,:,None]).sum(1); s_=img.shape[0]-1; col[f]*=img[np.clip((x[:,1]*s_),0,s_).astype(int),np.clip((x[:,0]*s_),0,s_).astype(int)]
    key=np.array([-.45,.6,.66]); d=np.clip((n@key+.35)/1.35,0,1); lit=col*(.42+.72*d[:,None])+.10*np.clip(1-n[:,2:3],0,1)**2; im=np.tile(np.array([[.36,.62,.66]]),(w*h,1)); im[ri]=np.clip(lit,0,1); Image.fromarray((im.reshape(h,w,3)*255).astype('uint8')).save(path)

# ---------- mesh tools ----------
def split(P,T,*A):
    """Halve every edge, for smoother cloth."""
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.reshape(3,-1)+len(P); a,b,c=T.T; ab,bc,ca=inv
    T2=np.concatenate([np.stack(x,1) for x in((a,ab,ca),(b,bc,ab),(c,ca,bc),(ab,bc,ca))]); return (np.concatenate([P,P[u].mean(1)]),T2)+tuple(np.concatenate([x,x[u].mean(1)]) for x in A)
def clip(P,T,f,*A):
    """Keep the side where f>0, cutting triangles cleanly so hems are straight."""
    P=list(P);f=list(f);A=[list(x) for x in A];made={};out=[]
    def mid(i,j):
        k=(min(i,j),max(i,j))
        if k not in made:
            t=f[i]/(f[i]-f[j]); made[k]=len(P); P.append(P[i]+(P[j]-P[i])*t); f.append(0.)
            for x in A: x.append(x[i]+(x[j]-x[i])*t)
        return made[k]
    for t in T:
        s=[f[i]>0 for i in t]; n=sum(s)
        if n==3: out.append(list(t))
        elif n==1: i=s.index(True); a,b,c=t[i],t[(i+1)%3],t[(i+2)%3]; out.append([a,mid(a,b),mid(a,c)])
        elif n==2: i=s.index(False); a,b,c=t[i],t[(i+1)%3],t[(i+2)%3]; p,q=mid(b,a),mid(c,a); out+=[[b,c,q],[b,q,p]]
    return compact(np.array(P),np.array(out),*[np.array(x) for x in A])
def edge_loop(T):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); s={tuple(x) for x in e}; return np.array([x for x in s if (x[1],x[0]) not in s])
def turn_in(P,T,W,depth,only=None):
    """Fold the open edge inwards so cloth looks like it has thickness."""
    E=edge_loop(T)
    if only is not None: E=np.array([e for e in E if only(P[e[0]]) and only(P[e[1]])])
    n=normals(P,T); u=np.unique(E); m={v:len(P)+i for i,v in enumerate(u)}; P2=np.concatenate([P,P[u]-n[u]*depth]); W2=np.concatenate([W,W[u]])
    return P2,np.concatenate([T]+[np.array([[b,a,m[a]],[b,m[a],m[b]]]) for a,b in E]),W2

# ---------- heads ----------
TEX=1024
def haircol(h): return np.array([[.20,.12,.07],[.10,.075,.065],[.45,.28,.13],[.62,.44,.22],[.40,.16,.08]][h])
def uv_raster(U,T,A):
    """Paint per-vertex values A into texture space."""
    im=np.zeros((TEX,TEX,A.shape[1])); hit=np.zeros((TEX,TEX),bool); q=U*(TEX-1)
    for t in T:
        a,b,c=q[t]; x0,y0=np.floor(q[t].min(0)).astype(int)-1; x1,y1=np.ceil(q[t].max(0)).astype(int)+2; X,Y=np.meshgrid(np.arange(max(x0,0),min(x1,TEX)),np.arange(max(y0,0),min(y1,TEX))); d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9 or X.size==0: continue
        u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d; v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d; w=1-u-v; m=(u>-.02)&(v>-.02)&(w>-.02); 
        if m.any(): im[Y[m],X[m]]=u[m][:,None]*A[t[0]]+v[m][:,None]*A[t[1]]+w[m][:,None]*A[t[2]]; hit[Y[m],X[m]]=True
    from scipy.ndimage import distance_transform_edt as edt
    i=edt(~hit,return_distances=False,return_indices=True); return im[i[0],i[1]]
def face_paint(h,P,N0,skin,hc,sex):
    lo,hi=h['U'].min(0),h['U'].max(0); h['U']=(h['U']-lo)/(hi-lo)*.98+.01
    g=uv_raster(h['U'],h['T'],np.concatenate([N0[h['src']],P[h['src']]],1)); p=g[...,:3]; e=J(N0,'eye.L'); m=J(N0,'oris01','tail'); m5=J(N0,'oris05','tail'); skin=np.array(skin); ax=np.abs(p[...,0]); y=p[...,1]; z=p[...,2]; flat=p.reshape(-1,3)
    G=lambda cx,cy,sx,sy:np.exp(-((ax-cx)/sx)**2-((y-cy)/sy)**2)*(z>e[2]-.75)
    c=np.tile(skin,(TEX,TEX,1)); dark=skin.mean()<.5
    c*=(1+.035*noise(flat*3,2.2).reshape(TEX,TEX)+.02*rng.normal(size=(TEX,TEX)))[...,None]
    def mix(col,a): nonlocal c; a=np.clip(a,0,1)[...,None]; c=c*(1-a)+np.array(col)*a
    mix(skin*[1.10,.72,.70],.30*G(e[0]*1.45,m[1]+.36,.26,.20)); mix(skin*[1.08,.78,.76],.25*G(0,m[1]+.50,.13,.12)) # cheeks and nose
    mix(skin*[.80,.66,.66],.38*G(e[0],e[1]-.01,.24,.14)) # eye sockets
    # lips
    lx=ax/.255; top=m5[1]+.055-.10*lx**2-.018*np.exp(-(lx/.18)**2); bot=m[1]-.075+.11*lx**2; lip=ss(1.02,.93,lx)*ss(-.012,.012,top-y)*ss(-.012,.012,y-bot)*(z>e[2]-.4); mix(skin*([.98,.68,.68] if dark else [.90,.56,.57]),(.75 if sex=='female' else .42)*lip); mid=(top+bot)/2+.012; mix(skin*.42,.75*np.exp(-((y-mid)/.010)**2)*lip)
    # brows: tapered, with hair-like strokes
    bx=(ax-e[0]+.17)/.40; by=e[1]+.225+.075*np.sin(np.clip(bx,0,1)*2.2)-.05*bx; th=.040*(1-.55*np.clip(bx,0,1)); st=.86+.14*np.sin(ax*120+(y-by)*190+noise(flat*6,3).reshape(TEX,TEX)); mix(hc*.8,.92*ss(-.06,.10,bx)*ss(1.05,.80,bx)*np.exp(-((y-by)/(th*1.25))**2)*st*(z>e[2]-.6))
    # lash line, thicker on the upper lid
    for side in('l','r'):
        for k,(rad,amt) in enumerate([(.022,.9),(.014,.45)]):
            v=np.unique([x[0] for f in F[f'helper-{side}-eyelashes-{k+1}'] for x in f]); d,_=cKDTree(P[v]).query(g[...,3:].reshape(-1,3)); mix([.07,.045,.04],amt*np.exp(-(d.reshape(TEX,TEX)/rad)**2))
    # hair roots, so no bald skin shows through
    h['tex']=np.clip(c,0,1); h['C'][:]=1
def eye_image(iris=(.33,.20,.10),n=256):
    y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j]; r=np.hypot(x,y)*1.0; c=np.tile(np.array([.95,.94,.93]),(n,n,1)); a=np.arctan2(y,x); R=.40
    c-=np.array([.05,.13,.14])*ss(.55,1,r)[...,None]; ir=np.array(iris)*(.75+.9*ss(.12,.36,r)+.28*np.sin(a*23)*np.sin(a*9+1))[...,None]; m=ss(R+.02,R-.02,r)[...,None]; c=c*(1-m)+ir*m; m=(ss(R-.09,R-.01,r)*ss(R+.04,R,r)*.75)[...,None]; c=c*(1-m)+.05*m; m=ss(.185,.15,r)[...,None]; c=c*(1-m)+.02*m
    for hx,hy,hr,k in[(-.13,.15,.085,1),(.13,-.12,.04,.55)]: m=(ss(hr,hr*.6,np.hypot(x-hx,y-hy))*k)[...,None]; c=c*(1-m)+m
    c*=(1-.45*ss(.05,.62,y))[...,None]*0+(1-.38*ss(.18,.55,y))[...,None]; return np.clip(c,0,1)
def eyes(P,add):
    for side,s in(('l',1),('r',-1)):
        v=np.unique([x[0] for f in F[f'helper-{side}-eye'] for x in f]); c=(P[v].max(0)+P[v].min(0))/2; R=(P[v,0].max()-P[v,0].min())/2; n=14; p=[];u=[]
        for i in range(n+1):
            for j in range(n*2):
                th=i/n*np.pi*.62; ph=j/(n*2)*2*np.pi; d=np.array([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)]); p.append(c+d*R*.995); u.append(d[:2]/np.sin(np.pi*.5)*.98)
        t=[]; 
        for i in range(n):
            for j in range(n*2): a,b=i*n*2+j,i*n*2+(j+1)%(n*2); t+=[[a,a+n*2,b],[b,a+n*2,b+n*2]]
        w=np.zeros((len(p),len(BONES))); w[:,B['head']]=1; q=add('eye',np.array(p),np.array(t),w,(1,1,1)); q['EU']=np.array(u)
def hair_on(P,h,add,hair,style,nk):
    """Hair is combed from the crown down over the skull. Each lock follows the head, then hangs."""
    import trimesh
    hc=haircol(hair); m=trimesh.Trimesh(P[h['src']],h['T'],process=False); e=J(P,'eye.L'); top=P[h['src'],1].max(); C=np.array([0,e[1]+.30,J(P,'head')[2]+.22]); A,K=(120,24); long=style in(1,3); r2=np.random.default_rng(5+style)
    th=np.linspace(0,2*np.pi,A,endpoint=False) # 0 faces forward
    f=np.cos(th); side=np.abs(np.sin(th)); jag=np.interp(th,np.linspace(0,2*np.pi,43),np.r_[r2.normal(size=42),0]); jag2=np.interp(th,np.linspace(0,2*np.pi,85),np.r_[r2.normal(size=84),0])
    front=ss(.42,.80,f); ear=np.exp(-((np.abs(np.angle(np.exp(1j*th)))-1.62)/.30)**2)
    if long: # shoulder length, parted to one side
        end=np.where(front>0,0,0)+(nk[1]+.10+.10*jag2)*(1-front)+(e[1]+.50+.26*ss(-.2,.9,np.sin(th+.35)))*front; thick=.20
    else: end=(e[1]+.16-.42*ss(-.45,-.85,f))*(1-front)+(e[1]+.70+.05*jag)*front+ear*.30*(1-front); thick=.13
    p=np.zeros((A,K,3)); 
    for j in range(K):
        u=j/(K-1); yy=(top+.02)*(1-u)**1 +end*u; ang=np.arccos(np.clip(1-(u*1.0),-1,1))
        # direction from the skull centre through this height
        elev=np.arcsin(np.clip((yy-C[1])/(top-C[1]+.02),-1,1)); d=np.stack([np.sin(th)*np.cos(elev),np.sin(elev),np.cos(th)*np.cos(elev)],1); O=C+d*6; loc,ri,_=m.ray.intersects_location(O,-d,multiple_hits=False); rad=np.full(A,np.nan); rad[ri]=np.linalg.norm(loc-C,axis=1)
        rad=np.where(np.isnan(rad),np.nanmedian(rad),rad); rad=np.minimum(rad,1.45); k=np.array([.25,.5,.25]); rad=np.convolve(np.r_[rad[-1],rad,rad[0]],k,'valid')
        q=C+d*(rad+thick*(.55+.45*ss(0,.25,u))*(1-(0 if long else .55*ss(.55,1,u))))[:,None]
        if long: # below the ears it hangs rather than following the jaw and neck
            hang=yy<e[1]-.05; rr=np.array([1.02,1.0]); hx=np.sin(th)*1.03; hz=C[2]-.05+np.cos(th)*1.08; b=ss(e[1]+.15,e[1]-.35,yy); curl=.10*ss(.6,1,u)*(1+.5*jag2); q=q*(1-b)[:,None]+np.stack([hx*(1+curl*.6),yy,hz-curl*.2],1)*b[:,None]
        # locks and strands
        lock=.045*np.sin(th*17+jag*1.5+u*2.5)+.020*np.sin(th*29+jag2*2+u*4); out=np.stack([np.sin(th),np.zeros(A),np.cos(th)],1); q=q+(out*.75+np.array([0,.65,0])*(1-u))*(lock*(.35+u)*(1 if long else 1.25))[:,None]
        if not long: q[:,1]+=(.10*ss(.2,.9,f)*ss(.75,.35,u)+.05*jag*ss(.6,.2,u)); q[:,2]+=.05*ss(.3,.9,f)*ss(.3,.7,u)
        p[:,j]=q
    inner=p[:,-1]+(C-p[:,-1])*[.13,0,.13]+[0,.10,0]; p=np.concatenate([p,inner[:,None]],1); n=K+1; I=np.arange(A*n).reshape(A,n); t=[]
    for i in range(A):
        for j in range(n-1): a,b,c,d=I[i,j],I[(i+1)%A,j],I[(i+1)%A,j+1],I[i,j+1]; t+=[[a,c,b],[a,d,c]]
    q=p.reshape(-1,3); t=np.array(t); w=np.zeros((len(q),len(BONES))); w[:,B['head']]=1; g=add('hair',q,t,w,hc)
    if (g['N'][:,1][I[:,2]].mean())<0: g['T']=g['T'][:,::-1]; g['N']=-g['N']
    uu=np.tile(np.linspace(0,1,n),A); tt=np.repeat(th,n); jj=np.repeat(jag2,n); streak=1+.30*np.sin(tt*41+jj*2+uu*4)+.16*np.sin(tt*97+jj*5)+.10*np.sin(tt*17+uu*2.5); shine=1+.55*np.exp(-((uu-.30)/.10)**2); g['C']=np.clip(hc*(streak*shine*(1-.35*ss(.7,1,uu)))[:,None],0,1)
def shade(parts,rays=40):
    """Soft contact shadows, worked out once here so the game does not have to."""
    import trimesh
    o=np.cumsum([0]+[len(q['P']) for q in parts]); P=np.concatenate([q['P'] for q in parts]); N=np.concatenate([q['N'] for q in parts]); T=np.concatenate([q['T']+o[i] for i,q in enumerate(parts)]); m=trimesh.Trimesh(P,T,process=False); g=np.random.default_rng(1); occ=np.zeros(len(P))
    for _ in range(rays):
        d=g.normal(size=P.shape); d/=np.linalg.norm(d,axis=1,keepdims=True); d=d+N*1.02; d/=np.linalg.norm(d,axis=1,keepdims=True); hit=m.ray.intersects_location(P+N*.03,d,multiple_hits=False); dist=np.full(len(P),9.); dist[hit[1]]=np.linalg.norm(hit[0]-(P+N*.03)[hit[1]],axis=1); occ+=np.exp(-dist/1.1)*(dist<9)
    a=1-.62*np.clip(occ/rays*1.25,0,1)
    for i,q in enumerate(parts): x=a[o[i]:o[i+1]]; x=(lap(q['T'],len(x))@x+x)/2; q['C']=q['C']*(np.maximum(x,.8) if q['name']=='eye' else x)[:,None]

# ---------- people ----------
def adult(sex,extra=()):
    P=V+target(f'macrodetails/caucasian-{sex}-young')+target(f'macrodetails/universal-{sex}-young-averagemuscle-averageweight')
    for n,a in extra: P=P+target(n)*a
    return P
def J(P,n,end='head'): return P[SKEL['joints'][f'{n}____{end}']].mean(0)
SMILE=[('expression/units/caucasian/mouth-corner-puller',.75),('expression/units/caucasian/eyebrows-left-inner-up',.25),('expression/units/caucasian/eyebrows-right-inner-up',.25),('expression/units/caucasian/eye-left-opened-up',.35),('expression/units/caucasian/eye-right-opened-up',.35)]
def person(sex,shirt,pants,shoe,skin,hair,style,extra=(),name=''):
    P=adult(sex,tuple(extra)+tuple(SMILE)); parts=[]; el=J(P,'lowerarm01.L'); sh=J(P,'upperarm01.L'); hip=J(P,'upperleg01.L')[1]; kn=J(P,'lowerleg01.L')[1]; an=J(P,'foot.L')[1]; nk=J(P,'neck01'); arm=el-sh
    along=lambda Q:((np.abs(Q[:,0:1])*[1,0,0]+Q*[0,1,1]-sh)@arm)/(arm@arm)
    armw=W[:,[B[b] for b in('uarmL','farmL','handL','uarmR','farmR','handR')]].sum(1); isarm=armw>.5
    def add(name,p,t,w,c,**k): parts.append(dict(name=name,P=p,T=t,W=w,C=np.broadcast_to(np.array(c,float),(len(p),3)).copy(),N=normals(p,t),**k)); return parts[-1]
    # skin that shows: head and neck, forearms and hands. Everything under clothes is left out
    T,_=tris(['body'],isarm); p,t,w=compact(P,T,W); p,t,w=clip(p,t,along(p)-.42,w); add('arms',p,t,w,skin)
    T,tu=tris(['body'],(~isarm)&(P[:,1]>nk[1]-1.4)); f=np.array([(W[v][:,B['head']]+W[v][:,B['neck']]).max()>.3 for v in T]); 
    # keep texture seams: one vertex per (position, uv) pair
    pair=np.stack([T[f].ravel(),tu[f].ravel()],1); u,inv=np.unique(pair,axis=0,return_inverse=True); p=P[u[:,0]]; t=inv.reshape(-1,3); n=normals(P,T)[u[:,0]]; h=add('head',p,t,W[u[:,0]],skin,U=UV[u[:,1]],src=u[:,0]); h['N']=n
    def cloth(name,keep,cut,off,col,sm,wr,freq,fold=.06):
        T,_=tris(['helper-tights'],keep); p,t,w=compact(P,T,W); p=smooth(p,t,sm,.5); p,t,w=split(p,t,w); p=smooth(p,t,2,.5); n=normals(p,t); p=p+n*off(p,w)[:,None]
        for c in cut: p,t,w=clip(p,t,c(p,w),w)
        n=normals(p,t); p=p+n*wr(p,w)[:,None]; p,t,w=turn_in(p,t,w,fold); return add(name,p,t,w,col)
    hem=hip-.55; AW=[B[b] for b in('uarmL','farmL','handL','uarmR','farmR','handR')]; arm_off=lambda p,w:w[:,AW].sum(1)>.5
    def shirt_wr(p,w): # folds: diagonal under the arms, pooling at the waist
        low=ss(nk[1]-1,hem,p[:,1]); r=np.hypot(p[:,0]*.7,p[:,2]); return .035*noise(p*[1.1,.45,1.1],3.2)*(.35+low)+.03*np.sin(p[:,1]*5.5+np.abs(p[:,0])*3.2+noise(p,1.5)*1.2)*ss(sh[1]-2.6,hem+.4,p[:,1])*.8+.02*np.sin(along(p)*26+noise(p,2))*arm_off(p,w)
    cloth('shirt',np.where(isarm,along(P)<.95,P[:,1]>hem-.6),[lambda p,w:np.where(arm_off(p,w),.60-along(p),1),lambda p,w:np.where(arm_off(p,w),1,p[:,1]-hem),lambda p,w:np.where(p[:,1]>nk[1]-.6,np.hypot(p[:,0]/.80,(p[:,2]-nk[2]-.10)/.86)+np.clip(nk[1]+.02-p[:,1],0,9)*3-1,1)],
        lambda p,w:np.where(arm_off(p,w),.10+.13*ss(.05,.6,along(p)),.10+.20*ss(nk[1]-.4,hem+1,p[:,1])),shirt,5,shirt_wr,3)
    q=parts[-1]; w=q['W']; LEG=[B[b] for b in('thighL','shinL','footL','thighR','shinR','footR')]; ARM=[B['uarmL'],B['uarmR']]; y=q['P'][:,1]; x=np.abs(q['P'][:,0])
    mv=w[:,LEG]*.82; w[:,LEG]-=mv; w[:,B['pelvis']]+=mv.sum(1) # the hem hangs from the waist, not from each leg
    mv=w[:,ARM]*(1-ss(sh[0]*.45,sh[0]*.95,x))[:,None]; w[:,ARM]-=mv; w[:,B['chest']]+=mv.sum(1) # the collar stays put when an arm goes up
    e=np.unique(edge_loop(q['T'])); d,_=cKDTree(q['P'][e]).query(q['P']); q['C']*=(1-.20*ss(.19,.15,d)*(.75+.25*np.sin(d*60)))[:,None] # stitched edges
    q['U']=np.stack([np.where(q['N'][:,2]>.15,q['P'][:,0]/4+.5,0),(y-(nk[1]-1.55))/4+.5],1)
    def pants_wr(p,w): return .028*noise(p*[1.2,.5,1.2],3)+.035*np.sin(p[:,1]*8+noise(p,1.4)*1.6)*(ss(kn+.7,kn,p[:,1])*ss(kn-1,kn-.2,p[:,1])+ss(an+1.3,an+.2,p[:,1])*1.2)
    cloth('pants',(~isarm)&(P[:,1]<hip+1.6)&(P[:,1]>an-.5),[lambda p,w:hip+.9-p[:,1],lambda p,w:p[:,1]-(an-.02)],lambda p,w:.07+.13*ss(kn+1.5,an,p[:,1]),pants,4,pants_wr,3)
    # shoes: a smoothed foot with a flat, wider sole
    T,_=tris(['helper-tights'],(P[:,1]<an+1)&(~isarm)); p,t,w=compact(P,T,W); p=smooth(p,t,10,.5); p,t,w=split(p,t,w); p=smooth(p,t,3); n=normals(p,t); lo=p[:,1].min(); p=p+n*.12; p[:,2]+=.10*ss(.6,1.8,p[:,2]-p[:,2].min()-.4)
    p,t,w=clip(p,t,an+.32-p[:,1],w); y=p[:,1]; sole=y<lo+.17; ctr=np.sign(p[:,0:1])*np.abs(p[:,0]).mean(); p[:,1]=np.where(sole,np.maximum(y,lo-.02),y); p=np.where(sole[:,None],np.stack([ctr[:,0]+(p[:,0]-ctr[:,0])*1.06,p[:,1],p[:,2]*1.03],1),p)
    s=add('shoes',p,t,w,shoe); band=ss(lo+.20,lo+.15,p[:,1])[:,None]; s['C']=s['C']*(1-band)+np.array([.97,.97,.96])*band; tongue=(ss(.35,.8,s['N'][:,2])*ss(.3,.7,s['N'][:,1])*ss(lo+.35,lo+.5,p[:,1])*(np.sin(p[:,2]*22)>.1))[:,None]; s['C']=s['C']*(1-tongue*.8)+tongue*.8
    neutral=adult(sex,extra); face_paint(h,P,neutral,skin,haircol(hair),sex); eyes(P,add); hair_on(P,h,add,hair,style,nk)
    # soft shade where cloth folds inwards
    for q in parts:
        if q['name'] in('shirt','pants'): L=lap(q['T'],len(q['P'])); d=((L@q['P']-q['P'])*q['N']).sum(1); d=(L@(L@d)); q['C']*=np.clip(1-d*9,.72,1.12)[:,None]
    for q in parts: # fewer triangles where nobody will notice
        k={'arms':.55,'shirt':.55,'pants':.6,'shoes':.35}.get(q['name'])
        if k:
            import fast_simplification as fs
            p,t=fs.simplify(q['P'].astype('f4'),q['T'].astype('i4'),target_reduction=k); _,i=cKDTree(q['P']).query(p); q.update(**({'U':np.stack([np.where(normals(p.astype(float),t)[:,2]>.15,p[:,0]/4+.5,0),(p[:,1]-(nk[1]-1.55))/4+.5],1)} if 'U' in q else {}),P=p.astype(float),T=t.astype(int),W=q['W'][i],C=q['C'][i],N=normals(p.astype(float),t))
    shade(parts); return P,parts,dict(nk=nk,hip=hip)
EYE=eye_image()
CAST=[
 dict(name='Ava',sex='female',shirt=(1,1,1),pants=(.22,.31,.50),shoe=(.88,.26,.32),skin=(.88,.66,.54),hair=0,style=1),
 dict(name='Marcus',sex='male',shirt=(1,1,1),pants=(.30,.31,.35),shoe=(.20,.22,.28),skin=(.47,.31,.22),hair=1,style=0),
 dict(name='Leo',sex='male',shirt=(1,1,1),pants=(.24,.33,.46),shoe=(.18,.45,.40),skin=(.84,.62,.49),hair=3,style=2,extra=(('head/head-round',.5),)),
 dict(name='Zoe',sex='female',shirt=(1,1,1),pants=(.17,.18,.24),shoe=(.95,.70,.20),skin=(.58,.39,.28),hair=1,style=3,extra=(('head/head-oval',.4),)),
]
MAT={'head':0,'arms':1,'shirt':2,'eye':3,'hair':4,'pants':5,'shoes':5}
def pack(parts,P):
    """20 bytes a vertex: position, material, weight, normal, bone, colour, bone, texture place."""
    joints={k:J(P,b,e) for k,(b,e) in dict(shL=('upperarm01.L','head'),elL=('lowerarm01.L','head'),wrL=('wrist.L','head'),hpL=('upperleg01.L','head'),knL=('lowerleg01.L','head'),anL=('foot.L','head'),eye=('eye.L','head'),neck=('neck01','head'),head=('head','head')).items()}
    X=np.concatenate([q['P'] for q in parts]); k=np.abs(X).max()/32000; o=0; vb=[]; ib=[]
    for q in parts:
        n=len(q['P']); a=np.zeros((n,20),'u1'); a[:,0:6]=np.round(q['P']/k).astype('<i2').view('u1').reshape(n,6); top=np.argsort(-q['W'],1)[:,:2]; w=np.take_along_axis(q['W'],top,1); w=w[:,0]/np.maximum(w.sum(1),1e-9)
        uv=q['U'] if 'U' in q else q['EU']*.5+.5 if 'EU' in q else np.zeros((n,2)); a[:,6]=MAT[q['name']]; a[:,7]=np.round(w*255); a[:,8:11]=np.round(np.clip(q['N'],-1,1)*127).astype('i1').view('u1').reshape(n,3); a[:,11]=top[:,0]; a[:,12:15]=np.round(np.clip(q['C'],0,1)*255); a[:,15]=top[:,1]; a[:,16:20]=np.round(np.clip(uv,0,1)*65535).astype('<u2').view('u1').reshape(n,4)
        vb.append(a); ib.append(q['T']+o); o+=n
    assert o<65536; return dict(scale=float(k),verts=o,joints={a:[round(float(x),4) for x in b] for a,b in joints.items()}),np.concatenate(vb).tobytes(),np.concatenate(ib).astype('<u2').tobytes()
def lighter(parts):
    """A version with about a quarter of the triangles, for small copies and slow TVs."""
    import fast_simplification as fs; out=[]
    for q in parts:
        k={'eye':.5,'head':.66}.get(q['name'],.76); p,t=fs.simplify(q['P'].astype('f4'),q['T'].astype('i4'),target_reduction=k); p=p.astype(float); t=t.astype(int); _,i=cKDTree(q['P']).query(p); n={**q,'P':p,'T':t,'N':q['N'][i],'C':q['C'][i],'W':q['W'][i]}
        for u in('U','EU'):
            if u in q: n[u]=q[u][i]
        if q['name']=='shirt': n['U'][:,1]=n['U'][:,1]
        out.append(n)
    return out
def build(out):
    from PIL import Image; import io
    head=[];blob=b''
    def put(b):
        nonlocal blob
        blob+=b'\0'*(-len(blob)%4); i=len(blob); blob+=b; return [i,len(b)]
    def jpg(a,q): f=io.BytesIO(); Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(f,'JPEG',quality=q); return f.getvalue()
    eye=put(jpg(EYE,88))
    for kw in CAST:
        P,parts,_=person(**kw); m,v,i=pack(parts,P); f=[q for q in parts if q['name']=='head'][0]; low=lighter(parts); lm,lv,li=pack(low,P); m.update(low=dict(scale=lm['scale'],v=put(lv),i=put(li)),name=kw['name'],skin=kw['skin'],v=put(v),i=put(i),face=put(jpg(f['tex'],80))); head.append(m); print(kw['name'],m['verts'],'points',len(i)//6,'triangles, light version',len(li)//6)
        if VIEW: render(parts,VIEW/f"p-{kw['name']}.png",yaw=.3); c=J(P,'head'); render(parts,VIEW/f"h-{kw['name']}.png",size=(600,772),box=([-1.3,c[1]-1.2,-9],[1.3,c[1]+1.7,9]))
    j=json.dumps(dict(bones=BONES,eye=eye,people=head),separators=(',',':')).encode(); j+=b' '*(-(len(j)+4)%4); pathlib.Path(out).write_bytes(struct.pack('<I',len(j))+j+blob); print('wrote',out,round((len(j)+len(blob))/1e6,2),'MB')
if __name__=='__main__': build(pathlib.Path(__file__).parent.parent/'src/people.bin')
