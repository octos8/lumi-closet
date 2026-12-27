"""Twelve further garments (ids 10-15). Same construction as wardrobe.py, no logos or
house signatures. Id 9 stays the Orbit reward, so older saves keep their meaning."""
def relief(m,f,lift=.018,n=14,k=12,flip=False):
 # Pocket or flap with softly rounded edges. f(u,v,lift) lies on the garment.
 rows=[]
 for j in range(k+1):
  row=[]
  for i in range(n+1):
   u,v=i/n,j/k;e=min(u*n,(1-u)*n,v*k,(1-v)*k)
   row.append(f(u,v,-.004 if e<.5 else lift*.80 if e<1.5 else lift))
  rows.append(row)
 sheet(m,rows,flip)
def outline(m,f,lift,w=.0028,a=.06):
 pts=[(a+(1-2*a)*t/10,a) for t in range(11)]+[(1-a,a+(1-2*a)*t/10) for t in range(1,11)]+[(1-a-(1-2*a)*t/10,1-a) for t in range(1,11)]+[(a,1-a-(1-2*a)*t/10) for t in range(1,11)]
 cord(m,[(*f(u,v,lift),w,w) for u,v in pts],1,6)
def onShell(sh,x0,x1,y0,y1,skew=0.):
 return lambda u,v,l:sh.at(x0+(x1-x0)*u,y0+(y1-y0)*v+skew*u,l)
def placketLine(sh,m,x,y0,y1,w=.0035,lift=.004,n=22):
 cord(m,[(*sh.at(x,y0+(y1-y0)*j/n,lift),w,w) for j in range(n+1)],1,6)
def plainArms(end,room,m='main',fold=None,cuffs=0.,cuffm='rib',tight=-.010):
 for arm in both(end,room,fold):
  skin('arm'+str(arm.s))
  if cuffs:
   c=arm.index(cuffs);arm.build(m,stop=c+1,close=False);arm.build(cuffm,tight,c)
  else:arm.build(m)
  yield arm
  skin('root')
innerTee=Shell(grow(FIT,-.022))
innerLine=innerTee.cut(crew(2.728,2.775),2.836)
def underTee(low=2.20):
 innerTee.build('placket',innerLine,low=low);innerTee.trimEdge('placket',innerLine,.011,.007)

def collarEdge(sh,open0,edgeY,point,lift=.004,m='shadow',w=.0045):
 # Fine shadow under a turned collar, so its edge stays readable.
 pts=[]
 for j in range(90):
  a=open0+(T-2*open0)*j/89;b=min(a,T-a);pts.append((*sh.pt(edgeY-point*bell(b,open0,.34)-.012,a,lift),w,w))
 cord(m,pts,1,6)
import json
photoEdge=json.load(open('fabric.json'))['edges']
class Plate:
 # Places a point of the garment photo on the shell. fabric.py unrolls the same outline,
 # so a raised collar or pocket carries its own part of the picture.
 def __init__(self,name,sh,low,high=2.80):
  (self.a,self.b),self.l,self.r=photoEdge[name];self.sh=sh;self.low=low;self.high=high
 def y(self,py):return self.high-(py-self.a)/(self.b-self.a)*(self.high-self.low)
 def row(self,t,py):
  for (p,a),(q,b) in zip(t,t[1:]):
   if py<=q:return a+(b-a)*clamp((py-p)/(q-p))
  return t[-1][1]
 def __call__(self,px,py,lift=0.):
  y=self.y(py);l,r=self.row(self.l,py),self.row(self.r,py);u=(px-l)/(r-l)
  return self.sh.at((2*u-1)*curve(self.sh.t,y)[0]*.985,y,lift)
def along(path,t):
 d=[0]
 for p,q in zip(path,path[1:]):d.append(d[-1]+math.hypot(p[0]-q[0],p[1]-q[1]))
 t*=d[-1]
 for k in range(len(path)-1):
  if t<=d[k+1]+1e-9:
   e=(t-d[k])/max(1e-9,d[k+1]-d[k]);return tuple(path[k][i]+(path[k+1][i]-path[k][i])*e for i in (0,1))
 return path[-1]
def leaf(m,plate,A,B,lift,n=12,k=20):
 # Cloth piece between two edges drawn on the photo.
 def f(u,v,l):
  a,b=along(A,v),along(B,v);return plate(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,l)
 e=f(.9,.5,0);o=f(.1,.5,0);relief(m,f,lift,n,k,e[0]>o[0])
def button(plate,px,py,r,lift):
 x,y,z=plate(px,py,lift);orb('trim',x,y,z,r,r,r*.42,n=20)
 for e in S:orb('shadow',x+e*r*.26,y,z+r*.36,r*.12,r*.12,r*.12,n=8)

# 10 Cropped trench ------------------------------------------------------------
select('top10')
ka=Shell([(1.900,.506,.368),(1.96,.502,.364),(2.05,.494,.356),(2.13,.488,.350),(2.30,.482,.342),(2.46,.480,.334),(2.575,.474,.320),(2.665,.452,.292),(2.735,.392,.260),(2.785,.316,.234),(2.822,.246,.212)],lambda y,a:.0035*sin(4*a+4*y)*(1-ease(2.2,2.5,y)))
VA=2.640
lineA=ka.cut(vee(VA,1.02,2.818),2.822)
ka.build('main',lineA,n=128)
ka.trimEdge('main',lineA,.010,.009,.004)
pa=Plate('top10',ka,1.900)
# Collar leaves, notched lapels, storm flap and buttons on the outlines of the photo.
leaf('main',pa,[(331,196),(312,212),(294,238),(296,258)],[(333,204),(338,222),(340,236),(336,242)],.022)
leaf('main',pa,[(404,196),(424,212),(442,236),(440,256)],[(400,204),(396,222),(396,234),(400,241)],.022)
leaf('main',pa,[(338,226),(330,246),(309,276),(312,282)],[(342,230),(368,256),(388,276),(398,298)],.016)
leaf('main',pa,[(398,228),(412,250),(430,273),(426,280)],[(392,236),(376,256),(386,280),(398,298)],.020)
leaf('main',pa,[(286,262),(276,300),(272,336),(273,357)],[(312,284),(358,310),(358,334),(300,344)],.010,12,16)
for px in (325,405):
 for py in (367,436):button(pa,px,py,.024,.012)
foldCollar('main',ka,.62,(.206,.184,2.862,.030),2.770,.030,.014)
relief('main',lambda u,v,l:ka.pt(2.50-.045*sin(pi*u)+(.26+.045*sin(pi*u))*v,pi-1.16+2.32*u,l),.013,26,14)
for s in S:cord('main',[(*ka.pt(2.772+.030*(j/10),s*(pi/2+.10-.20*j/10),.006+.004*sin(pi*j/10)),.020,.006) for j in range(11)],1,8)
for arm in plainArms(1.758,(.018,.014,.020),fold=elbowed(.005)):
 i=arm.index(.105)
 for d,w in ((-1,.0045),(1,.0045)):cord('main',[(*arm.pt(i+d,T*j/40,.002),w,w) for j in range(41)],1,8,(0,1,0),True)
 orb('main',*arm.pt(i,arm.out(.75),.008),.017,.017,.009,n=14)

# 11 Oversized zip hoodie ------------------------------------------------------
select('top11')
underTee(2.40)
def fleeceTop(y,a):return .0055*sin(3*a+5*y)+.004*sin(7*a-9*y)*(1-ease(2.35,2.6,y))
kb=Shell([(1.840,.496,.362),(1.88,.514,.376),(1.93,.538,.394),(2.05,.540,.394),(2.22,.526,.378),(2.42,.512,.358),(2.565,.498,.336),(2.660,.462,.302),(2.735,.396,.264),(2.785,.318,.236),(2.822,.250,.214)],fleeceTop)
lineB=kb.cut(vee(2.585,1.15,2.818),2.822)
kb.build('main',lineB,n=128)
bandRound(kb,'rib',1.840,1.935,.004,ribs=64,depth=.0018)
pts=[kb.pt(1.845+(2.595-1.845)*j/22,0,.007) for j in range(23)]
for m,w,h,o in (('shadow',.014,.005,0),('silver',.0066,.0045,.005)):cord(m,[(0,y,z+o,w,h) for x,y,z in pts],1,10)
orb('silver',0,2.562,pts[-1][2]+.016,.009,.028,.005,n=12,q=.5)
for s in S:
 def pouch(u,v,l,s=s):
  y=1.955+.245*v;w=.300-.125*ease(.42,1.,v)
  return kb.at(s*(.022+w*u),y,l)
 relief('main',pouch,.016,14,12,s<0);outline('shadow',pouch,.0175)
def hood(t,a):
 # Leaves the neck seam, stands up and falls into a soft pocket behind.
 b=(1-cos(a))/2;w=ease(.10,.95,b);f=1-w
 P=[(.236,.206,2.790),(.232+.02*w,.196+.03*w,2.832+.016*w),(.262+.050*w,.214+.090*w,2.842+.040*w),(.312+.075*w,.236+.165*w,2.808+.048*w),(.345+.090*w,.252+.215*w,2.765-.010*w),(.352+.080*w,.260+.215*w,2.700-.115*w),(.330+.030*w,.258+.155*w,2.655-.205*w),(.300,.250+.06*w,2.660-.190*w)]
 q=t*(len(P)-1);k=min(len(P)-2,int(q));e=q-k;p0,p1,p2,p3=P[max(0,k-1)],P[k],P[k+1],P[min(len(P)-1,k+2)]
 r,h,y=[.5*(2*B+(C-A)*e+(2*A-5*B+4*C-D)*e*e+(3*B-A-3*C+D)*e**3) for A,B,C,D in zip(p0,p1,p2,p3)]
 wr=.007*sin(9*a+7*t)*w*sin(pi*t)
 return ((r+wr)*sin(a),y-.050*f*cos(a),(h+wr)*cos(a))
a0=.80
sheet('main',[[hood(v/26,a0+(T-2*a0)*u/88) for u in range(89)] for v in range(27)],flip=True)
for e in S:cord('main',[(*hood(v/26,a0 if e>0 else T-a0),.012,.012) for v in range(27)],1,8)
for s in S:
 x,y,z=kb.at(s*.150,2.640,.022)
 cord('trim',[(x,y+.02,z,.0115,.0095),(x-s*.004,y-.12,z+.034,.0115,.0085),(x+s*.002,y-.40,z+.024,.0115,.0085)],7,10)
 orb('silver',x+s*.002,y-.412,z+.024,.012,.018,.010,n=10)
for arm in plainArms(1.752,(.034,.034,.026),fold=elbowed(.0085,.006),cuffs=.085):pass

# 12 Suede shirt jacket --------------------------------------------------------
select('top12')
kc=Shell([(1.885,.512,.374),(1.95,.508,.370),(2.05,.502,.362),(2.20,.496,.354),(2.40,.490,.342),(2.555,.482,.326),(2.655,.456,.296),(2.735,.396,.262),(2.785,.318,.236),(2.822,.248,.212)],lambda y,a:.004*sin(4*a+5*y)*(1-ease(2.2,2.5,y)))
lineC=kc.cut(vee(2.700,1.10,2.818),2.822)
kc.build('main',lineC,n=128);kc.trimEdge('main',lineC,.009,.008,.003)
pc=Plate('top12',kc,1.885)
leaf('main',pc,[(338,194),(318,212),(314,232),(322,258)],[(340,200),(348,218),(360,234),(371,241)],.024)
leaf('main',pc,[(406,194),(424,212),(430,232),(420,258)],[(402,200),(394,218),(384,234),(375,241)],.024)
leaf('main',pc,[(275,320),(276,350),(278,380),(284,402)],[(345,317),(345,350),(345,380),(344,398)],.010)
leaf('main',pc,[(465,322),(464,350),(462,380),(452,400)],[(398,317),(398,350),(398,380),(400,396)],.010)
for py in (249,306,364,426,500):button(pc,369,py,.019,.008)
foldCollar('main',kc,.62,(.206,.184,2.862,.030),2.770,.030,.014)
cord('light',[(*kc.pt(2.560,pi-1.35+2.70*j/40,.004),.0030,.0030) for j in range(41)],1,6)
for arm in plainArms(1.762,(.018,.016,.018),fold=elbowed(.0060,.003),cuffs=.080,cuffm='main',tight=-.004):
 orb('main',*arm.pt(arm.index(.04),arm.out(.45),.004),.014,.014,.007,n=14)

# 13 Sheer layered top ---------------------------------------------------------
select('top13')
kd=Shell(FIT,ruche(1.99,2.38,.0065,1.4))
def tankLine(a):
 # Scooped neck, broad straps, then a deep armhole.
 w=abs(wrap(a));b=w if w<pi/2 else pi-w;mid=2.615 if w<pi/2 else 2.690
 return mid+(2.812-mid)*ease(.12,.78,b)-(2.812-2.545)*ease(.84,1.26,b)
kd.build('main',tankLine,low=1.962,n=160)
crewD=kd.cut(crew(2.776,2.826),2.838)
rows=[]
for i in range(27):
 u=i/26;row=[]
 for j in range(160):
  a=T*j/160;lo=min(tankLine(a),crewD(a))-.014;row.append(kd.pt(lo+(crewD(a)-lo)*u,a,-.0035))
 rows.append(row)
lathe('sheer',rows,cap=False)
kd.trimEdge('main',crewD,.014,.007,.002)
for arm in plainArms(1.722,(-.010,-.010,.006),'sheer',elbowed(.0040,.0055,1.)):pass

# 14 Cable cardigan ------------------------------------------------------------
select('top14')
VE=2.560
ke=Shell([(1.930,.482,.350),(1.98,.500,.362),(2.04,.512,.370),(2.20,.500,.356),(2.40,.490,.342),(2.555,.480,.326),(2.655,.452,.296),(2.735,.392,.262),(2.785,.316,.234),(2.822,.246,.212)],lambda y,a:.0025*sin(3*a+4*y))
lineE=ke.cut(vee(VE,1.10,2.818),2.822)
ke.build('main',lineE,n=128)
bandRound(ke,'rib',1.930,2.020,.004,ribs=56,depth=.0020)
ke.trimEdge('rib',lineE,.017,.010,.004,n=128)
relief('rib',lambda u,v,l:ke.at(-.034+.068*u,1.932+.635*v,l),.013,8,26)
pe=Plate('top14',ke,1.930)
for py in (300,356,411,467,524):button(pe,386,py,.019,.022)
def twist(point,y0,y1,w,turns,thick=.0125,m='main',n=54):
 # Two crossing plies between purl channels.
 for k in range(2):
  cord(m,[(*point(y0+(y1-y0)*j/n,w*sin(turns*T*j/n+pi*k),.004+.0075*cos(turns*T*j/n+pi*k)),thick,.010) for j in range(n+1)],1,7)
 for e in (-1.9,1.9):cord(m,[(*point(y0+(y1-y0)*j/24,e*w,.002),.0060,.0055) for j in range(25)],1,6)
# The front cables are in the knit itself. Pockets stand slightly proud of it.
leaf('main',pe,[(302,452),(300,480),(300,506),(304,520)],[(362,452),(362,480),(362,506),(360,520)],.012)
leaf('main',pe,[(470,452),(472,480),(474,506),(470,520)],[(410,452),(410,480),(410,506),(412,520)],.012)
for s in S:
 twist(lambda y,d,l,s=s:ke.at(s*(.150+d),y,l,True),2.03,2.70,.024,5.5)
twist(lambda y,d,l:ke.at(d if abs(d)>1e-5 else 1e-5,y,l,True),2.03,2.755,.030,5.5)
for arm in plainArms(1.748,(.020,.018,.020),fold=elbowed(.005,.004),cuffs=.080):pass

# 15 Bolero knit ---------------------------------------------------------------
select('top15')
kf=Shell(grow(FIT,-.010),ruche(2.0,2.32,.0025))
lineF=kf.cut(crew(2.735,2.795),2.832)
kf.build('main',lineF,low=1.962);kf.trimEdge('rib',lineF,.012,.008)
kg=Shell(grow(FIT,.012),lambda y,a:.003*sin(5*a+8*y))
def innerG(y):return curve([(2.125,.392),(2.14,.362),(2.18,.312),(2.24,.250),(2.32,.170),(2.42,.075),(2.505,.018),(2.56,.050),(2.64,.108),(2.735,.158),(2.80,.172),(2.822,.160)],y)[0]
def rowG(y,lift=0.,n=112):
 r=curve(kg.t,y)[0];b0=math.asin(min(.98,innerG(y)/r)**(1/.95));return [kg.pt(y,b0+(T-2*b0)*j/(n-1),lift) for j in range(n)]
ysG=[kg.unarc(kg.arc(2.132)+(kg.arc(2.820)-kg.arc(2.132))*i/46) for i in range(47)]
sheet('main',[rowG(2.170,-.012),rowG(2.135,-.008)]+[rowG(y) for y in ysG])
sheet('main',[rowG(y,-.012) for y in ysG],flip=True)
# The front edge runs into the hem roll and narrows there.
for s in S:cord('main',[(*kg.at(s*innerG(y),y,.013-.012*(1-ease(2.13,2.20,y))),.006+.011*ease(2.13,2.20,y),.005+.008*ease(2.13,2.20,y)) for y in ysG],1,14)
cord('main',[(*p,.015,.011) for p in rowG(2.136,.003)],1,10,(0,1,0))
kx,ky,kz=kg.at(0,2.500,.022)
orb('main',kx,ky,kz,.020,.017,.014,n=14)
for e in S:
 cord('main',[(kx,ky,kz,.008,.007),(kx+e*.050,ky+.034,kz+.012,.0095,.008),(kx+e*.112,ky+.012,kz+.002,.0095,.008),(kx+e*.120,ky-.030,kz-.002,.0095,.008),(kx+e*.070,ky-.042,kz+.004,.0095,.008),(kx,ky,kz+.006,.008,.007)],6,9)
 cord('main',[(kx,ky,kz,.008,.007),(kx+e*.030,ky-.10,kz+.012,.0095,.007),(kx+e*(.026 if e>0 else .032),ky-.30-.02*e,kz+.010,.0095,.007)],6,9)
for arm in plainArms(1.735,(.006,.002,.018),fold=elbowed(.0045,.004),cuffs=.070,tight=-.006):pass

# --- Bottoms ------------------------------------------------------------------
def legRow(tr,y,s,lift,n=88):return [(*tr.pt(y,T*j/n,s,lift),) for j in range(n+1)]
def fly(tr,m='light'):
 tube('shadow',[tr.on(.0035,1.90-.032*j,.003) for j in range(10)],.0042,2)
 tube(m,[tr.on(x,y,.003) for x,y in ((.066,1.888),(.067,1.80),(.064,1.72),(.050,1.665),(.020,1.625))],.0032,4)
def hipPocket(tr,s,m='shadow'):
 tube(m,[tr.on(s*(.255+.190*u),1.885-.185*u**.8,.002) for u in [j/14 for j in range(15)]],.0046,1)
# 10 Cargo trousers
select('bottom10')
def canvas(y,a,s):
 return .0060*sin(4*a+5*y+s)*(1-ease(1.3,1.55,y))+.005*sin(30*y+1.4*sin(2*a+s))*bell(y,.36,.12)+.005*sin(40*y+sin(2*a))*bell(y,1.02,.09)
cargo=Trouser([(y,r+.004,h+.004) for y,r,h in hipTable],[(.175,.340,.316,.290,.024),(.28,.341,.316,.292,.018),(.42,.341,.318,.296,.008),(.65,.342,.324,.302,-.002),(.95,.332,.314,.298,-.003),(1.18,.308,.292,.292,.002),(1.42,.262,.252,.300,0.),(1.60,.247,.243,.310,0.),(1.97,.237,.218,.304,0.)],canvas,lambda y,a,s:(1-ease(.2,.6,y))*.032*cos(a))
for s in S:
 skin('leg'+str(s));cargo.build(s,.175);hipPocket(cargo,s);
 if s==1:fly(cargo)
 # Bellows pocket at the outer thigh with a buttoned lid.
 box=lambda u,v,l,s=s:cargo.pt(.905+.285*v,0.24+1.06*u,s,l)
 relief('main',box,.034,16,14,s<0);outline('shadow',box,.0355)
 lid=lambda u,v,l,s=s:cargo.pt(1.150+.014*abs(2*u-1)+(.078-.014*abs(2*u-1))*v,.20+1.14*u,s,l)
 relief('main',lid,.044,16,7,s<0);outline('shadow',lid,.0455)
 for u in (.18,.82):orb('main',*lid(u,.36,.048),.015,.015,.010,n=14)
 tube('shadow',[cargo.pt(.24+1.62*j/40,pi/2+.03,s,.0008) for j in range(41)],.0040,1)
 tube('shadow',legRow(cargo,.215,s,.0015),.0036,1);skin('root')
waistband()
# 11 Balloon skirt
select('bottom11')
def bubble(y,a):
 up=ease(1.30,1.90,y);dn=1-ease(.62,.82,y)
 return (.017*(.25+.75*up)*(1-ease(1.88,1.96,y)))*(sin(19*a+1.2*sin(3*a))+.4*sin(31*a-1.1))+.016*dn*(sin(17*a+1.4*sin(2*a))+.4*sin(29*a))+.020*sin(5*a+2.2*y)*bell(y,1.12,.32)+.010*sin(9*a-6*y)*bell(y,.98,.22)
bal=Skirt([(.620,.640,.500),(.636,.682,.528),(.69,.722,.554),(.80,.750,.570),(.96,.752,.568),(1.16,.722,.538),(1.40,.655,.478),(1.63,.570,.408),(1.80,.500,.350),(1.90,.456,.314),(1.975,.444,.306)],bubble)
bal.build('main',lambda a:.620,1.985,216,64,turned=False)
rows=[]
for y,l in ((.618,-.085),(.611,-.050),(.608,-.024),(.614,-.006)):rows.append([bal.pt(.62,T*j/168,l,y-.62) for j in range(168)])
lathe('main',rows,cap=False,flip=True)
waistband()
# 12 Wide tailored trousers
def pressed(y,a,s):
 # A knife crease at the front and back, with one open pleat under the waist.
 w=wrap(a);c=bell(w,.02,.055)+bell(abs(w),pi,.06)
 return .015*c*(1-ease(1.62,1.86,y))*ease(.10,.40,y+.2)-.007*bell(w,.13,.05)*bell(y,1.72,.16)+.0035*sin(3*a+4*y+s)*(1-ease(1.2,1.5,y))
select('bottom12')
slack=Trouser([(y,r+.004,h+.005) for y,r,h in hipTable],[(.150,.348,.304,.272,.018),(.40,.349,.308,.278,.006),(.70,.344,.306,.284,-.002),(1.00,.328,.298,.288,-.002),(1.25,.296,.280,.292,.001),(1.42,.262,.254,.302,0.),(1.60,.248,.244,.312,0.),(1.97,.237,.218,.304,0.)],pressed,lambda y,a,s:(1-ease(.2,.6,y))*.026*cos(a))
for s in S:
 skin('leg'+str(s));slack.build(s,.150)
 hipPocket(slack,s)
 if s==1:tube('shadow',[slack.on(.0035,1.90-.032*j,.003) for j in range(10)],.0036,2)
 for x in (.155,.205):tube('shadow',[slack.on(s*(x+.010*j/8),1.885-.115*j/8,.002) for j in range(9)],.0036,1)
 tube('shadow',[slack.on(s*(.130+.16*j/8),1.742,.003,True) for j in range(9)],.0044,1);skin('root')
waistband()
tab=lambda u,v,l:(-.02+.115*u,1.905+.050*v,.3215+l-.10*(-.02+.115*u)**2)
relief('main',tab,.006,8,6);orb('ink',.066,1.930,.330,.012,.012,.005,n=14)
for s in S:
 for a in (.72,1.55,2.45):cord('main',[(k*s*sg(sin(a),.96),y,j*sg(cos(a),.96),.0115,.0055) for y,k,j in ((1.893,.459,.317),(1.903,.466,.323),(1.956,.464,.3215),(1.968,.453,.313))],3,10)
# 13 Long denim skirt
select('bottom13')
den=Skirt([(.420,.706,.534),(.56,.684,.516),(.80,.648,.486),(1.10,.606,.446),(1.35,.566,.408),(1.58,.524,.366),(1.72,.496,.342)]+WAIST,lambda y,a:.012*sin(5*a+.6)*(1-ease(.6,1.5,y))+.004*sin(9*a+3*y)*(1-ease(1.2,1.6,y)))
lowD=lambda a:.420+.006*sin(3*a)
den.build('main',lowD,1.975,152,52,turned=False)
for k,u in enumerate((.018,.050)):den.hem('light' if k else 'shadow',lowD,.0036,lift=.008,up=u,n=152)
def seamD(x,y0,y1,m='light',w=.0032,l=.003):tube(m,[den.on(x,y0+(y1-y0)*j/30,l) for j in range(31)],w,1)
seamD(.004,.46,1.88,'shadow',.0046);seamD(.022,.46,1.62)
tube('light',[den.on(x,y,.003) for x,y in ((.066,1.888),(.067,1.80),(.064,1.72),(.050,1.665),(.022,1.625))],.0032,4)
for s in S:
 curveP=[(.205+.231*k/16,curve([(.205,1.893),(.262,1.846),(.330,1.806),(.396,1.782),(.436,1.772)],.205+.231*k/16)[0]) for k in range(17)]
 tube('shadow',[den.on(s*x,y,.005) for x,y in curveP],.0046,1);tube('light',[den.on(s*x*.985,y-.016,.005) for x,y in curveP],.003,1)
 tube('shadow',[den.pt(.46+1.42*j/36,s*(pi/2+.02),.0015) for j in range(37)],.0040,1)
 back=lambda u,v,l,s=s:den.pt(1.560+.180*v-.022*(1-abs(2*u-1))*(1-v),s*(pi-.22-.40*u),l)
 relief('main',back,.008,10,10,s>0);outline('light',back,.0095)
waistband()
# 14 Corduroy trousers
select('bottom14')
cordu=Trouser(hipTable,[(.185,.338,.276,.256,.028),(.40,.341,.282,.264,.010),(.70,.338,.290,.272,-.003),(1.00,.322,.290,.280,-.001),(1.25,.290,.272,.286,.002),(1.42,.258,.246,.296,0.),(1.60,.244,.239,.306,0.),(1.97,.235,.215,.300,0.)],lambda y,a,s:.0055*sin(4*a+4*y+s)*(1-ease(1.3,1.55,y))+.006*sin(36*y+1.4*sin(2*a+s))*bell(y,.36,.12)+.004*sin(40*y+sin(2*a))*bell(y,1.02,.08),lambda y,a,s:(1-ease(.2,.6,y))*.030*cos(a))
for s in S:
 skin('leg'+str(s));cordu.build(s,.185);hipPocket(cordu,s)
 if s==1:fly(cordu,'shadow')
 tube('shadow',legRow(cordu,.225,s,.0015),.0036,1)
 rear=lambda u,v,l,s=s:cordu.on(s*(.105+.185*u),1.590+.170*v-.022*(1-abs(2*u-1))*(1-v),l,True)
 relief('main',rear,.008,10,10,s>0);skin('root')
waistband()
# 15 Tailored bermudas
select('bottom15')
berm=Trouser([(y,r+.004,h+.004) for y,r,h in hipTable],[(1.02,.332,.310,.318,.004),(1.14,.322,.304,.316,.003),(1.26,.300,.288,.310,.002),(1.42,.264,.254,.304,0.),(1.60,.248,.243,.310,0.),(1.97,.237,.218,.303,0.)],lambda y,a,s:pressed(y,a,s),lambda y,a,s:.010*cos(a)*(1-ease(1.05,1.3,y)))
for s in S:
 skin('leg'+str(s));berm.build(s,1.02,k=50);hipPocket(berm,s)
 tube('shadow',legRow(berm,1.075,s,.0015),.0036,1)
 for x in (.155,.205):tube('shadow',[berm.on(s*(x+.010*j/8),1.885-.115*j/8,.002) for j in range(9)],.0036,1)
 if s==1:tube('shadow',[berm.on(.0035,1.90-.032*j,.003) for j in range(10)],.0036,2)
 skin('root')
waistband()
