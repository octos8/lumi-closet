import numpy as np
from PIL import Image,ImageDraw
d=np.load('stage.npz');im=Image.new('RGB',(1500,1254),'white');g=ImageDraw.Draw(im)
def dr(p,f,ox,fr,c):
    ax,dep,s0={'f':(0,1,-1),'s':(1,0,1),'b':(0,1,1)}[fr];m=-1 if fr=='b' else 1
    P=np.array([p[[i for i in q if i>=0]].mean(0) for q in f]);
    for k in np.argsort(P[:,dep]*s0):
        q=[i for i in f[k] if i>=0];n=np.cross(p[q[1]]-p[q[0]],p[q[2]]-p[q[0]]);n/=np.linalg.norm(n)+1e-9
        s=.35+.65*max(0,n[dep]*s0*.75+n[2]*.3+n[ax]*.35);g.polygon([(ox+m*p[i,ax]*1224,1238-p[i,2]*1224) for i in q],fill=tuple(int(min(255,v*s)) for v in c))
for ox,a in((250,'f'),(720,'s'),(1180,'b')):
    dr(np.load('drape_t.npy'),d['tf'],ox,a,(140,140,150));dr(np.load('drape_j.npy'),d['jf'],ox,a,(225,200,170))
im.save('stage.png')
