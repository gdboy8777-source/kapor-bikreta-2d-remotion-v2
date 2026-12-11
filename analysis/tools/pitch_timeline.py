import numpy as np, subprocess
F='/tmp/ffmpeg'
sr=16000
a=np.frombuffer(subprocess.run([F,'-v','error','-i','original.mp4','-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
def f0(x):
    x=x-x.mean()
    if np.sqrt((x**2).mean())<300: return None
    n=len(x); ac=np.correlate(x,x,'full')[n-1:]; ac/=ac[0]+1e-9
    lo,hi=int(sr/400),int(sr/70)
    k=lo+np.argmax(ac[lo:hi]); 
    return (sr/k, ac[k]) if ac[k]>0.4 else None
win=int(0.04*sr); hop=int(0.02*sr)
res=[]
for i in range(0,len(a)-win,hop):
    r=f0(a[i:i+win]); res.append((i/sr, r[0] if r else 0))
res=np.array(res)
# per 0.5s median
out=[]
for t in np.arange(0,65.5,0.5):
    m=(res[:,0]>=t)&(res[:,0]<t+0.5)&(res[:,1]>0)
    v=res[m,1]
    out.append(f'{t:.1f}:{int(np.median(v)) if len(v)>4 else "--"}')
for i in range(0,len(out),10): print('  '.join(out[i:i+10]))
