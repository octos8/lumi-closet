"""Tailored hats, soft shoulder line and runway details for both rigs.
Coordinates are in the rest space shared by the wardrobe. The head bone
drives the crown and brim together. The renderer tucks the hair below them.
"""
replace_group('hat3','hat4','hat5','hat7')
select('hat4','head')
# Six curved panels. Their edges are inset lightly along the double seams.
# The crown inclines upward toward the centre of the forehead.
def capSurface(a,u,lift=0):
    c=cos(a);s=sin(a)
    f=max(.0001,cos(.5*pi*u))**.845
    radius=f*(1+.135*sin(pi*u))
    band=3.846+.302*c+.032*cos(2*a)
    height=band+(4.771-band)*sin(.5*pi*u)-.026*sin(pi*u)*cos(6*a)
    panel=(.0035*sin(11*a+2.5*u)-.017*exp(-((sin(3*a)/.126)**2)))*sin(pi*u)
    x=(.815*radius+panel+lift)*s
    z=-.076-.064*u+(.927*radius+panel+lift)*c
    return (x,height+lift*u,z)
lathe('main',[[capSurface(j*T/144,k/28) for j in range(144)] for k in range(29)],cap=False)
for j in range(6):
    a=T*j/6
    for offset in (-.018,.018):
        tube('trim',[capSurface(a+offset/.86,k/28,.009) for k in range(28)],.0052,1)
    b=a+pi/6
    x,y,z=capSurface(b,.471,.003)
    # Recessed stitched ventilation eyelets and a covered button.
    pts=[(x+cos(b)*.018*cos(t),y+.018*sin(t),z-sin(b)*.018*cos(t)) for t in (T*i/16 for i in range(17))]
    edge('trim',pts,.0042)
    orb('shadow',x,y,z,.014,.014,.014,n=10)
orb('main',0,4.771,-.131,.069,.026,.069,n=26,q=.854)
for v in (.009,.037):
    edge('shadow' if v<.01 else 'trim',[capSurface(T*k/144,v,.004) for k in range(145)],.007 if v<.01 else .0036)
# Reinforced, curved visor with a narrow edge, top-stitching, and dark underside.
# Build the bill in strips from the inner band to the outer lip.
def peak(u,v,h=0):
    x=(.738+.055*sin(pi*v)-.052*v)*u
    # Seat the inner edge on the actual curved crown. A flat rectangular
    # tab under the brim would project through the hair in rear profile.
    c=sqrt(1.-(.738*u/.815)**2)
    band=3.846+.302*c+.032*(2*c*c-1.)
    y=(band+.038)*(1-v)+(4.027-.204*u*u)*v+.028*v*(1-v)+h
    z=(-.076+.927*c-.012)*(1-v)+(1.414-.618*u*u-.094*abs(u)**7)*v
    return x,y,z
def openSurface(m,rows,flip=False):
    pts=[];fc=[];n=len(rows[0])
    for j,row in enumerate(rows):
        for i,v in enumerate(row):
            pts.append(v)
            a=T*i/(n-1)
            weave[(part,bone,m)].extend((round(127*sin(a)),round(127*cos(a)),round(126*j/(len(rows)-1)),126))
            if i and j:
                k=j*n+i
                face=(k-n-1,k-1,k,k-n)
                fc.append(tuple(reversed(face)) if flip else face)
    geo(m,pts,fc)
for m,h in [('main',0),('shadow',-.032)]:
    openSurface(m,[[peak(i/36-1,k/24,h) for i in range(73)] for k in range(25)],h<0)
for side in (-1,1):
    openSurface('main',[[peak(side,k/32,-.032*i) for k in range(33)] for i in (0,1)],side==1)
openSurface('main',[[peak(i/36-1,1,-.032*k) for i in range(73)] for k in (0,1)])
tube('main',[peak(i/36-1,1,-.012) for i in range(73)],.016,1)
for j in range(5):
    tube('trim',[peak(i/36-1,.941-.065*j,.003) for i in range(73)],.0028,1)
# Small fabric adjustment strap sits low on the back of the cap.
tube('shadow',[capSurface(pi+k*.014,.047,.012) for k in range(-22,23)],.023,1)
for h in [0,.042]:
    tube('trim',[(x,y+h-.024,z) for x,y,z in [capSurface(pi+k*.014,.044,.033) for k in range(-22,23)]],.003,1)
xx,yy,zz=capSurface(pi+.186,.044,.036)
edge('silver',[(xx+a,yy+b,zz) for a,b in [(-.043,-.036),(.043,-.036),(.043,.036),(-.043,.036),(-.043,-.036)]],.006)

select('hat3','head')
# Rib-knit dome. The turned-up brim should hug the sides lower than the front.
def knit(x,y,z,a):
    r=.0055*sin(76*a)+.0022*cos(152*a)
    return (x+sin(a)*r+.04*clamp(y-4.25),y+(.187*cos(a)+.044*cos(2*a))*clamp((4.93-y)*1.15),z+cos(a)*r)
loft('main',[(3.938,.771,.892,0,-.05),(4.121,.795,.922,0,-.062),(4.322,.781,.892,0,-.079),(4.536,.693,.794,0,-.098),(4.751,.504,.591,0,-.148),(4.859,.258,.353,0,-.175),(4.895,.028,.056,0,-.184)],152,5,mod=knit,cap='top')
loft('rib',[(3.825,.773,.898,0,-.04),(3.849,.827,.944,0,-.039),(3.903,.84,.951,0,-.04),(4.121,.84,.949,0,-.045),(4.158,.821,.944,0,-.049),(4.172,.806,.924,0,-.048)],228,4,mod=knit,cap='top')
for j in range(76):
    a=T*j/76
    tube('trim',[knit(r*sin(a),y,z*cos(a)-.04,a) for y,r,z in [(3.831,.804,.927),(3.864,.841,.949),(3.947,.846,.958),(4.117,.845,.955),(4.151,.829,.954)]],.006,2)

# Front-side velvet bow, pinned into the same temple as the 2D ribbon.
select('hat5','head')
def pinned(p):
    x,y,z=p
    return (.497+.858*x+.352*y+.244*z,4.321-.347*x+.935*y,.571-.448*x-.311*y+.90*z)
def velvet(pts):
    cord('main',[(*pinned((x,y,z)),r,h) for x,y,z,r,h in pts],k=5,n=21)
for s in S:
    velvet([(.024*s,0,0,.042,.044),(.162*s,.045,.043,.101,.08),(.282*s,.062,.044,.117,.066),(.331*s,.046,.074,.071,.029),(.253*s,.026,.131,.073,.038),(.117*s,.009,.097,.036,.033),(.022*s,.002,.064,.023,.022)])
    velvet([(.011*s,-.012,.02,.037,.022),(.105*s,-.112,.051,.064,.031),(.151*s,-.232,.059,.071,.024),(.191*s,-.334+.043*s,.021,.098,.018),(.212*s,-.344+.049*s,.023,.089,.009)])
orb('main',*pinned((0.,0.,.076)),.085,.093,.071,(.0,.32,-.36),n=26,q=.827)

select('hat7','head')
# The chrome band follows the natural parting, with tips behind the ears.
def arc(a,d=0,z=0):
    return ((.834+d)*sin(a),3.718+(1.082+d)*cos(a),.004+.268*cos(a)+z)
cord('main',[(*arc(a),.028,.041) for a in (1.623*(i/28-1) for i in range(57))],k=2,n=16)
for j in S:
    tube('silver',[arc(a,.02,j*.022) for a in (1.621*(i/28-1) for i in range(57))],.011,2)


# Shoulder-length build perm. The part continues over the temple into a
# face-framing layer. Separate back and front panels fall around the collar.
replace_group('hair8')
select('hair8','head')
crown(8)
def section(points,s,idx):
    strand(points,s)
    if idx%2==0:
        fine=[(x+.012*cos(.7*j+idx),y-.007,z+.91*h,.084*r,.072*h) for j,(x,y,z,r,h) in enumerate(points)]
        strand(fine,s,'glint',True)
for j in range(20):
    t=(j-9.5)/9.5
    sx=sin(1.62*t);cz=cos(1.62*t)
    v=.029*sin(1.24+2.47*j)
    h=.035*cos(1.91*j)+.082*abs(t)
    points=[(.22*sx,4.65,-.24*cz-.09,.052,.032),
            (.58*sx,4.409,-.61*cz-.097,.158,.118),
            (.725*sx,4.08,-.76*cz-.088,.16,.131),
            (.749*sx,3.742,-.762*cz-.076,.165,.106),
            ((.786+v)*sx,3.468+v,-.688*cz-.074,.153,.123),
            ((.69+v)*sx,3.194+v,-.625*cz-.101,.186,.124),
            ((.644+v)*sx,3.02,-.554*cz-.182+v,.165,.116),
            ((.717+v)*sx,2.836+h*.39,-.42*cz-.268+v,.149,.098),
            ((.727+v)*sx,2.719+h*.56,-.351*cz-.29+v,.134,.083),
            ((.664+v)*sx,2.597+h*.72,-.362*cz-.235+v,.103,.063),
            ((.556+v)*sx,2.524+h,-.312*cz-.213+v,.072,.041),
            ((.426+v)*sx,2.482+h,-.302*cz-.157+v,.009,.006)]
    strand(points)
    if j%2==0:strand([(x+.021,y,z-h*.97,r*.059,h*.078) for x,y,z,r,h in points],1,'glint',True)
# Each side is a smooth, slightly fluted mass. Section frames stay horizontal
# near the collar so the final C-curve narrows naturally into the tip.
for s in S:
    sweep=[(.08+.073*s,4.594,.335,.041,.055),
        (.255+.068*s,4.528,.414,.164,.191),
        (.463+.049*s,4.327,.408,.179,.203),
        (.636+.025*s,4.108,.322,.166,.287),
        (.698+.015*s,3.932,.261,.147,.313),
        (.718+.021*s,3.745+.041*s,.227,.156,.309),
        (.742+.021*s,3.541+.076*s,.191,.165,.274),
        (.663+.013*s,3.341+.06*s,.187,.183,.231),
        (.558+.018*s,3.131+.046*s,.252,.176,.19),
        (.567+.018*s,2.984+.026*s,.319,.186,.15),
        (.671+.02*s,2.863+.025*s,.388,.201,.122),
        (.704-.016*s,2.799+.018*s,.439,.187,.104),
        (.647-.023*s,2.732+.014*s,.46,.153,.088),
        (.54-.027*s,2.675+.006*s,.481,.117,.068),
        (.424-.038*s,2.648-.009*s,.486,.074,.052),
        (.311-.041*s,2.65-.012*s,.49,.033,.029),
        (.236-.043*s,2.661-.014*s,.492,.002,.002)]
    def curlPoint(q,a,depth=1.):
        x,y,z,r,h=q
        l=clamp((3.074-y)/.396)
        turn=a+.286*sin(y*4.31+.46*s)
        ridges=depth*(1.+.039*sin(11*turn)+.022*sin(23*turn-.72*y)+.017*cos(15*turn+1.05*y))
        return (s*(x+r*ridges*sin(a)*(1.-.35*l)),y-.32*r*l*sin(a),z+h*ridges*cos(a))
    lathe('hair',[[curlPoint(q,T*i/54) for i in range(54)] for q in smooth(sweep,6)],flip=s==1)
    # Fine diverging pieces break up the matte silhouette without a picket
    # of separate pointed cones at the collar.
    for j in range(18):
        u=j/17
        a=-1.436+2.994*u
        v=sin(j*2.73+1.67*s)
        pieces=[]
        for n,q in enumerate(sweep):
            t=n/16
            x,y,z=curlPoint(q,a+.17*sin(6.*t+3.*u),1.01+.043*v)
            f=clamp((t-.53)/.47)
            x+=s*(.028*sin(16*t+4*u)*f+(.017+.09*v)*f*f)
            z+=.018*cos(13*t+u*9)*f
            y+=.032*sin(7*u+3.6*s)*f+.026*v*f*f
            w=(.009+.007*(.5+.5*v))*(1.-f**3.3)+.0007
            pieces.append((x,y,z,w,w*.61))
        cord('hair' if j%3 else 'glint',pieces,k=3,n=7)
    for j in range(7):
        u=j/6
        a=.111*s
        # Side part and curtain that sweep away from the eyes.
        p=[(.037+a,4.543+.092*u,.428-.117*u,.014,.015),
           (.11+a+.108*u,4.472+.081*u,.593-.117*u,.051,.037),
           (.237+a+.102*u,4.308+.084*u,.693-.094*u,.067,.033),
           (.394+a*.57+.079*u,4.096+.109*u,.603-.093*u,.064,.044),
           (.482+a*.33+.104*u,3.918+.092*u+.08*s,.529-.075*u,.067,.052),
           (.573+.103*u,3.762+.112*u+.094*s,.466-.064*u,.053,.035),
           (.667+.058*u,3.681+.123*u+.063*s,.358-.051*u,.032,.025),
           (.709+.048*u,3.602+.11*u+.041*s,.242-.04*u,.004,.004)]
        section(p,s,j)

