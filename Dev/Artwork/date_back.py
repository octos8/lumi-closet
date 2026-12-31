# Lumi seen from behind, for the walk to a date: cuts the sheets in Editorial/Back into the
# layers of ../editorial.js. Run in this folder with a folder for the measured table.
import sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
B='Editorial/Back/'
load=lambda f:np.array(Image.open(B+f+'.png').convert('RGBA')).astype(float)
def clean(a):
    # The fourth sheet came with a pale backdrop in place of a clear one.
    lo=a[...,:3].min(2);fg=lo<226;l,k=nd.label(~fg);n=nd.sum(np.ones_like(l),l,range(1,k+1))
    fg|=np.isin(l,1+np.where(n<160)[0])
    for cx in spine[3][1][1:3]: fg[139:153,cx-40:cx+41]|=lo[139:153,cx-40:cx+41]<247
    fg=nd.binary_opening(fg,iterations=1)
    f=nd.gaussian_filter(nd.binary_erosion(fg).astype(float),.8)
    a[...,3]=255*np.clip(f*1.6-.2,0,1);return a
# ---- tops: x of the spine for each figure
spine=[('tops0',(196,535,885,1238,1582)),('tops1',(224,555,888,1222,1554)),('tops2',(178,532,889,1246,1599)),('tops3',(178,532,888,1244,1600)),('tops4',(148,442,738,1036,1330,1627))]
D=1.4;CW,CH=300,410   # stage units per pixel, size of a cell. Cells start at stage y 180.
sheet=Image.new('RGBA',(CW*13,CH*2));i=0
for f,xs in spine:
    a=load(f)
    if f=='tops3': a=clean(a)
    H,Wd=a.shape[:2];Y,X=np.mgrid[:H,:Wd]
    for q,cx in enumerate(xs):
        half=[(cx-(xs[q-1]))/2 if q else 170,(xs[q+1]-cx)/2 if q+1<len(xs) else 170]
        c=a.copy();c[(X<cx-half[0])|(X>cx+half[1])]=0
        al=c[...,3]>128;ys=np.where(al.any(1))[0];top,foot=ys[0],ys[-1]+1
        fx=np.where(al[foot-8:foot].any(0))[0];mid=np.where(al[150])[0]
        L=c[...,:3].mean(2);ch=c[...,:3].max(2)-c[...,:3].min(2)
        hs=[];cols=[x for x in range(cx-54,cx+55,3) if i!=7 or abs(x-cx)>24]
        for x in cols:
            line=c[:,x-5:x+6,:3].mean(1);y=500 if i==7 else 446
            r3=line[y-10:y].mean(0)
            while y>300 and np.abs(line[y-4:y].mean(0)-r3).max()<14: r3=.96*r3+.04*line[y-1];y-=1
            hs.append(y-3)
        cols=np.array(cols);hs=nd.median_filter(np.array(hs,float),9)
        co=np.polyfit(cols-cx,hs,2);edge=np.polyval(co,np.clip(X,cx-68,cx+68)-cx)-2.5
        trousers=(Y>edge)&(ch<20)&(L>44)&(L<128)&(c[...,3]>20)
        l,k=nd.label(trousers);trousers=l==l[int(edge[0,cx])+30,cx-20]
        if i==11: trousers=(trousers&(np.abs(X-cx)<74))|(Y>edge+2)&(ch<22)&(L>58)&(L<98)&(np.abs(X-cx)<94)
        else: trousers|=(Y>edge+2)&(ch<22)&(L>58)&(L<124)&(np.abs(X-cx)<(92 if i<5 or i==7 else 74))
        rest=nd.binary_dilation(trousers,iterations=3)&(Y>edge)&(ch<26)
        cut=(trousers|rest|((Y>edge)&(np.abs(X-cx)<58))|(Y>545))
        c[...,3][cut]=0
        l,k=nd.label(c[...,3]>30);n=nd.sum(np.ones_like(l),l,range(1,k+1))
        c[...,3][~np.isin(l,1+np.where(n>400)[0])&(Y>edge)]=0
        # hair and neck above the collar
        c[...,3][Y<131]=0
        dark=(L<72)&(Y<150)&(np.abs(X-cx)<60)
        if i not in (7,12): c[...,3][(Y<139)&nd.binary_dilation(dark&(Y<138),iterations=2)&(i not in (3,22))]=0
        k_=(1236-25)/(foot-top)
        im=Image.fromarray(np.dstack([c[...,:3],c[...,3]]).clip(0,255).astype('uint8')).convert('RGBa')
        s=k_/D;ox=cx-CW/2/s;oy=top+(180-25)/k_
        cell=im.transform((CW,CH),Image.AFFINE,(1/s,0,ox,0,1/s,oy),Image.BICUBIC).convert('RGBA')
        sheet.paste(cell,(i%13*CW,i//13*CH));print(i,round(k_,3),'hem',round(25+(np.polyval(co,0)-top)*k_));i+=1
sheet.save(B+'../backs.webp',quality=90,method=4);sheet.save(sys.argv[1]+'/backs.png')
# ---- hair: whole head with a piece of neck, and below it the same without skin
boxes=[('hairA',[(60,260,312,643),(383,250,698,674),(765,185,1027,643),(1087,249,1390,638),(1451,256,1736,693)]),('hairB',[(39,266,287,597),(346,253,548,668),(627,222,830,675),(886,256,1156,668),(1212,239,1416,675),(1477,262,1757,586)])]
hair=[];W=0
for f,bs in boxes:
    a=load(f)
    for x,y,u,v in bs:
        x-=8;y-=8;u+=8;v+=8;c=a[y:v,x:u].copy();r,g,b=c[...,0],c[...,1],c[...,2]
        skin=np.clip((r-b-34)/14,0,1)*np.clip((c[...,:3].mean(2)-95)/25,0,1)
        n=c.copy();n[...,3]*=1-nd.maximum_filter(skin,3)
        hair.append((x,y,u-x,v-y,c,n))
HH=max(h[3] for h in hair);SW=sum(h[2] for h in hair);out=np.zeros((HH*2,SW,4));tab=[];x=0
for hx,hy,w,h,c,n in hair:
    out[:h,x:x+w]=c;out[HH:HH+h,x:x+w]=n;tab.append([x,w,h]);x+=w
im=Image.fromarray(out.astype('uint8'));im.save(B+'../backhair.webp',quality=88,method=4);im.save(sys.argv[1]+'/backhair.png')
# ---- shoes: each foot as [left,right,ankle,top,sole] on one sheet
src=[('x2',5,0),('x1',5,0),('shoesA',6,0),('shoesB',6,0)]
low={0,1,5,7,8,21};feet=[];pics=[];idx=0
for f,n,_ in src:
    a=load(f);al=a[...,3]>128
    # feet are the groups of columns
    blobs=[];l,k=nd.label(al)
    row=al[int(np.where(al.any(1))[0][0])+12]
    e=np.flatnonzero(np.diff(np.r_[0,row.astype(int),0]));legs=[(e[j],e[j+1]) for j in range(0,len(e),2) if e[j+1]-e[j]>40]
    assert len(legs)==2*n,(f,len(legs))
    mids=[(p+q)/2 for p,q in legs]
    for j,(p,q) in enumerate(legs):
        lo=int((legs[j-1][1]+p)/2) if j else max(0,p-45);hi=int((q+legs[j+1][0])/2) if j+1<len(legs) else min(a.shape[1],q+45)
        c=a[:,lo:hi].copy();ys=np.where((c[...,3]>128).any(1))[0];sole=ys[-1]+1
        r,b=c[...,0],c[...,2];L=c[...,:3].mean(2)
        skin=(r-b>30)&(L>105)&(c[...,3]>150)
        ref=np.median(c[ys[0]+30:ys[0]+120][skin[ys[0]+30:ys[0]+120]][:,:3],0)
        skin&=(np.abs(c[...,:3]-ref).max(2)<62)
        wid=nd.uniform_filter1d(skin.sum(1).astype(float),5)
        full=wid[ys[0]+20:ys[0]+60].mean();y=ys[0]+60
        shod=j//2+idx
        while y<sole-20 and skin[y].sum()>.72*(c[y,:,3]>128).sum(): y+=1
        cut=y
        rowa=np.where(c[cut-14,:,3]>128)[0];ank=(rowa[0]+rowa[-1])/2;w=rowa[-1]-rowa[0]+1
        keep=90 if shod in (5,7,8) else 22 if shod in low else 0
        G=np.arange(c.shape[0])[:,None]
        if keep: c[...,3]*=np.clip((G-(cut-keep))/12,0,1)
        else:
            c[...,3]*=np.clip(G-cut+16,0,1);c[...,3][skin&(G<cut+7)]=0
        c[...,3][c[...,3]<48]=0
        ys=np.where((c[...,3]>60).sum(1)>5)[0];t=ys[0]
        pics.append(c[t:sole]);feet.append([full,ank,sole-t,shod])
    idx+=n
SW=0;H=max(p.shape[0] for p in pics);rows=np.zeros((2*H,sum(p.shape[1] for p in pics[:22]) if 1 else 0,4))
half=len(pics)//2;rows=np.zeros((2*H,max(sum(p.shape[1] for p in pics[:half]),sum(p.shape[1] for p in pics[half:])),4))
x=0;shoes=[]
for j,p in enumerate(pics):
    if j==half: x=0
    y=H if j>=half else 0
    rows[y:y+p.shape[0],x:x+p.shape[1]]=p;w,ank,h,shod=feet[j]
    shoes.append([x,y,p.shape[1],h,round(x+ank,1),int(w)]);x+=p.shape[1]
im=Image.fromarray(rows.astype('uint8'));im.save(B+'../backshoes.webp',quality=90,method=4);im.save(sys.argv[1]+'/backshoes.png')
pairs=[[shoes[2*i],shoes[2*i+1]] for i in range(22)]
hats=Image.open(B+'hats.png').convert('RGBA').crop((80,100,1680,715)).resize((800,308),3);hats.save(B+'../backhats.webp',quality=90,method=4)
json.dump({'hair':tab,'hairHeight':HH,'shoes':[[[float(v) for v in f] for f in q] for q in pairs]},open(sys.argv[1]+'/back.json','w'));print(HH,tab);print('calf',[int(q[0][5]) for q in pairs])
