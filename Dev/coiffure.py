"""Hairstyles 1-9. One cap follows the skull and then hangs free, so there is no
separate front, side and back piece that could open a gap. The doll and the adult
have different skulls and get their own version of every style."""
def turn(a):return atan2(sin(a),cos(a))
def scatter(j,k=0):
 # Even but irregular spread between 0 and 1.
 return (sin(12.9898*j+78.233*k+4.1)*43758.5453)%1.
class Hair:
 def __init__(self,adult,line,hang,wave=None,part=0.,body=0.,fall=None):
  fall=fall or (4.13 if adult else 3.80)
  self.adult=adult;self.rows=adultRows if adult else dollRows;self.line=line;self.hang=hang
  self.wave=wave or (lambda y,a:0.);self.part=part;self.body=body;self.fall=fall;self.end=len(self.rows)-1.2
 def on(self,y,a,lift=0.):
  # Point and outward normal at a height. Above the fall line hair rests on the skull.
  P=self.place(y,a,lift);e=.02
  N=(self.place(y,a+e,lift)-self.place(y,a-e,lift)).cross(self.place(y+e,a,lift)-self.place(y-e,a,lift))
  if N.length<1e-8:N=Vector((sin(a),0,cos(a)))
  N.normalize()
  if N.dot(Vector((sin(a),.25,cos(a))))<0:N=-N
  return P,N
 def place(self,y,a,lift=0.,t=None):
  lo,hi=(self.fall-.55,self.fall+.36) if self.adult else (self.fall-.30,self.fall+.12)
  w=1-ease(lo,hi,y);p=Vector()
  if w<1:p+=scalp(self.rows,level(self.rows,min(y,4.60)) if t is None else t,a,lift,self.adult)[0]*(1-w)
  if w>0:
   rx,f,b,cz=curve(self.hang,y);l=lift+self.wave(y,a)
   p+=Vector(((rx+l)*sg(sin(a),.97),y,cz+((f if cos(a)>0 else b)+l)*cos(a)))*w
  return p
 def volume(self,f,a,y):
  d=turn(a-self.part)
  parting=mound(d,0.,.050)*(1-ease(.62,.95,f))
  comb=(.0050*sin(38*a+2.3*f)+.0034*sin(63*a-1.7*f)+.0022*sin(101*a))*(1-ease(.75,.98,f))
  return .012+.052*ease(0,.14,f)+(.030+self.body)*ease(.12,.75,f)-.026*parting+comb*ease(0,.08,f)
 def cap(self,rings=54,around=208):
  A=[]
  # Columns are closer together where the front edge drops past the cheek.
  dens=[1+2.6*bell(abs(turn(T*(j+.5)/2000)),1.0,.24) for j in range(2000)];tot=sum(dens);acc=0.;k=0
  for j,d in enumerate(dens):
   while k<around and acc>=tot*k/around:A.append(T*j/2000);k+=1
   acc+=d
  while len(A)<around:A.append(T*(len(A)/around))
  low=min(self.line(a) for a in A);top=4.0;t1=level(self.rows,top);out=[]
  for k in range(rings):
   f=k/(rings-1);row=[]
   for a in A:
    l=self.line(a);g=.60*clamp((top-l)/max(.01,top-low))
    if f<g:row.append(tuple(self.place(l+(top-l)*f/g,a,self.volume(f,a,l))))
    else:
     u=(f-g)/(1-g);t0=max(t1,level(self.rows,l)) if l>top else t1
     t=t0+(self.end-t0)*(1-(1-u)**1.25);row.append(tuple(self.place(skull(self.rows,t,a,self.adult).y,a,self.volume(f,a,l),t)))
   out.append(row)
  mid=sum((Vector(p) for p in out[-1]),Vector())/around
  base=out[-1]
  for g in (.6,.25,.02):out.append([tuple(mid+(Vector(p)-mid)*g) for p in base])
  lathe('hair',out,cap=False)
  if low<3.3:
   # Lining, so the ends have thickness when seen from below or from the side.
   inner=[]
   for k in range(14):
    row=[]
    for a in A:
     l=self.line(a);y=l+.006+(min(4.0,l+.9)-l)*k/13
     row.append(tuple(self.place(y,a,-.030) if y<4.0 else scalp(self.rows,level(self.rows,min(4.5,y)),a,-.004,self.adult)[0]))
    inner.append(row)
   lathe('hair',inner,cap=False)
 def lock(self,path,n=8,steps=4):
  # Path: angle, height, half width, half depth, lift.
  p=smooth([tuple(x) for x in path],steps);c=[self.on(q[1],q[0],q[4]) for q in p];out=[]
  for j,(q,N) in enumerate(c):
   u=(c[min(j+1,len(c)-1)][0]-c[max(0,j-1)][0]).normalized();B=u.cross(N).normalized();M=B.cross(u).normalized()
   w,h=max(.001,p[j][2]),max(.001,p[j][3])
   out.append([tuple(q+B*(w*sin(i*T/n))+M*(h*cos(i*T/n))) for i in range(n)])
  lathe('hair',out)
 def ends(self,count,a0,rise=.62,extra=.10,width=.060,flick=0.,blunt=0.):
  # Irregular ends break up the lower edge. A blunt cut keeps their full width.
  if not self.adult:extra*=.8
  count=round(count*1.5);width*=.84
  for j in range(count):
   a=a0+(T-2*a0)*(j+.5+.7*(scatter(j)-.5))/count;l=self.line(a);v=2*scatter(j,1)-1;k=1 if turn(a)>0 else -1
   e=l-extra*(.10+1.15*scatter(j,2)**1.6);w1=width*(.65+.6*scatter(j,3));tipw=max(.003,w1*blunt)
   self.lock([(a-.02*v,l+rise+.10*v,.012,.004,.052),(a+.01*v,l+rise*.62,w1*.9,.016,.054),(a,l+rise*.25,w1,.019,.056+.3*flick),(a+k*.02*flick*9,l+.03,w1*max(.72,blunt),.015,.050+.8*flick),(a+k*.03*flick*9+.03*v*(1-blunt),e+flick*.5,tipw,max(.003,.010*blunt),.040+1.5*flick)],6,3)
 def fringe(self,m,spread,tip,gap=1.,seed=0.,root=.25):
  # Bangs start behind the hairline and thin toward the brows.
  for j in range(m):
   u=2*j/(m-1)-1;a=spread*(u+(scatter(j,seed)-.5)*1.1/m);y=tip(u)+(.13 if self.adult else .075)*(scatter(j,seed+1)-.45);b=a*root+self.part*.4
   w=spread/m*gap*(.60+.75*scatter(j,seed+2))
   self.lock([(b,4.545-.02*abs(u),.010,.006,.050),(b+(a-b)*.40,4.46-.02*abs(u),w*.50,.020,.070),(b+(a-b)*.78,4.32-.04*abs(u),w*.62,.022,.074),(a,(4.30+y)/2+.02,w*.54,.018,.062),(a+.02*sin(j+seed),y+.10,w*.34,.012,.046),(a+.03*sin(j+seed),y,.003,.003,.032)],7,4)
 def swept(self,m,first,last,tip,w=.075,seed=0.):
  # Locks fall from the parting to each side of the forehead.
  for s in S:
   for j in range(m):
    u=j/(m-1);P=self.part;ta=P*(1-u)+s*(first+(last-first)*u);y=tip(u)+.07*(scatter(j,s+seed)-.5);a=P+s*(.02+.06*u)
    self.lock([(a,4.545-.02*u,.018,.010,.052),(a+s*(.05+.12*u),4.45,w*.68,.024,.070),(a+(ta-a)*.52+s*.03,4.30-.02*u,w,.027,.074),(a+(ta-a)*.82+s*.03,(4.30+y)/2+.05,w*.90,.022,.064),(ta+s*.01,y+.10,w*.48,.013,.046),(ta,y,.003,.003,.032)],8,4)
def frame(front,temple,cheek,edge,tips):
 # Height of the hair edge by angle: forehead, temple, past the cheek, then the ends.
 # On the adult the front edge passes in front of the ears.
 if A:edge=[(a-.17,y) for a,y in edge];tips=[(max(a,edge[-1][0]+.12),y) for a,y in tips]
 pts=[(0,front),(.32,front-.045),(.58 if A else .62,temple),(.73 if A else .84,cheek)]+edge
 return lambda a:curve(pts+tips,abs(turn(a)))[0]
def style(n,adult):select(('hair' if adult else 'doll')+str(n),'head')
def widen(n):
 # Undo the widening that the doll shader applies.
 for (p,b,m),d in catalog.items():
  if p=='doll'+str(n):d[0][:]=[(x/1.139,y,z/1.075) for x,y,z in d[0]]
def tip(x,k,r):return x+r*k
replace_group('hair',keep=('hair0',))
for adult in (True,False):
 A=adult;D=not adult
 # Front hairlines. The doll has a rounder face, so its hair starts lower.
 F,Tm,C=(4.36,4.22,3.99) if A else (4.33,4.15,3.93)
 def hang(*rows):
  # Width, front depth, back depth and centre by height, relative to each head.
  k=(.050,.02,.030,0) if A else (.262,.128,.060,.050)
  # The adult fit moves long hair back. Draw it further forward so it falls straight.
  return [(y,r+k[0],f+k[1],b+k[2],c+k[3]+(.30*(1-ease(2.45,3.35,y)) if A else 0)) for y,r,f,b,c in rows]
 Q=1.9 if A else 1.
 def swing(b,lo):return 1-ease(lo,lo+.9,b)
 # 1 Layered C curl: full sides that turn in at the shoulder.
 style(1,A)
 def curl(y,a):return Q*.055*bell(y,2.98,.17)-.115*Q*(1-ease(2.62,2.90,y))
 h=Hair(A,frame(F,Tm,C,[(1.00,3.52),(1.12,2.92),(1.34,2.80)],[(2.0,2.76),(pi,2.72)]),hang((2.5,.70,.62,.70,-.06),(2.9,.70,.62,.71,-.06),(3.3,.675,.62,.735,-.06),(3.7,.640,.62,.775,-.06),(4.1,.60,.62,.79,-.06)),lambda y,a:curl(y,a)+.007*sin(7*a+5*y)*(1-ease(3.2,3.8,y)),.10,.044 if A else .022)
 h.cap();h.ends(24,.95 if A else 1.10,.70,.05,.070)
 if A:h.swept(5,.74,1.06,lambda u:3.80-.34*u,.052)
 else:h.swept(7,.20,.94,lambda u:3.93-.05*u-.30*u*u,.082)
 # 2 High bun with light bangs.
 style(2,A)
 tied=[(0,F),(.32,F-.04),(.62,Tm),(.86,4.03),(1.10,3.88),(1.33,3.76),(1.48,3.62),(1.62,3.76),(1.80,3.60),(2.02,3.38),(2.45,3.24),(pi,3.22)] if A else dollLine
 up=lambda a:curve(tied,abs(turn(a)))[0]
 h=Hair(A,up,hang((3.0,.62,.62,.70,-.06),(4.1,.60,.62,.79,-.06)),fall=2.4);h.cap()
 by=4.80 if A else 4.78;knot(0,by,-.16,.235 if A else .285)
 for j in range(7):
  a=T*j/7;r=.20 if A else .25
  cord('hair',[(r*sin(a)*1.35,by-.24,-.16+r*cos(a)*1.35,.050,.020),(r*sin(a+.5)*1.16,by-.10,-.16+r*cos(a+.5)*1.16,.058,.028),(r*sin(a+1.1)*.8,by+.02,-.16+r*cos(a+1.1)*.8,.012,.008)],5,10)
 if A:h.fringe(13,.50,lambda u:3.885-.05*u*u,1.15)
 else:h.fringe(13,.80,lambda u:3.93-.17*u*u,1.75)
 for s in S:
  for j in range(2 if A else 4):
   a=s*((.92 if A else .86)+.12*j);h.lock([(a*.62,4.40,.020,.012,.050),(a*.88,4.20,.052,.020,.066),(a,3.95,.050 if A else .085,.018,.060),(a+s*.05,3.66,.030 if A else .070,.013,.050),(a+s*.02,3.36-.05*j,.003,.003,.040)])
 # 3 Blunt bob, one line at the jaw.
 style(3,A)
 end=3.03 if A else 2.99
 h=Hair(A,frame(F,Tm,C,[(.98,3.56),(1.08,end+.04),(1.24,end)],[(2.0,end),(pi,end+.02)]),hang((2.7,.655,.62,.715,-.06),(3.05,.675,.62,.735,-.06),(3.3,.690,.62,.765,-.06),(3.7,.655,.62,.785,-.06),(4.1,.60,.62,.79,-.06)),None,0.,.044 if A else .020)
 h.cap();h.ends(30,.93 if A else 1.09,.55,.016,.056,blunt=.85)
 if A:h.fringe(16,.56,lambda u:3.870-.05*u*u,1.35,.8)
 else:h.fringe(15,.84,lambda u:3.92-.15*u*u,1.85,.8)
 # 4 Straight cut past the shoulder with a side part.
 style(4,A)
 end=2.78 if A else 2.62
 h=Hair(A,frame(F,Tm+.02,C+.03,[(.99,3.60),(1.12,end+.12),(1.28,end)],[(2.0,end),(pi,end)]),hang((2.5,.625,.60,.68,-.06),(2.9,.645,.61,.70,-.06),(3.3,.660,.62,.735,-.06),(3.7,.640,.62,.775,-.06),(4.1,.60,.62,.79,-.06)),None,.20,.034 if A else .012)
 h.cap();h.ends(30,.98 if A else 1.14,.75,.045,.052,blunt=.55)
 if A:h.swept(4,.78,1.06,lambda u:3.82-.34*u,.046)
 else:h.swept(7,.22,.94,lambda u:3.95-.05*u-.32*u*u,.080,1.)
 # 5 Hush cut: short layers over long, flicked-out ends.
 style(5,A)
 def flick(y,a):return -.030*bell(y,3.06,.15)+.105*(1-ease(2.66,2.96,y))
 h=Hair(A,frame(F,Tm,C,[(.98,3.62),(1.12,3.10),(1.36,2.82)],[(2.0,2.74),(pi,2.68)]),hang((2.5,.635,.62,.68,-.06),(2.9,.645,.62,.69,-.06),(3.3,.690,.62,.745,-.06),(3.7,.670,.62,.790,-.06),(4.1,.61,.62,.80,-.06)),lambda y,a:flick(y,a)+.010*sin(9*a+4*y)*(1-ease(3.2,3.8,y)),0.,.056 if A else .034)
 h.cap();h.ends(26,.97 if A else 1.12,.60,.09,.062,.045)
 for j in range(18):
  a0=.90 if A else 1.06;a=a0+(T-2*a0)*(j+.5+.6*(scatter(j,5)-.5))/18;v=sin(j*2.1);k=1 if turn(a)>0 else -1
  h.lock([(a,3.98+.06*v,.014,.005,.070),(a+.01*v,3.70,.086,.024,.084),(a,3.45+.04*v,.080,.024,.092),(a+k*.02,3.29+.05*v,.046,.015,.100),(a+k*.06,3.19+.06*v,.003,.003,.128)],7,4)
 if A:h.swept(6,.40,1.04,lambda u:3.99-.16*u-.40*u*u,.054,.6)
 else:h.swept(7,.18,.92,lambda u:3.94-.06*u-.28*u*u,.084,.6)
 # 6 Loose braid over one shoulder.
 style(6,A)
 h=Hair(A,up,hang((3.0,.62,.62,.70,-.06),(4.1,.60,.62,.79,-.06)),part=.06,fall=2.4,body=.012);h.cap()
 if A:h.swept(4,.80,1.08,lambda u:3.80-.42*u,.044)
 else:h.swept(7,.20,.96,lambda u:3.93-.05*u-.32*u*u,.080,.3)
 for j in range(6):
  u=j/5
  h.lock([(2.2-.1*u,3.42+.42*u,.014,.004,.012),(2.7,3.40+.33*u,.075,.022,.052),(3.3,3.37+.22*u,.090,.028,.060),(3.9,3.33+.13*u,.085,.028,.062),(4.35,3.27+.05*u,.040,.02,.06)])
 g=0. if A else .17
 track=[(-.36-g,3.34,-.40),(-.58-g,3.20,-.20-g*.3),(-.63-g*.9,3.02,.16),(-.60-g*.5,2.84,.44),(-.555-g*.25,2.66,.56),(-.525,2.46,.585),(-.505,2.26,.585),(-.495,2.10,.58)]
 if A:track=[(x,3.34-(3.34-y)*.66,z) for x,y,z in track]
 core=smooth(track,8);N=len(core);thick=1.30 if A else 1.
 for q in range(3):
  path=[]
  for j,c in enumerate(core):
   t=j/(N-1);u=(Vector(core[min(j+1,N-1)])-Vector(core[max(0,j-1)])).normalized();o=Vector((-.45,0,.9)).normalized();side=u.cross(o).normalized();o=side.cross(u).normalized()
   r=thick*(.088-.036*t)*ease(-.12,.10,t);w=(13. if A else 17.)*t+T*q/3
   path.append((*(Vector(c)+side*(r*.95*sin(w))+o*(r*.52*sin(2*w))),r*.80,r*.66))
  cord('hair',path,1,11)
 x,y,z=core[-1];ring('ink',y,.050,.046,.014,x=x,z=z)
 for j in range(7):
  a=T*j/7;cord('hair',[(x,y+.02,z,.022,.020),(x+.036*sin(a),y-.08,z+.030*cos(a),.026,.020),(x+.030*sin(a+.5),y-.20-.03*sin(j*2.),z+.024*cos(a),.002,.002)],5,8)
 # 7 High ponytail that swings to one side.
 style(7,A)
 h=Hair(A,up,hang((3.0,.62,.62,.70,-.06),(4.1,.60,.62,.79,-.06)),fall=2.4);h.cap()
 if D:h.swept(7,.20,.96,lambda u:3.93-.05*u-.30*u*u,.080,.9)
 for s in S:
  for j in range(2 if A else 4):
   a=s*(1.0+.09*j);h.lock([(a*.80,4.26,.012,.006,.030),(a*.95,4.10,.030 if A else .075,.012,.052),(a,3.86,.026 if A else .080,.010,.052),(a+s*.04,3.62,.016 if A else .060,.008,.046),(a,3.40-.05*j,.002,.002,.036)])
 z0=-.56 if A else -.62;k=1. if A else 1.12
 for j in range(2):
  D1=Vector((.07,.18,-.10)).normalized();E1=D1.cross(Vector((0,0,1))).normalized();E2=E1.cross(D1);C0=Vector((.045+.012*j,4.47+.030*j,z0-.02-.016*j))
  cord('ink',[(*(C0+E1*(.082*sin(T*i/24))+E2*(.082*cos(T*i/24))),.018,.018) for i in range(25)],1,8,(0,1,0),True)
 skin('tail1')
 for j in range(13):
  a=T*j/13;r=0. if j==12 else 1.;o=lambda w,d:(r*w*sin(a),r*d*cos(a))
  p=[]
  for x,y,z,w,d,q in ((.02,4.42,z0,.045,.045,.048),(.09,4.60,z0-.10,.085,.075,.066),(.27,4.64,z0-.17,.120,.090,.080),(.47,4.42,z0-.18,.135,.105,.088),(.60,4.05,z0-.13,.140,.115,.090),(.65,3.66,z0-.07,.130,.110,.086),(.62,3.30,z0-.02,.125,.100,.078),(.66,3.00,z0+.02,.110,.085,.064),(.76,2.80,z0+.05,.080,.060,.040),(.86,2.70+.05*sin(j*2.2),z0+.07,.045,.035,.003)):
   ox,oz=o(w,d);p.append((x*k+ox,y+.25*oz,z+oz,q*(1.5 if j==12 else 1),q*(1.35 if j==12 else .85)))
  cord('hair',p,4,9)
 skin('head')
 # 8 Long waves from a side part.
 style(8,A)
 def waves(y,a):
  t=1-ease(3.0,3.75,y)
  return t*((.125 if A else .050)*sin((9. if A else 10.5)*y+1.1*sin(2*a)+(.8 if turn(a)>0 else 0))+.018*sin(8*a+6*y))
 end=2.50 if A else 2.42
 h=Hair(A,frame(F,Tm,C,[(.99,3.62),(1.10,2.98),(1.20,2.70)] if A else [(.99,3.62),(1.10,2.95),(1.26,end+.08)],[(1.22,2.74),(1.50,2.88),(1.90,2.88),(2.25,2.70),(pi,2.62)] if A else [(1.8,end+.02),(pi,end)]),hang((2.3,.66,.60,.62,-.06),(2.6,.72,.62,.67,-.06),(2.9,.74,.63,.70,-.06),(3.3,.710,.63,.745,-.06),(3.7,.665,.63,.785,-.06),(4.1,.61,.62,.80,-.06)),waves,.14,.060 if A else .032)
 h.cap(66);h.ends(26,.98 if A else 1.10,.80 if A else .95,.06 if A else .10,.074)
 if A:h.swept(5,.70,1.06,lambda u:3.84-.36*u,.056,.2)
 else:h.swept(7,.20,.94,lambda u:3.94-.05*u-.32*u*u,.086,.2)
 # 9 Comet tail: reward hairstyle, two-part tail with a light clasp.
 style(9,A)
 h=Hair(A,up,hang((3.0,.62,.62,.70,-.06),(4.1,.60,.62,.79,-.06)),fall=2.4);h.cap()
 if A:h.fringe(14,.54,lambda u:3.880-.06*u*u,1.25,.4)
 else:h.fringe(13,.82,lambda u:3.93-.18*u*u,1.75,.4)
 for s in S:
  for j in range(3 if A else 5):
   a=s*(.92+.10*j);h.lock([(a*.62,4.40,.020,.012,.050),(a*.90,4.18,.060,.020,.066),(a,3.92,.066 if A else .092,.018,.060),(a+s*.04,3.58,.050 if A else .076,.014,.052),(a+s*.01,3.12-.05*j,.003,.003,.042)])
 orb('silver',.258,4.42,-.668,.200,.137,.132,(0,0,.233));star('neon',.359,4.442,-.534,.105,.24,.44,4)
 skin('tail1')
 for j in range(9):
  u=(j-4)/4;x=.492
  cord('hair',[(.16,4.42,z0-.04,.045,.056),(.087*u+x*.72,4.557,z0-.21,.104,.100),(.207*u+1.25*x,4.091,z0-.30,.090,.118),(.216*u+1.62*x,3.5,z0-.31,.096,.130),(.15*u+1.65*x,2.98,z0-.18,.090,.108),(.17*u+1.75*x,2.62,z0-.12,.060,.070),(.19*u+1.69*x,2.42+.10*sin(j*2.19),z0-.07,.004,.004)],6,12)
 skin('head')
 if D:
  for n in range(1,10):widen(n)
