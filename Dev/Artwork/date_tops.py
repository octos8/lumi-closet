# The tops added for the dates (look10-14). Takes away the trousers under each top, keeps ribbons,
# and measures neckline, cuffs and hem for the tables in ../editorial.js. Run in this folder.
import json,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
centres={10:(364,888),11:(353,902),12:(365,887),13:(355,894),14:(363,888)}
out={'shots':[],'collars':[],'sleeveEnds':[],'wrist':[],'avgTop':[],'hems':[]}
def lum(p): return p[...,0]*.255+p[...,1]*.624+p[...,2]*.121
def thin(pts,tol=.6):
    # Douglas-Peucker
    if len(pts)<3: return pts
    a,b=np.array(pts[0]),np.array(pts[-1]);q=np.array(pts)
    t=(q[:,0]-a[0])/max(1e-6,b[0]-a[0]);d=np.abs(q[:,1]-(a[1]+t*(b[1]-a[1])))
    k=int(d.argmax())
    return [pts[0],pts[-1]] if d[k]<tol else thin(pts[:k+1],tol)[:-1]+thin(pts[k:],tol)
# Read by eye from three-fold enlargements.
necks={(10,0):[[333,165],[333.5,199],[346,217],[361,239.5],[367,247],[373,240],[388,218],[398.5,199],[399,165]],
 (10,1):[[857,165],[857.5,199],[870,217],[883,239.5],[889.5,247],[896,240],[911,218],[921.5,199],[922,165]],
 (11,0):[[306,165],[306.5,212],[311,219],[318,227],[327,233.5],[343,236.5],[363,236.5],[377,232.5],[388,225],[396,216],[400,210],[400.5,165]],
 (11,1):[[864,165],[864.5,199],[869,209],[879,216.5],[895,221],[910,221],[925,216],[935,206],[939,198],[939.5,165]],
 (12,0):[[329.5,165],[330,199],[332,208],[345,222],[358,231],[367,235],[375,231],[390,218],[400,205],[401.7,198],[402,165]],
 (12,1):[[855,165],[855.5,198],[863.7,214],[877,225],[885.3,228.5],[892,228],[902,221],[915.3,209],[923,198],[923.5,165]],
 (13,0):[[324.5,165],[325,195],[328.5,201],[350,204],[353,207],[363,207],[368,204],[391.7,198],[393,180],[393.5,165]],
 (13,1):[[851,165],[851.7,214],[857,222],[870.7,231],[887,236],[905.7,236],[924,231],[937,221],[942,213],[942.5,165]],
 (14,0):[[327.5,165],[328,198],[331.3,205],[343,213],[353,222],[357,235],[359,249],[372,249],[373.5,238],[377,222],[389.7,212],[398,202],[399,165]],
 (14,1):[[846.5,165],[847,210],[849.7,218],[861.3,226],[878,231],[898,231],[914.7,225],[926.3,215],[928.7,208],[929,165]]}
fmt=lambda L:[[round(float(x),1),round(float(y),1)] for x,y in L]
keys=list(out)
def sheet(job):
    n,cs=job;out={k:[] for k in keys}
    im=np.array(Image.open(f'Editorial/look{n}.png').convert('RGBA')).astype(float)
    for side,cx in enumerate(cs):
        sat=im[...,:3].max(2)-im[...,:3].min(2);L=lum(im);al=im[...,3]
        half=np.zeros(al.shape,bool);half[:,(627 if side else 0):(1254 if side else 627)]=1
        smooth=nd.generic_filter if False else None
        var=nd.uniform_filter(L*L,5)-nd.uniform_filter(L,5)**2
        grey=(sat<16)&(L>60)&(L<125)&(var<60)&(al>200)&half
        # hem: from the trouser cloth upwards to the first row of something else
        cloth=np.median(L[560:600,cx+20:cx+60]);hem={}
        off=(np.abs(L-cloth)>24)|(sat>24)|(al<200)
        for x in range(cx-112,cx+113):
            if off[552:560,x].any(): continue
            y=552
            while y>480 and not (off[y,x] and off[y-1,x] and off[y-2,x]): y-=1
            hem[x]=y+1
        xs=np.array(sorted(hem));ys=np.array([hem[x] for x in xs],float)
        med=nd.median_filter(ys,31);good=np.abs(ys-med)<5
        for _ in range(3):
            c=np.polyfit(xs[good]-cx,ys[good],2);r=ys-np.polyval(c,xs-cx);good=np.abs(r)<2.6
        lo,hi=xs[good].min(),xs[good].max()
        ribbon=np.zeros(al.shape,bool)
        if n==10:
            hue=(im[...,2]-im[...,1]>16)&(L<80) if side==0 else (im[...,0]-im[...,1]>30)
            box=np.zeros(al.shape,bool);box[480:600,cx-85:cx-20]=1
            ribbon=nd.binary_closing(hue&box,iterations=2)&box;l,k=nd.label(ribbon)
            s=nd.sum(ribbon,l,range(1,k+1));ribbon=np.isin(l,[i+1 for i in range(k) if s[i]>150])
        Y,X=np.mgrid[0:1254,0:1254]
        edge=np.polyval(c,np.clip(X,lo,hi)-cx)-(7 if n==11 else 4.8)
        l,k=nd.label((al>30)&half&(Y>edge+6)&((sat<22)|ribbon)&~((np.abs(X-cx)>122)&(sat>16)))
        trousers=l==l[700,cx-45]
        wide=nd.binary_dilation(trousers,iterations=9)&(Y<edge+10)&(np.abs(X-cx)<118)
        trousers=(nd.binary_dilation(trousers,iterations=2)|wide)&(Y>edge-1)
        keep=np.clip(edge-Y+.5,0,1);keep=np.where(trousers,keep,1)
        rib=nd.gaussian_filter(ribbon.astype(float),.6);keep=np.maximum(keep,np.where(Y>edge-2,rib,0)*(trousers))
        # everything of the trousers and shoes further down
        keep[(Y>715)&half]=0
        below=(Y>edge+30)&(np.abs(X-cx)<104)&~ribbon&half
        keep[below&(rib<.1)]=0
        out['collars'].append(necks[(n,side)])
        # cuffs
        ends=[];wr=[]
        for s in (-1,1):
            a=(slice(615,700),slice(cx-190,cx-110)) if s<0 else (slice(615,700),slice(cx+110,cx+190))
            hx=np.where((al[a]>200).any(0))[0]+a[1].start
            pts=[]
            for x in range(cx+s*150-34,cx+s*150+35):
                # lowest row of cloth above the hand
                col=im[:,x];best=None
                for y in range(650,560,-1):
                    if al[y,x]<150: continue
                    p=col[y,:3]
                    skin=p[0]>p[1]+14 and p[1]>p[2]+3 and p[0]-p[2]>30
                    if y<=618 and np.abs(col[y-4:y,:3].mean(0)-col[y+3:y+7,:3].mean(0)).sum()>70 or (al[min(y+2,1253),x]<60): best=y+1;break
                if best and 600<best<625: pts.append((x+.5,best))
            v=nd.median_filter(np.array([q[1] for q in pts],float),9);pts=[(q[0],w) for q,w in zip(pts,v)]
            ends.append(fmt(thin(pts,.8)));mid=float(np.median(v));wr=[round(float((hx.min()+hx.max())/2),1),round(mid),0]+wr
        out['sleeveEnds'].append(ends);out['wrist'].append(wr)
        out['hems'].append([[int(x),round(float(np.polyval(c,x-cx)-(7 if n==11 else 4.8)),1)] for x in np.linspace(lo,hi,7)])
        body=(al>230)&half&(Y>250)&(Y<470)&(np.abs(X-cx)<90)
        out['avgTop'].append(int(np.median(L[body])))
        out['shots'].append([n,cx,int(np.where(((al>128)&half).any(1))[0].min()),int(np.where(((al>128)&half).any(1))[0].max())+1,cx+1,112,22,182,round(float(np.median(ys[good]))),200,round(float(np.mean([wr[1],wr[4]])))])
        im[...,3]=np.where(half,al*keep,al)
    im[im[...,3]<4]=0
    o=Image.fromarray(im.round().astype('uint8'));o.crop((0,0,1254,725)).save(f'Editorial/look{n}.webp',quality=92,method=4)
    o.crop((0,0,1254,725)).save(sys.argv[1]+f'/top{n}.png')
    return out
if __name__=='__main__':
  from multiprocessing import Pool
  with Pool(3) as pool:
    for r in pool.map(sheet,centres.items(),1):
      for k in keys: out[k]+=r[k]
  json.dump(out,open(sys.argv[1]+'/tops.json','w'))
  for k,v in out.items():
      print(k)
      for r in v: print(' ',json.dumps(r).replace(' ',''))
