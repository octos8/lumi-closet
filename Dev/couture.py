# Handmade couture pass. Separate trim, enamel, ribbon, pearl and stitch geometry.
def cut_gem(x,y,z,w):
 orb('gold',x,y,z,w,w*1.09,w*.4,n=14)
 orb('crystal',x,y,z+w*.17,w*.817,w*.912,w*.541,n=10)
 orb('lace',x-w*.21,y+w*.32,z+w*.683,w*.162,n=8)
def fancybow(x,y,z,w,m='ribbon'):
 for s in [-1,1]:
  cord(m,[(x,y,z,.04*w),(x+.16*w*s,y+.057*w,z+.037*w,.124*w,.083*w),(x+.288*w*s,y+.069*w,z+.014*w,.172*w,.083*w),(x+.338*w*s,y+.063*w,z,.023*w,.028*w)],4,16)
  line('champagne',[(x,y,z+.07*w),(x+.172*w*s,y+.057*w,z+.122*w),(x+.31*w*s,y+.111*w,z+.078*w)],.009*w,4)
  cord(m,[(x,y,z,.042*w),(x+.093*w*s,y-.126*w,z+.023*w,.064*w,.043*w),(x+.178*w*s,y-.27*w,z+.036*w,.089*w,.024*w),(x+.221*w*s,y-.356*w,z+.071*w,.091*w,.018*w)],4)
 cut_gem(x,y,z+.095*w,w*.092)
def lace_edge(y,rx,rz,count,sz,m='lace',x=0,z=0,offset=0):
 coords=[]
 for j in range(count*7+1):
  a=T*j/(count*7); wave=(.5+.5*cos(count*a+offset))
  coords.append((x+(rx+.014*wave)*sin(a),y-sz*wave,z+(rz+.014*wave)*cos(a)))
 line(m,coords,.0115,1,6)
def pearls(coords,m='lace',w=.014):
 for p in coords:orb(m,*p,w,n=8)
def swags(x,y,z,w,drop,s,n=14):
 path=[(x+s*w*t,y+.042*t-drop*sin(t*pi),z-.134*t*t+.073*sin(t*pi)) for t in (j/n for j in range(n+1))]
 line('gold',path,.007,1)
 pearls(path,'lace',.015)
# Hair accents and filaments
for i in range(9):
 select('hair'+str(i),'head')
 for s in [-1,1]:
  lock('hair',[(s*.336,4.374,.482,.031,.041),(s*.625,4.115,.596,.072,.084),(s*.704,3.792,.532,.064,.062),(s*.714,3.5,.488,.043,.042),(s*.617,3.274,.542,.011,.018),(s*.55,3.232,.584,.002,.005)],False)
  if i in (1,3,4,7):
   ln=[0,.81,0,.16,1.19,0,0,0][i]
   lock('hair',[(s*.469,4.309,.466,.046,.032),(s*.778,4.029,.278,.117,.136),(s*.867,3.592,.096,.123,.138),(s*.85,3.241-ln*.42,.128,.129,.116),(s*.797,3.05-ln*.81,.24,.082,.088),(s*.868,2.991-ln,.283,.031,.041),(s*.924,3.062-ln,.287,.005,.005)])
  if i==2:
   for j in range(7):
    y0=4.585-.101*j/7
    path=[]
    for k in range(17):
     a=pi*(k/16-.5);b=T*j/7+.384*sin(a)
     path.append((s*(.817+.39*cos(a)*sin(b)),y0+.439*sin(a),-.392+.393*cos(a)*cos(b),.057*cos(a)+.002))
    cord('hair',path,2,11)
   for j in range(5):orb('lace',s*(.843+.078*j),4.432+.061*cos(j*.97),-.011-.018*j,.028,n=10)
   star('gold',s*1.02,4.502,-.009,.079,.3*s)
   star('champagne',s*.925,4.622,.006,.039)
   ring('ribbon',4.334,.302,.275,.026,.717*s,-.388,.051)
  if i==6:
   skin('tail'+str(s))
   fancybow(s*1.061,2.379,-.137,.494)
   for j in (1,3,5):
    flower('lace',s*(.841+j*.039),3.5-j*.163,-.126-j*.009,.052)
   skin('head')
# Collection 01 — Star pullover
select('top0')
ring('rose',2.795,.349,.262,.028,tilt=-.057)
lace_edge(2.011,.488,.357,30,.031)
ring('gold',2.101,.484,.356,.009)
star('piping',0,2.39,.363,.268,.15)
star('lace',0,2.39,.414,.217,.15)
star('gold',0,2.39,.457,.165,.15)
star('crystal',0,2.39,.49,.099,.15)
for s in [-1,1]:
 star('champagne',s*.274,2.486,.297,.059,.11,0,4,.38)
 star('lace',s*.226,2.281,.319,.037,.11,0,4,.38)
 skin('arm'+str(s))
 line('piping',[(s*.446,2.774,.201),(s*.569,2.531,.214),(s*.659,2.216,.263),(s*.728,1.974,.351)],.021)
 for j in range(2):
  x=.556+j*.039;y=2.418-j*.1;z=.026+j*.016
  cord('lace' if j==0 else 'piping',[(s*x,y,z,.204),(s*(x+.021),y-.053,z+.008,.203)],1,34)
 cord('main',[(s*.767,1.886,.186,.176),(s*.78,1.845,.195,.168)],2,28)
 star('gold',s*.67,2.177,.32,.06,.09)
 star('lace',s*.721,2.084,.361,.043,.09)
 skin('root')
for i in range(1,9):
 select('top'+str(i))
 if i in [1,5,7]:
  cut_gem(0,2.678 if i!=5 else 2.482,.438 if i==5 else .407,.051)
  lace_edge(2.019,.469 if i==5 else .443,.341 if i==5 else .31,26,.046)
 if i==3:
  for j in range(7):
   a=(j-3)*.301;heart('lace',.497*sin(a),2.428,.361*cos(a),.037)
 if i==6:
  bow('accent',.245,2.217,.333,.451)
  ring('champagne',2.261,.466,.344,.006)
  ring('champagne',2.122,.466,.344,.006)
 if i==8:
  for s in [-1,1]:
   skin('arm'+str(s))
   for j in range(2):
    y=2.458-j*.086;x=.557+j*.033
    cord('main',[(s*x,y,.033+j*.02,.213),(s*(x+.018),y-.042,.047+j*.02,.215)],1,26)
   skin('root')
 if i==4:swags(-.125,2.736,.29,.306,.151,1)
 if i==2:
  for s in [-1,1]:
   star('gold',.294*s,2.394,.251,.051)
   star('lace',.267*s,2.302,.255,.027)
# Detailed skirts, scalloped organza, left pocket chain
for i,low,r,d in [(0,1.342,.753,.52),(1,1.198,.78,.56),(3,1.418,.61,.407),(5,1.274,.694,.472),(6,.664,.78,.572),(8,1.249,.816,.553)]:
 select('bottom'+str(i))
 if i in (0,1,6,8):
  def flounce(x,y,z,a):
   u=.026*sin(a*28)+.012*sin(a*14)
   return (x+u*sin(a),y+.017*cos(a*28)+.021*sin(a*7),z+u*cos(a))
  loft('lace',[(low-.049,r-.026,d-.026),(low-.039,r-.015,d-.015),(low+.073,r-.091,d-.077)],196,3,mod=flounce)
  line('champagne',[flounce((r-.011)*sin(a),low-.041,(d-.009)*cos(a),a) for a in (T*j/196 for j in range(197))],.008,1,6)
 if i in (0,3,5):
  swags(-.091,1.921,.359,.382,.149,-1)
  swags(-.091,1.921,.359,.357,.091,-1,11)
  star('gold',-.287,1.703,.402,.078,-.21)
  if i==0:
   fancybow(-.246,1.944,.354,.539)
   for j in range(14):
    a=(j+.22)*T/14
    t=(2.044-1.514)/(2.044-1.342)
    fold=.047*((.16+.84*t)*sin(a*14)+.35*sin(a*28))
    star('gold',(.385+.375*t+fold+.016)*sin(a),1.514,(.271+.253*t+fold+.017)*cos(a),.039,0,a,4,.48)
for i in (2,4,7):
 select('bottom'+str(i))
 swags(-.116,1.9,.302,.315,.201,-1)
 star('gold',-.366,1.685,.283,.064)
 for s in [-1,1]:
  for j in range(4):
   orb('gold',s*(.153+j*.064),1.865-.149*sin(j*.53),.284,.012,n=8)
# Shoes, ties and enamel details
for i in range(9):
 for s in [-1,1]:
  select('shoes'+str(i),'leg'+str(s))
  x=.318*s
  if i in (0,1,5,8):
   h=[.85,.553,0,0,0,.87,0,0,.93][i]
   lace_edge(h,.176,.197,13,.036,'lace',x*.95)
   if i in (0,5,8):fancybow(x*1.24,h-.122,.164,.357,'ribbon' if i==0 else 'main')
  if i==0:
   for j in range(2):
    for k in [-1,1]:
     orb('gold',x+k*.097,.295+j*.039,.361-j*.058,.018,n=10)
   for j in range(4):
    z=.181-j*.069
    line('piping',[(s*.53,.219,z),(s*.539,.162,z-.059)],.017)
   ring('rose',.078,.236,.361,.01,x,.105,q=.78)
   heart('ribbon',x,.238,.461,.053)
  if i in (1,5,8):ring('gold',.145,.211,.342,.008,x,.104,q=.78)
  if i in (2,3,6):
   for j in range(3):
    line('ink',[(x-.105,.229+.042*j,.416-j*.063),(x+.11,.266+.042*j,.362-.062*j)],.012)
    line('ink',[(x+.105,.229+.042*j,.416-j*.063),(x-.11,.266+.042*j,.362-.062*j)],.012)
  if i==4 or i==7:
   star('gold',x,.24,.45,.043)
# Millinery and jewellery
select('hat1','head')
for s in [-1,1]:
 star('gold',s*.686,3.947,.644,.156,-s*.318,s*.52)
 star('crystal',s*.703,3.945,.679,.097,-s*.318,s*.52)
 for j in range(3):
  orb('lace',s*(.618+j*.06),3.842-.029*sin(j*1.4),.665-j*.046,.022,n=10)
select('hat2','head')
for s in [-1,1]:
 line('gold',[(s*.989*sin(a),3.728+1.129*cos(a),.137) for a in (j*pi/42 for j in range(22))],.012)
 heart('crystal',s*1.203,3.576,.118,.063)
select('hat3','head')
for s in [-1,1]:star('gold',-.369+s*.081,4.504+.032*s,.803,.062,.13)
select('hat4','head')
for s in [-1,1]:
 flower('lace',s*.557,4.668,.199,.126)
 flower('ribbon',s*.671,4.634,.139,.081)
select('hat5','head');cut_gem(0,4.659,.454,.099)
select('hat6','head')
for s in [-1,1]:star('gold',s*.662,4.528,.254,.067)
select('hat7','head')
for j in range(9):
 a=(j-4)*.54
 orb('lace',.565*sin(a),4.866-.092*cos(a),.556*cos(a),.041,n=12)
select('hat8','head')
for s in [-1,1]:
 for j in range(3):flower('lace',s*(.186+j*.224),4.564-j*.155,.57-j*.012,.102)
select('acc1','head')
for s in [-1,1]:
 star('gold',s*.639,3.648,.762,.061,0,0,4,.436)
select('acc2')
for s in [-1,1]:
 skin('scarf')
 for j in [0,1]:
  cord('champagne',[(s*.36,2.012-.18*s+j*.061,-.619,.149,.061),(s*.356,2.034-.18*s+j*.061,-.61,.148,.063)],1,14)
select('acc3','head')
for s in [-1,1]:
 skin('ear'+str(s))
 cut_gem(s*.9,3.097,.248,.06)
 orb('lace',s*.908,2.945,.208,.038,.061,.036,n=14)
select('acc4','bag')
for s in [1]:
 line('champagne',[(.231,1.796,.555),(.458,1.744,.578),(.657,1.731,.499)],.009)
 cut_gem(.466,1.783,.598,.041)
select('acc5','bag')
fancybow(.314,1.959,.53,.289)
select('acc6','head')
for s in [-1,1]:
 star('gold',s*.606,3.667,.86,.037)
select('acc7')
cut_gem(0,2.581,.426,.041)
for s in [-1,1]:
 select('acc8','wing'+str(s))
 for j in range(4):
  cord('lace',[(s*.396,2.364,-.447,.054),(s*.726,2.532-j*.112,-.419,.102,.077),(s*(1.071-j*.052),2.714-j*.171,-.447,.013,.023)],5,14)
 star('gold',s*.857,2.424,-.355,.092)

# Paired roller trucks, anodised hubs, urethane tyres and toe stop.
for (p,b,m),(v,_) in list(catalog.items()):
 if p=='shoes4':
  for j,(x,y,z) in enumerate(v):v[j]=(x,y+.142,z)
for s in [-1,1]:
 select('shoes4','leg'+str(s))
 x=s*.32
 for z in [-.111,.279]:
  orb('silver',x,.154,z,.197,.046,.071,n=18,q=.63)
  for k in [-1,1]:
   cx=x+.171*k
   orb('main',cx,.084,z,.055,.084,.084,n=22,q=.74)
   orb('ribbon',cx+k*.042,.084,z,.017,.062,.062,n=16)
   orb('champagne',cx+k*.057,.084,z,.01,.032,.032,n=14)
   orb('silver',cx+k*.064,.084,z,.01,.016,.016,n=10)
 orb('ribbon',x,.124,.374,.072,.052,.064,n=18,q=.71)
 ring('main',.674,.182,.196,.023,x*.96,-.011)
 ring('piping',.614,.18,.194,.012,x*.96,-.011)


