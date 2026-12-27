import bpy,bmesh,numpy as np,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D=np.load('body.npz');V=D['v'];F=D['f']
V=V-[(V[:,0].min()+V[:,0].max())/2,0,V[:,2].min()];V/=V[:,2].max()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
T0=1-V[:,2];x,y,z=V.T.copy();ax=np.abs(x);sg=np.sign(x)
# arm membership in the original pose
xb=np.interp(T0,[.17,.20,.265,.30,.325,.35,.375,.40,.425,.45,.475,.5,.55],[.098,.094,.0905,.0906,.092,.094,.1,.111,.125,.1375,.148,.154,.174])
wid=np.interp(T0,[.18,.25,.30,.36],[.034,.026,.006,.004]);W=ss(xb-wid,xb+wid,ax)*(T0<.62)*(T0>.155)
# heights: photo landmarks measured from the top
t=np.interp(T0,[0,.066,.083,.092,.109,.133,.165,.36,.537,.70,.93,1],[.010,.080,.099,.107,.1212,.141,.172,.352,.500,.688,.925,.985])
Z=1-t
s=np.interp(t,[0,.13,.155,.19,.3,.36,.50,.6,1],[.865,.865,.84,.80,.80,.84,.815,.82,.86])
X=x*s;Y=y*np.interp(t,[0,.14,.2,1],[.93,.9,.86,.86])
# arms hang as in the photo
def rot(px,pz,cx,cz,a):
    c,q=np.cos(a),np.sin(a);dx,dz=px-cx,pz-cz;return cx+c*dx-q*dz,cz+q*dx+c*dz
P=np.abs(X);el=ss(.60,.68,1-t);el=1-el
P2,Z2=rot(P,Z,.120,.641,-math.radians(8.5)*el*W);P2,Z2=rot(P2,Z2,.090,.80,-math.radians(6.5)*W)
X=np.where(ax>0,sg*P2,X);Z=Z2;Y=Y-W*(.004+.010*el)
B=np.stack([X,Y,Z],1)
def mesh(name,v,f,uv=None,mat=None):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(p) for p in v],[],[tuple(q) for q in f]);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    for p in m.polygons:p.use_smooth=True
    if mat:m.materials.append(mat)
    return o
faces=[[i for i in q if i>=0] for q in F]
def subset(sel,v,levels):
    """Copy part of the body and refine it."""
    ids=np.flatnonzero(sel);r=-np.ones(len(v),int);r[ids]=np.arange(len(ids));fs=[[r[i] for i in q] for q in faces if all(sel[i] for i in q)]
    o=mesh('tmp',v[ids],fs);m=o.modifiers.new('s','SUBSURF');m.levels=levels
    a=o.data.attributes.new('w','FLOAT','POINT');a.data.foreach_set('value',W[ids])
    g=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    p=np.empty(len(g.vertices)*3);g.vertices.foreach_get('co',p);w=np.empty(len(g.vertices));g.attributes['w'].data.foreach_get('value',w)
    f=[list(q.vertices) for q in g.polygons];bpy.data.objects.remove(o)
    p=p.reshape(-1,3);u=sorted({i for q in f for i in q});r=-np.ones(len(p),int);r[u]=np.arange(len(u))
    return p[u],[[r[i] for i in q] for q in f],w[u]
def nb(f,n):
    e=np.array(sorted({(min(a,b),max(a,b)) for q in f for a,b in zip(q,q[1:]+q[:1])}));from collections import Counter
    c=Counter((min(a,b),max(a,b)) for q in f for a,b in zip(q,q[1:]+q[:1]));bd=np.zeros(n,bool)
    for k,v in c.items():
        if v==1:bd[list(k)]=1
    return e,bd
def lap(p,e,bd,k,it):
    be=e[bd[e[:,0]]&bd[e[:,1]]]
    for _ in range(it):
        s=np.zeros_like(p);n=np.zeros(len(p))
        ie=e[~(bd[e[:,0]]&bd[e[:,1]])]
        for a,b in((0,1),(1,0)):
            m=~bd[ie[:,a]];np.add.at(s,ie[m,a],p[ie[m,b]]);np.add.at(n,ie[m,a],1);np.add.at(s,be[:,a],p[be[:,b]]);np.add.at(n,be[:,a],1)
        p=p+k*(s/np.maximum(n,1)[:,None]-p)*(n>0)[:,None]
    return p
tree=BVHTree.FromPolygons([tuple(p) for p in B],faces)
def outside(p,ease):
    q=p.copy()
    for i,c in enumerate(p):
        h,n,_,_=tree.find_nearest(Vector(c))
        d=(Vector(c)-h).dot(n)
        if d<ease[i]:q[i]=np.array(c)+np.array(n)*(ease[i]-d)
    return q
px=lambda v:(np.asarray(v,float)-363)/1224;pz=lambda v:(1238-np.asarray(v,float))/1224
def curve(ys,xs):
    o=np.argsort(pz(ys));a,b=pz(ys)[o],px(xs)[o];return lambda zz:np.interp(zz,a,b)
def extents(p,zz,mask,n=90):
    lo,hi=p[mask,2].min(),p[mask,2].max();c=np.linspace(lo,hi,n);h=(hi-lo)/n*1.6;L=[];R=[]
    for k in c:
        m=mask&(np.abs(p[:,2]-k)<h);L.append(p[m,0].min() if m.any() else np.nan);R.append(p[m,0].max() if m.any() else np.nan)
    L,R=np.array(L),np.array(R);g=~np.isnan(L);from numpy import convolve
    def sm(a):
        a=np.interp(c,c[g],a[g]);a=np.pad(a,3,'edge');return convolve(a,np.ones(7)/7,'valid')
    return np.interp(zz,c,sm(L)),np.interp(zz,c,sm(R))
def fit(p,mask,l,r):
    a,b=extents(p,p[:,2],mask);k=(p[:,0]-a)/np.maximum(b-a,1e-4);return l(p[:,2])+k*(r(p[:,2])-l(p[:,2]))
# ---------------------------------------------------------------- jacket
sel=(B[:,2]>.55)&(B[:,2]<.853)&(W<.5)|(W>=.5)&(B[:,2]>.455)
BJ=B.copy();BJ[:,2]-=.035*(W>.5)*(1-ss(.50,.62,B[:,2]))
sel=sel&((W<.5)|(BJ[:,2]>.475));jp,jf,jw=subset(sel,BJ,1);print('jacket',len(jp))
e,bd=nb(jf,len(jp))
ease=np.interp(jp[:,2],[.5,.57,.70,.80,.84],[.010,.012,.008,.006,.003])
jp=outside(jp,ease)
for k in range(7):jp=lap(jp,e,bd,.5,12);jp=outside(jp,ease)
jp=lap(jp,e,bd,.5,4)
OL=curve([188,205,225,235,245,260,300,350,400,450,500,550,612,640],[333,318,290,262,250,243,232,220,210,203,197,192,189,189]);OR=curve([188,205,225,235,245,260,300,350,400,450,500,550,612,640],[404,418,446,476,487,494,505,515,522,527,532,537,539,539])
TL=curve([300,330,380,430,480,512,560],[268,275,276,272,268,265,264]);TR=curve([300,330,380,430,480,512,560],[462,456,453,457,462,466,467])
IL=curve([300,340,380,430,480,530,565,612,640],[270,275,274,270,263,256,251,243,243]);IR=curve([300,340,380,430,480,530,565,612,640],[461,456,456,462,469,477,482,488,488])
high=ss(.725,.775,jp[:,2])
whole=fit(jp,np.ones(len(jp),bool),OL,OR);tor=fit(jp,jw<.5,TL,TR)
al=fit(jp,(jw>=.5)&(jp[:,0]<0),OL,IL);ar=fit(jp,(jw>=.5)&(jp[:,0]>0),IR,OR);arm=np.where(jp[:,0]<0,al,ar)
low=tor*(1-jw)+arm*jw;jp[:,0]=low*(1-high)+whole*high
def section(p,m,front,back,n=2.5):
    'Round, hanging cross-section: x is kept, depth follows a smooth profile.'
    a,b=extents(p,p[:,2],m);c=(a+b)/2;k=np.clip(np.abs(p[:,0]-c)/np.maximum((b-a)/2,1e-4),0,1)
    f,g=front(p[:,2]),back(p[:,2]);mid=(f+g)/2;d=(1-k**n)**(1/n);up=p[:,1]>mid
    return np.where(up,mid+(g-mid)*d,mid+(f-mid)*d)
prof=lambda *q:(lambda z:np.interp(z,q[0],q[1]))
ty=section(jp,jw<.5,prof([.55,.60,.66,.71,.74,.79],[-.088,-.089,-.091,-.091,-.082,-.050]),prof([.55,.60,.66,.72,.77,.80],[.062,.060,.055,.054,.052,.044]))
ay=jp[:,1].copy()
for side in(-1,1):
    m=(jw>=.5)&(jp[:,0]*side>0);lo,hi=extents(np.c_[jp[:,1],jp[:,0],jp[:,2]],jp[:,2],m)
    zs=np.array([.58,.62,.66,.70]);o=np.argsort(jp[m,2]);L=np.interp(zs,jp[m,2][o],lo[m][o]);H=np.interp(zs,jp[m,2][o],hi[m][o]);c=np.polyfit(zs,(L+H)/2,1);print('arm',side,L,H)
    cy=lambda z,c=c:np.polyval(c,z);hd=lambda z:np.interp(z,[.45,.51,.60,.70],[.029,.029,.032,.037])
    ay=np.where(m,section(jp,m,lambda z:cy(z)-hd(z),lambda z:cy(z)+hd(z),2.2),ay)
kt=1-ss(.72,.79,jp[:,2]);jp[:,1]=np.where(jw<.5,jp[:,1]*(1-kt)+ty*kt,jp[:,1]*(1-(1-ss(.66,.735,jp[:,2])))+ay*(1-ss(.66,.735,jp[:,2])))
jp=lap(jp,e,bd,.4,5)
np.savez('jacket.npz',p=jp,w=jw)
# ---------------------------------------------------------------- trousers
sel=(B[:,2]<.625)&(B[:,2]>.05)&(W<.5)
BT_=B.copy();BT_[:,2]-=.070*(1-ss(.08,.32,B[:,2]));sel=sel&(BT_[:,2]>.018);tp,tf,_=subset(sel,BT_,1);print('trousers',len(tp));e2,b2=nb(tf,len(tp))
ez=np.interp(tp[:,2],[.05,.3,.46,.60,.63],[.010,.008,.006,.004,.002]);tp=outside(tp,ez)
for k in range(5):tp=lap(tp,e2,b2,.5,10);tp=outside(tp,ez)
tp=lap(tp,e2,b2,.5,3)
import json
RW=np.array(json.load(open('photo.json'))['rows']);Y_=np.r_[RW[:,0],1215];cc_=lambda c:np.r_[RW[:,c],RW[-1,c]]
TOL,TOR=curve(Y_,cc_(1)),curve(Y_,cc_(2));lo_=RW[:,0]>650
Y2=np.r_[600,650,RW[lo_,0],1215];TIL=curve(Y2,np.r_[363,362.6,np.minimum(RW[lo_,3],362.2),361]);TIR=curve(Y2,np.r_[364,364.4,np.maximum(RW[lo_,4],364.8),366])
l=fit(tp,(tp[:,0]<0),TOL,TIL);r=fit(tp,(tp[:,0]>=0),TIR,TOR);leg=np.where(tp[:,0]<0,l,r);hip=fit(tp,np.ones(len(tp),bool),TOL,TOR)
h=ss(.480,.515,tp[:,2]);tp[:,0]=leg*(1-h)+hip*h
for side in(-1,1):
    m=tp[:,0]*side>0;q=section(tp,m,prof([.05,.30,.45,.5],[-.054,-.060,-.068,-.072]),prof([.05,.20,.30,.45,.5],[.070,.066,.063,.060,.062]),2.3)
    kk=1-ss(.40,.49,tp[:,2]);tp[:,1]=np.where(m,tp[:,1]*(1-kk)+q*kk,tp[:,1])
tp=lap(tp,e2,b2,.4,4)
# crease line front and back
for side,xs in((-1,([.03,.07,.2,.35,.5,.58],[-.0545,-.0545,-.0545,-.053,-.053,-.053])),(1,([.03,.07,.2,.35,.5,.58],[.058,.058,.057,.055,.054,.053]))):
    g=np.exp(-((tp[:,0]-np.interp(tp[:,2],*xs))/.0055)**2)*(1-ss(.50,.57,tp[:,2]));sy=np.sign(tp[:,1]-np.interp(tp[:,2],[.05,.3,.5],[.02,.01,0]));tp[:,1]+=.0035*g*sy*(np.abs(tp[:,1])>.012)
q_=lap(tp,e2,b2,.5,45);k_=(1-ss(.13,.26,tp[:,2]))[:,None];q_[:,2]=tp[:,2];tp=tp*(1-k_)+q_*k_
np.savez('stage.npz',B=B,W=W,jp=jp,jw=jw,tp=tp,jf=np.array([q if len(q)==4 else q+[-1] for q in jf]),tf=np.array([q if len(q)==4 else q+[-1] for q in tf]))
