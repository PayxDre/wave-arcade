# Makes the repeating surface textures for the 3D worlds. Red is light and dark, green and blue are which way the bumps lean.
# python3 tools/textures.py [names] -> src/tex/<name>.png (needs numpy and pillow)
import sys,pathlib,numpy as np
from PIL import Image
N=512; OUT=pathlib.Path(__file__).resolve().parent.parent/'src/tex'; rng=np.random.default_rng(7)
Y,X=np.mgrid[0:N,0:N]/N; fx=np.fft.fftfreq(N)*N; FX,FY=np.meshgrid(fx,fx)
def norm(a): a=a-a.mean(); return a/(a.std()+1e-9)
def noise(f,w=.5,sx=1,sy=1): # repeating noise around a size; sx and sy stretch it
    r=np.hypot(FX*sx,FY*sy)+1e-6; return norm(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*np.exp(-(np.log(r/f)/w)**2)).real)
def blur(a,s): return np.fft.ifft2(np.fft.fft2(a)*np.exp(-2*(np.pi*s/N)**2*(FX**2+FY**2))).real
def cells(n,jit=.9): # distance to the nearest and second nearest of scattered points, and which one it is
    k=int(round(n**.5)); g=(np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+.5+jit*(rng.random((k*k,2))-.5))/k
    d1=np.full((N,N),9.); d2=d1.copy(); who=np.zeros((N,N),int)
    for i,(px,py) in enumerate(g):
        dx=np.abs(X-px); dy=np.abs(Y-py); d=np.hypot(np.minimum(dx,1-dx),np.minimum(dy,1-dy))*k; m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); who=np.where(m,i,who); d1=np.where(m,d,d1)
    return d1,d2,who,k*k
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def warp(a,dx,dy): return a[(np.round(Y*N+dy).astype(int))%N,(np.round(X*N+dx).astype(int))%N]
def save(name,tone,height,bump=1.):
    gx=(np.roll(height,-1,1)-np.roll(height,1,1))*bump; gy=(np.roll(height,-1,0)-np.roll(height,1,0))*bump
    f=lambda a:np.clip(np.round(a/4)*4,0,255).astype(np.uint8)
    Image.fromarray(np.dstack([np.clip(np.round(127.5*tone/tone.mean()/2)*2,0,255).astype(np.uint8),f(127.5+127*np.tanh(gx)),f(127.5+127*np.tanh(gy))])).save(OUT/f'{name}.png',optimize=True)
def blades(n,length,wid): # thousands of little leaves of grass, each lit from one side
    h=np.zeros((N,N)); t=np.ones((N,N))*.55
    for i in range(n):
        x0,y0=rng.random(2)*N; a=rng.normal(-np.pi/2,.55); L=length*rng.uniform(.5,1.2); c=rng.uniform(-.6,.6); k=np.arange(0,L,.7); s=k/L; xs=x0+np.cos(a+c*s)*k; ys=y0+np.sin(a+c*s)*k; v=rng.uniform(.75,1.25)
        for o in np.arange(-wid,wid+.1,.7):
            m=abs(o)<=wid*(1-s)+.3; xi=np.round(xs[m]-np.sin(a)*o).astype(int)%N; yi=np.round(ys[m]+np.cos(a)*o).astype(int)%N; h[yi,xi]=i/n*.3+s[m]*.7+(1-abs(o)/(wid+1))*.25; t[yi,xi]=v*(.55+.6*s[m])*(1.08 if o<0 else .94)
    return t,h
T={}
def grass(): t,h=blades(9000,26,1.7); save('grass',blur(t,.5)*(1+.06*noise(4)),blur(h,.8),1.6)
def fur(): # soft strands combed downward in little locks
    h=np.zeros((N,N)); t=np.ones((N,N))*.8; lock=noise(7,.5)*.5; tone=noise(5,.6)
    for i in range(15000):
        x0,y0=rng.random(2)*N; L=rng.uniform(26,58); a=np.pi/2+.55*lock[int(y0),int(x0)]+rng.normal(0,.12); c=rng.uniform(-.35,.35); k=np.arange(0,L,.7); s=k/L; xs=x0+np.cos(a+c*s)*k; ys=y0+np.sin(a+c*s)*k; v=rng.uniform(.8,1.2)*(1+.06*tone[int(y0),int(x0)])
        for o in (-.8,0,.8): m=(1-s)>.1*abs(o); xi=np.round(xs[m]+o).astype(int)%N; yi=np.round(ys[m]).astype(int)%N; h[yi,xi]=.35+.65*s[m]-abs(o)*.18; t[yi,xi]=v*(.74+.36*s[m])
    save('fur',blur(t,.6),blur(h,.8),1.5)
def leaf():
    h=np.zeros((N,N)); t=np.ones((N,N))*.5; n=1500
    for i in range(n):
        x0,y0,a=rng.random(3)*[N,N,6.283]; L=rng.uniform(20,32); R=int(L)+1; yy,xx=np.mgrid[-R:R+1,-R:R+1]; u=(xx*np.cos(a)+yy*np.sin(a))/L; v=(-xx*np.sin(a)+yy*np.cos(a))/(L*.42); wv=(1-u*u); m=(abs(u)<1)&(abs(v)<wv); q=rng.uniform(.72,1.28); yi=(yy+int(y0))[m]%N; xi=(xx+int(x0))[m]%N; h[yi,xi]=i/n*.4+(1-abs(v[m])/(wv[m]+.01))*.5+(.1*np.cos(u[m]*18+abs(v[m])*6)); t[yi,xi]=q*(1-.28*np.exp(-(v[m]*9)**2))*(.82+.28*(1-(v[m]/(wv[m]+.01))**2))
    save('leaf',blur(t,.6),blur(h,.9),2.2)
def dirt():
    d1,d2,w,n=cells(900); r=rng.random(n)[w]; peb=(r>.72)*step(.55,.25,d1*(1+.5*rng.random(n)[w])); b=noise(6,.9)+.6*noise(40,.6); save('dirt',1+.07*b+.05*noise(120,.4)+peb*(.25*(rng.random(n)[w]-.35)),blur(peb*1.3+.16*b+.1*noise(90),1),2.2)
def sand(): d=noise(9,.35,1,.35); save('sand',1+.05*noise(200,.3)+.05*d,blur(.5*d+.18*noise(150,.4),.8),1.3)
def wood():
    b=noise(3,.5,.5,.06)*.5; rings=np.sin((Y*7+.16*noise(2.5,.5,1.2,.5)+b*.1)*2*np.pi*2); gr=noise(150,.5,9,.5); gr2=noise(60,.6,10,.4); save('wood',1+.09*rings+.07*gr+.07*gr2,blur(.25*rings+.5*gr+.35*gr2,.7),.9)
def planks(): # six boards, each cut from a different part of the tree, running left to right
    n=6; r=np.floor(Y*n).astype(int); off=rng.random(n)[r]; xx=((X+off)%1); q=np.floor(xx*2).astype(int); e=np.minimum(np.abs(Y*n-np.round(Y*n))/n,np.abs(xx*2-np.round(xx*2))/2)*N; gap=step(.6,2.6,e); g1=noise(150,.5,9,.5); g2=noise(50,.6,11,.5); k=.8+.4*rng.random((n,2))[r,q]; w=warp(np.sin((Y*9+.2*noise(3,.5,1.5,.5))*12.566),off*N*3,r*77)
    nail=np.zeros((N,N)); 
    for i in range(n):
        for s in (0,.5):
            for dx in (.02,-.02):
                for dy in (.25,.75):
                    x0=(s+dx-np.unique(off[r==i])[0])%1; ddx=np.abs(X-x0); ddx=np.minimum(ddx,1-ddx); nail=np.maximum(nail,step(4,2.5,np.hypot(ddx,Y-(i+dy)/n)*N))
    save('planks',k*(1+.07*w+.07*g1+.07*g2)*(.35+.65*gap)*(1-.45*nail),blur(gap*2.2+.28*g1+.2*g2+.12*w-nail*.9,.8),1.4)
def bark(): a=noise(14,.5,.5,2.6); c=noise(50,.5,.6,2); h=-np.abs(a)*1.1+.35*c; save('bark',1+.22*norm(h),blur(h,.9),1.6)
def brick():
    rows,co=8,4; r=np.floor(Y*rows).astype(int); xx=(X*co+.5*(r%2))%co; q=np.floor(xx).astype(int); wob=.05*noise(40,.5); ex=np.minimum(xx%1,1-xx%1)/co*N; ey=np.minimum((Y*rows)%1,1-(Y*rows)%1)/rows*N; e=np.minimum(ex,ey)+wob*18; m=step(3,7,e); k=.78+.44*rng.random((rows,co))[r,q]; gr=noise(90,.6); pit=step(1.2,2.2,noise(45,.5)); save('brick',np.where(m>.5,k*(1+.08*gr)-.16*pit,1.12+.05*gr)*(.8+.2*np.abs(2*m-1)),blur(m*2.6+.18*gr-pit*.5,1),1.5)
def stone(): d1,d2,w,n=cells(64,.8); e=step(.03,.2,d2-d1+.03*noise(30)); k=.8+.4*rng.random(n)[w]; gr=noise(30,.9); save('stone',k*(1+.09*gr+.05*noise(150,.4))*(.5+.5*e),blur(e*2.4+.35*gr+.15*noise(100),1),1.5)
def rock(): a=sum(np.abs(noise(f,.45))*(3/f)**.5 for f in (3,7,15,32,70)); save('rock',1-.16*norm(a)+.05*noise(150,.4),blur(norm(a)*.75,.9),1.5)
def plaster(): a=noise(22,.8); save('plaster',1+.035*a+.03*noise(5,.5)+.025*noise(160,.4),blur(.3*a+.2*noise(80,.5),.8),.9)
def cloth():
    n=32; u=(X*n)%1; v=(Y*n)%1; over=((np.floor(X*n)+np.floor(Y*n))%2).astype(bool); a=np.sin(u*np.pi)*(.6+.4*np.sin(v*np.pi)); b=np.sin(v*np.pi)*(.6+.4*np.sin(u*np.pi)); h=np.where(over,a,b); th=np.where(over,np.sin(v*50),np.sin(u*50)); save('cloth',.7+.45*h+.05*th+.05*noise(12),blur(h*1.4+.1*th,.7),1.3)
def carpet(): a=noise(95,.4); b=noise(45,.5); save('carpet',1+.16*a+.1*b+.04*noise(5),blur(.9*a+.4*b,.7),.9)
def metal(): a=noise(160,.5,22,.25); sc=step(2.4,3.2,np.abs(noise(50,.5,9,.3))); save('metal',1+.05*a+.05*noise(4)+.06*sc,blur(.4*a+.5*sc,.5),.8)
def tiles():
    n=4; ex=np.minimum((X*n)%1,1-(X*n)%1)/n*N; ey=np.minimum((Y*n)%1,1-(Y*n)%1)/n*N; e=np.minimum(ex,ey); m=step(2,4,e); rim=step(3,13,e); k=.93+.14*rng.random((n,n))[np.floor(Y*n).astype(int),np.floor(X*n).astype(int)]; save('tiles',np.where(m>.5,k*(1+.03*noise(6)+.012*noise(90)),.66)*(.94+.06*rim),blur(m*1.4+rim*1.6+.12*noise(9),1),1.3)
def court(): a=noise(170,.35); d1,d2,w,n=cells(4900,1); g=step(.5,.2,d1)*(rng.random(n)[w]-.5); save('court',1+.09*a+.3*g+.03*noise(5),blur(.5*a+1.2*np.abs(g)*2,.6),1.)
def scales():
    rows,co=12,8; h=np.zeros((N,N)); k=np.zeros((N,N)); top=np.full((N,N),-9.)
    for o in range(0,3):
        r=np.floor(Y*rows).astype(int)-1+o; xx=X*co+.5*(r%2); q=np.floor(xx).astype(int); u=xx%1-.5; v=Y*rows-r; d=np.hypot(u*2,(v-.25)*1.15 if 0 else np.maximum(v-.35,0)*1.5); m=(d<1)&(v>=0)&(r>top); top=np.where(m,r,top); h=np.where(m,np.sqrt(np.clip(1-d*d,0,1))+v*.25,h); k=np.where(m,.85+.3*rng.random((rows,co))[r%rows,q%co],k)
    save('scales',k*(.5+.6*h),blur(h*2,.9),1.4)
def leather(): d1,d2,w,n=cells(2500,1); e=step(.0,.35,d2-d1); save('leather',.82+.2*e+.03*noise(5),blur(e*1.1,.8),1.2)
def ice(): a=np.abs(noise(6,.4)); c=step(.10,.0,a); save('ice',1+.16*c+.05*noise(5)+.02*noise(100),blur(c*.8+.2*noise(20),1),1.)
ALL=[grass,fur,leaf,dirt,sand,wood,planks,bark,brick,stone,rock,plaster,cloth,carpet,metal,tiles,court,scales,leather,ice]
for f in ALL:
    if len(sys.argv)<2 or f.__name__ in sys.argv[1:]: f(); print(f.__name__,(OUT/f'{f.__name__}.png').stat().st_size//1024,'KB')
