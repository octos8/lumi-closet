# Shoes added for the dates: takes the bare legs off feet2 and feet3, so that every pair
# stands on the legs of the model. Prints the table for ../editorial.js. Run in this folder.
import sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
table=[]
for name in ('feet2','feet3'):
    im=np.array(Image.open(f'Editorial/{name}.png').convert('RGBA')).astype(float);al=im[...,3].copy()
    L=im[...,0]*.255+im[...,1]*.624+im[...,2]*.121
    l,k=nd.label(al>60);bot=[]
    xs=[(27,278),(321,572),(615,866),(908,1160),(1203,1455),(1498,1750)]
    out=np.zeros_like(al)
    for q,(a,b) in enumerate(xs):
        mid=None;legs=[]
        row=al[300,a-5:b+6]>120;ids=np.where(row)[0]+a-5
        gap=np.where(np.diff(ids)>3)[0];edges=[(ids[0],ids[gap[0]]),(ids[gap[0]+1],ids[-1])]
        split=(edges[0][1]+edges[1][0])//2
        sand=name=='feet3' and q==5
        for s,(u,v) in enumerate(edges):
            lo,hi=(a-8,split) if s==0 else (split+1,b+9)
            cut={}
            for x in range(lo,hi):
                y=500
                if al[y,x]<200: continue
                ref=im[494:500,x,:3].mean(0)
                while y<700:
                    p=im[y+1:y+4,x,:3].mean(0)
                    if np.abs(p-ref).sum()>46 or al[y+2,x]<60: break
                    ref=ref*.85+im[y,x,:3]*.15;y+=1
                cut[x]=y
            X=np.array(sorted(cut));Y=np.array([cut[x] for x in X],float);Y=nd.median_filter(Y,9)
            if sand: Y[:]=611
            # columns beyond the leg start at the level of its edge
            yy=np.interp(np.arange(lo,hi),X,Y);G=np.arange(im.shape[0])[:,None]
            ymin=int(np.percentile(Y,10))
            part=al[:,lo:hi]*np.clip(G-yy[None]-.3,0,1)
            if not sand:
                # parts that stand out beside the leg above that level
                side=np.ones(hi-lo,bool);side[(X.min()-lo):(X.max()-lo+1)]=0
                part[:,side]=al[:,lo:hi][:,side]*(G>ymin-26)
                # skin that is left at the rim
                rim=(G<yy[None]+5)&(im[:,lo:hi,0]-im[:,lo:hi,2]>38)&(L[:,lo:hi]>120)&(name=='feet2' and q!=1 or name=='feet3' and q<4)
                part[rim]=0
            out[:,lo:hi]=np.maximum(out[:,lo:hi],part)
            m=part>120;ys=np.where(m.any(1))[0]
            r=al[ymin-6,lo:hi]>150;cx=(np.where(r)[0].min()+np.where(r)[0].max())/2+lo
            wid=np.where(r)[0].max()-np.where(r)[0].min()+1
            xs2=np.where(m.any(0))[0]+lo
            legs.append([int(lo),int(hi),round(float(cx),1),int(ys.min()),int(ys.max())+1,int(wid)])
        table.append(legs)
    im[...,3]=out;im[out<4]=0
    if name=='feet3':
        # The fur of the snow boots touches in the middle: each outer half stands for both halves.
        wide=np.zeros((im.shape[0],160,4));L0,R0=table[9]
        l=im[:,905:975].copy();r=im[:,1089:1160].copy()
        im[:,900:1165]=0
        im[:,890:960]=l;im[:,960:1030]=l[:,::-1];im[:,1040:1111]=r[:,::-1];im[:,1111:1182]=r
        L0[:3]=[888,1032,960.0];R0[:3]=[1038,1184,1111.0]
    o=Image.fromarray(im.round().astype('uint8')).crop((0,520,1774,860));o.save(f'Editorial/{name}.webp',quality=92,method=4)
    o.save(f'{sys.argv[1]}/{name}cut.png')
print(json.dumps(table[9]))
json.dump(table,open(sys.argv[1]+'/shoes.json','w'))
# bottoms
for n,bs in {'lower3':[(21,26,426,604),(432,26,824,602),(829,27,1231,606),(56,757,386,1043),(411,728,838,1123),(925,635,1131,1230)],'lower4':[(41,81,421,512),(463,29,791,562),(913,14,1136,605),(56,790,406,1075),(509,635,744,1243),(911,634,1143,1243)]}.items():
    i=Image.open(f'Editorial/{n}.png');a=np.array(i).astype(float);lu=a[...,0]*.255+a[...,1]*.624+a[...,2]*.121
    for x,y,u,v in bs:
        m=a[y:v,x:u,3]>128;w=lambda r:int(m[r].sum())
        ids=np.where(m[12])[0];mid=x+(ids[0]+ids[-1])/2;half=max(mid-x-1,u-1-mid);print(n,[round(mid-half,1),y+2,round(2*half,1),v-y-4])
    i.save(f'Editorial/{n}.webp',quality=92,method=4)
