import numpy as np
from PIL import Image
rng = np.random.default_rng(7)
def tile_noise(n, sigma):
    a = rng.standard_normal((n, n))
    f = np.fft.fft2(a); fy = np.fft.fftfreq(n)[:, None]; fx = np.fft.fftfreq(n)[None, :]
    g = np.exp(-(fx**2+fy**2)*(2*np.pi*sigma)**2/2)
    r = np.real(np.fft.ifft2(f*g)); r = (r-r.min())/(r.max()-r.min()); return r
n = 512
# soil / mud plaster: multi-octave, mid-grey around 0.82 so 'multiply' only darkens a little
o = 0.5*tile_noise(n, 22)+0.3*tile_noise(n, 7)+0.2*tile_noise(n, 2)
o = (o-o.min())/(o.max()-o.min())
cracks = np.clip(1-np.abs(tile_noise(n, 4)-0.5)*14, 0, 1)**3
v = 0.62+0.38*o - 0.18*cracks
rgb = np.stack([v*1.0, v*0.93, v*0.82], -1)
Image.fromarray((np.clip(rgb, 0, 1)*255).astype(np.uint8)).save('public/tex/soil.png')
# straw / thatch: vertical streaks
s = tile_noise(n, 3)[:, :]
st = np.repeat(tile_noise(n, 1.4)[:1, :], n, 0)*0.5 + 0.5*np.roll(np.repeat(tile_noise(n, 2.5)[:1, :], n, 0), 90, 0)
v = 0.65+0.35*(0.6*st+0.4*s)
Image.fromarray((np.clip(np.stack([v, v*0.97, v*0.85], -1), 0, 1)*255).astype(np.uint8)).save('public/tex/straw.png')
# film grain (alpha noise, black/white speckle)
g = rng.random((256, 256))
a = np.clip((np.abs(g-0.5)*2-0.15), 0, 1)*255*0.55
col = np.where(g > 0.5, 255, 0)
img = np.dstack([col, col, col, a]).astype(np.uint8)
Image.fromarray(img, 'RGBA').save('public/tex/grain.png')
# paper/canvas weave for cloth
w = tile_noise(256, 1.2)
Image.fromarray((np.clip(0.8+0.2*w, 0, 1)*255).astype(np.uint8)).convert('RGB').save('public/tex/fabric.png')
print('ok')
