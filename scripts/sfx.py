# Generates public/sfx.mp3 – very quiet ambience + foley (≈ 1/10 of the dialogue level). usage: python3 scripts/sfx.py
import numpy as np, subprocess, wave, os
SR=44100; DUR=66.0
n=int(DUR*SR); out=np.zeros(n); rng=np.random.default_rng(11)
def band(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[(f<lo)|(f>hi)]=0; return np.fft.irfft(X,len(x))
def noise(d,lo,hi):
    x=band(rng.standard_normal(int(d*SR)),lo,hi); return x/(np.abs(x).max()+1e-9)
def env(d,a,r):
    m=int(d*SR); e=np.ones(m); na=max(1,int(a*SR)); nr=max(1,int(r*SR)); e[:na]=np.linspace(0,1,na); e[-nr:]=np.linspace(1,0,nr)**2; return e
def add(t,x,g):
    i=int(t*SR)
    if i<0 or i>=n: return
    x=x[:n-i]; out[i:i+len(x)]+=x*g
tt=np.arange(n)/SR
# bed: room tone + slow wind (stronger in the forest)
out+=noise(DUR,60,420)*0.0022
wind=noise(DUR,400,1500)*(0.0009+0.0012*(tt>45.3))*(0.5+0.5*np.sin(tt*0.7))**2
out+=wind
def chirp(t,f0,f1,d=0.09,g=0.004):
    k=np.linspace(0,d,int(d*SR)); ph=2*np.pi*(f0*k+(f1-f0)*k**2/(2*d)); add(t,np.sin(ph)*env(d,0.01,0.05),g)
for t0 in list(np.arange(1,26,4.7))+list(np.arange(46,64,3.3)):
    for k in range(rng.integers(2,5)): chirp(t0+k*0.15,3000+rng.integers(0,900),3800+rng.integers(0,900),0.09,0.0035)
def thud(t,f=85,d=0.35,g=0.012):
    k=np.linspace(0,d,int(d*SR)); add(t,np.sin(2*np.pi*(f+30*np.exp(-k*14))*k)*np.exp(-k*9),g)
def cloth(t,g=0.0045,d=0.4): add(t,noise(d,700,4200)*env(d,0.1,0.25),g)
def step(t,g=0.007): add(t,noise(0.09,150,900)*env(0.09,0.005,0.07),g); thud(t,95,0.12,g*0.7)
def walk(t0,t1,per=0.4,g=0.007):
    t=t0
    while t<t1: step(t,g*(0.8+0.4*rng.random())); t+=per
# yard hauling
walk(0.0,2.3); walk(3.0,5.0); walk(5.7,7.2,0.45,0.005); walk(7.6,9.0); walk(10.6,11.8,0.45,0.006)
for t in [0.9,2.9,4.7,5.5,7.4,8.1,9.6,11.9,12.4]: cloth(t); thud(t+0.04,70,0.4,0.01)
for t in [3.6,8.0]: cloth(t,0.004,0.6)
for t in [14,17.5,19.1,22.5,24.3]: cloth(t,0.0028,0.3)
# wall / washing
t=26.1
while t<44.2:
    add(t,noise(0.34,900,4500)*env(0.34,0.08,0.22)*(0.7+0.3*np.sin(t*9)),0.0052); t+=0.45+0.1*rng.random()
for t in [28.4,31.0,33.6,37.2,40.1,42.3]:
    k=np.linspace(0,0.35,int(0.35*SR)); add(t,sum(np.sin(2*np.pi*f*k)*np.exp(-k*r) for f,r in [(3150,22),(4720,30),(6410,45)])/3,0.0075)
cloth(43.5,0.005,0.6); thud(44.6,60,0.5,0.01); walk(43.9,44.7,0.4,0.005)
k=np.linspace(0,0.7,int(0.7*SR)); add(44.8,(np.sin(2*np.pi*(190-60*k/0.7)*k)*0.5+noise(0.7,300,1200)*0.5)*env(0.7,0.1,0.3),0.005)
# forest
for t in [47.0,52.4,59.6,63.9]: cloth(t,0.0035,0.5)
for t in np.arange(46,64,2.9): add(t,noise(1.2,2500,7000)*env(1.2,0.5,0.6),0.0016)
walk(64.2,65.8,0.4,0.0065)
out*=np.minimum(1,(DUR-tt)/0.8); out*=np.minimum(1,tt/0.3)
out*=10.0  # 10x quieter than the dialogue (-20 dB)
out=np.clip(out,-0.5,0.5)
print("peak",np.abs(out).max(),"rms",np.sqrt((out**2).mean()))
w=wave.open("/tmp/sfx.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
subprocess.run([os.environ.get("FFMPEG","/tmp/work/ff/node_modules/ffmpeg-static/ffmpeg"),"-y","-loglevel","error","-i","/tmp/sfx.wav","-b:a","96k","public/sfx.mp3"])
