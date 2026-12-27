"""Remaining tops, bottoms and hairstyles rebuilt with the method of refine.py.
Every layer of a garment is an offset of one shared surface, so an inner layer cannot
come through an outer one. Necklines are cut into that surface instead of bending it."""
def bell(x,c,w):return exp(-((x-c)/w)**2)
def wrap(a):return atan2(sin(a),cos(a))
def sheet(m,rows,flip=False):
 # Open panel. Rows run upward, columns run the same way round as in lathe().
 n=len(rows[0]);base=len(rows);v=[];f=[]
 for j in range(base):
  for i in range(n):
   weave[(part,bone,m)].extend((round(127*sin(i*T/n)),round(127*cos(i*T/n)),round(126*j/max(1,base-1)),round(110*sin(j*.713))))
 for r,row in enumerate(rows):
  v+=[tuple(p) for p in row]
  if r:
   k=r*n
   f+=[(k-n+i,k-n+i+1,k+i+1,k+i) for i in range(n-1)]
 geo(m,v,[tuple(reversed(x)) for x in f] if flip else f)
def mixp(p,q,t):return tuple(a+(b-a)*t for a,b in zip(p,q))

class Shell:
 def __init__(self,table,fold=None,q=.95):
  self.t=table;self.q=q;self.fold=fold or (lambda y,a:0.)
  self.y0,self.y1=table[0][0],table[-1][0];n=260;self.g=[];d=0.;last=None
  for i in range(n+1):
   y=self.y0+(self.y1-self.y0)*i/n;r,h=curve(table,y)
   if last:d+=math.hypot(y-last[0],r-last[1])
   last=(y,r);self.g.append((d,y))
 def arc(self,y):
  t=clamp((y-self.y0)/(self.y1-self.y0))*(len(self.g)-1);k=min(len(self.g)-2,int(t))
  return self.g[k][0]+(self.g[k+1][0]-self.g[k][0])*(t-k)
 def unarc(self,d):
  lo,hi=0,len(self.g)-1
  while hi-lo>1:
   m=(lo+hi)//2
   if self.g[m][0]<d:lo=m
   else:hi=m
  a,b=self.g[lo],self.g[hi];return a[1]+(b[1]-a[1])*clamp((d-a[0])/max(1e-9,b[0]-a[0]))
 def pt(self,y,a,lift=0.):
  r,h=curve(self.t,y);e=.006
  dr=(curve(self.t,min(self.y1,y+e))[0]-curve(self.t,max(self.y0,y-e))[0])/(min(self.y1,y+e)-max(self.y0,y-e))
  l=math.hypot(1,dr);o=self.fold(y,a)+lift
  return ((r+o/l)*sg(sin(a),self.q),y-o*dr/l,(h+o/l)*sg(cos(a),self.q))
 def at(self,x,y,lift=0.,back=False):
  # Point on the surface at a given x.
  s=1 if x>=0 else -1;lo,hi=0.,pi/2
  for _ in range(24):
   m=(lo+hi)/2
   if self.pt(y,m,lift)[0]<abs(x):lo=m
   else:hi=m
  return self.pt(y,s*(pi-lo if back else lo),lift)
 def cut(self,inside,top):
  # Height where each column meets the neck opening.
  def f(a):
   n=90;last=self.y0
   for k in range(n+1):
    y=self.unarc(self.arc(top)*k/n)
    if inside(*self.pt(y,a)):
     lo,hi=last,y
     for _ in range(14):
      m=(lo+hi)/2
      if inside(*self.pt(m,a)):hi=m
      else:lo=m
     return lo
    last=y
   return top
  return f
 def build(self,m,topY,low=None,lift=0.,n=104,k=48,turn=True):
  low=self.y0 if low is None else low;tops=[topY(T*j/n) for j in range(n)];rows=[]
  s0=self.arc(low)
  if turn:rows+=[[self.pt(low+.045,T*j/n,lift-.026) for j in range(n)],[self.pt(low+.002,T*j/n,lift-.013) for j in range(n)]]
  for i in range(k+1):
   u=i/k
   rows.append([self.pt(self.unarc(s0+(self.arc(tops[j])-s0)*u),T*j/n,lift) for j in range(n)])
  if turn:rows+=[[self.pt(tops[j]-.004,T*j/n,lift-.010) for j in range(n)],[self.pt(tops[j]-.03,T*j/n,lift-.020) for j in range(n)]]
  lathe(m,rows,cap=False);return tops
 def trimEdge(self,m,topY,w,h,lift=.004,n=112):
  ring=[self.pt(topY(T*j/n),T*j/n,lift) for j in range(n+1)]
  cord(m,[(*p,w,h) for p in ring],1,10,(0,1,0),True)

class Arm:
 """Sleeve set into the shoulder. ease: extra radius at shoulder, elbow, wrist."""
 PATH=[(.292,2.712,0,.076,.116),(.358,2.676,0,.100,.142),(.420,2.606,.003,.113,.149),(.483,2.516,.012,.119,.139),(.545,2.420,.026,.116,.127),(.594,2.333,.041,.111,.117),(.631,2.246,.056,.107,.112),(.671,2.140,.093,.103,.107),(.709,2.030,.125,.098,.102),(.745,1.925,.156,.091,.096),(.775,1.838,.180,.087,.092),(.796,1.780,.196,.086,.091),(.815,1.725,.212,.086,.091)]
 def __init__(self,s,end,room=(0,0,0),fold=None):
  self.s=s;self.fold=fold or (lambda d,a,e:0.)
  pts=[]
  for x,y,z,r,h in self.PATH:
   o=curve([(1.70,room[2]),(2.15,room[1]),(2.55,room[0]),(2.75,room[0]*.55)],y)[0]
   pts.append((s*x,y,z,r+o,h+o))
  rows=[p for d,p in resample(pts,10,.018)]
  rows=[p for p in rows if p[1]>=end];d=0.;self.rows=[];ref=Vector((0,0,1))
  for i,p in enumerate(rows):
   if i:d+=math.dist(p[:3],rows[i-1][:3])
   u=(Vector(rows[min(i+1,len(rows)-1)][:3])-Vector(rows[max(0,i-1)][:3])).normalized()
   dx=u.cross(ref).normalized();dz=dx.cross(u).normalized();ref=dz
   self.rows.append((d,Vector(p[:3]),p[3],p[4],dx,dz,u))
  self.end=d
 def pt(self,i,a,lift=0.):
  d,c,r,h,dx,dz,u=self.rows[max(0,min(len(self.rows)-1,i))]
  o=self.fold(d,a,self.end)+lift
  return tuple(c+dx*(sin(a)*(r+o))+dz*(cos(a)*(h+o)))
 def index(self,back):
  # Row at a distance from the cuff.
  return min(range(len(self.rows)),key=lambda i:abs(self.rows[i][0]-(self.end-back)))
 def build(self,m,lift=0.,start=0,stop=None,n=44,close=True):
  stop=len(self.rows)-1 if stop is None else stop
  rows=[[self.pt(i,T*j/n,lift) for j in range(n)] for i in range(start,stop+1)]
  if close:
   for k,l in ((0,-.012),(-3,-.022)):rows.append([self.pt(stop+k,T*j/n,lift+l) for j in range(n)])
  if start:rows=[[self.pt(start+2,T*j/n,lift-.014) for j in range(n)]]+rows
  lathe(m,rows,cap=False)
 def out(self,front=.55):return -self.s*(pi/2-front)
def elbowed(amp,wrist=0.,seed=0.):
 # Creases inside the elbow and optional gathers above the wrist.
 def f(d,a,e):
  t=d/e;return amp*(sin(46*d+1.6*sin(a+seed)+seed)*bell(t,.52,.10)*(.4+.6*max(0,cos(a)))+.6*sin(29*d+2*a+seed)*bell(t,.2,.12))+wrist*sin(88*d+1.9*sin(a*2+seed))*ease(.70,.86,t)
 return f
def both(end,room,fold=None):
 out=[]
 for s in S:skin('arm'+str(s));out.append(Arm(s,end,room,fold))
 skin('root');return out
def ruche(lo,hi,amp,seed=0.):
 # Fabric gathered sideways, strongest at the waist and uneven around the body.
 def f(y,a):
  w=ease(lo-.02,lo+.05,y)*(1-ease(hi-.12,hi,y))
  return amp*w*(sin(70*y+2.3*sin(a+seed)+1.1*sin(3*a))*(.55+.45*sin(2*a+seed))+.55*sin(103*y-2.9*sin(a*2+1.7+seed))*(.5+.5*sin(3*a-seed)))
 return f
FIT=[(1.962,.455,.319),(2.02,.436,.304),(2.12,.402,.282),(2.24,.384,.270),(2.38,.394,.278),(2.51,.424,.297),(2.60,.436,.292),(2.675,.420,.270),(2.735,.372,.244),(2.785,.302,.221),(2.822,.232,.202),(2.846,.196,.186)]
def grow(table,dr,dh=None,low=None):
 dh=dr if dh is None else dh
 return [(y,r+dr,h+dh) for y,r,h in table if low is None or y>=low]
def crew(front,side):
 # Round neckline: opening above a tilted ellipse.
 return lambda x,y,z:y>side-(side-front)*max(0.,z/.24)**1.3
def vee(bottom,slope,back):
 return lambda x,y,z:(z>0.02 and y>bottom+abs(x)*slope) or y>back
def bandRound(shell,m,y0,y1,lift,n=112,ribs=0,depth=0.):
 rows=[]
 for k in range(9):
  u=k/8;l=lift+.004*sin(pi*u)
  rows.append([shell.pt(y0+(y1-y0)*u,T*j/n,l+depth*sin(ribs*T*j/n)) for j in range(n)])
 rows=[[shell.pt(y0+.012,T*j/n,-.016) for j in range(n)]]+rows+[[shell.pt(y1+.004,T*j/n,-.020) for j in range(n)]]
 lathe(m,rows,cap=False)
def neckRing(m,y0,y1,r0,h0,r1,h1,dip=.03,w=.008):
 rows=[]
 for y,r,h in ((y0,r0,h0),((y0+y1)/2,(r0+r1)/2+.002,(h0+h1)/2+.002),(y1,r1,h1),(y1+.003,r1-w*.6,h1-w*.6),(y1-.004,r1-w*1.6,h1-w*1.6),(y0+.01,r0-w*1.9,h0-w*1.9)):
  rows.append([(r*sin(a),y-dip*cos(a),h*cos(a)) for a in [T*j/80 for j in range(80)]])
 lathe(m,rows,cap=False)
def foldCollar(m,shell,open0,fold,edgeY,point,lift=.014,tilt=0.):
 # Turned collar. Runs from the fold at the neck to an edge lying on the shoulders.
 fr,fh,fy,dip=fold;cols=84;inner=[];rows=[[] for _ in range(11)]
 for j in range(cols):
  u=j/(cols-1);a=open0+(T-2*open0)*u;b=min(a,T-a);tip=bell(b,open0,.34)
  F=(fr*sin(a),fy-dip*cos(a),fh*cos(a))
  ey=edgeY-point*tip;ea=a+(-1 if a<pi else 1)*(tilt*tip)*-1
  E=shell.pt(ey,ea,lift)
  for k in range(11):
   t=k/10
   if k==0:p=(F[0]*.93,F[1]-.055,F[2]*.93)
   elif k==1:p=(F[0]*.965,F[1]-.008,F[2]*.965)
   else:
    t=(k-2)/8;p=mixp(F,E,t);bow=.022*sin(pi*min(1,t*1.02))
    p=(p[0]+bow*sin(a),p[1]+bow*.9,p[2]+bow*cos(a))
   rows[k].append(p)
 # Rolled lower edge gives the cloth a visible thickness.
 rows.append([(x*.985,y-.010,z*.985) for x,y,z in rows[-1]])
 sheet(m,rows,flip=True)
def flap(m,outline,shell,lift=.012,thick=.007,back=False,flip=False):
 # Flat piece laid on the garment. outline(u,v) returns x,y.
 rows=[]
 for v in range(9):
  rows.append([shell.at(*outline(u/12,v/8),lift+thick*min(1,4*min(u/12,1-u/12,v/8,1-v/8)+.25),back) for u in range(13)])
 sheet(m,rows,flip)

replace_group('top',keep=('top3','top9'))
# 01 Off-shoulder knit ---------------------------------------------------------
select('top0')
k0=Shell(FIT[:-3]+[(2.76,.33,.232)],ruche(1.99,2.40,.0075))
k0.build('main',lambda a:2.70)
bandRound(k0,'rib',1.962,2.045,.004,ribs=56,depth=.0016)
for arm in both(1.742,(.022,-.004,.012),elbowed(.004,.0045)):
 # The bare shoulder is on the left, so that sleeve starts below the fold.
 skin('arm'+str(arm.s));arm.build('main',start=0 if arm.s<0 else next(i for i,r in enumerate(arm.rows) if r[1].y<2.645));skin('root')
def cowl(v,a):
 # Wide folded band. High on one shoulder, slipping off the other.
 f=max(0.,cos(a));y0=2.612-.150*sin(a)*.55-.062*f
 r=.532+.080*max(0.,sin(a))+.015*max(0.,-sin(a))+.030*sin(pi*clamp(v*1.08))-.060*ease(.62,1.,v);h=.312+.026*sin(pi*clamp(v*1.08))-.056*ease(.62,1.,v)
 fold=.0055*sin(5*a+9*v)+.004*sin(8*a-14*v)
 return ((r+fold)*sin(a),y0+.205*v-.030*f*v,(h+fold)*cos(a))
rows=[[cowl(v/16,T*j/120) for j in range(120)] for v in range(17)]
rows=[inset(rows[1],.955,.012),inset(rows[0],.985,-.002)]+rows+[inset(rows[-1],.975,.004),inset(rows[-1],.93,-.02),inset(rows[-1],.90,-.09)]
lathe('main',rows,cap=False)
stripe('placket',[(.268,2.640,.262),(.276,2.715,.224),(.279,2.785,.150),(.280,2.812,.050),(.281,2.808,-.060),(.280,2.760,-.150),(.274,2.690,-.200)],.036,.010)

# 02 Shirt under a knit vest ---------------------------------------------------
select('top1')
SHIRT=grow(FIT,-.004)
shirt=Shell(SHIRT)
vest=Shell(grow(FIT,.014),ruche(1.98,2.18,.003))
shirt.build('placket',shirt.cut(vee(2.735,1.5,2.832),2.84),low=2.30)
open1=vest.cut(vee(2.505,1.52,2.785),2.822)
vest.build('main',open1)
vest.trimEdge('rib',open1,.017,.010)
bandRound(vest,'rib',1.962,2.060,.004,ribs=60,depth=.0016)
foldCollar('placket',shirt,.20,(.186,.166,2.872,.052),2.776,.100,.034)
for j in range(2):button('silver',*[c+o for c,o in zip(shirt.at(0,2.700-.09*j),(0,0,.006))],.0085)
for arm in both(1.768,(.012,.010,.018),elbowed(.0055,.002)):
 skin('arm'+str(arm.s));arm.build('placket')
 arm.build('placket',.006,arm.index(.095))
 button('silver',*arm.pt(arm.index(.05),-arm.s*.55,.010),.0085);skin('root')

# 03 Layered long sleeve -------------------------------------------------------
select('top2')
t2=Shell(FIT,ruche(1.99,2.36,.0085,.8))
line2=t2.cut(crew(2.742,2.806),2.836)
t2.build('main',line2,low=1.982)
t2.trimEdge('rib',line2,.012,.008)
base2=Shell(grow(FIT,-.008))
base2.build('placket',base2.cut(crew(2.764,2.824),2.844),low=2.60)
base2.trimEdge('placket',base2.cut(crew(2.764,2.824),2.844),.011,.008)
bandRound(Shell(FIT),'placket',1.962,1.990,-.001)
for arm in both(1.728,(-.010,-.010,.008),elbowed(.0035,.0045,1.)):
 skin('arm'+str(arm.s));arm.build('main');skin('root')

# 05 Wrap cardigan -------------------------------------------------------------
select('top4')
WR=[(1.900,.508,.376),(1.962,.486,.352)]+grow(FIT,.010)[1:]
k4=Shell(WR,ruche(2.00,2.34,.004))
def wrapOpen(x,y,z):
 d=2.812-y
 return (z>.02 and -.176+d*.66<x<.176-d*.40) or y>2.812
line4=k4.cut(wrapOpen,2.832)
k4.build('main',line4,n=128)
k4.trimEdge('rib',line4,.019,.010)
tank=Shell(grow(FIT,-.010))
tank.build('placket',tank.cut(crew(2.635,2.80),2.76),low=2.30)
cross=[(.047+.24*u,2.474-.36*u) for u in [j/12 for j in range(13)]]
cord('rib',[(*k4.at(x,y,.013),.019,.009) for x,y in cross],1,10)
kx,ky,kz=k4.at(.285,2.105,.020)
orb('main',kx,ky,kz,.027,.024,.018,n=16)
for e in S:
 cord('main',[(kx,ky,kz,.010,.008),(kx+e*.055,ky+.052,kz+.012,.024,.010),(kx+e*.105,ky+.040,kz+.004,.026,.010),(kx+e*.090,ky-.012,kz+.006,.018,.009),(kx,ky,kz+.006,.010,.008)],5,10)
 cord('main',[(kx,ky,kz,.012,.007),(kx+.014+e*.022,ky-.12,kz+.030,.017,.006),(kx+.010+e*.040,ky-.26,kz+.044,.018,.006),(kx+.012+e*.044,ky-.40-.045*e,kz+.046,.018,.006)],5,10)
for arm in both(1.735,(-.002,-.006,.014),elbowed(.0035,.002)):
 skin('arm'+str(arm.s));arm.build('main');skin('root')

# 06 Zip track top -------------------------------------------------------------
select('top5')
k5=Shell([(1.962,.462,.326),(1.99,.468,.332),(2.06,.462,.325),(2.18,.430,.304),(2.32,.418,.298),(2.46,.434,.306),(2.575,.446,.304),(2.665,.430,.280),(2.735,.378,.250),(2.785,.306,.226),(2.822,.240,.206)],ruche(2.02,2.24,.004))
k5.build('main',lambda a:2.822)
bandRound(k5,'rib',1.962,2.050,.004,ribs=60,depth=.0015)
neckRing('main',2.772,2.915,.240,.214,.212,.190,.034)
pts=[k5.pt(1.965+(2.80-1.965)*j/22,0,.007) for j in range(23)]+[(0,2.795+.085*j/4-.03,.211-.012*j/4) for j in range(1,5)]
for m,w,h,o in (('shadow',.012,.005,0),('zip',.0062,.0045,.005)):cord(m,[(0,y,z+o,w,h) for x,y,z in pts],1,10)
orb('silver',0,pts[-1][1]-.03,pts[-1][2]+.016,.008,.026,.004,n=12,q=.5)
for s in S:cord('white',[(*k5.pt(2.815-(2.815-2.655)*j/16,s*(1.02+.13*j/16),.006),.0065,.004) for j in range(17)],1,8)
for arm in both(1.752,(.0,.0,.010),elbowed(.0055,.0025)):
 skin('arm'+str(arm.s));cuff=arm.index(.075);arm.build('main',stop=cuff+1,close=False);arm.build('rib',-.004,cuff)
 cord('white',[(*arm.pt(i,arm.out(.62),.006),.0065,.004) for i in range(4,cuff,2)],1,8);skin('root')

# 07 Silk jeogori --------------------------------------------------------------
select('top6')
k6=Shell([(1.985,.470,.334),(2.10,.455,.322),(2.28,.446,.314),(2.45,.450,.312),(2.575,.450,.305),(2.665,.432,.280),(2.735,.380,.250),(2.785,.308,.226),(2.822,.236,.204)],lambda y,a:.0025*sin(3*a+9*y))
def jeogori(x,y,z):
 d=2.822-y
 return (z>.02 and -.170+d*.80<x<.170-d*.58) or y>2.818
line6=k6.cut(jeogori,2.822)
k6.build('main',line6,n=128)
k6.trimEdge('main',line6,.030,.010,.006)
k6.trimEdge('white',lambda a:line6(a)+.004,.016,.010,.015)
edge6=[(.010+.215*u,2.578-.24*u) for u in [j/10 for j in range(11)]]
cord('main',[(*k6.at(x,y,.012),.028-.010*j/10,.008) for j,(x,y) in enumerate(edge6)],1,10)
kx,ky,kz=k6.at(-.035,2.445,.020)
orb('sash',kx,ky,kz,.030,.026,.018,n=16,q=.8)
cord('sash',[(kx,ky,kz,.012,.009),(kx+.085,ky+.030,kz+.008,.028,.010),(kx+.170,ky+.042,kz-.012,.030,.010),(kx+.160,ky-.002,kz-.004,.022,.009),(kx+.060,ky-.010,kz+.008,.014,.009),(kx,ky,kz+.006,.010,.008)],5,12)
for e in S:cord('sash',[(kx,ky,kz,.018,.007),(kx-.030-e*.018,ky-.14,kz+.026,.031,.006),(kx-.040-e*.030,ky-.36,kz+.050,.034,.006),(kx-.044-e*.036,ky-.61-.07*e,kz+.076,.034,.006)],6,12)
def scoop(d,a,e):
 # The lower seam of the sleeve curves toward a wide opening.
 t=d/e;return .072*ease(.30,1.,t)*(.55+.45*abs(sin(a)))+.0025*sin(4*a+22*d)
for arm in both(1.768,(.008,.016,.014),scoop):
 skin('arm'+str(arm.s));arm.build('main');skin('root')

# 08 Tailored jacket -----------------------------------------------------------
select('top7')
tee=Shell(grow(FIT,-.020))
teeLine=tee.cut(crew(2.728,2.775),2.836)
tee.build('placket',teeLine,low=1.975);tee.trimEdge('placket',teeLine,.011,.007)
k7=Shell([(1.700,.566,.418),(1.80,.552,.404),(1.95,.516,.374),(2.10,.478,.346),(2.26,.458,.330),(2.42,.462,.328),(2.555,.474,.324),(2.650,.462,.300),(2.722,.410,.268),(2.775,.330,.238),(2.815,.248,.212),(2.835,.212,.196)],q=.93)
def gap(y):return curve([(1.70,.285),(1.74,.215),(1.80,.172),(1.95,.128),(2.20,.098),(2.45,.118),(2.62,.142),(2.76,.150),(2.835,.120)],y)[0]
def jacketRow(y,lift=0.,n=104):
 r=curve(k7.t,y)[0];a0=math.asin(min(.98,gap(y)/r)**(1/.93))
 return [k7.pt(y,a0+(T-2*a0)*j/(n-1),lift) for j in range(n)]
ysj=[k7.unarc(k7.arc(2.832)*i/66) for i in range(67)]
sheet('main',[jacketRow(1.745,-.026),jacketRow(1.703,-.013)]+[jacketRow(y) for y in ysj])
sheet('main',[jacketRow(y,-.014) for y in ysj],flip=True)
for s in S:
 hemEdge=[(gap(y),y) for y in ysj]
 cord('main',[(*k7.at(s*x,y,-.006),.009,.009) for x,y in hemEdge],1,8)
 # Lapel folds out from the opening. The collar meets it at a notch.
 def lapel(u,v,s=s):
  y=2.250+.405*v;w=.158*ease(0,.92,v)*(1-.12*ease(.92,1,v));return s*(gap(y)-.004+w*u),y+.035*u*v
 flap('main',lapel,k7,.012,.008,flip=s<0)
 def neckfall(u,v,s=s):
  y=2.640+.150*v;w=.118-.040*v;return s*(gap(y)-.004+w*u),y-.010*u+.020*u*(1-v)
 flap('main',neckfall,k7,.022,.008,flip=s<0)
 cord('shadow',[(*k7.at(s*(gap(2.648)+.030+.100*u),2.642+.024*u,.0305),.0036,.0036) for u in [j/6 for j in range(7)]],1,6)
 flap('main',lambda u,v,s=s:(s*(.225+.180*u),1.945+.062*v+.012*u),k7,.006,.007,flip=s<0)
 cord('shadow',[(*k7.at(s*(.222+.186*u),2.009+.012*u,.013),.0040,.004) for u in [j/8 for j in range(9)]],1,6)
 orb('ink',*k7.at(s*(gap(2.21)+.030),2.21,.010),.014,.014,.006,n=14)
# Collar stand behind the neck.
sheet('main',[[(r*sin(a),y+.018*bell(a,pi,1.),h*cos(a)) for a in [1.02+(T-2.04)*j/60 for j in range(61)]] for y,r,h in ((2.800,.205,.196),(2.870,.196,.188),(2.878,.204,.196),(2.850,.226,.214),(2.800,.285,.236),(2.775,.330,.250))],flip=True)
cord('shadow',[(*k7.pt(1.71+.42*j/14,pi,.001),.003,.003) for j in range(15)],1,6)
for arm in both(1.765,(.012,.008,.014),elbowed(.003)):
 skin('arm'+str(arm.s));arm.build('main')
 for j in range(3):orb('ink',*arm.pt(arm.index(.030+.026*j),arm.out(-.75),.004),.008,.008,.004,n=10)
 skin('root')

# 09 Leather blouson -----------------------------------------------------------
select('top8')
tee.build('placket',teeLine,low=2.30);tee.trimEdge('placket',teeLine,.011,.007)
def crease(y,a):return .0045*sin(11*a+6*sin(5*y))*ease(1.98,2.06,y)*(1-ease(2.12,2.35,y))+.0035*sin(5*a+17*y)*sin(3*a-7*y)
k8=Shell([(1.938,.480,.345),(1.99,.486,.350),(2.03,.492,.356),(2.10,.498,.358),(2.25,.486,.346),(2.42,.478,.336),(2.56,.474,.322),(2.660,.450,.294),(2.735,.392,.262),(2.785,.316,.234),(2.822,.246,.212)],crease)
line8=k8.cut(vee(2.565,1.62,2.818),2.822)
k8.build('main',line8,n=128)
bandRound(k8,'main',1.938,2.018,.003,ribs=40,depth=.0014)
foldCollar('main',k8,.44,(.206,.184,2.872,.040),2.735,.118,.018)
pts=[k8.pt(1.942+(2.560-1.942)*j/20,0,.007) for j in range(21)]
for m,w,h,o in (('shadow',.013,.005,0),('silver',.0062,.0045,.005)):cord(m,[(0,y,z+o,w,h) for x,y,z in pts],1,10)
orb('silver',0,2.535,pts[-1][2]+.016,.009,.028,.005,n=12,q=.5)
for s in S:
 cord('silver',[(*k8.pt(line8(s*a)-.004,s*a,.012),.0055,.004) for a in [.44*j/12 for j in range(13)]],1,8)
 cord('shadow',[(*k8.at(s*(.225+.120*u),2.095+.155*u,.006),.006,.004) for u in [j/8 for j in range(9)]],1,8)
def blouse(d,a,e):
 t=d/e;return .030*bell(t,.80,.13)+.0065*sin(17*a+3*sin(20*d))*bell(t,.90,.07)+elbowed(.006,.0,.6)(d,a,e)
for arm in both(1.768,(.022,.028,.016),blouse):
 skin('arm'+str(arm.s));cuff=arm.index(.066);arm.build('main',stop=cuff+1,close=False);arm.build('main',-.006,cuff);skin('root')

# --- Trousers ---------------------------------------------------------------
class Trouser:
 def __init__(self,hip,leg,fold,hemline):
  self.hip,self.leg,self.fold,self.hemline=hip,leg,fold,hemline
 def pt(self,y,a,s,lift=0.):
  a=a%T;cx,r,h,cz=curve(self.leg,y);o=self.fold(y,a,s)+lift;r+=o;h+=o
  lx,lz=cx+r*sg(sin(a),.95),cz+h*sg(cos(a),.95)
  rx,rz=curve(self.hip,y);rx+=lift;rz+=lift
  b=(a+TURN)%T;span=pi+2*TURN
  if b<=span:f=pi*b/span;hx,hz=rx*sg(sin(f),.96),rz*sg(cos(f),.96)
  else:f=(b-span)/(T-span);hx,hz=.0015,-rz+2*rz*f
  w=ease(1.33,1.62,y)
  return s*(lx+(hx-lx)*w),y+self.hemline(y,a,s),lz+(hz-lz)*w
 def on(self,x,y,lift=.004,back=False):
  s=1 if x>=0 else -1;lo,hi=-TURN,pi/2
  for _ in range(26):
   m=(lo+hi)/2
   if abs(self.pt(y,pi-m if back else m,s,lift)[0])<abs(x):lo=m
   else:hi=m
  return self.pt(y,pi-lo if back else lo,s,lift)
 def build(self,s,low,top=1.965,n=80,k=66):
  def around(y,q=1.,up=0.):
   c=s*curve(self.leg,y)[0];row=[]
   for j in range(n):
    x,yy,z=self.pt(y,s*T*j/n,s);row.append((c+(x-c)*q,yy+up,z*q))
   return row
  lathe('main',[around(low,.90,.06),around(low,.965,.002)]+[around(low+(top-low)*i/k) for i in range(k+1)],cap=False)
def waistband(m='main',gather=0.,more=0.):
 rows=[]
 for y,r,h in ((1.888,.446,.306),(1.893,.457,.315),(1.930,.459,.317),(1.972,.450,.311),(1.984,.438,.301),(1.990,.40,.275)):
  if .41<r:r+=more;h+=more
  rows.append([((r+gather*sin(23*a)*(1 if .44<r else 0))*sg(sin(a),.96),y,(h+gather*sin(23*a)*(1 if .44<r else 0))*sg(cos(a),.96)) for a in [T*j/184 for j in range(184)]])
 lathe(m,rows,cap='top')
def belted():
 loft('leather',[(1.902,.454,.313),(1.905,.463,.320),(1.953,.4605,.318),(1.956,.451,.311)],88,2,q=.96,cap=False)
 buckle('silver',0,1.929,.327,.046,.030,.006)
 for i in range(3):button('zip',.075+i*.03,1.929,.3205-.0012*i,.0045)
 for s in S:
  for a in (.52,1.45,2.42):
   cord('main',[(k*s*sg(sin(a),.96),y,j*sg(cos(a),.96),.0135,.006) for y,k,j in ((1.893,.459,.317),(1.903,.468,.325),(1.956,.466,.3235),(1.968,.453,.313))],3,10)
replace_group('bottom',keep=('bottom4','bottom9'))
select('bottom2')
shorts=Trouser(hipTable,[(1.03,.338,.334,.338,.006),(1.12,.326,.318,.330,.005),(1.24,.302,.290,.314,.004),(1.42,.262,.250,.300,0.),(1.60,.244,.239,.306,0.),(1.97,.235,.215,.300,0.)],lambda y,a,s:.0045*sin(5*a+3*y+s)*(1-ease(1.3,1.55,y))+.003*sin(8*a-5*y)*(1-ease(1.25,1.5,y)),lambda y,a,s:.012*cos(a)*(1-ease(1.05,1.3,y)))
for s in S:
 skin('leg'+str(s));shorts.build(s,1.03,k=64)
 for k,y in enumerate((1.050,1.078)):tube('light' if k else 'shadow',[shorts.pt(y,T*j/88,s,.0028) for j in range(89)],.0032 if k else .0036,1)
 tube('shadow',[shorts.pt(1.04+.86*j/30,pi/2+.03,s,.0008) for j in range(31)],.0042,1)
 slant=[(.205+.231*k/16,curve([(.205,1.893),(.262,1.846),(.330,1.806),(.396,1.782),(.436,1.772)],.205+.231*k/16)[0]) for k in range(17)]
 tube('shadow',[shorts.on(s*x,y,.005) for x,y in slant],.0046,1);tube('light',[shorts.on(s*x*.985,y-.016,.005) for x,y in slant],.003,1)
 tube('light',[shorts.on(s*x,y,.0045,True) for x,y in dense],.0032,1)
 if s==1:
  tube('shadow',[shorts.on(.0035,1.90-.032*j,.003) for j in range(10)],.0042,2)
  tube('light',[shorts.on(x,y,.003) for x,y in ((.066,1.888),(.067,1.80),(.064,1.72),(.050,1.665),(.020,1.625))],.0032,4)
 skin('root')
waistband();belted()
select('bottom7')
def fleece(y,a,s):
 return .0055*sin(4*a+4*y+s)*ease(.3,.6,y)*(1-ease(1.3,1.55,y))+.011*sin(15*a+2*sin(3*a))*bell(y,.235,.05)+.010*sin(38*y+1.4*sin(2*a+s))*bell(y,.40,.10)
sweat=Trouser([(y,r+.010,h+.008) for y,r,h in hipTable],[(.185,.322,.205,.200,.036),(.215,.326,.262,.250,.034),(.27,.334,.306,.285,.026),(.38,.342,.330,.305,.012),(.56,.348,.334,.308,0.),(.80,.344,.330,.304,-.004),(1.05,.326,.314,.298,0.),(1.28,.290,.282,.298,.002),(1.42,.266,.256,.304,0.),(1.60,.250,.247,.314,0.),(1.97,.238,.220,.306,0.)],fleece,lambda y,a,s:(1-ease(.2,.6,y))*.040*cos(a))
for s in S:
 skin('leg'+str(s));sweat.build(s,.185)
 tube('shadow',[sweat.on(s*(.245+.200*u),1.880-.190*u**.8,.001) for u in [j/14 for j in range(15)]],.0045,1)
 cord('trim',[(*sweat.on(s*(.034+.006*sin(5*u)),1.925-.335*u,.014),.0075,.0065) for u in [j/14 for j in range(15)]],1,8)
 x,y,z=sweat.on(s*.031,1.575,.014);orb('silver',x,y,z,.009,.020,.008,n=10);skin('root')
waistband('main',.0045,.017)
for s in S:orb('silver',s*.034,1.935,.341,.011,.011,.004,n=14)

# --- Skirts -------------------------------------------------------------------
class Skirt:
 def __init__(self,table,fold):self.t=table;self.fold=fold
 def pt(self,y,a,lift=0.,drop=0.):
  r,h=curve(self.t,y);o=self.fold(y,a)+lift
  return ((r+o)*sg(sin(a),.97),y+drop,(h+o)*sg(cos(a),.97))
 def on(self,x,y,lift=0.):
  s=1 if x>=0 else -1;lo,hi=0.,pi/2
  for _ in range(24):
   m=(lo+hi)/2
   if self.pt(y,m,lift)[0]<abs(x):lo=m
   else:hi=m
  return self.pt(y,s*lo,lift)
 def build(self,m,low,top,n,k,lift=0.,turned=True):
  # low(a) lets a layer end on a slanted or scalloped line.
  A=[T*j/n for j in range(n)];L=[low(a) for a in A]
  row=lambda u,l:[self.pt(L[j]+(top-L[j])*u,A[j],l) for j in range(n)]
  # Deep soft folds come too close to an inner turn, so they end in a single edge.
  lathe(m,([row(.05,lift-.034),row(.003,lift-.018)] if turned else [])+[row((i/k)**1.0,lift) for i in range(k+1)],cap=False)
 def hem(self,m,low,w,lift=.003,n=176,up=.014):
  cord(m,[(*self.pt(low(T*j/n)+up,T*j/n,lift),w,w) for j in range(n+1)],1,6,(0,1,0),True)
WAIST=[(1.80,.468,.322),(1.90,.452,.312),(1.975,.444,.306)]
def knife(n,depth,low,stitch):
 # Pressed pleats: a long face and a short return, opening below the stitching.
 def f(y,a):
  u=(a*n/T+.25)%1.;edge=ease(0,.13,u)*(1-u)**.9
  return depth*(edge-.35)*(1-ease(low+.10,stitch,y)*.93)
 return f
select('bottom0')
s0=Skirt([(1.365,.556,.412),(1.45,.540,.396),(1.56,.522,.376),(1.68,.498,.348)]+WAIST,knife(22,.036,1.365,1.84))
s0.build('main',lambda a:1.365,1.975,264,40);s0.hem('shadow',lambda a:1.365,.0028,n=264)
waistband();belted()
select('bottom5')
s5=Skirt([(1.290,.566,.420),(1.40,.548,.402),(1.55,.524,.374),(1.69,.498,.346)]+WAIST,knife(18,.036,1.29,1.80))
s5.build('main',lambda a:1.290,1.975,252,40);s5.hem('shadow',lambda a:1.290,.0028,n=252)
waistband();belted()
select('bottom1')
def bias(y,a):
 # Soft flutes open from the knee. A shallow cowl crosses the front hip.
 t=1-ease(.47,1.38,y)
 flute=.052*t**1.4*(sin(7*a+.7*sin(2*a)+.5*y)+.35*sin(12*a-1.3))
 cowl=.0055*sin(58*(y-.30*wrap(a)**2*.34-.05*wrap(a)))*bell(y,1.66,.13)*bell(wrap(a),0,.95)
 return flute+cowl
s1=Skirt([(.470,.690,.520),(.62,.640,.482),(.85,.585,.440),(1.10,.548,.405),(1.35,.530,.382),(1.58,.516,.360),(1.72,.494,.340)]+WAIST,bias)
low1=lambda a:.470+.018*sin(3*a+.6)
s1.build('main',low1,1.985,168,54,turned=False)
waistband()
select('bottom3')
s3=Skirt([(1.335,.590,.424),(1.46,.560,.398),(1.60,.526,.366),(1.72,.496,.342)]+WAIST,lambda y,a:.004*sin(3*a+2*y)*(1-ease(1.4,1.7,y)))
s3.build('main',lambda a:1.350+.012*sin(a),1.975,120,40);s3.hem('shadow',lambda a:1.350+.012*sin(a),.0030,n=120)
def over(u,v):
 # Overlapping front panel. It lifts gradually from the side seam to the free edge.
 y=1.322+(1.962-1.322)*v;edgeA=curve([(1.32,.36),(1.65,.50),(1.97,.66)],y)[0]
 a=-1.62+(edgeA+1.62)*u;return s3.pt(y,a,.003+.013*ease(0,.55,u))
rowsW=[[over(u/60,v/40) for u in range(61)] for v in range(41)]
sheet('main',[[tuple(c*q for c,q in zip(p,(.985,1.,.985))) for p in rowsW[1]]]+rowsW)
cord('main',[(*over(1,v/40),.006,.006) for v in range(41)],1,8)
for k in (.972,):cord('light',[(*[c+o for c,o in zip(over(k,v/40),(0,0,.002))],.0028,.0028) for v in range(41)],1,6)
cord('light',[(*[c+o for c,o in zip(over(u/60,.035),(0,0,.002))],.0028,.0028) for u in range(4,60)],1,6)
waistband()
bx,by,bz=s3.pt(1.925,.60,.030)
cord('leather',[(*s3.pt(1.925,a,.022),.022,.006) for a in [.40+.50*j/10 for j in range(11)]],1,10)
buckle('silver',bx,by,bz,.036,.030,.006)
select('bottom6')
def gathers(y,a):
 t=1-ease(.45,1.97,y)
 return (.006+.034*t)*(sin(30*a+1.1*sin(3*a)+.6*y)+.38*sin(47*a-.8*y))+.030*t*t*sin(6*a+.9)
s6=Skirt([(.440,.850,.640),(.70,.782,.588),(1.00,.706,.530),(1.30,.627,.466),(1.55,.561,.408),(1.74,.507,.358)]+WAIST,gathers)
low6=lambda a:.440+.012*sin(4*a)
s6.build('main',low6,1.985,264,40);s6.hem('trim',low6,.0040,n=300)
waistband()
select('bottom8')
def tulle(y,a):
 t=1-ease(.62,1.93,y)
 return (.004+.044*t)*(sin(13*a+1.3*sin(2*a)+.8*y)+.42*sin(23*a-1.1*y))
s8=Skirt([(.640,.742,.546),(.85,.690,.505),(1.10,.628,.458),(1.35,.574,.412),(1.58,.528,.372),(1.74,.494,.344)]+WAIST,tulle)
under=lambda a:.700+.060*sin(5*a+.8)
middle=lambda a:.930-.130*sin(a-.30)+.032*sin(7*a)
upper=lambda a:1.205+.240*sin(a+.15)+.024*sin(6*a+1)
for low,lift,col in ((under,0.,'main'),(middle,.026,'main'),(upper,.052,'main')):
 s8.build(col,low,1.955,208,40,lift,False)
waistband()
