# Música y efectos sintetizados + voz -> mezcla.wav (48 kHz estéreo). La música dura 76 compases justos: hace bucle.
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
BAR=T/76; b=BAR/4
ch=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
mel=[[76,None,74,72,None,69,None,72],[77,None,76,72,None,69,None,None],[79,None,76,None,74,None,72,None],[74,None,71,None,67,None,71,None]]
for k in range(76):
    t0=k*BAR; r,c=ch[k%4]; quiet=54.8<=t0+BAR/2<58.0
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
for t in (3.35,5.4,11.6,15.9,25.12,27.2,31,47.75,62.6,64.9,69.95,74,80.2,82.3,97.42,99.5,104.1,107.2,115.7,120.85,121.9,123.6,125.5,136.62,139.3,143.4,151.5,156.2,161,163.35,168.4,171): P(whoosh(),t-.1,.30)
for t in (1.8,6.4,10,13.4,13.7,16.8,28.7,34.45,35.15,35.95,36.65,37.8,39.08,40.15,41.4,50.6,52.15,53.6,66.4,68.5,73.4,74.4,82.5,83.6,85,90.6,101.5,109.85,132.6,139.6,141.1,143.65,148,156.3,159.15,164,164.14,164.28,164.42,164.56,166.65): P(pop(470+rng.integers(0,200)),t,.30)
for t in (20.2,46.2,59.2,86.3,115.9,140.3,146.75): P(buzz(),t,.17)
for t in (26.05,102.95,103.35,118.0,135.05,170.15): P(thud(),t,.55)
for t in (44.4,71.2,94.8,119.4,162.5): P(boing(),t,.24)
for t in (63,80.6,97.8,121.2,137): P(ding(84),t,.17)
for t in (58.05,130.3,141.55,152.6): P(win(),t,.26)
for i in range(3): P(tick(),54.95+1.034*i,.32); P(tick(),54.95+1.034*i+.517,.13)
P(click(),42.95,.5); P(click(),42.99,.4); P(click(),167.7,.6); P(drop(),154.2,.3); P(drop(),153.6,.3)
for i in range(8): P(drop(),71.9+i*.37,.05)
dr,pl,sq,ra=(load(f) for f in ('drain','plunger','squelch','ratchet'))
def cut(x,d,f=.12): x=x[:int(d*SR)].copy(); n=int(f*SR); x[-n:]*=np.linspace(1,0,n); return x
P(cut(sq,1.1),69.2,.42); P(cut(sq,1.2),113.2,.42); P(cut(sq,.9),133.5,.28); P(cut(sq,.7),136.0,.3)
P(cut(pl,2.4),92.35,.42); P(cut(pl,2.1),94.95,.16)
P(cut(ra,1.9),104.7,.2); P(cut(ra,2),108.6,.24); P(cut(ra,1.9),128.2,.22); P(cut(ra,1.9),144,.18); P(cut(ra,.8),154.5,.2)
P(cut(dr,3.2,.8),150.6,.5)
def agua(d): t=tt(d); return lp(hp(rng.standard_normal(len(t)),500),3800)*(.8+.2*np.sin(2*pi*7*t))*np.minimum(1,t/.1)*np.minimum(1,(d-t)/.15)
P(agua(2.7),74.4,.07); P(agua(1.6),90.6,.07); P(agua(4.5),116.2,.10); P(agua(1.05),149.4,.10)
# la voz manda: la música baja cuando Jack habla
h=480; e=np.sqrt(np.convolve(voz**2,np.ones(4800)/4800,'same'))[::h]; a=np.clip(e/.05,0,1); g=np.zeros(len(a)); v=0
for i,x in enumerate(a): v+=(x-v)*(.35 if x>v else .035); g[i]=v
duck=np.interp(np.arange(N),np.arange(len(g))*h,1-.52*g)
voz=voz/np.sqrt((voz[np.abs(voz)>.01]**2).mean())*.16
mix=voz[:,None]+mus*(duck*.36)[:,None]+fx*.62
mix=np.tanh(mix*1.15)/1.15; mix/=max(1,np.abs(mix).max()/.95)
o=wave.open(D+'/mezcla.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype(np.int16).tobytes()); print(N/SR)
for n,x in (('voz',voz),('musica',(mus*(duck*.36)[:,None])[:,0]),('fx',fx[:,0]*.62)): print(n,round(20*np.log10(np.sqrt((x**2).mean())),1),'dB rms')
