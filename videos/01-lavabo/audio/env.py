# Apertura de boca por cuadro (30 fps) a partir de la voz
import wave,numpy as np,json,os
D=os.path.dirname(os.path.abspath(__file__)); w=wave.open(D+'/voz.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; h=1600
r=np.array([np.sqrt((x[max(0,i*h-400):i*h+h]**2).mean()) for i in range(len(x)//h)]); r=np.clip(r/np.percentile(r,93),0,1)**.8
json.dump([round(float(v),2) if v>.12 else 0 for v in r],open(D+'/env.json','w'))
