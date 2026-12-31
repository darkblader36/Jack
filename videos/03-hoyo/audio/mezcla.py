# Música y efectos sintetizados + voz -> mezcla.wav (48 kHz estéreo). La música dura 72 compases justos: hace bucle.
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
BAR=T/72; b=BAR/4
ch=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
mel=[[76,None,74,72,None,69,None,72],[77,None,76,72,None,69,None,None],[79,None,76,None,74,None,72,None],[74,None,71,None,67,None,71,None]]
for k in range(72):
    t0=k*BAR; r,c=ch[k%4]; quiet=50.3<=t0+BAR/2<52.95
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
for t in (2.95,5.2,9.6,11.1,15.35,18.6,24.9,26.95,41.5,58.35,60.65,62.1,70.15,73.4,75.5,80.1,84.25,86.4,90.2,92.4,100.3,104.35,113.05,115.35,121.9,125.7,127.95,130.75,139.2,141.85,148.4,153.2,155.1,157.15,160.1,165.7,168.1,170.55): P(whoosh(),t-.1,.30)
for t in (1.75,5.3,7,11.25,16,20.95,27.05,29.92,30.8,32,33.32,34.3,35.45,36.25,36.75,42.7,45.15,46.55,48.33,60.85,64.3,68.05,75.6,76.8,77.3,82.9,83.05,88.7,93.9,94.4,94.6,96.6,97.2,101.5,102.75,106.5,108.25,110.7,116.65,117.9,119.9,122,122.15,122.3,124,132.4,136.3,137.25,144.25,144.4,148.5,149.6,150.55,151.65,160.2,160.8,160.93,161.06,161.19,161.32,161.45,163.7,166.4): P(pop(470+rng.integers(0,200)),t,.30)
for t in (18.8,40,78.6,87.8,99.1,114.4,135.4,145.4,151.9,155.2,158.1): P(buzz(),t,.17)
for t in (25.6,99.3,103.7,111.95,128.75): P(thud(),t,.5)
for t in (22.4,54.4,71.9,84.4,100.4,133.7,147.25,169.42): P(boing(),t,.24)
for t in (61,61.35,61.7,62.45,62.75,63.05): P(thud(),t,.5)
for t in (66.25,66.55,66.85): P(tick(),t,.4)
for t in (59.2,74.2,91,105.2,126.5,140): P(ding(84),t,.17)
for t in (52.98,109.9+10.4,154.35): P(win(),t,.26)
for i in range(3): P(tick(),50.35+.877*i,.32); P(tick(),50.35+.877*i+.438,.13)
P(click(),13.6,.6); P(click(),164.78,.6)
def load2(f):
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{D}/src/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32).astype(float); return x/np.abs(x).max()
sa,sl,ro,kn=(load2(f) for f in ('sand','slam','roller','knife'))
def cut(x,d,f=.12): x=x[:int(d*SR)].copy(); n=min(len(x),int(f*SR)); x[-n:]*=np.linspace(1,0,n); return x
def golpe(x): return x[max(0,int(np.argmax(np.abs(x)>.5))-int(.01*SR)):]
sl=golpe(sl); P(cut(sl,1.6),10.12,.62); P(cut(sl,1.2),167.35,.55); P(cut(sl,.5,.3),157.18,.25)
P(cut(sa,2.9),130.8,.3); P(cut(sa,1.2),133.65,.42); P(cut(sa,1.1),138.1,.3)
P(cut(kn,1.9),108.35,.32); P(cut(kn,1.1),117.1,.3); P(cut(kn,1.3),118.9,.3); P(cut(kn,.7),80.6,.2); P(cut(kn,.7),81.3,.2); P(cut(kn,.7),82,.2)
P(cut(ro,1.2),142.95,.32); P(cut(ro,.95),149.5,.34); P(cut(ro,1.05),150.5,.34)
# la voz manda: la música baja cuando Jack habla
h=480; e=np.sqrt(np.convolve(voz**2,np.ones(4800)/4800,'same'))[::h]; a=np.clip(e/.05,0,1); g=np.zeros(len(a)); v=0
for i,x in enumerate(a): v+=(x-v)*(.35 if x>v else .035); g[i]=v
duck=np.interp(np.arange(N),np.arange(len(g))*h,1-.52*g)
voz=voz/np.sqrt((voz[np.abs(voz)>.01]**2).mean())*.16
mix=voz[:,None]+mus*(duck*.36)[:,None]+fx*.62
mix=np.tanh(mix*1.15)/1.15; mix/=max(1,np.abs(mix).max()/.86)
o=wave.open(D+'/mezcla.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype(np.int16).tobytes()); print(N/SR)
for n,x in (('voz',voz),('musica',(mus*(duck*.36)[:,None])[:,0]),('fx',fx[:,0]*.62)): print(n,round(20*np.log10(np.sqrt((x**2).mean())),1),'dB rms')
