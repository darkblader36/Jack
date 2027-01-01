# Une las tomas de voz: gancho al inicio, silencios recortados, tiempo por palabra remapeado
import json,subprocess,numpy as np,re,sys,os
D=os.path.dirname(os.path.abspath(__file__)); SR=48000; TEMPO=1.05
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def sil(x):
    h=480; n=len(x)//h; r=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12); q=20*np.log10(r)<-40
    out=[];i=0
    while i<n:
        if q[i]:
            j=i
            while j<n and q[j]: j+=1
            out.append((i*h,j*h)); i=j
        else: i+=1
    return out
CAP=.30
def tight(x,ext=None):
    """devuelve audio y función viejo->nuevo (s)"""
    parts=[];mp=[];o=0;pos=0
    for a,b in sil(x):
        L=(b-a)/SR; cap=CAP
        if ext and a/SR<ext[0]<b/SR: keep=ext[1]
        elif L>cap: keep=cap
        else: continue
        parts.append(x[pos:a]); mp.append((pos,a,o)); o+=a-pos
        k=int(keep*SR); half=min(k//2,(b-a)//2)
        g=np.zeros(k,np.float32); g[:half]=x[a:a+half]*np.linspace(1,.2,half); g[k-half:]=x[b-half:b]*np.linspace(.2,1,half)
        parts.append(g); mp.append((a,b,o)); o+=k; pos=b
    parts.append(x[pos:]); mp.append((pos,len(x),o))
    def f(t):
        s=t*SR
        for i,(a,b,n) in enumerate(mp):
            if a<=s<b or i==len(mp)-1:
                nx=mp[i+1][2] if i+1<len(mp) else n+len(x)-a
                return (n+(s-a)/max(1,b-a)*(nx-n))/SR
    return np.concatenate(parts),f
W={i:[w for w in json.load(open(f'{D}/src/w{i}.json'))['words']] for i in range(1,5)}
X={i:load(f'{D}/src/v{i}.mp3') for i in range(1,5)}
def words(i):
    out=[];tag=False
    for w in W[i]:
        t=w['text']
        if t.startswith('['): tag=True
        if not tag: out.append(w)
        if t.endswith(']'): tag=False
    return out
# corte del gancho: último silencio antes de "¿cómo"
hk=[w for w in words(4) if w['text']=='¿cómo'][0]['start']
cs=[s for s in sil(X[4]) if s[1]/SR>hk-1 and s[1]/SR<hk+.5 and s[1]-s[0]>SR*.06][-1]
print('corte gancho',cs[0]/SR,cs[1]/SR)
segs=[]
hx=X[4][cs[1]-int(.05*SR):]; bx=X[4][:cs[0]+int(.12*SR)]
hw=[dict(w,start=max(0,w['start']-cs[1]/SR+.05),end=w['end']-cs[1]/SR+.05) for w in words(4) if w['start']>=hk-.01]
bw=[w for w in words(4) if w['start']<hk-.01]
q=[w for w in words(1) if w['text']=='acumuladas.'][0]['end']; es=[w for w in words(1) if w['text']=='Es'][-1]['start']
segs=[('hook',hx,hw,None,.10),('s1',X[1],words(1),((q+es)/2+.2,3.3),.35),('s2',X[2],words(2),None,.35),('s3',X[3],words(3),None,.35),('s4',bx,bw,None,0)]
out=[];o=0;tl=[]
for n,x,w,ext,gap in segs:
    y,f=tight(x,ext)
    k=int(.012*SR); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k)
    for a in w: tl.append(dict(t=a['text'],s=round((o/SR+f(a['start']))/TEMPO,3),e=round((o/SR+f(a['end']))/TEMPO,3),g=n))
    out+= [y,np.zeros(int(gap*SR),np.float32)]; o+=len(y)+int(gap*SR)
z=np.concatenate(out)
p=subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TEMPO},highpass=f=60','-ar',str(SR),f'{D}/voz.wav'],input=z.tobytes())
for i in range(len(tl)-1): tl[i]['e']=min(tl[i]['e'],tl[i+1]['s'])
json.dump(dict(dur=o/SR/TEMPO,words=tl),open(f'{D}/palabras.json','w'),ensure_ascii=False,indent=0)
print('dur',o/SR/TEMPO,len(tl))
