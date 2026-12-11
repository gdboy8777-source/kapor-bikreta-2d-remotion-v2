import sys
from PIL import Image
fs=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(f'out/stills/s_{s}.png').convert('RGB') for s in fs]
w,h=ims[0].size; w2=int(w*0.62); h2=int(h*0.62)
S=Image.new('RGB',(w2*len(ims),h2))
for i,im in enumerate(ims): S.paste(im.resize((w2,h2)),(i*w2,0))
S.save(out)
