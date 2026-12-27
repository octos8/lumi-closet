"""Unrolls the front photographs of the photo model's garments into a light and shade atlas
for the 3D models. Every row of a torso, sleeve, trouser leg or skirt is stretched to the full
tile width, so the mesh can look it up by its own outline. Run from Dev: python fabric.py
Writes Artwork/Editorial/fabric.webp (grey = local brightness / garment average / 2) and fabric.json."""
import json
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
E='Artwork/Editorial/';W,H,COLS=192,320,8
load=lambda k:np.asarray(Image.open(E+k+'.png').convert('RGBA')).astype(float)
src={k:load(k) for k in ('products','look6','look7','look8','lower','lower2')}
def runs(row,gap=3,least=8):
 x=np.flatnonzero(row);out=[]
 if not len(x):return out
 cut=np.flatnonzero(np.diff(x)>gap);a=np.r_[x[0],x[cut+1]];b=np.r_[x[cut],x[-1]]
 return [(int(p),int(q)) for p,q in zip(a,b) if q-p>=least]
line=lambda pts:(lambda y:np.interp(y,[p[0] for p in pts],[p[1] for p in pts]))
def patch(im,masks,detail=None):
 """Remove collars, skin, ties and other parts that the 3D garment models on its own."""
 if not masks:return im
 M=Image.new('L',(im.shape[1],im.shape[0]));d=ImageDraw.Draw(M)
 for m in masks:d.polygon(m,fill=255)
 bad=np.asarray(M)>0;ok=(im[:,:,3]>240)&~bad;out=im.copy();lum=lambda q:q
 w=gaussian_filter(ok.astype(float),14)+1e-6
 near=distance_transform_edt(~ok,return_distances=False,return_indices=True)
 for c in range(3):
  low=gaussian_filter(np.where(ok,im[:,:,c],0),14)/w
  far=np.where(w>.02,low,im[near[0],near[1],c])
  hi=im[:,:,c]-gaussian_filter(im[:,:,c],6)
  if detail:
   x0,y0,x1,y1=detail;p=hi[y0:y1,x0:x1];yy,xx=np.indices(bad.shape);h=p.shape[0];q=p.shape[1]
   ty=yy%(2*h);tx=xx%(2*q);ty=np.where(ty<h,ty,2*h-1-ty);tx=np.where(tx<q,tx,2*q-1-tx);far=far+p[ty,tx]
  a=gaussian_filter(bad.astype(float),1.5);a=np.where(bad,np.maximum(a,.999),a)
  out[:,:,c]=im[:,:,c]*(1-a)+far*a
 out[:,:,3]=np.where(bad,255,im[:,:,3]);return out
def solid(im):
 hole=im[:,:,3]<215;near=distance_transform_edt(hole,return_distances=False,return_indices=True);return im[near[0],near[1]]
def unroll(im,y0,y1,left,right,inset=2.5):
 v=np.linspace(y0,y1,H);u=np.linspace(0,1,W);l=np.array([left(y) for y in v])+inset;r=np.array([right(y) for y in v])-inset
 l=gaussian_filter(l,1.2);r=gaussian_filter(r,1.2)
 X=l[:,None]+(r-l)[:,None]*u;Y=np.repeat(v[:,None],W,1)
 return np.stack([map_coordinates(im[:,:,c],[Y,X],order=1,mode='nearest') for c in range(3)],-1)
tiles={};tone={}
def add(name,rgb,mean=None):
 mean=np.median(rgb.reshape(-1,3),0) if mean is None else mean
 k=np.array([.3,.59,.11]);
 # Keep folds and weave. Broad light and arm shadow belong to the 3D lamp.
 t=(rgb@k)/max(1.,mean@k);t=np.clip(t,.12,1.99);far=gaussian_filter(t,(60,34),mode='nearest');t=t/far**.8
 tiles[name]=np.clip(t,.3,1.9);return mean
hexa=lambda m:''.join('%02x'%int(round(x)) for x in m)
# Tops: source, torso rows, seams (y,x), sleeve rows with its outer and inner edges, repaired areas.
P=lambda *a:list(a)
tops={
 2:('products',(46,312),P((46,962),(120,960),(165,963),(235,968),(312,948)),P((46,1118),(120,1118),(165,1115),(235,1110),(312,1130)),(60,392),P((60,930),(100,918),(200,914),(300,896),(392,882)),P((60,968),(120,960),(165,962),(240,950),(300,934),(392,916)),[[(985,20),(1090,20),(1088,62),(1062,74),(1036,76),(1008,72),(985,60)]],(980,110,1090,220)),
 5:('products',(492,708),P((462,952),(560,958),(610,964),(680,956),(708,953)),P((462,1120),(560,1116),(610,1110),(680,1118),(708,1122)),(478,814),P((478,944),(500,928),(600,902),(700,884),(770,868),(814,869)),P((478,975),(560,958),(600,956),(690,936),(770,914),(814,900)),[[(990,400),(1088,400),(1088,474),(1050,492),(1030,492),(990,474)],[(1031,440),(1045,440),(1045,712),(1031,712)]],(970,520,1025,640)),
 7:('products',(884,1228),P((884,536),(1000,544),(1060,540),(1120,524),(1228,516)),P((884,716),(1000,706),(1060,711),(1120,728),(1228,738)),(888,1212),P((888,516),(1000,498),(1100,480),(1212,460)),P((888,542),(1000,544),(1040,541),(1120,524),(1212,506)),[[(596,840),(658,840),(662,1000),(640,1090),(664,1228),(600,1228),(612,1090),(596,1000)]],(550,940,600,1010)),
 8:('products',(890,1150),P((890,938),(960,948),(1060,952),(1150,946)),P((890,1132),(960,1124),(1060,1120),(1150,1126)),(900,1220),P((900,932),(960,908),(1060,884),(1140,864),(1200,866),(1220,868)),P((900,958),(960,948),(1040,944),(1120,940),(1180,922),(1220,908)),[[(966,840),(1110,840),(1110,928),(1060,936),(1046,970),(1046,1150),(1030,1150),(1030,970),(1016,936),(966,928)]],(960,960,1020,1010)),
 10:('look6',(192,508),P((192,330),(222,298),(240,276),(300,274),(380,278),(450,276),(508,266)),P((192,404),(222,440),(240,462),(300,462),(380,454),(450,456),(508,466)),(236,604),P((236,262),(280,236),(380,216),(470,203),(604,190)),P((236,290),(300,274),(380,278),(450,270),(520,256),(604,242)),[[(330,186),(402,186),(398,205),(372,256),(364,252),(334,205)]],None),
 11:('look6',(236,526),P((236,788),(330,800),(420,802),(480,788),(526,786)),P((236,988),(330,980),(420,976),(480,990),(526,990)),(246,592),P((246,780),(300,752),(400,738),(500,722),(580,714),(592,726)),P((246,806),(330,800),(420,800),(500,784),(570,770),(592,766)),[[(780,180),(996,180),(996,240),(940,262),(890,300),(840,262),(780,240)],[(832,240),(852,240),(852,384),(834,384)],[(934,240),(948,240),(952,384),(934,384)],[(882,290),(897,290),(897,540),(882,540)]],(808,300,832,390)),
 12:('look7',(190,510),P((190,340),(222,300),(240,272),(300,272),(400,276),(460,272),(510,268)),P((190,404),(222,436),(240,466),(300,466),(400,458),(460,462),(510,466)),(236,606),P((236,258),(280,234),(380,218),(500,202),(606,200)),P((236,284),(300,272),(400,274),(450,268),(530,256),(606,246)),[[(338,184),(404,184),(398,215),(376,240),(364,240),(344,215)]],None),
 13:('look7',(300,508),P((300,798),(360,798),(420,802),(480,788),(508,790)),P((300,988),(360,982),(420,976),(480,990),(508,988)),(240,604),P((240,774),(290,750),(390,744),(500,734),(604,726)),P((240,800),(320,797),(390,796),(470,784),(530,774),(604,768)),[],None),
 14:('look8',(204,552),P((204,340),(222,312),(240,292),(300,292),(380,302),(440,300),(552,274)),P((204,432),(222,456),(240,480),(300,478),(380,470),(440,474),(552,498)),(230,606),P((230,268),(280,246),(380,234),(500,222),(606,218)),P((230,300),(320,298),(400,294),(480,288),(540,272),(606,262)),[[(340,190),(430,190),(425,215),(387,282),(346,215)]],None),
 15:('look8',(450,512),P((450,798),(512,782)),P((450,940),(512,962)),(236,600),P((236,748),(290,732),(400,728),(500,714),(600,706)),P((236,780),(330,780),(400,784),(470,772),(540,758),(600,744)),[],None),
}
for i,(k,rows,l,r,arm,ao,ai,masks,detail) in tops.items():
 im=solid(patch(src[k],masks,detail));body=unroll(im,*rows,line(l),line(r));mean=add(f'top{i}',body)
 if i==15:
  # The knit continues under the bolero. Repeat the clean band below it.
  t=tiles['top15'];b=t[60:260];tiles['top15']=np.concatenate([b,b[::-1]])[:H];tiles['top15']/=gaussian_filter(tiles['top15'],(40,1e-3)).mean(1,keepdims=True)
 sleeve=unroll(im,*arm,line(ao),line(ai));add(f'top{i}.arm',sleeve,np.median(sleeve.reshape(-1,3),0) if i==13 else mean);tone[f'top{i}']=hexa(mean)
boxes={0:('lower',55,15,400,403),1:('lower',522,15,733,403),2:('lower',887,15,1183,403),3:('lower',63,428,392,815),4:('lower',539,428,715,815),5:('lower',856,428,1200,815),6:('lower',60,841,393,1244),7:('lower',517,841,736,1244),8:('lower',884,841,1168,1244),
 10:('lower2',110,11,351,620),11:('lower2',455,11,797,620),12:('lower2',884,11,1153,620),13:('lower2',85,636,376,1242),14:('lower2',500,636,753,1242),15:('lower2',837,636,1203,1242)}
belt={0:30,2:26,4:0,5:0,3:0}
for i,(k,x0,y0,x1,y1) in boxes.items():
 im=src[k][:,x0:x1+1];a=im[y0:y1+1,:,3]>150;ys=np.flatnonzero(a.sum(1)>12);top,bot=y0+ys[0],y0+ys[-1]
 L=[];R=[];Y=list(range(top,bot+1))
 for y in Y:
  q=runs(im[y,:,3]>150)
  if not q:q=[(L[-1],R[-1])]
  if i in (2,4,7,10,12,14,15):
   # Half of the seat above the fork, one whole leg below it.
   e=q[0]
   if len(q)==1:e=(q[0][0],(q[0][0]+q[0][1])//2)
   L.append(e[0]);R.append(e[1])
  else:L.append(q[0][0]);R.append(q[-1][1])
 hole=im[:,:,3]<200;near=distance_transform_edt(hole,return_distances=False,return_indices=True);im=im[near[0],near[1]]

 t0=top+belt.get(i,0)+4;half=i in (2,4,7,10,12,14,15)
 l=np.array(L,float);r=np.array(R,float)
 if i==8:r=np.maximum.accumulate(r)*.5+r*.5
 rgb=unroll(im,t0,bot-3,lambda y:np.interp(y,Y,l),lambda y:np.interp(y,Y,r),1.5 if half else 2.5)
 tone[f'bottom{i}']=hexa(add(f'bottom{i}',rgb))
# The cargo pocket is modelled, so quiet cloth from below takes its place in the tile.
t=tiles['bottom10'];calm=1+.55*(t[186:316][::-1]-1);w=np.clip(np.minimum(np.arange(130),129-np.arange(130))/18,0,1)[:,None]
t[62:192]=t[62:192]*(1-w)+calm*w
# Pale and dark cloth share one range. Tiles sit two pixels apart to avoid bleeding.
names=list(tiles);rows=-(-len(names)//COLS);sheet=np.zeros((rows*H,COLS*W))
for n,k in enumerate(names):
 y,x=n//COLS*H,n%COLS*W;sheet[y:y+H,x:x+W]=tiles[k]
Image.fromarray((sheet/2*255).round().astype('uint8')).convert('RGB').save(E+'fabric.webp',quality=86,method=6)
# Clean greys, and the blue of the unwashed parts of the denim.
tone={k:hexa(np.clip(np.array([int(v[i:i+2],16) for i in (0,2,4)])*1.09,0,248)) for k,v in tone.items()}
tone.update(top11='939396',bottom13='4f637f',bottom12='5b5b5d',bottom15='444447')
json.dump(dict(half=['bottom%d'%i for i in (2,4,7,10,12,14,15)],edges={f'top{i}':[tops[i][1],tops[i][2],tops[i][3]] for i in (10,11,12,13,14)},cols=COLS,rows=rows,w=W,h=H,tiles=names,tone=tone),open('fabric.json','w'),separators=(',',':'))
print(len(names),sheet.shape,tone)
