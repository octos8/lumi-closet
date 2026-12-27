"""Seoul wardrobe. Procedural patterns and hair built in the game's x/up/forward space.
The editorial collection reuses the original item ids to keep saves and earned gear."""
def replace_group(*prefixes,keep=()):
 for key in list(catalog):
  if key[0].startswith(prefixes) and key[0] not in keep:
   del catalog[key]
   weave.pop(key,None)
def clamp(x):return min(1.,max(0.,x))
def tube(mat,pts,wd=.005,steps=4):
 line(mat,pts,wd,steps,7)
def edge(mat,pts,wd=.006):
 cord(mat,[(*p,wd) for p in pts],1,8,(0,1,0),True)
S=(-1,1)
def mirrored(s,pts):return [(s*x,*rest) for x,*rest in pts]
def strand(pts,s=1,m='hair',fine=False):
 cord(m,mirrored(s,pts),k=4,n=7 if fine else 15)
def spindle(x):
 return .5+.5*math.cos(2*pi*x)

replace_group('hair')
def crown(sty):
 # Single softly ridged scalp. The uneven hairline recedes above the temples.
 rings=[]
 wig=1.013 if sty in (1,5,8) else 1.
 for k in range(33):
  row=[]
  for j in range(96):
   a=T*j/96
   lineTop=1.599-.763*cos(a)+.361*abs(sin(a))+.036*cos(6*a)+.011*sin(9*a+sty)
   b=lineTop*(1-.999*k/32)
   parting=(.009*cos(36*a+.69*sin(b*5))+.004*cos(59*a+2.*b))*sin(b)**1.5
   w=(.757+parting)*sin(b)
   x=w*sin(a)*wig
   y=3.836+.917*cos(b)
   z=-.073+(.807+parting)*sin(b)*cos(a)
   if k==0:x*=.973;z*=.976
   y-=.026*exp(-((x-.01)/.041)**2)*clamp((y-4.13)*4)
   row.append((x,y,z))
  rings.append(row)
 lathe('hair',rings,cap=False)
 # Parted crown swept across the skull, with an interrupted highlight.
 for s in S:
  for j in range(14):
   u=j/13
   t=-.176+.953*u
   pts=[]
   for q in range(7):
    f=q/6
    ang=1.55*f
    w=(.025+.095*math.sin(pi*f)**.81)*(1-.31*u)
    x=(.746*math.sin(ang)+.025*math.cos(ang))*wig
    y=3.84+.898*math.cos(ang)*math.cos(t)-.086*f+.03*math.sin(f*3.14)
    z=-.074+.829*math.cos(ang)*math.sin(t)+.057*(1-u)*f
    pts.append((x,y,z,w,.068*math.sin(pi*f)+.015))
   strand(pts,s)
def fringe(sty):
 # Lighter separation at the centre, sweep toward each cheek. Thin wisps vary by cut.
 for s in S:
  r=.069*s if sty in (1,3,5,8) else 0.
  if sty not in (0,2,6,7):
   for j in range(5):
    u=j/4
    lift=.023*math.sin(sty+u*2.9+s)
    pts=[(.032+r*.16+.051*u,4.564+.041*u,.339-.091*u,.021,.022),
       (.21+.107*u,4.5+.12*u,.51-.189*u,.083,.053),
       (.443+.143*u,4.33+.117*u,.538-.188*u,.123,.065),
       (.61+.109*u,4.091+.082*u,.432-.207*u,.102,.061),
       (.666+.09*u,3.88,.368-.216*u,.073,.051),
       (.696+.103*u,3.57,.337-.184*u,.068,.054),
       (.69+.1*u,3.324+lift,.356-.165*u,.044,.044),
       (.57+.17*u,3.128-.14*u+lift,.449-.181*u,.002,.003)]
    strand(pts,s)
  start=.03*s if sty!=3 else -.081*s
  n=7 if sty in (1,3,5,7,8) else 3
  for j in range(n):
   u=j/(n-1)
   openPart=.135 if sty in (0,2,4,6) else .0
   path=[(.02+start+.132*u,4.484+.062*u,.43-.075*u,.007,.006),
      (.119+start+.154*u,4.423+.051*u,.568-.085*u,.026+.035*u,.024),
      (.233+start+.174*u+openPart,4.316+.045*u,.643-.109*u-.06*openPart,.03+.044*u,.022+.022*u),
      (.419+start+.136*u+openPart,4.148+.098*u+r,.58-.117*u-.136*openPart,.028+.049*u,.029),
      (.558+.074*u+openPart*.45,3.966+.136*u+r,.473-.072*u,.024+.028*u,.022),
      (.602+.086*u+openPart*.55,3.74+.136*u+r,.417-.082*u,.016+.023*u,.016),
      (.629+.081*u,3.516+.169*u+r,.401-.064*u,.013+.015*u,.014),
      (.593+.135*u,3.338+.272*u+r,.431-.083*u,.001,.001)]
   strand(path,s)
   # fine hair on the outside of the cheek
   if j%2==0:strand([(x-.013,y-.015,z+.022,w*.249,h*.367) for x,y,z,w,h in path],s,'glint',True)
  # Feather-light curtain bangs lifted above the eyes.
  if sty in (1,2,5,7,9):
   for j in range(9):
    u=j/8
    ytip=3.634+.379*u+.155*sin(j*2.41+s)
    shift=[0,-.054,.086,0,0,-.075,0,.086,0,.043][sty]*s
    w=(.014+.008*sin(j*3.34))*(1. if sty in (1,7) else .67)
    strand([(.033+.035*u+shift,4.425,.46,w,.016),
       (.063+.053*u+shift,4.405,.573,w*1.28,.02),
       (.107+.135*u+shift,4.29,.684-.061*u,w*1.34,.016),
       (.211+.168*u+shift,4.131+.061*u,.712-.081*u,w,.011),
       (.39+.108*u+shift,4.026+.093*u,.64-.085*u,w*.75,.01),
       (.561+.038*u,3.89+.139*u,.509-.074*u,w*.63,.008),
       (.606+.04*u,ytip,.46-.04*u,.001,.001)],s,'hair',True)
  if sty in (2,3,5,9):
   for j in range(17 if sty==3 else 11):
    u=j/(16 if sty==3 else 10)
    w=(.029 if sty==3 else .012)*(.572+.672*(.5+.5*cos(j*2.34)))
    xtip=.008+.526*u+.038*sin(j*4.32+s)
    ytip=3.891+.129*u**2+.026*sin(2.67*j+1.57*s)+.079*(sty==2)
    dx=.056*math.sin(4.54*u+sty+s)
    strand([(.012+.124*u,4.574,.232,w,.026),(.056+.18*u,4.437,.529,w*2.7,.021),
       (.057+.272*u+dx,4.221,.719-.16*u*u,w*2.3,.024),
       (.033+.404*u+dx,4.063,.758-.18*u*u,w*1.21,.019),
       (xtip-.023,ytip+.071,.753-.207*u*u,w*.76,.008),
       (xtip,ytip,.726-.233*u*u,.001,.001)],s,'hair',True)
  if sty in (0,4,6,8):
   # soft wisps at temples
   for j in range(4):
    u=j/3
    strand([(.255,4.274,.572,.011,.012),(.447,4.17,.522,.014,.016),(.593+.072*u,3.944,.424-.057*u,.013,.013),(.637+.064*u,3.61,.391-.033*u,.011,.012),(.551+.094*u,3.379-.187*u,.468-.103*u,.001,.002)],s,'hair',True)
def lengths(sty):
 # Back silhouette. Fan out around nape and shoulders, taper the tips individually.
 for j in range(17):
  t=(j-8)/8
  x=math.sin(t*1.482)
  z=math.cos(t*1.482)
  v=.117*sin(j*2.39+1.1*sty)
  end={1:1.632,3:2.999,4:1.59,5:2.35,8:1.689}[sty]+.16*abs(t)+v*.64
  amp={1:.064,3:.024,4:.012,5:.085,8:.114}[sty]
  path=[(.104*x,4.665,-.108*z-.082,.031,.045),(.354*x,4.625,-.381*z-.093,.136,.098),(.615*x,4.41,-.634*z-.083,.168,.129),
   (.748*x,4.111,-.767*z-.061,.173,.157),(.77*x,3.786,-.819*z-.051,.202,.129),
   (.787*x,3.478,-.751*z-.086,.187,.139)]
  for u in [.21,.416,.63,.779,.905,1.]:
   a=pi*u*2.6+.72*t
   y=3.478-(3.478-end)*u
   xx=(.783-.116*u+amp*sin(a))*x
   zz=(-.708+.322*u)*z-.117+v*.27+amp*math.cos(a)
   if sty==3:xx*=1.-.087*u;zz-=.132*u
   width=.169*(1-u**3)
   path.append((xx,y,zz,width+.011,width*.75+.008))
  strand(path)
  if j%2==0:strand([(a-.04,b,c-w*.69,w*.045,h*.107) for a,b,c,w,h in path],1,'glint',True)
 # Shorter face framing layers turn forward over the collarbone.
 for s in S:
  for j in range(7):
   u=j/6
   v=sin(2.4*j+s*7+sty)
   end={1:2.11,3:2.977,4:1.94,5:2.693,8:2.068}[sty]+.292*u+.109*v+.071*s
   curl={1:.133,3:.066,4:.043,5:.128,8:.17}[sty]
   t=.458-.305*u
   path=[(.132+.139*u,4.616,.268-.316*u,.026,.027),
     (.506+.051*u,4.478,t-.202,.099,.071),
     (.725+.037*u,4.117,t-.141,.103,.099),
     (.742+.057*u,3.91,t-.1,.109,.098),
     (.692+.139*u,3.762,t-.066,.092,.091),
     (.701+.119*u,3.467,t,.095,.078)]
   for f in [.23,.454,.681,.824,.933,1.]:
    y=3.467-f*(3.467-end)
    x=(.743+.088*u)+curl*sin(7.96*f+u+v*.26)*(.52+.76*f)
    z=t+.084*f+curl*.661*sin(4.88*f+v)
    if sty==3:x-=.083*f;z+=.015*f
    elif sty in (1,4,8):z=max(.423+.03*u,z);x-=.094*f
    if sty==1 and s==-1:x*=1+.041*f;z-=.129*u*f
    if sty==4 and s==1:z-=.654*f;x+=.068*f
    if sty==8:x+=.065*sin(11*f+s)
    width=.106*(1-f**3)
    path.append((x,y,z,width+.002,width*.81+.003))
   strand(path,s)
   if j%2==0:
    strand([(x+.026,y,z+h*.95,w*.087,h*.091) for x,y,z,w,h in path],s,'hair',True)
def gathered(sty):
 # hair gathered at the nape or crown
 centre={0:3.424,2:4.642,6:3.39,7:4.28,9:4.348}[sty]
 z=-.768 if sty in (0,6) else (-.397 if sty==2 else -.735)
 for s in S:
  for j in range(6):
   u=j/5
   strand([(.201,4.56,-.144,.056,.049),
    (.669,4.22-.34*u,-.24+.384*u,.119,.086),
    (.727,3.947-.438*u,-.354+.194*u,.112,.104),
    (.55,3.951-.493*u+(centre-3.87)*.567,-.622,.109,.098),
    (.21,centre+.063-.151*u,z,.082,.074),(.07,centre,z,.026,.023)],s)
 if sty in (0,2):
  radius=.252 if sty==0 else .294
  orb('hair',0,centre,z-.03,.312,radius,.254,n=30)
  for j in range(9):
   a=T*j/9
   strand([(.24*sin(a),centre+.214*cos(a),z+.063,.076,.064),
    (.292*sin(a+.63),centre+radius*cos(a+.63),z-.111,.089,.074),
    (.196*sin(a+1.07),centre+.184*cos(a+1.07),z-.217,.068,.069),
    (.03*sin(a+1.4),centre+.03*cos(a+1.4),z-.269,.022,.023)])
   if j%3==0:strand([(.233*sin(a),centre+.22*cos(a),z,.025,.031),(.35*sin(a+.623),centre+.33*cos(a+.623),z-.084,.018,.025),(.41*sin(a+1.),centre+.4*cos(a+1.),z-.18,.002,.002)],1,'glint',True)
 else:
  ring('ink',centre,.164,.159,.027,z=z)
  if sty==6:
   for j in range(3):
    path=[]
    for k in range(31):
     a=2*pi*j/3+.54*k
     w=(1-k/39)
     path.append((.115*w*sin(a),centre-.048*k,z-.097*w*cos(a)+.211*k/30,.119*w,.093*w))
    strand(path)
   ring('ink',centre-1.33,.105,.08,.018,z=z+.2)
  else:
   skin('tail1')
   for j in range(9):
    u=(j-4)/4
    x=.492 if sty==9 else 0.
    strand([(0,centre,z,.037,.056),(.087*u+x*.72,centre+.137,z-.172,.104,.108),
     (.207*u+1.25*x,4.091,z-.284,.083,.124),(.216*u+1.62*x,3.5,z-.311,.094,.152),
     (.15*u+1.65*x,2.936,z-.176,.093,.122),(.211*u+1.83*x,2.412,z-.107,.064,.082),
     (.225*u+1.69*x,2.17+.148*sin(j*2.19),z-.053,.005,.012)])
   skin('head')
   if sty==9:
    orb('silver',.258,4.42,-.668,.227,.137,.132,(0,0,.233))
    star('neon',.359,4.442,-.534,.105,.24,.44,4)
def hairstyle(sty):
 select('hair'+str(sty),'head')
 crown(sty)
 if sty in (1,3,4,5,8):lengths(sty)
 else:gathered(sty)
 fringe(sty)
for sty in range(1,10):hairstyle(sty)


# --- Seongsu fittings ------------------------------------------------------
replace_group('top',keep=('top9',))
def coatEdge(m,y,x,z,w=.005,tilt=0,desc=0,q=1):
 edge(m,[(x*sg(sin(a),q),y+tilt*sin(a)-desc*max(0,cos(a)),z*sg(cos(a),q)) for a in [T*j/80 for j in range(81)]],w)
def button(m,x,y,z,r=.014):
 orb(m,x,y,z,r,r,.006,n=16)
def press(x,y,z,w=.029):
 orb('silver',x,y,z,w,w,.009,n=20)
 orb('shadow',x,y,z+.009,w*.65,w*.65,.004,n=16)
def stripe(m,pts,w=.004,thick=.005):
 cord(m,[(*a,w,thick) for a in pts],k=4,n=10)
def panel(m,verts,d=.009):
 # Rounded edge on a folded collar or lapel. Fan across two inset rings.
 ctr=sum((Vector(x) for x in verts),Vector())/len(verts)
 rings=[]
 for f,h in [(.89,-d),(1.,-.001),(.973,d),(.673,1.27*d),(.153,1.14*d)]:
  rings.append([tuple(ctr.lerp(Vector(x),f)+Vector((0,0,h))) for x in verts])
 x,y,z=Vector(verts[1])-Vector(verts[0]);a,b,c=Vector(verts[2])-Vector(verts[1])
 lathe(m,rings,flip=x*b-y*a<0)
def pleatcoat(x,y,z,a):
 w=(.004*sin(a*11+y*1.573)+.003*sin(a*7-y*5.21)+.0045*sin(a*14+y*4.27))*(1.-.8*clamp((y-2.21)*2.))
 return (x+w*sin(a),y,z+w*cos(a))
def sweater(x,y,z,a):
 x,y,z=pleatcoat(x,y,z,a)
 k=exp(-((y-2.178)*6.45)**2)
 wrinkle=(.009*cos(49*y-3*x+2*sin(a*4))+.006*cos(32*y+6*a))*k
 return (x+sin(a)*wrinkle,y,z+cos(a)*wrinkle)
def longSleeve(s,style,m='main'):
 skin('arm'+str(s))
 # sleeve widths at bicep, elbow, forearm and wrist.
 b,e,f,w=[(.158,.15,.139,.124),(.159,.141,.156,.119),(.139,.118,.116,.103),(.213,.201,.196,.164),(.147,.123,.117,.133),(.174,.154,.148,.102),(.189,.164,.157,.164),(.167,.153,.142,.124),(.198,.181,.167,.113)][style]
 length=[1.742,1.799,1.716,1.812,1.736,1.803,1.845,1.788,1.79][style]
 vol=style in (0,1,3,5,8)
 def hand(y):
  return (.787-.348*(y-1.805),.192-.296*(y-1.805))
 def radius(y):
  if y>2.244:return e+(b-e)*clamp((y-2.244)*3.5)
  if y>2.02:return f+(e-f)*clamp((y-2.02)*4.41)
  return w+(f-w)*clamp((y-length)/(2.02-length))
 def arm(y,offset):
  x,z=hand(y);r=radius(y)+offset
  return (s*x,y,z,r,r*1.015)
 handBand=[.122,.103,.034,.083,.042,.116,.073,.034,.103][style]
 stop=length+handBand
 y0=2.796 if style!=0 else 2.715
 points=[(.302*s,y0-.008,0,.044,.055),(.398*s,y0-.035,0,b*.81,b*.92),(.475*s,2.64,.005,b*1.056,b*1.152),(.523*s,2.523,.013,b,b*1.015),(.569*s,2.418,.025,b*.93,b*.966),(.599*s,2.333,.04,e*.978,e*.99),(.626*s,2.251,.05,e+.004,e+.009)]
 if style==2:
  points[:4]=[(.212*s,2.738,0,.068,.098),(.314*s,2.729,.0,.076,.155),(.397*s,2.683,.002,.102,.163),(.46*s,2.616,.006,.133,.164),(.517*s,2.521,.013,.137,.157)]
 if style==3:
  points=[(.323*s,2.832,0,.067,.067),(.414*s,2.749,0,.17,.181),(.49*s,2.645,0,.226,.223)]
  points+=[(.521*s,2.529,.01,b*.934,b*.968),(.541*s,2.503,.018,b*.91,b*.9),(.558*s,2.45,.024,b*1.042,b*1.075),(.592*s,2.321,.04,b*1.018,b*1.036),(.613*s,2.287,.041,e*.954,e*.95),(.634*s,2.247,.058,e*1.061,e*1.061)]
 points.extend([arm(2.179,.008),arm(2.14,-.002),arm(2.105,.013 if vol else .004),arm(2.037,.009)])
 if vol:
  points.extend([arm(2.003,-.003),arm(1.967,.011 if style!=3 else .028),arm(stop+.028,.022),arm(stop-.012,-.003)])
 else:points.extend([arm(1.928,-.006 if style!=7 else .002),arm(stop+.019,.004),arm(stop-.007,.004)])
 def cloth(m,points):
  # Local sleeve rings use smooth splines. Modulate a few elbow creases.
  cord(m,points,k=4,n=34)
 cloth(m,points)
 band='rib' if style in (0,2,4,5,8) else 'placket' if style in (1,6) else m
 cuff=[arm(stop+.013,.002),arm(stop,-.002),arm(length+.014,.004),arm(length,.002)]
 cord(band,cuff,3,32)
 if style in (1,7):
  x,z=hand(length+.051)
  for j in range(1 if style==1 else 3):
   button('silver' if style==1 else 'shadow',s*(x+.051-.015*j),length+.046+.039*j,z+w-.008*j,.012)
 if style==5:
  for j in (-.033,.033):
   pts=[]
   for x,y,z,r,h in points[1:]:
    pts.append((x+s*(r*.765+j*.69),y+.021,z+h*.646-j*.82))
   stripe('white',pts,.011,.008)
 if style==8:
  stripe('shadow',[(x+s*r*.765,y+.034,z+h*.666) for x,y,z,r,h in points[1:]],.007,.006)
 if style==0 or style==2:
  for j in range(2):
   a=1.899+j*.108;x,z=hand(a);r=radius(a)
   if style==0:r+=.007
   cord(m,[(s*(x-r*.795),a+.061,z+.477*r,.001,.002),(s*(x-.45*r),a+.022,z+.936*r,.013,.01),(s*(x+.24*r),a,z+r,.015,.012),(s*(x+.915*r),a+.017,z+.421*r,.002,.003)],k=4,n=9)
 skin('root')
def sleeves(sty,m='main'):
 for s in S:longSleeve(s,sty,m)
def zipCord(pts,pull=True):
 stripe('zip',pts,.012,.006)
 for s in S:
  tube('silver',[(x+.008*s,y,z+.004) for x,y,z in pts],.003)
 if pull:
  x,y,z=pts[-1]
  orb('silver',x,y-.028,z+.02,.017,.041,.006,(0,-.13,-.085),n=14,q=.44)
  orb('ink',x-.001,y-.042,z+.026,.007,.01,.004,n=12,q=.47)
def roundNeck(m,y=.0):
 loft(m,[(2.732,.399,.226),(2.778,.373,.215),(2.818,.294,.184),(2.855,.177,.158)],n=54,k=4,mod=lambda x,y,z,a:(x,y-.031*max(0,cos(a)),z))
 coatEdge(m,2.851,.181,.161,.011,0,.031)
def fittedShirt(m):
 loft(m,[(2.015,.399,.251),(2.161,.366,.244),(2.351,.37,.253),(2.509,.419,.289),(2.632,.439,.265),(2.738,.428,.224),(2.791,.347,.2),(2.841,.193,.171)],64,4,mod=pleatcoat)
def collar(m):
 loft(m,[(2.807,.246,.196),(2.834,.226,.194),(2.913,.171,.172)],48,3,q=.874)
 for s in S:
  panel(m,mirrored(s,[(.015,2.838,.205),(.161,2.905,.115),(.256,2.814,.094),(.211,2.654,.277),(.145,2.705,.278)]),.011)
# 01 asymmetric folded knit and visible fine rib undershirt
select('top0')
sleeves(0)
def drape(x,y,z,a):
 x,y,z=sweater(x,y,z,a)
 return (x,y+(-.128*x-.051*max(0,cos(a)))*clamp((y-2.409)*3.51),z)
loft('main',[(1.991,.383,.269),(2.041,.391,.284),(2.121,.4,.29),(2.162,.432,.301),(2.231,.419,.295),(2.325,.402,.291),(2.481,.431,.306),(2.616,.462,.277),(2.722,.473,.245)],72,4,mod=drape)
hem('rib',1.98,.402,.294,.124)
# inner rib tank strap, fitted to the lower shoulder
loft('placket',[(2.552,.411,.263),(2.661,.424,.231),(2.703,.394,.205),(2.744,.335,.17),(2.765,.279,.159)],62,4,mod=lambda x,y,z,a:(x,y-.141*max(0,cos(a))**2,z+.021*max(0,cos(a))))
for s in [1]:
 stripe('placket',mirrored(s,[(.291,2.607,.199),(.289,2.719,.161),(.284,2.8,.094),(.286,2.812,.01),(.292,2.794,-.092),(.301,2.722,-.151)]),.043,.015)
def folded(x,y,z,a):
 sc=(.008*sin(a*5+3.76*y)+.003*sin(a*9+y))
 return x+sc*sin(a),y-.155*x-.072*max(0,cos(a))**1.58+.018*sin(2*a),z+sc*cos(a)
loft('rib',[(2.611,.502,.294),(2.619,.534,.315),(2.658,.548,.321),(2.726,.536,.289),(2.781,.499,.263),(2.795,.468,.236),(2.808,.457,.22),(2.809,.396,.202)],88,5,mod=folded)
edge('main',[folded(.534*sin(a),2.629,.313*cos(a),a) for a in [T*k/96 for k in range(97)]],.008)
# 02 crisp shirttail under a charcoal V-neck knit vest
select('top1')
sleeves(1,'placket')
fittedShirt('placket')
loft('placket',[(1.82,.527,.381),(1.918,.499,.365),(2.054,.46,.341),(2.136,.391,.267)],68,4,mod=lambda x,y,z,a:(x,y-clamp((2.074-y)*4.1)*.084*cos(a)**2,z))
collar('placket')
def vneck(x,y,z,a):
 x,y,z=pleatcoat(x,y,z,a)
 return x,y-.232*max(cos(a),0)**4*clamp((y-2.467)*3.1),z
loft('main',[(2.024,.461,.334),(2.105,.45,.32),(2.167,.454,.31),(2.318,.409,.291),(2.507,.448,.32),(2.66,.473,.282),(2.785,.418,.256),(2.818,.328,.222)],72,4,mod=vneck)
hem('rib',2.025,.477,.342,.089)
for s in S:
 stripe('rib',mirrored(s,[(0,2.49,.321),(.114,2.609,.304),(.211,2.731,.239),(.271,2.801,.148),(.298,2.819,.035)]),.034,.017)
 stripe('rib',mirrored(s,[(.312,2.802,.044),(.371,2.682,.184),(.435,2.506,.096),(.425,2.427,.026)]),.021,.012)
for j in range(2):button('silver',0,2.782-j*.108,.226+ .046*j,.011)
# 03 contrast double neckline, ruched sleeves, layered hem
select('top2')
sleeves(2)
def crew(x,y,z,a):
 x,y,z=sweater(x,y,z,a)
 t=clamp((y-2.681)*7.1)
 return x,y-t*.055*max(0,cos(a))**2,z+.023*max(0,cos(a))**2*exp(-((y-2.539)/.166)**2)
loft('main',[(1.988,.418,.289),(2.089,.415,.279),(2.16,.399,.267),(2.31,.401,.267),(2.457,.439,.29),(2.54,.457,.3),(2.631,.464,.274),(2.713,.454,.236),(2.764,.391,.209),(2.801,.296,.194),(2.839,.211,.184),(2.844,.189,.172)],80,5,mod=crew)
loft('rib',[(2.803,.297,.2),(2.816,.266,.199),(2.836,.231,.198),(2.846,.203,.19)],72,4,mod=crew)
loft('placket',[(2.835,.212,.187),(2.846,.216,.191),(2.861,.193,.187),(2.864,.174,.17)],72,3,mod=crew)
hem('placket',1.951,.424,.304,.058)
hem('rib',1.994,.429,.299,.071)
for j in range(2):
 stripe('main',[(-.375,2.087+j*.046,.122),(-.274,2.085+j*.05,.213),(-.096,2.114+j*.043,.257),(.16,2.147+j*.044,.209)],.007,.005)

# 04 light short puffer. Curved baffles, tall standing collar and inset pockets.
select('top3')
sleeves(3)
def puff(x,y,z,a):
 k=.006*sin(17*a+12*y)+.003*cos(29*a-y*7)
 return (x+sin(a)*k,y-.035*cos(a)+.011*sin(5*a+4*y),z+cos(a)*k)
loft('shadow',[(1.946,.442,.308),(2.213,.452,.322),(2.646,.495,.338),(2.791,.365,.268),(2.859,.199,.192)],52,3)
for j in range(4):
 y=1.926+j*.218
 x=[.486,.48,.5,.507][j];z=[.346,.338,.353,.337][j]
 loft('main',[(y,x-.04,z-.029),(y+.041,x+.012,z+.012),(y+.122,x+.02,z+.028),(y+.19,x,z+.017),(y+.225,x-.038,z-.014)] if j<3 else [(y,x-.047,z-.02),(y+.051,x+.014,z+.015),(y+.12,x+.014,z+.012),(y+.199,.437,.292),(y+.239,.314,.222),(y+.256,.221,.196)],60,4,mod=puff)
loft('main',[(2.738,.253,.206),(2.834,.31,.269),(2.929,.287,.238),(2.963,.25,.214),(2.972,.215,.181)],64,4,mod=lambda x,y,z,a:(x,y-.047*cos(a),z))
hem('rib',1.87,.464,.329,.063)
zipCord([(0,1.906,.347),(0,2.061,.371),(0,2.145,.35),(0,2.215,.374),(0,2.331,.336),(0,2.41,.38),(0,2.564,.356),(0,2.639,.372),(0,2.771,.28),(0,2.813,.283),(0,2.893,.25)])
for s in S:
 stripe('shadow',mirrored(s,[(.392,1.973,.235),(.335,2.06,.28),(.279,2.173,.299),(.238,2.265,.324)]),.018,.011)
 tube('zip',mirrored(s,[(.382,1.969,.242),(.327,2.074,.291),(.272,2.192,.31),(.237,2.269,.328)]),.005)
# 05 soft rib wrap cardigan with long ties
select('top4')
sleeves(4)
fittedShirt('placket')
def cross(x,y,z,a):
 w=clamp((y-2.428)*2.94)
 return x,y-w*(.192*max(0,cos(a))**2-.075*sin(2*a)),z
loft('main',[(1.992,.402,.288),(2.086,.406,.288),(2.183,.413,.298),(2.267,.39,.256),(2.477,.431,.31),(2.64,.456,.275),(2.778,.401,.229),(2.808,.311,.196)],64,5,mod=cross)
hem('rib',1.979,.419,.292,.126)
stripe('rib',[(-.239,2.821,.122),(-.168,2.682,.259),(.007,2.54,.314),(.206,2.409,.252),(.353,2.308,.13)],.04,.014)
stripe('rib',[(.215,2.819,.169),(.116,2.634,.279),(-.057,2.472,.317),(-.244,2.298,.221),(-.344,2.177,.167)],.043,.017)
for j in range(3):
 stripe('main',[(-.321,2.152+j*.031,.185),(-.176,2.17+.047*j,.283),(.137,2.213+j*.087,.271),(.315,2.326+.078*j,.187)],.013,.009)
for j in S:
 cord('rib',[(-.306,2.147,.207,.011),(-.314+j*.056,2.084,.232,.014),(-.313+j*.049,1.957,.265,.013),(-.332+j*.055,1.711+.087*j,.313,.013)],k=5,n=8)
 tube('rib',[(-.328,2.14,.203),(-.314+j*.118,2.167,.235),(-.302+j*.083,2.208,.26),(-.311,2.14,.254)],.009)
orb('main',-.309,2.143,.24,.031,.024,.021)
# 06 zip track jacket with double piping
select('top5')
sleeves(5)
loft('main',[(1.968,.421,.287),(2.055,.432,.311),(2.117,.466,.333),(2.288,.455,.318),(2.549,.472,.315),(2.681,.49,.298),(2.745,.464,.247),(2.811,.312,.214),(2.835,.23,.193)],64,4,mod=sweater)
hem('rib',1.944,.467,.342,.111)
hem('rib',2.796,.228,.201,.137)
ring('white',2.91,.229,.204,.008)
for s in S:
 for j in range(2):
  stripe('white',mirrored(s,[(.172,2.834,.129-.061*j),(.327,2.768,.161-.043*j),(.438,2.737,.151-.067*j),(.562,2.632,.142-.046*j)]),.014,.012)
 stripe('shadow',mirrored(s,[(.324,2.211,.246),(.277,2.124,.279),(.218,2.039,.278)]),.011,.01)
 tube('white',mirrored(s,[(.434,2.622,.149),(.36,2.48,.216),(.238,2.427,.28),(.11,2.419,.307),(0,2.422,.319)]),.007)
zipCord([(0,1.958,.349),(0,2.142,.34),(0,2.339,.327),(0,2.557,.32),(0,2.718,.287),(0,2.826,.209),(0,2.927,.21)])
# 07 modern silk jeogori
select('top6')
sleeves(6)
loft('main',[(1.98,.432,.309),(2.13,.43,.31),(2.365,.443,.302),(2.574,.471,.307),(2.706,.463,.267),(2.791,.37,.226),(2.846,.201,.176)],64,4)
hem('trim',1.956,.449,.326,.124)
for s in S:
 stripe('white',mirrored(s,[(.164,2.862,.068),(.182,2.807,.199),(.103,2.691,.277),(-.033,2.569,.309),(-.221,2.469,.27),(-.318,2.379,.212)]),.048,.016)
stripe('shadow',[(-.213,2.831,.166),(-.171,2.718,.265),(-.071,2.593,.316),(.105,2.481,.309),(.253,2.414,.259)],.015,.008)
for j in S:
 cord('trim' if j<0 else 'shadow',[(.169,2.49,.303,.041,.017),(.175+.069*j,2.364,.294,.053,.02),(.132+.075*j,2.116,.322,.051,.018),(.075+.114*j,1.836+.109*j,.364,.055,.024)])
cord('shadow',[(.18,2.459,.308,.036,.024),(.344,2.506,.25,.05,.021),(.391,2.534,.244,.043,.026),(.314,2.526,.309,.034,.023),(.177,2.454,.352,.039,.028)])
orb('main',.166,2.46,.339,.057,.066,.036,n=18,q=.61)
button('gold',.154,2.464,.378,.014)
# 08 wool blazer. Back vent, slit pockets, sculpted stepped lapels.
select('top7')
sleeves(7)
fittedShirt('placket')
roundNeck('placket')
def lapelNeck(x,y,z,a):
 return x,y-.416*max(cos(a),0)**5*clamp((y-2.326)*2.08),z
loft('main',[(1.709,.542,.391),(1.767,.545,.389),(1.954,.515,.368),(2.173,.476,.328),(2.387,.451,.312),(2.62,.462,.312),(2.733,.487,.267),(2.808,.401,.219),(2.834,.224,.185)],72,4,q=.912,mod=lapelNeck)
for s in S:
 panel('main',mirrored(s,[(.096,2.852,.17),(.215,2.872,.132),(.333,2.738,.226),(.28,2.7,.276),(.364,2.647,.243),(.082,2.339,.328),(.161,2.594,.326)]),.013)
 stripe('trim',mirrored(s,[(.117,2.858,.178),(.155,2.68,.311),(.106,2.474,.329),(.017,2.318,.339)]),.012,.008)
 stripe('main',mirrored(s,[(.181,2.012,.337),(.345,2.001,.258),(.447,1.987,.197)]),.053,.01)
 tube('shadow',mirrored(s,[(.169,1.959,.338),(.323,1.946,.29),(.444,1.932,.193)]),.005)
 for j in range(2):button('ink',s*.092,2.297-.185*j,.327+.023*j,.024)
tube('shadow',[(.108,2.434,.336),(-.141,2.254,.319),(-.149,1.92,.349),(-.136,1.752,.378)],.005)
tube('shadow',[(.0,1.748,-.382),(0,1.939,-.358),(0,2.073,-.338)],.005)
# 09 softly gathered leather blouson
select('top8')
sleeves(8)
loft('main',[(1.958,.412,.303),(2.015,.432,.32),(2.083,.473,.349),(2.16,.483,.35),(2.367,.461,.331),(2.566,.484,.336),(2.715,.493,.294),(2.79,.409,.25),(2.856,.234,.184)],68,5,q=.924,mod=pleatcoat)
hem('rib',1.902,.486,.355,.112)
for s in S:
 panel('main',mirrored(s,[(.026,2.841,.215),(.166,2.92,.124),(.267,2.817,.166),(.321,2.645,.288),(.101,2.739,.293)]),.022)
 stripe('shadow',mirrored(s,[(.169,2.543,.32),(.182,2.374,.316),(.225,2.227,.309),(.237,2.039,.31)]),.005,.006)
 stripe('shadow',mirrored(s,[(.445,2.277,.17),(.335,2.184,.269),(.229,2.059,.323)]),.017,.009)
 tube('silver',mirrored(s,[(.44,2.278,.177),(.335,2.189,.277),(.233,2.06,.333)]),.004)
 stripe('main',mirrored(s,[(.021,2.59,.342),(.226,2.59,.312),(.372,2.602,.244),(.431,2.607,.189)]),.012,.009)
 button('silver',.029*s,1.958,.341,.015)
zipCord([(0,1.925,.363),(0,2.114,.365),(0,2.318,.34),(0,2.537,.349),(0,2.69,.314),(0,2.807,.251),(0,2.839,.214)])


# --- Bottom patterns -------------------------------------------------------
replace_group('bottom',keep=('bottom9',))
def buckle(m,x,y,z,w,h,d=.006):
 path=[]
 for u,v in [(1,1),(-1,1),(-1,-1),(1,-1)]:
  if u*v>0:path.extend([(x+u*w,y+v*h*.65,z),(x+u*w*.83,y+v*h,z)])
  else:path.extend([(x+u*w*.83,y+v*h,z),(x+u*w,y+v*h*.65,z)])
 path.extend([path[0],path[1]])
 tube(m,path,d,3)
 tube(m,[(x-w,y,z),(x+.016,y,z+.004)],d*.75,1)
def strapBelt():
 hem('leather',1.894,.464,.324,.064)
 buckle('silver',0,1.925,.333,.061,.034,.0072)
 for s in S:
  for a in [.465,1.425,2.37]:
   x=sin(a)*s;z=cos(a)
   cord('main',[(x*.44,1.863,z*.319,.017,.011),(x*.467,1.883,z*.327,.021,.012),(x*.469,1.962,z*.329,.021,.012),(x*.434,1.986,z*.311,.017,.01)],3,10)
 for i in range(3):
  x=.092+i*.033
  button('zip',x,1.923,.326-.013*i,.006)
def jeans(sty):
 select('bottom'+str(sty))
 denim=sty in (2,4)
 shorts=sty==2
 loft('main',[(1.378,.116,.041),(1.434,.205,.131),(1.531,.386,.235),(1.654,.465,.302),(1.76,.474,.312),(1.898,.451,.312),(1.991,.419,.302),(2.000,.402,.29)],64,4,q=.936,mod=pleatcoat)
 hem('main' if denim else 'rib',1.894,.451,.32,.093)
 if denim:
  strapBelt()
  tube('shadow',[(0,1.887,.319),(.009,1.735,.321),(.013,1.608,.295),(.01,1.5,.218),(.006,1.443,.145)],.006)
  tube('light',[(.068,1.888,.317),(.069,1.762,.315),(.055,1.657,.307),(.018,1.607,.291)],.005)
  orb('suede',-.245,1.934,-.283,.076,.038,.011,(0,.359,0),n=14,q=.34)
 else:
  for s in S:
   orb('silver',s*.039,1.933,.329,.014,.014,.005,n=14)
   tube('white',mirrored(s,[(.039,1.936,.337),(.006,1.891,.347),(.029,1.808,.35),(.055,1.663+.061*s,.341)]),.009)
   tube('white',mirrored(s,[(.013,1.895,.34),(.094,1.893,.344),(.126,1.863,.338),(.047,1.869,.361),(.011,1.895,.345)]),.008)
 for s in S:
  if denim:
   # Curved side pocket and the pentagonal seat pocket.
   for j in range(2):
    tube('shadow' if j==0 else 'light',mirrored(s,[(.183,1.891-j*.017,.302),(.266,1.826-j*.017,.272),(.351,1.777-j*.017,.229),(.435,1.762-j*.017,.15)]),.006 if not j else .0036)
   button('gold',.189*s,1.876,.303,.009)
   tube('light',mirrored(s,[(.087,1.788,-.32),(.182,1.787,-.308),(.354,1.765,-.224),(.335,1.573,-.244),(.196,1.521,-.283),(.099,1.602,-.281),(.087,1.788,-.32)]),.004,2)
  skin('leg'+str(s))
  low=1.034 if shorts else .207 if denim else .19
  if shorts:
   pat=[(low,.302,.297,.298,.006),(1.081,.307,.309,.294,.006),(1.278,.283,.301,.278,.004),(1.48,.251,.282,.255,0),(1.626,.248,.268,.23,0),(1.789,.201,.225,.219,0)]
  else:
   pat=[(low,.27,.243,.334,.043),(.239,.284,.271,.337,.04),(.302,.299,.285,.35,.03),(.369,.288,.256,.353,.009),(.43,.294,.269,.351,-.004),(.537,.298,.286,.353,-.003),(.762,.313,.29,.341,-.016),(.956,.319,.293,.325,-.009),(1.131,.306,.29,.296,.007),(1.321,.281,.299,.269,.002),(1.453,.256,.299,.248,0),(1.618,.241,.266,.236,0),(1.788,.193,.207,.222,0)]
   if sty==7:
    pat=[(y,r*.972,h*.998,b,z) for y,r,h,b,z in pat]
    pat[0:6]=[(.183,.246,.223,.342,.049),(.225,.303,.279,.338,.049),(.302,.315,.29,.342,.03),(.344,.29,.253,.339,.014),(.411,.306,.276,.347,.008),(.533,.283,.273,.35,-.02)]
  def washed(x,y,z,a):
   ankle=clamp(1.4-2*y);hip=clamp(4.4*(y-1.226))
   vert=sin(7*a+sin(6*y)+.5*y*4.)+.52*sin(11*a-3.8*y)
   fold=.008*vert+.013*ankle*sin(35*y+sin(4*a)+4*x)+.017*hip*sin(32*y+4.8*x+cos(a*3))
   if shorts:fold*=.771
   return (x+fold*sin(a),y+ankle*(.042*sin(a*3)+.054*sin(a)*s+.053*cos(a))-.016*hip*sin(2.4*a),z+fold*cos(a))
  loft('main',[(y,x,z,s*b,c) for y,x,z,b,c in pat],72,4,q=.952,mod=washed)
  y,x,z,b,c=pat[0]
  for j in range(2 if denim else 1):
   edge('shadow' if not j else 'light',[washed(s*b+(x+.009*j)*sg(sin(a),.952),y+.014+j*.014,c+(z+.012*j)*sg(cos(a),.952),a) for a in [T*k/80 for k in range(81)]],.005 if j else .006)
  for j in range(2 if denim else 1):
   a=s*(1.32+.057*j)
   pts=[washed(s*b+(x+.008)*sg(sin(a),.952),y,c+z*sg(cos(a),.952),a) for y,x,z,b,c in pat[:-1]]
   tube('light' if j else 'shadow',pts,.004 if j else .007)
  if not denim:
   stripe('trim',[(s*(b+r),y,z) for y,r,d,b,z in pat[:-1]],.012,.016)
  skin('root')
def skirts(sty):
 select('bottom'+str(sty))
 low,r,d,p,amp=[(1.238,.624,.433,17,.033),(.495,.609,.474,7,.033),(),(1.334,.543,.388,5,.007),(),(1.283,.623,.417,13,.033),(.415,.806,.581,12,.041),(),(.838,.731,.502,10,.041)][sty]
 def drapery(x,y,z,a):
  t=clamp((1.974-y)/(1.974-low))
  w=amp*(.04+.96*t**.75)
  pleats=sin(a*p+.216*sin(y*5*a*.16))
  if sty in (0,5):pleats=math.tanh(1.7*(sin(a*p)+.56*sin(2*a*p)))
  if sty==6:pleats+=.44*sin(a*5+1.4*y)
  if sty==8:pleats+=.31*sin(a*14+y)
  drop=.023*(.74*sin(3*a)+.541*cos(2*a)) if sty not in (0,3,5) else .008*sin(a*3)
  return (x+w*pleats*sin(a),y+t*drop,z+w*pleats*cos(a))
 path=[(low,r,d),(low+.025,r-.002,d-.003),((low+1.797)*.5,r*.503+.235,d*.503+.164),(1.793,.479,.325),(1.903,.449,.316),(1.997,.398,.294)]
 if sty==1:path=[(.495,.609,.474),(.521,.603,.469),(.858,.544,.412),(1.265,.526,.384),(1.545,.52,.362),(1.788,.477,.32),(1.888,.45,.317),(1.996,.414,.287)]
 if sty==6:path=[(low,r,d),(.481,.805,.587),(.814,.751,.566),(1.288,.662,.509),(1.641,.556,.412),(1.926,.445,.324),(2.,.409,.299)]
 loft('main',path,144 if p>9 else 80,4,mod=drapery,cap='top')
 edge('trim' if sty in (1,8,6) else 'shadow',[drapery((r+.002)*sin(a),low+.014,(d+.002)*cos(a),a) for a in [T*j/192 for j in range(193)]],.006)
 hem('main',1.885,.455,.32,.107)
 if sty in (0,5):strapBelt()
 if sty==3:
  loft('main',[(1.376,.552,.402),(1.424,.553,.401),(1.76,.497,.334),(1.954,.447,.315)],n=64,k=4,mod=lambda x,y,z,a:(x,y+(.196*sin(a)-.029*cos(a))*clamp((1.96-y)*2),z),cap='top')
  stripe('shadow',[(.279,1.935,.265),(.221,1.723,.317),(.133,1.528,.383),(.066,1.392,.402)],.005,.006)
  stripe('leather',[(.186,1.881,.306),(.273,1.857,.267),(.405,1.833,.171)],.032,.01)
  buckle('silver',.239,1.87,.297,.047,.032)
 if sty==6:
  for k in range(2):
   edge('gold' if k else 'trim',[drapery((r+.002)*sin(a),low+.055+.043*k,(d+.006)*cos(a),a) for a in [T*j/188 for j in range(189)]],.006 if k else .022)
 if sty==8:
  loft('trim',[(1.199,.669,.489),(1.24,.667,.484),(1.618,.569,.399),(1.906,.468,.339),(1.971,.425,.316)],120,5,mod=lambda x,y,z,a:drapery(x,y-.142*clamp((1.961-y)*1.35)*sin(a),z,a),cap='top')
  edge('white',[drapery(.675*sin(a),1.211-.143*sin(a),.49*cos(a),a) for a in [T*j/170 for j in range(171)]],.009)
for i in range(9):
 if i in (2,4,7):jeans(i)
 else:skirts(i)


# --- Footwear. Materials for sole tread, welt, vamp and collar. --------------
replace_group('shoes',keep=('shoes9',))
def footwear(sty,s):
 select('shoes'+str(sty),'leg'+str(s))
 x=s*.317
 sporty=sty in (0,4)
 top=[.293,.225,.645,1.163,.566,.182,.756,.193,.184][sty]
 q=[.813,.792,.883,.881,.759,.911,.819,.664,.955][sty]
 heel=[.0,.012,.018,.034,.106,.006,.019,.011,.064][sty]
 w=[.178,.168,.179,.154,.183,.148,.183,.155,.15][sty]
 z=[.329,.306,.305,.318,.309,.296,.326,.296,.332][sty]
 base=[.076,.062,.053,.039,.062,.029,.082,.023,.021][sty]+heel
 def shoe(x,y,z,a):
  narrow=.142*clamp((-z+.123)*4.)
  dx=(x-.317*s)*(1.-narrow)
  offset=s*.012*clamp((z-.175)*4.5)
  return (.317*s+dx+offset,y+clamp((z-.279)*7.1)**2*.022,z)
 def last(m,rows):
  loft(m,[(y,r,d,x,b) for y,r,d,b in rows],48,4,q=q,mod=shoe)
 color='sole' if sty==0 else 'rubber' if sty not in (2,4) else 'welt'
 last(color,[(heel+.007,w-.012,z-.009,.114),(heel+.024,w,z,.114),(base+.003,w,z,.114),(base+.008,w-.006,z-.004,.114)])
 if sty==1:
  last('rubber',[(.0,.115,.095,-.076),(.003,.132,.108,-.077),(.032,.137,.117,-.074)])
  last('rubber',[(.001,.134,.117,.246),(.009,.158,.156,.238),(.033,.164,.179,.233)])
  last('rubber',[(.017,.16,.289,.112),(.034,.171,.308,.114),(.056,.169,.309,.114)])
 elif heel>0 and sty!=4:
  orb('rubber',x,heel*.544,-.091,.074 if sty==8 else w*.79,heel*.582,.071 if sty==8 else .112,n=16,q=.452)
  if sty==8:
   orb('rubber',x,heel*.478,.268,.144,heel*.49,.159,n=18,q=.771)
 if sty in (0,1,2,4,6):
  ring('rubber' if sty==0 else 'trim',base-.024,w+.001,z+.002,.007,x,.114,q=q)
 if sty==0:
  last('main',[(.081,.178,.32,.113),(.132,.174,.319,.116),(.164,.168,.291,.104),(.208,.159,.238,.069),(.269,.14,.178,.015),(.299,.131,.152,.006)])
  last('sock',[(.236,.121,.134,.0),(.428,.126,.15,0),(.535,.135,.159,-.004),(.559,.131,.157,-.004)])
  ring('sock',.545,.133,.155,.009,x,-.004)
  # Suede toe cap and thin swept side overlays.
  last('silver',[(.076,.176,.322,.117),(.113,.177,.326,.118),(.149,.171,.297,.113),(.158,.154,.251,.089)])
  last('white',[(.056,.183,.326,.113),(.081,.182,.328,.113),(.091,.176,.319,.116)])
  for t in S:
   stripe('silver',[(x+t*.163,.116,.274),(x+t*.156,.159,.186),(x+t*.124,.233,.103),(x+t*.109,.245,-.085)],.021,.009)
   tube('white',[(x+t*.155,.128,.267),(x+t*.163,.157,.179),(x+t*.131,.221,.049),(x+t*.121,.218,-.069)],.006)
   stripe('shadow',[(x+t*.155,.109,.093),(x+t*.157,.171,.035),(x+t*.119,.243,-.103)],.013,.008)
   for j in range(4):
    orb('silver',x+t*(.074-.002*j),.181+.025*j,.326-.048*j,.013,.013,.012,n=12)
  for j in range(4):
   a=.18+.024*j;b=.342-.048*j
   tube('white',[(x-.079,a,b-.024),(x,a+.013,b+.019),(x+.078,a+.008,b-.018)],.01)
  ring('white',.293,.137,.158,.014,x,.012)
 elif sty in (1,5,7,8):
  last('main',[(base,w-.006,z-.003,.114),(.116,w-.003,z-.003,.114),(.151,w-.009,z-.018,.114),(.172,w-.022,z-.05,.086),(.184,w-.034,.146,.012)])
  if sty==1:
   last('sock',[(.167,.116,.126,.001),(.25,.116,.132,.001),(.345,.121,.134,.001),(.417,.129,.147,.0),(.432,.128,.143,0)])
   ring('sock',.423,.125,.141,.0055,x,0)
   last('main',[(.14,.147,.263,.112),(.167,.144,.244,.086),(.201,.133,.172,.04),(.215,.122,.142,.014)])
   # Hand-sewn apron and curved penny strap on top of the vamp.
   stripe('main',[(x-.144,.146,.213),(x-.094,.205,.202),(x,.224,.207),(x+.094,.205,.202),(x+.144,.146,.213)],.033,.015)
   stripe('trim',[(x-.101,.196,.244),(x-.053,.216,.245),(x,.22,.245),(x+.053,.216,.245),(x+.101,.196,.244)],.007,.008)
   stripe('ink',[(x-.041,.227,.219),(x,.231,.22),(x+.041,.227,.219)],.011,.008)
   tube('trim',[(x-.117,.186,.158),(x-.119,.167,.298),(x-.067,.159,.374),(x,.157,.389),(x+.067,.159,.374),(x+.119,.167,.298),(x+.117,.186,.158)],.006)
  else:
   # The visible instep sits in a rolled edge. No digital "hole" in the shoe.
   orb('skin',x,.176,.087,.116,.032,.15,(-.117,0,0),n=24)
   ring('main',.18,.128,.178,.011,x,.083,tilt=-.029,n=48,q=.9)
   if sty==5:
    for t in S:
     tube('main',[(x,.171,.269),(x+t*.092,.19,.288),(x+t*.053,.204,.267),(x,.18,.268),(x+t*.061,.179,.334)],.008)
   if sty==7:
    stripe('main',[(x-.131,.178,.128),(x-.081,.215,.119),(x,.231,.13),(x+.081,.215,.119),(x+.13,.174,.131)],.021,.011)
    buckle('gold',x+s*.076,.221,.143,.027,.014,.004)
   if sty==8:
    tube('main',[(x-.122,.146,.059),(x-.116,.228,-.066),(x,.24,-.118),(x+.116,.228,-.066),(x+.129,.154,.062)],.012)
 else:
  last('main',[(base,w-.007,z-.006,.114),(base+.078,w-.007,z-.011,.114),(base+.106,w-.024,z-.038,.096),(.272+heel,.152,.191,.027),(.394+heel*.46,.156,.169,.0)])
  if sty==2:
   last('main',[(.281,.154,.177,.005),(.39,.168,.196,.0),(.447,.188,.213,.0),(.543,.18,.207,-.007),(.638,.193,.217,-.009)])
   ring('milk',.624,.189,.211,.032,x,-.007)
   ring('welt',.356,.162,.19,.008,x)
   tube('trim',[(x+.161*s,.389,.021),(x+.18*s,.497,.026),(x+.191*s,.61,.021)],.008)
  elif sty==3:
   last('main',[(.287,.153,.184,.004),(.391,.147,.167,.0),(.551,.159,.177,-.006),(.763,.18,.195,-.009),(.94,.174,.189,.001),(1.166,.18,.199,.013)])
   ring('trim',1.151,.179,.202,.008,x,.015)
   tube('zip',[(x-.146*s,.331,.015),(x-.154*s,.525,.0),(x-.177*s,.832,-.002),(x-.18*s,1.146,.006)],.005)
  elif sty==4:
   last('main',[(.346,.167,.196,.009),(.429,.178,.197,.007),(.535,.172,.187,.0),(.584,.166,.178,.0)])
   ring('white',.575,.166,.186,.014,x)
   for j in range(4):
    tube('white',[(x-.079,.316+.051*j,.271-.028*j),(x,.334+.051*j,.308-.034*j),(x+.079,.316+.051*j,.264-.029*j)],.012)
   for t in S:
    for b in (-.075,.292):
     orb('shadow',x+t*.127,.069,b,.059,.071,.071,n=20,q=.536)
     orb('silver',x+t*.178,.069,b,.016,.037,.037,n=14)
  else:
   last('main',[(.299,.161,.188,.003),(.409,.168,.191,.004),(.574,.186,.2,.001),(.75,.201,.22,-.007)])
   for j in range(2):
    y=.422+j*.247
    for k in (-1,0,1):ring('ink',y+k*.016,.183+.014*j,.2+.018*j,.012,x)
    buckle('silver',x+s*.067,y,.192+j*.016,.046,.028,.008)
for i in range(9):
 for s in S:footwear(i,s)


# --- Hats, hair jewellery and headphones ----------------------------------
replace_group('hat',keep=('hat9',))
def headArc(m,rad,z,r,h):
 pts=[]
 for j in range(27):
  a=(j/26-.5)*pi
  pts.append((rad*sin(a),3.746+1.102*cos(a),z+.061*cos(a),r,h))
 cord(m,pts,k=2,n=13)
select('hat1','head')
# A pair of slim parallel hair slides
for j in range(2):
 stripe('main',[(.456,4.16+j*.062,.665),(.579,4.127+j*.068,.614),(.719,4.074+j*.078,.49),(.817,4.044+j*.079,.341)],.022,.013)
 tube('silver',[(.464,4.164+j*.062,.681),(.605,4.13+j*.068,.609),(.732,4.074+j*.078,.502),(.817,4.042+j*.079,.356)],.006)
 for x,y,z in [(.46,4.164+j*.062,.665),(.817,4.044+j*.079,.34)]:
  orb('silver',x,y,z,.021,n=12)
select('hat2','head')
headArc('ink',.985,-.043,.056,.126)
headArc('main',.993,-.057,.049,.105)
for s in S:
 stripe('silver',mirrored(s,[(.957,3.776,.04),(1.029,3.884,.032),(.986,4.051,.011),(.911,4.208,.0)]),.038,.04)
 orb('ink',s*.872,3.659,.01,.146,.281,.285,(.17,0,0),n=28,q=.653)
 orb('main',s*1.014,3.671,.012,.124,.278,.264,(.17,0,-s*.067),n=32,q=.673)
 orb('silver',s*1.083,3.663,.022,.062,.247,.231,(.17,0,-s*.067),n=32,q=.712)
 orb('main',s*1.109,3.667,.013,.048,.226,.207,(.17,0,-s*.067),n=28,q=.76)
select('hat3','head')
loft('main',[(4.032,.853,.864,0,-.066),(4.246,.887,.879,0,-.057),(4.535,.747,.736,0,-.09),(4.77,.521,.474,0,-.134),(4.849,.258,.299,0,-.19),(4.888,.013,.022,0,-.214)],68,5,mod=lambda x,y,z,a:(x+.036*sin(a*3)*clamp(2*(y-4.29)),y+.024*sin(a*4),z))
loft('rib',[(3.989,.854,.874,0,-.037),(4.038,.896,.908,0,-.032),(4.247,.88,.864,0,-.049),(4.276,.841,.851,0,-.056)],80,4,mod=lambda x,y,z,a:(x,y+.103*cos(a)+.036*sin(a),z))
orb('milk',-.378,4.206,.793,.081,.052,.011,(.023,-.435,.028),n=16,q=.324)
select('hat4','head')
loft('main',[(4.063,.873,.87,0,-.017),(4.221,.876,.84,0,-.048),(4.525,.746,.734,0,-.094),(4.716,.494,.503,0,-.111),(4.796,.047,.059,0,-.102)],66,5,mod=lambda x,y,z,a:(x,y+.062*cos(a),z))
orb('main',0,4.808,-.102,.077,.039,.059)
for j in range(6):
 a=T*j/6+.524
 tube('trim',[(x*sin(a),y+.062*cos(a),z*cos(a)+b) for x,y,z,b in [(.873,4.07,.87,-.017),(.876,4.221,.84,-.048),(.746,4.525,.734,-.094),(.494,4.716,.503,-.111),(.047,4.796,.059,-.102)]],.009,5)
 orb('shadow',.731*sin(a),4.56+.062*cos(a),.721*cos(a)-.094,.023,n=12)
def bill(x,y,z,a):
 return (x,y-.143*(x/.852)**2-.099*(z-.377),z-.115*x*x)
loft('main',[(4.152,.811,.539,0,.74),(4.176,.866,.597,0,.745),(4.213,.851,.581,0,.744),(4.224,.819,.544,0,.744)],64,3,q=.834,mod=bill)
for j in range(3):
 tube('trim',[bill((.816-j*.041)*sg(sin(a),.834),4.224,.745+(.554-j*.042)*sg(cos(a),.834),a) for a in [(k/48-.5)*pi for k in range(49)]],.006,1)
select('hat5','head')
for s in S:
 cord('main',mirrored(s,[(.052,4.604,-.374,.046,.046),(.286,4.741,-.382,.129,.093),(.471,4.806,-.334,.154,.061),(.528,4.783,-.263,.039,.036),(.444,4.683,-.221,.086,.065),(.236,4.601,-.273,.078,.04),(.056,4.596,-.34,.032,.029)]),k=4,n=19)
 cord('main',mirrored(s,[(.041,4.611,-.41,.048,.023),(.377,4.511,-.684,.093,.031),(.569,4.126,-.782,.091,.023),(.589,3.774,-.815,.076,.026),(.572,3.576+.137*s,-.813,.085,.022)]),k=4,n=17)
orb('main',0,4.643,-.311,.114,.115,.108,n=23,q=.663)
select('hat6','head')
headArc('main',.944,-.104,.057,.081)
for s in S:
 orb('main',s*.951,3.669,.027,.206,.304,.313,n=34)
 for j in range(18):
  a=j*T/18
  orb('trim',s*.949,3.679+.22*sin(a),.017+.219*cos(a),.145,.092,.102,n=10)
select('hat7','head')
headArc('main',.862,.183,.031,.057)
for j in S:headArc('silver',.86,.181+.057*j,.013,.014)
select('hat8','head')
for s in S:
 x=s*.738;y=4.146;z=.529
 stripe('gold',[(x*.9,y+.02,z+.09),(x,y,z),(s*.853,4.079,.309),(s*.883,3.981,.102)],.014,.016)
 for j in range(3):
  xx=x+s*(.097*j-.09);yy=y+.093*sin(2.75*j);zz=z+.124-.117*j
  flower('main' if j!=1 else 'milk',xx,yy,zz,.079+.025*(j==1))
 tube('gold',[(s*.826,4.135,.408),(s*.873,3.998,.393),(s*.873,3.847,.414)],.005)
 orb('milk',s*.873,3.835,.414,.031,.044,.03,n=16)


# Fitted low bun and hairline. Sweep hand-sized sections from the forehead to
# the occipital bone. Fine flyaway curves sit in front of and behind the ears.
replace_group('hair0')
select('hair0','head')
def capPoint(a,f):
 c=cos(a);s=sin(a)
 bound=.864+.757*(1-c)+.087*clamp(-c)+.234*abs(s)**2+.018*sin(a*4+.4)
 b=bound*(1-.999*f)
 ripple=.006*sin(a*13+sin(4*b))+.003*sin(55*a+.7*cos(b*7))
 r=sin(b)**.823
 x=(.675+ripple)*r*s*(1+.107*cos(b))
 z=-.082+(.821+.006*cos(a*17))*r*c
 y=3.815+.847*cos(b)+.013*sin(a*3)*r-.004*exp(-((x+.018)/.036)**2)*clamp(f*2)
 if f<.053:
  x*=.914+f*1.628;z*=.937+f*1.189
 return x,y,z
lathe('hair',[[capPoint(T*j/128,k/49) for j in range(128)] for k in range(50)],cap=False)
for s in S:
 for j in range(3):
  u=j/2
  f=.029*sin(j*12.35+1.42*s)
  strand([(.276,4.282,.491,.002,.003),
   (.361+.096*u+.391*f,4.124+f,.502-.081*u,.0016,.0012),
   (.443+.082*u+.82*f,3.914+.061*u,.446-.094*u,.0013,.0011),
   (.479+.054*u+.012*cos(j),3.698-.041*sin(j),.339-.037*u,.0011,.0011),
   (.474+.088*u+.015*cos(2*j+s),3.573+.112*u,.292+.046*sin(j),.0011,.0011),
   (.463+.122*u,3.457+.096*u+.123*sin(j*2.91),.327-.033*u,.00045,.0004)],s,'hair',True)
 for j in range(4):
  u=j/3
  strand([(.536,3.945,.15,.003,.003),(.63-.019*u,3.774,.131,.0025,.0025),(.643+.022*sin(j),3.61,.087+.029*u,.002,.002),(.653+.03*cos(j),3.429,.096+.046*u,.0017,.0017),(.676+.04*cos(j+s),3.302+.074*sin(8*j+s),.071,.0006,.0006)],s,'hair',True)
# Narrow knot wound from individual hair sections.
orb('hair',0,3.36,-.767,.289,.26,.237,rot=(.053,.097,-.076),n=34)
for j in range(17):
 a=T*j/17
 strand([(.127*sin(a),3.485+.121*cos(a),-.651,.063,.069),
  (.28*sin(a+.617),3.4+.224*cos(a+.617),-.713,.055,.044),
  (.246*sin(a+1.052),3.36+.194*cos(a+1.052),-.879,.056,.058),
  (.136*sin(a+1.26),3.326+.141*cos(a+1.26),-.938,.047,.044),
  (.051*sin(a+1.66),3.351+.04*cos(a+1.66),-.963,.015,.019)])


# --- Contemporary accessories ---------------------------------------------
replace_group('acc',keep=('acc9',))
def eyewear(sty):
 select('acc'+str(sty),'head')
 wide=sty==6
 for t in S:
  points=[]
  for j in range(57):
   a=T*j/56
   xx=(.241 if wide else .218)*sg(sin(a),.756 if wide else .934)
   yy=(.131 if wide else .142)*sg(cos(a),.711 if wide else .945)+.025*sin(a)
   points.append((t*(.282+xx),3.704+yy,.786-.136*sin(a)-.055*cos(a)**2))
  tube('main',points,.021 if wide else .012,1)
  if wide:
   verts=[]
   for k in range(9):
    f=.011+.989*k/8
    verts.append([(t*.282+(x-t*.282)*f,3.704+(y-3.704)*f,.795+(z-.807)*f) for x,y,z in points[:-1]])
   lathe('ink',verts,cap=False,flip=t>0)
  stripe('main',mirrored(t,[(.485,3.753,.659),(.573,3.766,.582),(.638,3.734,.313),(.626,3.721,.056),(.62,3.629,-.009)]),.014,.014)
  button('silver',t*.515,3.743,.647,.013)
 tube('main',[(-.074,3.757,.898),(0,3.762,.902),(.074,3.757,.898)],.012)
for i in (1,6):eyewear(i)
# Long brushed scarf with softly uneven fringed ends
select('acc2')
loft('main',[(2.719,.337,.272),(2.741,.396,.308),(2.827,.376,.314),(2.946,.308,.258),(2.979,.265,.229)],64,4,mod=lambda x,y,z,a:(x,y-.04*cos(a)+.03*sin(2*a),z))
ring('main',2.834,.362,.298,.081,tilt=-.026)
ring('main',2.91,.299,.258,.064,tilt=.031)
skin('scarf')
for s in S:
 x=.234*s
 cord('main',[(.204*s,2.887,.226,.117,.064),(.17*s,2.693,.361,.119,.041),(.211*s,2.541,.404,.126,.033),(.173*s,2.258,.397,.136,.031),(.243*s,1.969,.416,.132,.036),(x,1.761+.119*s,.449,.125,.033)],k=5,n=24)
 for j in range(11):
  t=(j-5)*.021
  tube('main',[(x+t,1.794+.119*s,.445),(x+t+.009,1.712+.119*s,.461),(x+t+.009*sin(j),1.659+.119*s+.017*cos(j),.461+.017*sin(j))],.008,2)
# Small hinged oval earrings
for s in S:
 select('acc3','ear'+str(s))
 x=.595*s
 orb('silver',x,3.474,.047,.024,.025,.029,n=18)
 points=[(x+.024*sin(a)*s,3.401+.075*cos(a),.035+.057*sin(a)) for a in [T*j/46 for j in range(47)]]
 tube('silver',points,.012,1)
 orb('main',x+.017*s,3.337,.088,.028,.038,.028,n=18)
# Shoulder bag. The strap wraps over the nearer shoulder and meets both buckles.
select('acc4')
strap=[(.296,2.065,.445),(.335,2.299,.354),(.343,2.55,.288),(.356,2.739,.228),(.324,2.825,.032),(.364,2.759,-.178),(.398,2.568,-.222),(.492,2.329,-.194),(.618,2.123,.089),(.662,2.094,.269)]
stripe('main',strap,.037,.017)
for k in S:
 tube('shadow',[(x+.029*k,y,z+.012) for x,y,z in strap],.003)
for x,y,z in (strap[0],strap[-1]):
 buckle('silver',x,y,z,.041,.037,.008)
skin('bag')
def hobo(x,y,z,a):
 lift=clamp((y-1.755)*3.6)
 return (x,y-.111*lift*cos(a)**2+.041*sin(a),z-.325*(x-.45))
loft('main',[(1.647,.141,.072,.466,.392),(1.661,.232,.098,.468,.394),(1.733,.273,.131,.47,.391),(1.892,.264,.123,.471,.378),(1.982,.243,.107,.473,.369),(2.059,.208,.073,.482,.359),(2.066,.178,.033,.484,.354)],68,5,.733,mod=hobo)
edge('shadow',[hobo(.481+.214*sg(sin(a),.73),2.043,.365+.082*sg(cos(a),.73),a) for a in [T*k/90 for k in range(91)]],.008)
tube('silver',[hobo(.482+.197*sg(sin(a),.73),2.067,.354+.022*sg(cos(a),.73),a) for a in [pi*(k/45-.5) for k in range(46)]],.006,1)
tube('shadow',[(.24,1.944,.524),(.251,1.757,.534),(.323,1.703,.546),(.569,1.724,.469),(.687,1.816,.405),(.692,1.979,.381)],.006)
orb('silver',.446,1.88,.512,.048,.021,.008,(.055,.309,.027),n=18,q=.493)
stripe('main',[(.207,1.985,.468),(.263,2.076,.458),(.305,2.091,.437)],.033,.018)
stripe('main',[(.677,1.993,.299),(.681,2.068,.281),(.661,2.09,.269)],.035,.019)
# Commuter nylon crossbody with a front zip
select('acc5')
strap=[(-.373,2.791,-.092),(-.331,2.844,.037),(-.278,2.756,.222),(-.112,2.576,.371),(.037,2.437,.386),(.236,2.279,.361),(.379,2.114,.355)]
stripe('main',strap,.046,.017)
stripe('main',[(-.373,2.791,-.092),(-.227,2.596,-.288),(.007,2.426,-.341),(.266,2.236,-.306),(.514,2.106,-.126),(.667,2.051,.217)],.043,.016)
stripe('silver',[(-.122,2.588,.385),(-.092,2.552,.397)],.052,.015)
skin('bag')
orb('main',.493,1.934,.315,.264,.201,.123,(.047,.593,.16),n=34,q=.439)
orb('shadow',.503,1.912,.403,.226,.104,.097,(.044,.593,.16),n=30,q=.429)
tube('zip',[(.299,1.917,.594),(.486,1.976,.516),(.643,2.011,.398)],.009)
orb('silver',.37,1.902,.572,.014,.041,.009,(0,.13,-.154),n=14,q=.412)
# Fine chain, drop and back clasp
select('acc7')
chain=[(-.171,2.904,-.071),(-.207,2.888,.038),(-.191,2.777,.199),(-.149,2.673,.296),(-.094,2.576,.34),(0,2.483,.349)]
path=chain+mirrored(-1,chain[:-1][::-1])+[(0,2.916,-.201),chain[0]]
tube('silver',path,.006)
orb('silver',0,2.47,.359,.018,.021,.014,n=18)
orb('main',0,2.426,.363,.026,.041,.021,n=24)
orb('silver',0,2.424,.372,.019,.031,.016,n=18)
# Small structured backpack
select('acc8')
for s in S:
 stripe('main',mirrored(s,[(.189,2.542,-.332),(.306,2.761,-.173),(.352,2.829,-.012),(.378,2.76,.191),(.394,2.541,.248),(.439,2.313,.206),(.482,2.157,.045),(.412,2.019,-.202),(.296,1.983,-.397)]),.039,.019)
orb('main',0,2.211,-.411,.337,.38,.153,n=38,q=.551)
orb('shadow',0,2.094,-.537,.302,.134,.092,n=30,q=.471)
tube('zip',[(-.272,2.171,-.598),(0,2.19,-.623),(.265,2.179,-.598)],.008)
orb('silver',.176,2.148,-.624,.017,.033,.007,n=14,q=.411)


# The headband spring brings the pads to the pinnae for a tied-back style.
# Leave the width across the crown unchanged. The realtime fitting adds just
# enough separation for the thicker hairstyles.
for (piece,joint,material),(points,indices) in catalog.items():
 if piece not in ('hat2','hat6','hat9'):continue
 inset={'hat2':.118,'hat6':.153,'hat9':.14}[piece]
 for j,(x,y,z) in enumerate(points):
  t=clamp((4.688-y)/.697)
  k=t*t*(3-2*t)*clamp(abs(x)/.546)
  points[j]=(x-(1 if x>=0 else -1)*inset*k,y-.041*k,z+.037*k)

