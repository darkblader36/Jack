# Música y efectos sintetizados + voz -> mezcla.wav (48 kHz estéreo). La música dura 68 compases justos: hace bucle.
import wave,numpy as np,os,subprocess
from numpy import pi
D=os.path.dirname(os.path.abspath(__file__)); SR=48000
w=wave.open(D+'/voz.wav'); voz=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.; N=len(voz); T=N/SR; rng=np.random.default_rng(3)
def load(f):
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{D}/src/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32).astype(float); return x/np.abs(x).max()
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def lp(x,k): # paso bajo por FFT
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/k)**4),len(x))
def hp(x,k): return x-lp(x,k)
mus=np.zeros((N,2))
def put(buf,x,t,g=1,pan=0,wrap=False):
    i=int(t*SR); idx=np.arange(i,i+len(x))
    if wrap: idx%=N
    else: idx=idx[idx<N]; x=x[:len(idx)]
    np.add.at(buf,(idx,0),x*g*(1-max(0,pan))); np.add.at(buf,(idx,1),x*g*(1+min(0,pan)))
def pluck(m,d=.5): t=tt(d); f=hz(m); return (np.sin(2*pi*f*t)+.45*np.sin(4*pi*f*t)*np.exp(-9*t)+.2*np.sin(8*pi*f*t)*np.exp(-22*t))*np.exp(-6.5*t)*np.minimum(1,t/.004)
def bass(m,d=.42): t=tt(d); f=hz(m); return np.tanh(1.6*(np.sin(2*pi*f*t)+.35*np.sin(4*pi*f*t)))*np.exp(-4*t)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
def kick(): t=tt(.22); return np.sin(2*pi*(48*t+10*(1-np.exp(-28*t))))*np.exp(-15*t)
def snap(): t=tt(.14); return hp(rng.standard_normal(len(t)),1300)*np.exp(-34*t)*.5
def hat(): t=tt(.05); return hp(rng.standard_normal(len(t)),6500)*np.exp(-85*t)*.4
BAR=T/68; b=BAR/4
ch=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
mel=[[76,None,74,72,None,69,None,72],[77,None,76,72,None,69,None,None],[79,None,76,None,74,None,72,None],[74,None,71,None,67,None,71,None]]
for k in range(68):
    t0=k*BAR; r,c=ch[k%4]; quiet=49.8<=t0+BAR/2<52.3
    for q,m in [(0,r),(1.5,r),(2,r+7),(3,r+12 if k%2 else r)]: put(mus,bass(m),t0+q*b,.30,0,True)
    for q in (.5,1.5,2.5,3.5):
        for j,m in enumerate(c): put(mus,pluck(m,.3),t0+q*b+j*.004,.085,(-.35,0,.35)[j],True)
    if (k//4)%3!=1:
        for i,m in enumerate(mel[k%4]):
            if m: put(mus,pluck(m),t0+(i*.5+(.06 if i%2 else 0))*b,.10,.25,True)
    if not quiet:
        for q in (0,2): put(mus,kick(),t0+q*b,.42,0,True)
        for q in (1,3): put(mus,snap(),t0+q*b,.20,-.1,True)
        for q in np.arange(0,4,.5): put(mus,hat(),t0+(q+(.06 if q%1 else 0))*b,.10 if q%1 else .06,.3,True)
fx=np.zeros((N,2))
def pop(f=520,d=.11): t=tt(d); return np.sin(2*pi*np.cumsum(f*(1+1.3*t/d))/SR)*np.exp(-26*t)*np.minimum(1,t/.003)
def whoosh(d=.42): t=tt(d); n=rng.standard_normal(len(t)); return (lp(hp(n,350),1800)*np.sin(pi*t/d)**2+.5*lp(hp(n,1800),5200)*np.clip(np.sin(pi*(t/d)**2),0,1)**3)*1.1
def ding(m=84): t=tt(1.); return sum(np.sin(2*pi*hz(m+o)*t)*np.exp(-(5+2*i)*t)*g for i,(o,g) in enumerate([(0,.6),(12,.25),(19,.12)]))
def win(): x=np.zeros(int(1.3*SR)); [x.__iadd__(np.pad(ding(m),(int(i*.08*SR),0))[:len(x)]*.6 if False else np.resize(np.pad(ding(m)*.55,(int(i*.08*SR),len(x))),len(x))) for i,m in enumerate((76,79,84,88))]; return x
def buzz(): t=tt(.42); return lp(np.sign(np.sin(2*pi*116*t))+np.sign(np.sin(2*pi*123*t)),1500)*.4*np.minimum(1,(.42-t)/.05)
def boing(): t=tt(.5); return np.sin(2*pi*np.cumsum(190+130*np.sin(2*pi*9*t)*np.exp(-4*t)+90*t)/SR)*np.exp(-6*t)
def thud(): t=tt(.28); return np.sin(2*pi*(58*t+7*(1-np.exp(-30*t))))*np.exp(-12*t)+.25*lp(rng.standard_normal(len(t)),900)*np.exp(-30*t)
def tick(): t=tt(.07); return np.sin(2*pi*1250*t)*np.exp(-65*t)
def click(): t=tt(.03); return np.sin(2*pi*2300*t)*np.exp(-160*t)
def drop(): t=tt(.12); return np.sin(2*pi*np.cumsum(620+1500*(t/.12)**2)/SR)*np.exp(-20*t)
P=lambda x,t,g,p=0:put(fx,x,t,g,p)
for t in (3.1,5.4,7.6,9.2,10.3,14.5,17.7,19.9,21.85,24.65,26.95,42.35,58.4,60.65,71.55,74.6,76.55,84.35,89.2,91.3,97.25,99.6,101.6,110.6,115.1,117.3,118.75,119.8,127.7,129.9,139.6,141.35,143.6,149.65,154.7,157.25,159.6): P(whoosh(),t-.1,.30)
for t in (1.8,5.7,10.5,10.9,15.4,20.5,27.1,30.25,31.33,32.68,33.48,35.1,35.94,36.84,37.7,39.3,42.5,43.55,44.5,46.1,47.93,61.05,62.6,64.8,66.6,69.05,70,76.7,79.9,82,82.62,83.24,92,95.7,102.6,104.45,105.55,125.2,125.5,131.3,131.82,132.34,132.86,133.38,142.6,145,146.5,149.8,150.4,150.53,150.66,150.79,150.92,151.05,153.05,154.9,156.35): P(pop(470+rng.integers(0,200)),t,.30)
for t in (17.9,41.1,67.9,70.3,98.7,138.85,143.8): P(buzz(),t,.17)
for t in (17.85,23.3,25.6,85.5,124.9,137.3): P(thud(),t,.5)
for t in (12.6,23.35,54.2,71.75,87.1,110.75,112.2,145.2,156.35,158.35): P(boing(),t,.24)
for t in (59.3,75.4,90,100.4,115.9,128.5): P(ding(84),t,.17)
for t in (52.34,140.85): P(win(),t,.26)
for t in (148.4,148.7,149): P(ding(91),t,.12)
for i in range(3): P(tick(),49.85+.83*i,.32); P(tick(),49.85+.83*i+.415,.13)
for i in range(12): P(ding(96)[:int(.06*SR)],91.7+.075*i,.12)
for t in (117.5,118,118.5,141.5,141.9,142.3,13,14): P(drop(),t,.3)
P(click(),73.22,.9); P(click(),153.93,.6); P(click(),119.35,.6)
def cut(x,d,f=.12): x=x[:int(d*SR)].copy(); n=min(len(x),int(f*SR)); x[-n:]*=np.linspace(1,0,n); return x
def ent(x,d=.15): x=x.copy(); n=int(d*SR); x[:n]*=np.linspace(0,1,n); return x
ll,fz,sp,ra,sq=(load(f) for f in ('shower','fizz','sponge','ratchet','squelch'))
P(ent(cut(ll,2.6,.4)),7.8,.22); P(ent(cut(ll,2.8,.3)),107.95,.42); P(ent(cut(ll,2.7,.4)),139.8,.38); P(ent(cut(ll,1.4,.3)),154.8,.32); P(ent(cut(ll,2.2,.3)),112.2,.25)
P(ent(cut(ll,1.3,.2)),76.9,.25); P(ent(cut(ll,1.8,.2)),15.9,.2)
P(ent(cut(fz,2.9,.4)),91.4,.25); P(ent(cut(fz,2.9,.4)),94.35,.5); P(cut(fz,1.2,.3),97.5,.3)
P(cut(sp,1.8),102.6,.38); P(cut(sp,1.1),126.55,.38); P(cut(sp,1.7),146.6,.25); P(cut(sp,.9),106.7,.18)
P(cut(ra,1.9),122.4,.38); P(cut(ra,1.3),135.5,.36); P(cut(ra,.9),134.35,.26); P(cut(sq,1.),130.3,.3)
# la voz manda: la música baja cuando Jack habla
h=480; e=np.sqrt(np.convolve(voz**2,np.ones(4800)/4800,'same'))[::h]; a=np.clip(e/.05,0,1); g=np.zeros(len(a)); v=0
for i,x in enumerate(a): v+=(x-v)*(.35 if x>v else .035); g[i]=v
duck=np.interp(np.arange(N),np.arange(len(g))*h,1-.52*g)
voz=voz/np.sqrt((voz[np.abs(voz)>.01]**2).mean())*.16
mix=voz[:,None]+mus*(duck*.36)[:,None]+fx*.62
mix=np.tanh(mix*1.15)/1.15; mix/=max(1,np.abs(mix).max()/.86)
o=wave.open(D+'/mezcla.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype(np.int16).tobytes()); print(N/SR)
for n,x in (('voz',voz),('musica',(mus*(duck*.36)[:,None])[:,0]),('fx',fx[:,0]*.62)): print(n,round(20*np.log10(np.sqrt((x**2).mean())),1),'dB rms')
