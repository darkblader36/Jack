# Música y efectos sintetizados + voz -> mezcla.wav (48 kHz estéreo). La música dura 64 compases justos: hace bucle.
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
BAR=T/64; b=BAR/4
ch=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
mel=[[76,None,74,72,None,69,None,72],[77,None,76,72,None,69,None,None],[79,None,76,None,74,None,72,None],[74,None,71,None,67,None,71,None]]
for k in range(64):
    t0=k*BAR; r,c=ch[k%4]; quiet=47.3<=t0+BAR/2<49.8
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
for t in (3.05,6,7.95,10.15,13.35,15.75,17,19.45,21.55,23.95,26.1,36.85,39.95,54.5,56.65,60.4,61.7,62.9,65.8,67.8,68.95,70.8,72.1,74.55,75.6,78.7,80.85,85.8,88.9,90.5,92.8,94.85,96.4,97.35,98.3,105.7,107.05,108.85,111.1,113.9,117.15,119.85,122.05,125.4,126.2,127.9,129,130.35,133.5,136.5,138.1,141.15,143.2,145.25,147.4,148.1): P(whoosh(),t-.1,.30)
for t in (2.4,6.2,8.2,9.2,10.9,11.85,16.3,17.6,22.85,26.15,27.9,29.2,29.9,30.72,31.61,32.77,34,35.2,37.4,40,41.05,42.98,44.46,46.15,58.3,59.4,65.1,68.15,69.1,69.25,69.4,69.55,69.7,69.85,70,70.15,70.3,73.7,82.6,84.6,98.4,99.9,102.8,112.35,115.75,118.85,128,129.05,130.8,134.3,134.55,134.95,135.15,138.75,139,139.13,139.26,139.39,139.52,139.65,141.35,143.5,143.68,143.86,144.04,144.22,146,146.35): P(pop(470+rng.integers(0,200)),t,.30)
for t in (19.5,38.45,86.75,94.05,127.95): P(buzz(),t,.17)
for t in (19.45,23.3,24.95,68.4,87.7,105.2,118.85,135,135.6,136.85): P(thud(),t,.5)
for t in (13.5,24.7,52.75,76.55,107.2,117.2,136.95,142.4,145.4): P(boing(),t,.24)
for t in (55.4,66.7,79.6,91.4,109.75,120.75): P(ding(84),t,.17)
for t in (49.82,124.52): P(win(),t,.26)
for t in (64.3,64.6,65.15,86.05,99.95): P(ding(91),t,.12)
for i in range(3): P(tick(),47.3+.83*i,.32); P(tick(),47.3+.83*i+.415,.13)
for i in range(6): P(tick(),89.2+.2*i,.2)
for i in range(4): P(drop(),14.05+.2*i,.3)
for t in (72.75,73.0,73.9,74.15,117.5,118.1,11.2,12.2): P(drop(),t,.3)
P(click(),17.8,.9); P(click(),53.32,.9); P(click(),127.17,.9); P(click(),142.3,.6)
def cut(x,d,f=.12): x=x[:int(d*SR)].copy(); n=min(len(x),int(f*SR)); x[-n:]*=np.linspace(1,0,n); return x
def ent(x,d=.15): x=x.copy(); n=int(d*SR); x[:n]*=np.linspace(0,1,n); return x
fl,dr,pl,ra,sq,ld,sh=(load(f) for f in ('flush','drain','plunger','ratchet','squelch','lid','shower'))
P(ent(cut(fl,1.5,.5)),17.85,.34); P(ent(cut(fl,1.0,.3)),127.2,.55); P(ent(cut(dr,1.1,.3)),123.3,.5); P(ent(cut(sh,2.0,.4)),8.1,.2); P(ent(cut(sh,1.3,.3)),60.4,.2); P(ent(cut(sh,2.,.3)),22,.25); P(ent(cut(sh,2.8,.3)),82.7,.16); P(ent(cut(sh,.9,.2)),122.5,.35); P(ent(cut(sh,1.1,.2)),81.1,.12); P(ent(cut(sh,1.9,.3)),130.4,.25)
P(cut(ld,1.),61.75,.45); P(cut(ld,.8),126.3,.15)
P(cut(ra,1.9),57.6,.33); P(cut(ra,.7),125.55,.33); P(cut(ra,1.7),113.9,.38); P(cut(ra,.5),115.9,.3)
P(cut(pl,1.9,.2),102.95,.55); P(cut(sq,.9),101,.3); P(cut(sq,.7),105.15,.45); P(cut(sq,.7),116.65,.45); P(cut(sq,.6),63.2,.25)
# la voz manda: la música baja cuando Jack habla
h=480; e=np.sqrt(np.convolve(voz**2,np.ones(4800)/4800,'same'))[::h]; a=np.clip(e/.05,0,1); g=np.zeros(len(a)); v=0
for i,x in enumerate(a): v+=(x-v)*(.35 if x>v else .035); g[i]=v
duck=np.interp(np.arange(N),np.arange(len(g))*h,1-.52*g)
voz=voz/np.sqrt((voz[np.abs(voz)>.01]**2).mean())*.16
mix=voz[:,None]+mus*(duck*.36)[:,None]+fx*.62
mix=np.tanh(mix*1.15)/1.15; mix/=max(1,np.abs(mix).max()/.86)
o=wave.open(D+'/mezcla.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype(np.int16).tobytes()); print(N/SR)
for n,x in (('voz',voz),('musica',(mus*(duck*.36)[:,None])[:,0]),('fx',fx[:,0]*.62)): print(n,round(20*np.log10(np.sqrt((x**2).mean())),1),'dB rms')
