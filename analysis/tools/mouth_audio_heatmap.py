import numpy as np, subprocess
from PIL import Image, ImageDraw
from scipy.ndimage import uniform_filter1d
F='/tmp/ffmpeg'; W,H,FPS=288,180,24
raw=subprocess.run([F,'-v','error','-i','original.mp4','-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32)
col=subprocess.run([F,'-v','error','-i','original.mp4','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
col=np.frombuffer(col,np.uint8).reshape(-1,H,W,3)
env=np.load('env.npy'); N=len(fr)
d=np.abs(np.diff(fr,axis=0)); del fr
glob=d.mean((1,2))
cuts=[0]+[i+1 for i in range(len(glob)) if glob[i]>9]+[N]
cuts=sorted(set(cuts))
# merge shots shorter than 8 frames
shots=[]
for a,b in zip(cuts[:-1],cuts[1:]):
    if shots and b-a<8: shots[-1][1]=b
    else: shots.append([a,b])
B=6
tiles=[]
for a,b in shots:
    if b-a<12: continue
    dd=d[a:b-1]
    cell=dd[:, :H//B*B,:W//B*B].reshape(b-a-1,H//B,B,W//B,B).mean((2,4))
    e=env[a:b-1]
    e=e-uniform_filter1d(e,9); e/= (e.std()+1e-6)
    cc=cell-uniform_filter1d(cell,9,axis=0)
    cc=cc/(cc.std(0)+1e-6)
    corr=(cc*e[:,None,None]).mean(0)
    # also lagged by +-1 frame: take max
    best=corr
    for l in (-2,-1,1,2):
        best=np.maximum(best,(np.roll(cc,l,axis=0)*e[:,None,None]).mean(0))
    act=cell.mean(0)
    score=best*(act>np.percentile(act,50))
    img=Image.fromarray(col[(a+b)//2]).resize((W*2,H*2)).convert('RGBA')
    ov=Image.new('RGBA',img.size,(0,0,0,0)); dr=ImageDraw.Draw(ov)
    top=np.argsort(score.ravel())[::-1][:12]
    mx=score.max()
    for k,idx in enumerate(top):
        y,x=divmod(idx,W//B); v=score.ravel()[idx]/mx
        dr.rectangle([x*B*2,y*B*2,(x+1)*B*2,(y+1)*B*2],fill=(255,0,0,int(40+170*v)))
    img=Image.alpha_composite(img,ov).convert('RGB')
    dr=ImageDraw.Draw(img); dr.rectangle([0,0,200,18],fill=(0,0,0)); dr.text((3,3),f'{a/FPS:.1f}-{b/FPS:.1f}s maxc={mx:.2f}',fill=(255,255,0))
    tiles.append(img)
    print(f'{a/FPS:.2f}-{b/FPS:.2f}',round(float(mx),2))
cols=3; rows=(len(tiles)+cols-1)//cols
sheet=Image.new('RGB',(cols*W*2//1,rows*H*2))
for i,t in enumerate(tiles): sheet.paste(t,((i%cols)*W*2,(i//cols)*H*2))
sheet=sheet.resize((sheet.width*2//3,sheet.height*2//3)); sheet.save('heat.png')
print(sheet.size)
