# Score for the reel, 30 s. Tonal only: no noise, no hats, no whooshes. usage: python3 studio/music.py out.wav
import numpy as np, wave, sys
sr=44100;D=30;n=sr*D;t=np.arange(n)/sr
dry=np.zeros((n,2));wet=np.zeros((n,2))
hz=lambda m:440*2**((m-69)/12)
def add(at,x,pan=0,g=1,send=.5):
    i=int(at*sr);m=min(len(x),n-i)
    if m<=0 or i<0: return
    s=np.stack([x[:m]*np.sqrt((1-pan)/2),x[:m]*np.sqrt((1+pan)/2)],1)*g*1.4
    dry[i:i+m]+=s;wet[i:i+m]+=s*send
def T(d): return np.arange(int(d*sr))/sr
def keys(m,d=3.2,b=1.):   # soft felt-piano tone
    x=T(d);f=hz(m);o=sum(np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*x)*a*np.exp(-x*(1.1+.7*h)) for h,a in((1,1),(2,.42*b),(3,.2*b),(4,.1*b),(5,.05*b)))
    return o*np.minimum(1,x/.006)
def pad(m,d):
    x=T(d);e=np.minimum(1,x/1.1)*np.minimum(1,np.maximum(0,(d-x)/1.6));o=0
    for det in(-.05,.04,.0): o=o+sum(np.sin(2*np.pi*hz(m+det)*h*x+h*det*40)/h**2.1 for h in(1,2,3,4))
    return o*e*(1+.08*np.sin(2*np.pi*.2*x+m))
def sub(d=1.6,f0=40,g=6):
    x=T(d);return np.sin(2*np.pi*(f0*x+g*(1-np.exp(-x*15))))*np.exp(-x*2.6)*np.minimum(1,x/.004)
def bell(m,d=4):
    x=T(d);f=hz(m);return (np.sin(2*np.pi*f*x+1.1*np.exp(-x*3)*np.sin(2*np.pi*f*2*x)))*np.exp(-x*1.6)*np.minimum(1,x/.004)
T0,P=4.8,2.4;W=T0+7*P;E=W+3.6;b=P/4
# Am9  Fmaj9  Cadd9  G6   ...  resolves to A major
CH=[[33,57,60,64,71],[29,57,60,64,67],[36,55,60,62,67],[31,55,59,62,69]]
# opening: one long low swell, the plates meet at 2.9 s
for m,g in((33,.1),(45,.07),(52,.05),(57,.04),(64,.03)): add(.1,pad(m,5.6),.0,g*.55,.6)
for i,m in enumerate((69,76,81,88)): add(.7+i*.5,bell(m),(-1)**i*.4,.045,1)
add(2.85,sub(2.6,36,9),0,.42,.25)
for m in(57,64,69,76): add(2.85,keys(m,4.5),.1,.1,.8)
for i in range(8):
    c=CH[i%4] if i<7 else CH[1];at=T0+i*P if i<7 else W;du=P if i<7 else 3.6
    for j,m in enumerate(c): add(at-.25,pad(m,du+1.7),(-.5,.3,-.2,.5,0)[j],.026 if j else .05,.5)
    add(at,sub(1.5,hz(c[0]+12 if c[0]<30 else c[0])/1.0 if hz(c[0])>36 else 43,4),0,.34,.1)   # lands with each project
    add(at,keys(c[1]+12,3),-.2,.1,.7);add(at,keys(c[3]+12,3),.3,.09,.7)
    add(at+2*b,sub(.5,46,3),0,.13,.05)
    arp=[c[1],c[3],c[4],c[2]+12,c[4],c[3]+12,c[2]+12,c[4]+12]
    for k in range(int(du/(b/2))): add(at+k*b/2,keys(arp[k%8]+12,1.7,.7),.65*np.sin(k*1.7+i),.075+.03*(k%4==0),.8)
# last lift, then home
for i,m in enumerate((64,67,71,74,76,79,83,88)): add(E-1.2+i*.15,bell(m,2.5),(-1)**i*.5,.022,1)
add(E+.35,sub(3.2,36.7,10),0,.46,.25)
for j,m in enumerate((33,45,57,61,64,69,71)): add(E+.2,pad(m,5.4),(-1)**j*.3,.03,.6)
for i,m in enumerate((57,64,69,73,76,81,85)): add(E+.35+i*.07,keys(m,4.5),-.5+i*.16,.1,.9)
for i,m in enumerate((88,85,81,76)): add(E+1.6+i*.55,bell(m),(-1)**i*.4,.04,1)
# reverb from many quiet echoes, each one dark: smooth tail without any hiss
def fb(x,d,g,lp):
    d=int(d*sr);y=x.copy();N=1<<21;F=np.fft.rfftfreq(N,1/sr)
    return np.fft.irfft(np.fft.rfft(x,N)*np.exp(-2j*np.pi*F*d/sr)*g/(1-g/(1+(F/lp)**2)*np.exp(-2j*np.pi*F*d/sr)),N)[:n]
rv=np.zeros((n,2))
for c in(0,1):
    for k,d in enumerate((.0297,.0371,.0411,.0437,.0533,.0617,.0719,.0839)): rv[:,c]+=fb(wet[:,c]*.7+wet[:,1-c]*.3,d+c*.0013,.9**(d/.04)*.98,2600)*(-1)**k/8
    N=1<<21;F=np.fft.rfftfreq(N,1/sr);rv[:,c]=np.fft.irfft(np.fft.rfft(rv[:,c],N)/(1+(F/3500)**4)*(F/(F+90)),N)[:n]
x=dry+rv*.55*np.abs(dry).max()/np.abs(rv).max()
N=1<<21;F=np.fft.rfftfreq(N,1/sr)
for c in(0,1): x[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],N)/(1+(F/9000)**6),N)[:n]
x/=np.abs(x).max();x=np.tanh(x*1.15)*.8
x*=(np.minimum(1,t/.5)*np.minimum(1,(D-t)/2.2))[:,None]
X=np.abs(np.fft.rfft(x[:,0]))**2;f=np.fft.rfftfreq(n,1/sr);print('energy above 5 kHz: %.4f%%'%(100*X[f>5000].sum()/X.sum()))
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes())
