"""Refined fits. One continuous surface per garment, so linings, hips and thighs
cannot cut through each other. Runs after catwalk.py and replaces the older parts."""
def ease(a,b,x):
 t=clamp((x-a)/(b-a));return t*t*(3-2*t)
def curve(table,x):
 # Monotone cubic through (x, value...) rows.
 n=len(table);k=0
 while k<n-2 and x>table[k+1][0]:k+=1
 a,b=table[k],table[k+1];h=b[0]-a[0];t=min(1.,max(0.,(x-a[0])/h));out=[]
 for c in range(1,len(a)):
  d=[(table[j+1][c]-table[j][c])/(table[j+1][0]-table[j][0]) for j in range(n-1)]
  def tan(j):
   if j in (0,n-1):return d[min(j,n-2)]
   p,q=d[j-1],d[j];return 0. if p*q<=0 else 2*p*q/(p+q)
  p,q=tan(k)*h,tan(k+1)*h
  out.append((2*t**3-3*t*t+1)*a[c]+(t**3-2*t*t+t)*p+(3*t*t-2*t**3)*b[c]+(t**3-t*t)*q)
 return out
def resample(points,k,step):
 # Even spacing along a sampled path. Returns (distance, row) pairs.
 p=smooth(points,k);dist=[0.]
 for a,b in zip(p,p[1:]):dist.append(dist[-1]+math.dist(a[:3],b[:3]))
 n=max(2,round(dist[-1]/step));out=[];j=0
 for i in range(n+1):
  d=dist[-1]*i/n
  while j<len(p)-2 and d>dist[j+1]:j+=1
  t=(d-dist[j])/max(1e-9,dist[j+1]-dist[j])
  out.append((d,tuple(x+(y-x)*t for x,y in zip(p[j],p[j+1]))))
 return out
def quilting(d,a,start,stop,count,seed,amp):
 # Soft channel between two stitch lines, with short gathers beside the stitching.
 if d<=start or d>=stop:return 0.
 u=(d-start)/(stop-start)*count;k=int(u);f=u-k;w=(stop-start)/count
 puff=amp*sin(pi*f)**.5
 near=min(f,1-f)*w
 gather=(.5*sin(19*a+2.1*k+seed)+.32*sin(31*a-1.3*k+seed)+.25*sin(47*a+k))*exp(-(near-.026)**2/.00042)
 broad=.0035*sin(3*a+1.9*k+seed)*sin(pi*f)
 return puff+.0080*gather+broad

# --- Light padding ----------------------------------------------------------
replace_group('top3')
select('top3')
bodyRows=resample([(r,y,0.,h) for y,r,h in [(1.931,.476,.342),(1.965,.476,.342),(2.09,.470,.338),(2.28,.468,.335),(2.44,.470,.334),(2.56,.456,.322),(2.655,.422,.300),(2.73,.366,.268),(2.79,.300,.236),(2.838,.240,.210)]],14,.0118)
bodyEnd=bodyRows[-1][0]
HEM=.052
def puffer(i,a,lift=0.):
 d,(r,y,_,h)=bodyRows[i]
 p,q=bodyRows[max(0,i-1)][1],bodyRows[min(len(bodyRows)-1,i+1)][1]
 dr,dy=q[0]-p[0],q[1]-p[1];l=math.hypot(dr,dy)
 nx,ny=dy/l,-dr/l
 front=exp(-(atan2(sin(a),cos(a))/.12)**2)
 # The fill lies flat behind the zip.
 o=quilting(d,a,HEM,bodyEnd-.004,5,.4,.028)*(1-.62*front)
 if d<HEM:o=.013+.004*sin(pi*d/HEM)+.0016*sin(58*a)*sin(pi*d/HEM)
 o+=lift
 return ((r+o*nx)*sg(sin(a),.96),y+o*ny,(h+o*nx)*sg(cos(a),.96))
def ringrow(fn,n):return [fn(T*j/n) for j in range(n)]
def inset(row,s,dy):return [(x*s,y+dy,z*s) for x,y,z in row]
first=ringrow(lambda a:puffer(0,a),120)
lathe('main',[inset(first,.93,.05),inset(first,.965,.004)]+[ringrow(lambda a:puffer(i,a),120) for i in range(len(bodyRows))],cap=False)
collarRows=resample([(r,y,0.,h) for y,r,h in [(2.795,.268,.226),(2.83,.276,.236),(2.885,.270,.232),(2.94,.252,.214),(2.963,.243,.205)]],12,.0095)
collarEnd=collarRows[-1][0]
def standing(i,a,lift=0.):
 d,(r,y,_,h)=collarRows[i]
 front=exp(-(atan2(sin(a),cos(a))/.16)**2)
 o=quilting(d,a,0.,collarEnd,2,2.2,.024)*(1-.6*front)+lift
 return ((r+o)*sin(a),y-.043*cos(a)*ease(2.79,2.9,y),(h+o)*cos(a))
top=ringrow(lambda a:standing(len(collarRows)-1,a),96)
lathe('main',[ringrow(lambda a:standing(i,a),96) for i in range(len(collarRows))]+[inset(top,.96,.006),inset(top,.915,-.004),inset(top,.88,-.07)],cap=False)
def zipper(spots,skip=1):
 pts=[fn(i,0.,0.) for fn,i in spots]
 # A zip bridges the stitch lines instead of following each groove.
 for _ in range(5):pts=[pts[0]]+[tuple((a+2*b+c)/4 if j else 0. for j,(a,b,c) in enumerate(zip(p,q,r))) for p,q,r in zip(pts,pts[1:],pts[2:])]+[pts[-1]]
 return pts[::skip]
bodySpots=[(puffer,i) for i in range(1,len(bodyRows)) if puffer(i,0.)[1]<standing(3,0.)[1]-.02]
zipLine=zipper(bodySpots+[(standing,i) for i in range(5,len(collarRows)-1)],2)
for pts in (zipLine,):
 cord('shadow',[(x,y,z+.001,.0165,.0065) for x,y,z in pts],1,10)
 cord('zip',[(x,y,z+.006,.0075,.005) for x,y,z in pts],1,10)
x,y,z=zipLine[-3]
orb('silver',x,y-.03,z+.017,.010,.032,.005,n=14,q=.5)
def sleeve(s):
 skin('arm'+str(s))
 path=[(.300,2.728,0,.070,.120),(.375,2.690,0,.106,.160),(.448,2.622,.003,.137,.176),(.512,2.528,.012,.150,.166),(.562,2.430,.024,.152,.159),(.600,2.333,.040,.149,.153),(.632,2.246,.054,.146,.149),(.670,2.140,.093,.143,.146),(.709,2.030,.125,.140,.143),(.738,1.945,.150,.133,.137),(.757,1.892,.166,.112,.116),(.764,1.870,.173,.101,.105),(.782,1.820,.187,.100,.104)]
 rows=resample([(s*x,y,z,r,h) for x,y,z,r,h in path],10,.0122);end=rows[-1][0]
 ref=Vector((0,0,1));out=[];cuff=end-.058
 for i,(d,(x,y,z,r,h)) in enumerate(rows):
  u=(Vector(rows[min(i+1,len(rows)-1)][1][:3])-Vector(rows[max(0,i-1)][1][:3])).normalized()
  dx=u.cross(ref).normalized();dz=dx.cross(u).normalized();ref=dz
  def pt(a,k=1.,back=0.):
   o=quilting(d,a,.05,cuff,6,s*1.7,.021)
   if d>cuff:o=.004+.0022*sin(38*a)*sin(pi*(d-cuff)/(end-cuff))
   return tuple(Vector((x,y,z))-u*back+dx*(sin(a)*(r+o)*k)+dz*(cos(a)*(h+o)*k))
  out.append([pt(T*j/64) for j in range(64)])
 out+=[[pt(T*j/64,.93,-.003) for j in range(64)],[pt(T*j/64,.86,.004) for j in range(64)],[pt(T*j/64,.8,.05) for j in range(64)]]
 lathe('main',out,cap=False)
 skin('root')
for s in S:sleeve(s)

# --- Curved denim -----------------------------------------------------------
# Each half runs from hem to waistband. render.js blends the top from the leg
# joint to the pelvis, so no thigh shape has to push through a separate hip shape.
replace_group('bottom4')
select('bottom4')
hipTable=[(1.33,.556,.288),(1.42,.536,.296),(1.52,.515,.305),(1.62,.497,.313),(1.72,.482,.315),(1.82,.466,.313),(1.90,.450,.309),(1.97,.442,.304)]
legTable=[(.19,.336,.290,.268,.032),(.32,.339,.289,.266,.020),(.52,.342,.297,.272,.003),(.74,.338,.303,.280,-.006),(.95,.325,.301,.282,-.004),(1.13,.306,.288,.283,.002),(1.28,.283,.266,.286,.002),(1.42,.258,.244,.294,0.),(1.60,.244,.239,.306,0.),(1.97,.235,.215,.300,0.)]
TURN=.62
def jean(y,a,s,lift=0.):
 # a: 0 front, pi/2 outside, pi back, 3pi/2 inseam
 a=a%T
 cx,r,h,cz=curve(legTable,y)
 low=1-ease(.2,.62,y)
 fold=.0042*sin(5*a+3.1*y+s)*ease(.25,.6,y)*(1-ease(1.35,1.6,y))+.0035*sin(8*a-4*y)*(1-ease(1.3,1.55,y))
 # A single soft break where the cloth meets the shoe.
 fold+=.011*exp(-((y-.40-.03*cos(a))/.052)**2)*(.45+.55*cos(a-.5*s))-.008*exp(-((y-.305-.03*cos(a))/.04)**2)*(.5+.5*cos(a))
 r+=fold+lift;h+=fold+lift
 lx,lz=cx+r*sg(sin(a),.94),cz+h*sg(cos(a),.94)
 rx,rz=curve(hipTable,y);rx+=lift;rz+=lift
 b=(a+TURN)%T;span=pi+2*TURN
 if b<=span:
  f=pi*b/span;hx,hz=rx*sg(sin(f),.96),rz*sg(cos(f),.96)
 else:
  f=(b-span)/(T-span);hx,hz=.0015,-rz+2*rz*f
 w=ease(1.33,1.62,y)
 return s*(lx+(hx-lx)*w),y+low*(.052*cos(a)-.006),lz+(hz-lz)*w
def hipLine(x,y,back=False,lift=.004):
 # Position on the hip or thigh surface with the requested x.
 s=1 if x>=0 else -1;lo,hi=(-TURN,pi/2)
 for _ in range(26):
  m=(lo+hi)/2
  if abs(jean(y,pi-m if back else m,s,lift)[0])<abs(x):lo=m
  else:hi=m
 return jean(y,pi-lo if back else lo,s,lift)
ys=[.19+.0*k for k in range(1)]+[.19+(1.965-.19)*k/104 for k in range(1,105)]
for s in S:
 skin('leg'+str(s))
 def around(y,k=1.,up=0.):
  row=[]
  for j in range(88):
   x,yy,z=jean(y,s*T*j/88,s);c=s*curve(legTable,y)[0]
   row.append((c+(x-c)*k,yy+up,z*k))
  return row
 lathe('main',[around(.19,.90,.06),around(.19,.965,.002)]+[around(y) for y in ys],cap=False)
 for k,y in enumerate((.207,.232)):
  tube('light' if k else 'shadow',[jean(y,T*j/88,s,.0028) for j in range(89)],.0032 if k else .0036,1)
 tube('shadow',[jean(.20+(1.9-.20)*j/46,pi/2+.03,s,.0008) for j in range(47)],.0042,1)
 # Slanted side pocket, coin rivet and seat pocket.
 slant=[(.205+.231*k/16,curve([(.205,1.893),(.262,1.846),(.330,1.806),(.396,1.782),(.436,1.772)],.205+.231*k/16)[0]) for k in range(17)]
 tube('shadow',[hipLine(s*x,y,lift=.005) for x,y in slant],.0046,1)
 tube('light',[hipLine(s*x*.985,y-.016,lift=.005) for x,y in slant],.003,1)
 for x,y in ((.214,1.872),(.418,1.758)):orb('gold',*hipLine(s*x,y,lift=.005),.008,.008,.005,n=12)
 seat=[(.092,1.80),(.215,1.797),(.335,1.785),(.322,1.62),(.214,1.565),(.106,1.628),(.092,1.80)]
 dense=[(a[0]+(b[0]-a[0])*k/5,a[1]+(b[1]-a[1])*k/5) for a,b in zip(seat,seat[1:]) for k in range(5)]+[seat[-1]]
 tube('light',[hipLine(s*x,y,True,.0045) for x,y in dense],.0032,1)
 if s==1:
  tube('shadow',[hipLine(.0035,1.90-.032*j,lift=.003) for j in range(10)],.0042,2)
  tube('light',[hipLine(x,y,lift=.002) for x,y in ((.066,1.888),(.067,1.80),(.064,1.72),(.050,1.665),(.020,1.625))],.0032,4)
 skin('root')
loft('main',[(1.888,.446,.306),(1.892,.456,.314),(1.972,.448,.309),(1.984,.438,.301),(1.99,.40,.275)],88,2,q=.96,cap='top')
loft('leather',[(1.902,.452,.311),(1.905,.461,.318),(1.953,.4585,.316),(1.956,.449,.309)],88,2,q=.96,cap=False)
buckle('silver',0,1.929,.325,.046,.030,.006)
for i in range(3):button('zip',.075+i*.03,1.929,.3185-.0012*i,.0045)
for s in S:
 for a in (.52,1.45,2.42):
  p=[(k*s*sg(sin(a),.96),y,j*sg(cos(a),.96),.0135,.006) for y,k,j in ((1.893,.457,.315),(1.903,.466,.323),(1.956,.464,.3215),(1.968,.451,.311))]
  cord('main',p,3,10)
orb('suede',-.235,1.93,-.276,.062,.028,.006,(0,.40,0),n=14,q=.4)

# --- Sleek low bun ----------------------------------------------------------
# hair0 follows the adult skull in tailor.js. doll0 follows the round doll head.
def mound(a,centre,w):
 d=atan2(sin(a-centre),cos(a-centre));return exp(-(d/w)**2)
profile=[(2.987,.002,.518,.516,.517),(2.993,.056,.565,.437,.513),(3.003,.097,.592,.366,.499),(3.024,.155,.626,.247,.454),(3.054,.208,.632,.159,.391),(3.094,.268,.641,.076,.314),(3.145,.332,.642,-.027,.242),(3.215,.393,.637,-.158,.166),(3.306,.451,.637,-.316,.101),(3.407,.484,.646,-.467,.052),(3.533,.516,.655,-.594,.007),(3.654,.535,.643,-.667,-.027),(3.756,.537,.627,-.703,-.046),(3.87,.533,.659,-.724,-.053),(4.026,.536,.657,-.721,-.061),(4.192,.528,.625,-.687,-.066),(4.336,.498,.537,-.599,-.072),(4.457,.413,.407,-.493,-.083),(4.563,.292,.242,-.359,-.091),(4.621,.163,.091,-.244,-.096),(4.645,.002,-.096,-.098,-.097)]
adultRows=smooth(profile,10)
dollRows=smooth([(2.985,.035,.04,0,.10),(3.018,.19,.226,0,.103),(3.10,.405,.417,0,.073),(3.23,.604,.568,0,.045),(3.42,.773,.68,0,.029),(3.64,.816,.735,0,0),(3.88,.819,.743,0,0),(4.16,.758,.705,0,0),(4.4,.59,.57,0,0),(4.56,.31,.32,0,0),(4.61,.035,.04,0,0)],10)
def skull(rows,t,a,adult):
 t=min(len(rows)-1.001,max(0.,t));k=int(t);f=t-k
 p=[x+(y-x)*f for x,y in zip(rows[k],rows[k+1])]
 if adult:
  y,w,front,back,side=p;q=cos(a)
  bow=.207*exp(-((y-3.705)/.426)**2)+.072*exp(-((y-3.272)/.13)**2)
  return Vector((w*sin(a),y,side+((front-side)*q*(1+bow*(1-q*q)) if q>0 else (side-back)*q)))
 y,rx,rz,cx,cz=p
 return Vector((rx*sg(sin(a),.965),y,cz+rz*sg(cos(a),.965)))
def level(rows,y):
 k=0
 while k<len(rows)-2 and rows[k+1][0]<y:k+=1
 return k+(y-rows[k][0])/max(1e-9,rows[k+1][0]-rows[k][0])
def scalp(rows,t,a,lift,adult):
 p=skull(rows,t,a,adult)
 du=skull(rows,t,a+.02,adult)-skull(rows,t,a-.02,adult)
 dv=skull(rows,t+.6,a,adult)-skull(rows,t-.6,a,adult)
 n=du.cross(dv)
 if n.length<1e-7 or t>len(rows)-3:n=Vector((p.x*.3,1,p.z*.3))
 n.normalize()
 if n.dot(p-Vector((0,3.8,0)))<0:n=-n
 return p+n*lift,n
def cap(m,rows,line,lift,adult,rings=64,around=160):
 end=len(rows)-1.2;out=[]
 for k in range(rings):
  f=k/(rings-1);row=[]
  for j in range(around):
   a=T*j/around;t0=level(rows,line(a));t=t0+(end-t0)*(1-(1-f)**1.25)
   row.append(tuple(scalp(rows,t,a,lift(f,a),adult)[0]))
  out.append(row)
 mid=sum((Vector(p) for p in out[-1]),Vector())/around
 for g in (.6,.25,.02):out.append([tuple(mid+(Vector(p)-mid)*g) for p in out[-1-(0)]] if g==.6 else [tuple(mid+(Vector(p)-mid)*g) for p in out[rings-1]])
 lathe(m,out,cap=False)
def lock(m,rows,path,adult,n=14,steps=6):
 # Flat strand that lies on the head. Path: angle, height, half width, half depth, lift.
 p=smooth([tuple(x) for x in path],steps);c=[scalp(rows,level(rows,y),a,l,adult) for a,y,w,h,l in p];out=[]
 for j,(q,N) in enumerate(c):
  u=(c[min(j+1,len(c)-1)][0]-c[max(0,j-1)][0]).normalized();B=u.cross(N).normalized();N=B.cross(u).normalized()
  w,h=max(.001,p[j][2]),max(.001,p[j][3])
  out.append([tuple(q+B*(w*sin(i*T/n))+N*(h*cos(i*T/n))) for i in range(n)])
 lathe(m,out)
def knot(x,y,z,r):
 # Smooth coil with a tucked end.
 orb('hair',x,y,z,r*1.06,r*.92,r*.80,n=30)
 for j in range(11):
  a=T*j/11;b=lambda o,k,dz,w:(x+k*r*sin(a+o),y+k*r*.88*cos(a+o),z+dz*r,w*r,w*r*.8)
  cord('hair',[b(0,.60,.42,.20),b(.45,1.0,.06,.235),b(.9,.93,-.46,.225),b(1.3,.55,-.80,.19),b(1.7,.16,-.88,.10)],4,12)
replace_group('hair0')
select('hair0','head')
adultLine=[(0,4.345),(.30,4.305),(.60,4.185),(.85,4.03),(1.10,3.90),(1.33,3.78),(1.48,3.62),(1.62,3.77),(1.80,3.60),(2.02,3.36),(2.45,3.22),(3.1416,3.215)]
def hairline(a):
 b=abs(atan2(sin(a),cos(a)));return curve(adultLine,b)[0]
def fullness(f,a):
 part=mound(a,0.,.055)*ease(.0,.05,f)*(1-ease(.6,.95,f))
 comb=.004*sin(44*a+3*f)+.0025*sin(77*a)
 return -.006+.056*ease(0,.20,f)+.034*ease(.25,.9,f)-.024*part+comb*ease(0,.12,f)
cap('hair',adultRows,hairline,fullness,True)
knot(0,3.40,-.735,.262)
for s in S:
 for j in range(5):
  u=j/4
  lock('hair',adultRows,[(s*(1.55+.22*u),3.88+.22*u,.012,.004,.010),(s*(1.95+.16*u),3.72+.18*u,.085,.024,.038),(s*(2.40+.10*u),3.55+.13*u,.090,.030,.046),(s*(2.80+.06*u),3.44+.07*u,.080,.034,.060),(s*3.10,3.40+.02*u,.05,.03,.075)],True)

select('doll0','head')
dollLine=[(0,4.31),(.35,4.27),(.70,4.12),(1.0,3.86),(1.22,3.52),(1.42,3.29),(1.70,3.20),(2.2,3.145),(3.1416,3.12)]
def dollEdge(a):
 b=abs(atan2(sin(a),cos(a)));return curve(dollLine,b)[0]+.008*sin(17*a)
def dollFull(f,a):
 part=mound(a,.13,.05)*(1-ease(.55,.9,f))
 return .012+.052*ease(0,.13,f)+.030*ease(.2,.9,f)-.026*part+(.0055*sin(36*a+2*f)+.003*sin(61*a))*ease(0,.1,f)
cap('hair',dollRows,dollEdge,dollFull,False)
PART=.13
for s in S:
 # Swept fringe from the parting. The ends clear the brows and thin out.
 for j in range(7):
  u=j/6
  tipA=s*(.20+.70*u)+PART*(1-u);tipY=3.93-.05*u-.24*u*u+.04*sin(2.6*j+s)
  a0=PART+s*(.02+.05*u)
  lock('hair',dollRows,[(a0,4.53-.02*u,.022,.012,.060),(a0+s*(.05+.12*u),4.44,.058,.026,.074),(a0+(tipA-a0)*.50+s*.03,4.30-.02*u,.086,.031,.078),(a0+(tipA-a0)*.80+s*.03,4.15-.07*u,.080,.026,.066),(tipA+s*.01,(tipY+4.10-.10*u)/2,.044,.015,.046),(tipA,tipY,.004,.004,.030)],False)
 # Side panels cover the temples and the sides of the cheeks.
 for j in range(5):
  u=j/4
  a=s*(.92+.46*u);end=3.36-.10*u+.05*sin(2.1*j+s)
  lock('hair',dollRows,[(PART+s*(.12+.16*u),4.50,.03,.014,.058),(s*(.56+.36*u),4.33,.085,.028,.072),(a-s*.05,4.08,.098,.031,.070),(a+s*.03,3.80,.090,.029,.062),(a+s*.06,3.56,.070,.023,.052),(a+s*.03,end,.004,.004,.034)],False)
 for j in range(5):
  u=j/4
  lock('hair',dollRows,[(s*(1.38+.2*u),3.74+.30*u,.012,.004,.02),(s*(1.62+.2*u),3.67+.27*u,.085,.02,.05),(s*(2.0+.14*u),3.55+.22*u,.11,.032,.062),(s*(2.5+.08*u),3.44+.14*u,.11,.036,.070),(s*3.05,3.38+.04*u,.06,.03,.085)],False)
knot(0,3.40,-.80,.285)
# The doll shader widens every hairstyle. This one is already drawn at full size.
v=catalog[('doll0','head','hair')][0]
v[:]=[(x/1.139,y,z/1.075) for x,y,z in v]
select('hair0','head')
