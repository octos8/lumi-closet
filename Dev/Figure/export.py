# Figure step 3: details, a lighter mesh and joint weights for the game.
# Run after make.py and drape.py: blender -b --python export.py
import bpy,numpy as np,math,json,struct
exec(open('make.py',encoding='utf8').read().split('# ---------------------------------------------------------------- jacket')[0])
G=np.load('stage.npz');HT=np.load('height.npy');K=1.65
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
def refine(p,f,levels,*attr):
    o=mesh('tmp',p,f);m=o.modifiers.new('s','SUBSURF');m.levels=levels
    for i,a in enumerate(attr):o.data.attributes.new('a%d'%i,'FLOAT','POINT').data.foreach_set('value',np.asarray(a,float))
    g=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;n=len(g.vertices);q=np.empty(n*3);g.vertices.foreach_get('co',q);out=[]
    for i in range(len(attr)):
        w=np.empty(n);g.attributes['a%d'%i].data.foreach_get('value',w);out.append(w)
    f=[list(x.vertices) for x in g.polygons];bpy.data.objects.remove(o);return q.reshape(-1,3),f,out
def normals(p,f):
    F4=np.array([(q+[q[-1]])[:4] for q in f]);n=np.cross(p[F4[:,2]]-p[F4[:,0]],p[F4[:,3]]-p[F4[:,1]]);N=np.zeros_like(p)
    for k in range(4):np.add.at(N,F4[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def prune(f,drop,*arrs):
    f=[q for q in f if not all(drop[i] for i in q)];n=len(drop);u=np.unique(np.concatenate([np.array(q) for q in f]));r=-np.ones(n,int);r[u]=np.arange(len(u))
    return [[int(r[i]) for i in q] for q in f],[a[u] for a in arrs]
def inside(P,x,y):
    P=np.asarray(P,float);c=np.zeros(len(x),bool)
    for (a,b),(d,e_) in zip(P,np.roll(P,-1,0)):
        m=(b>y)!=(e_>y);c^=m&(x<(d-a)*(y-b)/((e_-b) or 1e-9)+a)
    return c
def nearest(P,x,y,open_=False):
    P=np.asarray(P,float);best=np.full(len(x),1e9);X_=x.copy();Y_=y.copy()
    for (a,b),(d,e_) in list(zip(P,np.roll(P,-1,0)))[:-1 if open_ else None]:
        t_=np.clip(((x-a)*(d-a)+(y-b)*(e_-b))/((d-a)**2+(e_-b)**2),0,1);u,v=a+t_*(d-a),b+t_*(e_-b);h=(x-u)**2+(y-v)**2;m=h<best;best[m]=h[m];X_[m]=u[m];Y_[m]=v[m]
    return X_,Y_
U=lambda p:p[:,0]*1224+363
VV=lambda p:1238-p[:,2]*1224
def samp(H,x,y):
    x=np.clip(x*2,0,2506);y=np.clip(y*2,0,2506);i,j=x.astype(int),y.astype(int);a,b=x-i,y-j
    return (H[j,i]*(1-a)+H[j,i+1]*a)*(1-b)+(H[j+1,i]*(1-a)+H[j+1,i+1]*a)*b
nt={}
def material(name,img,plain,rough=.85,edge=(.18,.5),weave=0,scale=900,spec=.25,sheen=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=spec
    lin=tuple(((c/255+.055)/1.055)**2.4 for c in plain)+(1,)
    a=N.new('ShaderNodeAttribute');a.attribute_name='front';mix=N.new('ShaderNodeMix');mix.data_type='RGBA';L.new(a.outputs['Fac'],mix.inputs[0]);mix.inputs[6].default_value=lin
    if img:
        im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(__import__('os').getcwd()+'/'+img);im.interpolation='Cubic';L.new(im.outputs[0],mix.inputs[7])
    else:mix.inputs[7].default_value=lin
    L.new(mix.outputs[2],b.inputs['Base Color'])
    if weave:
        no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=weave;bu.inputs['Distance'].default_value=.001;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
    return m
def put(name,p,f,uvp,mat,front=None,solid=0,levels=0,cuts=(),part=None):
    n=normals(p,f)
    if front is None:front=ss(.28,.62,-n[:,1])
    o=mesh(name,p*K,f,mat=mat);m=o.data;m.attributes.new('front','FLOAT','POINT').data.foreach_set('value',front.astype(float))
    idx=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',idx);uv=np.c_[U(uvp)/1254,1-VV(uvp)/1254][idx];m.uv_layers.new(name='UVMap').data.foreach_set('uv',uv.ravel())
    if cuts:
        m.attributes.new('part','FLOAT','POINT').data.foreach_set('value',part.astype(float));bm=bmesh.new();bm.from_mesh(m);lay=bm.verts.layers.float['part']
        for k,(z_,arm_) in enumerate(cuts):
            fs=[q for q in bm.faces if (sum(v_[lay] for v_ in q.verts)/len(q.verts)>=.5)==arm_];g_=set(fs)
            for q in fs:g_.update(q.edges);g_.update(q.verts)
            bmesh.ops.bisect_plane(bm,geom=list(g_),plane_co=(0,0,z_*K),plane_no=(0,0,1),clear_inner=True)
        bm.to_mesh(m);bm.free()
        for q in m.polygons:q.use_smooth=True
    if solid:q=o.modifiers.new('t','SOLIDIFY');q.thickness=solid*K;q.offset=-1
    if levels:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=levels
    return o
clean=lambda A:[[int(i) for i in q if i>=0] for q in A]
# ------------------------------------------------ jacket
jf=clean(G['jf']);p0=G['jp'];w=G['jw'];e,bd=nb(jf,len(p0));dv=np.load('drape_j.npy')-p0;dv=lap(dv,e,bd*0>1,.5,7)
zz=p0[:,2];hold=ss(.505,.56,zz)*np.where(w<.5,ss(.60,.66,zz),1)*(1-ss(.73,.79,zz));front=(p0[:,1]<-.02)&(w<.5);dv*=(np.where(front,.12,.62)*hold)[:,None]
pit=(ss(.045,.066,np.abs(p0[:,0]))*(1-ss(.092,.105,np.abs(p0[:,0])))*ss(.655,.69,p0[:,2])*(1-ss(.745,.775,p0[:,2])))[:,None];q_=p0+dv;q_=q_*(1-pit)+lap(q_,e,bd,.5,30)*pit
p,f,(w,)=refine(p0,jf,2,w);d1,_,_=refine(q_,jf,2);uvp=p.copy();p=d1
n=normals(p,f);u,v=U(uvp),VV(uvp);ff=ss(.02,.30,-n[:,1]);bk=ss(.05,.55,n[:,1])
h=samp(HT,u,v)*ff
# collar runs round the back of the neck, yoke lies across the shoulders
back=1-ff;zb=p[:,2];h+=bk*(w<.6)*(1-ss(.050,.068,np.abs(p[:,0])))*(.0075*ss(.806,.811,zb)*(1-.35*ss(.838,.852,zb)))
h+=bk*(1-ss(.25,.45,w))*.0022*ss(.742,.7445,zb+.35*(p[:,0]**2))
h+=back*(w>.6)*.0018*ss(.536,.538,zb)*(1-ss(.5525,.5545,zb))
h-=(n[:,1]>.2)*(w<.45)*.0012*np.exp(-(p[:,0]/.0014)**2)*(zb<.742)
h-=.0008*np.exp(-((zb-.612)/.0011)**2)*(w<.5)*back
p=p+n*h[:,None]
neck=[(330,150),(336,196),(345,229),(352,240),(366,262),(381,243),(393,223),(401,192),(408,150)]
x_,y_=U(uvp),VV(uvp);hole=inside(neck,x_,y_)&(n[:,1]<.1)
below=np.where(w<.5,uvp[:,2]<pz(512),uvp[:,2]<pz(614));top=uvp[:,2]>.851
nx,ny=nearest(neck[1:-1],x_,y_,True);p[hole,0]=((nx-363)/1224)[hole];p[hole,2]+=((1238-ny)/1224-uvp[:,2])[hole]
f,(p,uvp,ww)=prune(f,hole|(uvp[:,2]<np.where(w<.5,pz(530),pz(640)))|top,p,uvp,w)
JM=None
JO=put('Jacket',p,f,uvp,JM,cuts=((pz(512),False),(.547,True)),part=ww)
from mathutils.bvhtree import BVHTree as BT
jt=BT.FromPolygons([tuple(q) for q in p],f)
for bx,by in((325,368),(404,367),(325,437),(405,437)):
    X0,Z0=(bx-363)/1224,(1238-by)/1224;hit=jt.ray_cast(Vector((X0,-.3,Z0)),Vector((0,1,0)))[0]
    R=[(0,.0030),(.45,.0030),(.62,.0024),(.70,.0036),(.88,.0038),(1,.0024),(1,-.001)];q=[];fc=[];M=36
    for r_,h_ in R:
        for a in range(M):q.append((X0+r_*.0082*math.cos(a*2*math.pi/M),hit.y-h_,Z0+r_*.0082*math.sin(a*2*math.pi/M)))
    for i in range(len(R)-1):
        for a in range(M):fc.append([i*M+a,i*M+(a+1)%M,(i+1)*M+(a+1)%M,(i+1)*M+a][::-1])
    q=np.array(q);BU=globals().setdefault('BU',[]);BU.append((q,fc))

PH=json.load(open('photo.json'));S=4.57;parts=[]
def attrs(o):
    m=o.data;n=len(m.vertices);p=np.empty(n*3);m.vertices.foreach_get('co',p);f=[list(q.vertices) for q in m.polygons];return p.reshape(-1,3)/K,f
def add(name,p,f,n,uv,front,w):parts.append(dict(name=name,p=p,f=f,n=n,uv=uv,front=front,w=w))
def juv(a):x0,y0,x1,y1=PH['jacket'];return np.c_[(U(a)-x0)/(x1-x0)*560,(VV(a)-y0)/(y1-y0)*658]
# jacket: carry the smooth normals of the fine mesh over to a lighter one
p,f=attrs(JO);n=normals(p,f);m=JO.data;at={k:np.empty(len(p)) for k in('front','part')}
for k in at:m.attributes[k].data.foreach_get('value',at[k])
uvl=np.empty(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',uvl);vi=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',vi);uv=np.zeros((len(p),2));uv[vi]=uvl.reshape(-1,2);src=np.c_[(uv[:,0]*1254-363)/1224,uv[:,0]*0,(1238-(1-uv[:,1])*1254)/1224]
from mathutils.kdtree import KDTree
kd=KDTree(len(p))
for i,q in enumerate(p):kd.insert(q,i)
kd.balance();mo=JO.modifiers.new('d','DECIMATE');mo.ratio=.27;mo.use_collapse_triangulate=True
g=JO.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;q=np.empty(len(g.vertices)*3);g.vertices.foreach_get('co',q);q=q.reshape(-1,3)/K;gf=[list(t.vertices) for t in g.polygons]
near=np.array([[k_[1] for k_ in kd.find_n(Vector(v_),3)] for v_ in q]);dd=np.linalg.norm(p[near]-q[:,None],axis=2)+1e-6;wt=1/dd;wt/=wt.sum(1)[:,None];mixv=lambda a:(a[near]*wt[...,None]).sum(1) if a.ndim>1 else (a[near]*wt).sum(1)
nn=mixv(n);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;JP,JW=q,mixv(at['part']);add('jacket',q,gf,nn,juv(mixv(src)),mixv(at['front']),mixv(at['part']));print('jacket',len(p),'->',len(q))
for q,fc in BU:add('jacket',q,fc,normals(q,fc),juv(q),np.ones(len(q)),np.zeros(len(q)))
# slacks: one lofted tube a leg. Above the crotch each tube is half of the hip.
R_=np.array(PH['rows']);k=PH['k'];col=lambda c:(lambda z:np.interp(1238-z*1224,R_[:,0],R_[:,c]))
from numpy import interp
lo=[];zb=np.linspace(.44,.63,20)
for z0 in zb:
    m_=(np.abs(B[:,2]-z0)<.012)&(W<.5);lo.append((B[m_,1].min()-.006,B[m_,1].max()+.006))
lo=np.array(lo);HEM=pz(1190);zc=pz(662);NZ,NK=112,96;zs=np.r_[np.linspace(.628,.60,4)[:-1],np.linspace(.60,HEM,NZ-3)]
def sect(z0):
    return interp(z0,[.05,.30,.40,.46,.52,.56,.60,.63],[-.058,-.061,-.063,-.064,-.067,-.071,-.077,-.079]),interp(z0,[.05,.20,.34,.44,.50,.54,.57,.60,.63],[.066,.062,.0585,.0580,.0600,.0625,.0610,.0510,.040])
# side seam: the photographed outline, never inside the hip and without a waver
def outer(sx):
    v_=[]
    for z0 in zs:
        zz=min(z0,.598);o_=abs((col(1 if sx<0 else 2)(zz)-363)/1224)
        b_=np.abs(B[(np.abs(B[:,2]-z0)<.012)&(W<.5)][:,0]).max()+.004 if z0>.49 else 0
        v_.append(max(o_,b_))
    v_=np.array(v_);v_=np.maximum.accumulate(v_);k_=np.exp(-(np.arange(-14,15)/5.)**2);k_/=k_.sum();return np.convolve(np.pad(v_,14,mode='reflect',reflect_type='odd'),k_,'valid')
for sx in(-1,1):
    P=[];UVs=[];side_=outer(sx)
    for iz,z0 in enumerate(zs):
        zz=min(z0,.598);out=(col(1 if sx<0 else 2)(zz)-363)/1224;inn=(min(col(3)(zz),362.3)-363 if sx<0 else max(col(4)(zz),364.2)-363.6)/1224
        out=sx*side_[iz]
        a,b=sect(z0);a*=1-.10*ss(.590,.604,z0);b*=1-.06*ss(.590,.604,z0);mid=(a+b)/2;d=ss(zc-.065,zc+.030,z0)
        for j in range(NK+1):
            th=j/NK*2*math.pi # 0 front, a quarter turn outside
            sn,cs=math.sin(th),math.cos(th);pw=lambda v_,e_:np.sign(v_)*abs(v_)**e_
            cx,hx=(out+inn)/2,(out-inn)/2;tx,ty=cx+hx*pw(sn,.86),mid-(mid-a if cs>0 else b-mid)*pw(cs,.86)
            if sn>=0:hxp,hyp=out*pw(sn,.86),mid-(mid-a if cs>0 else b-mid)*pw(cs,.86)
            else:hxp,hyp=sx*.0006,ty
            x0,y0=tx*(1-d)+hxp*d,ty*(1-d)+hyp*d
            # hanging folds, deeper toward the hem and at the side of the knee
            fall=1-ss(.20,.50,z0);am=.0030*fall+.0010;w_=am*(math.sin(5*th+sx*.6+2.2*z0)+.6*math.sin(9*th+1.7*sx-3*z0))*(1-.75*max(cs,0)**2)
            brk=.0022*(1-ss(HEM,.13,z0))*math.sin(95*z0+2*math.sin(th));nx_,ny_=sn*sx,-cs;x0+=nx_*(w_+brk)*(1-d);y0+=ny_*(w_+brk)*(1-.6*d)
            # pressed crease
            x0+=0;y0+=(-.0028 if cs>0 else .0022)*math.exp(-(((x0-cx)/hx if hx else 0)/.07)**2)*(1-ss(.46,.55,z0))
            P.append((x0,y0,z0));UVs.append((x0*1224+363,1238-zz*1224))
    P=np.array(P);UVs=np.array(UVs);fc=[]
    for i in range(len(zs)-1):
        for j in range(NK):
            q=[i*(NK+1)+j,i*(NK+1)+j+1,(i+1)*(NK+1)+j+1,(i+1)*(NK+1)+j];fc.append(q if sx<0 else q[::-1])
    n=normals(P,fc);G_=n.reshape(len(zs),NK+1,3);e_=G_[:,0]+G_[:,-1];G_[:,0]=G_[:,-1]=e_/(np.linalg.norm(e_,axis=1)[:,None]+1e-9);n=G_.reshape(-1,3)
    outw=np.sign((n*(P-np.c_[[0]*0+[1]]) if 0 else n[:,1]*(P[:,1]-.0)).sum());n*=outw if outw else 1;
    if outw<0:fc=[q[::-1] for q in fc]
    x0,y0,x1,y1=PH['slacks'];X_=(UVs[:,0]-363)/k+1021;Y_=(UVs[:,1]-495)/k+12;tuv=np.c_[(X_-x0)/(x1-x0)*424+580,(Y_-y0)/(y1-y0)*920]
    add('slacks',P,fc,n,tuv,ss(.25,.60,-n[:,1]),np.full(len(P),float(sx)))
# neck and hands
sel=(B[:,2]>.79)&(W<.4)&(B[:,2]<.822)&(np.abs(B[:,0])<.045)&(B[:,1]<.0);p,f,_=subset(sel,B,1);add('neck',p,f,normals(p,f),np.zeros((len(p),2)),np.zeros(len(p)),np.zeros(len(p)))
skin_=BT.FromPolygons([tuple(q) for q in B],[t for t in faces if all(W[i]<.4 for i in t)]);zn=np.r_[np.linspace(.812,.842,11),np.linspace(.845,.885,11)];NA=56;P=[]
for z0 in zn:
    yc=-.004-(min(z0,.853)-.83)*.22;e_=ss(.832,.856,z0)
    for a in range(NA):
        c_,s_=math.cos(a*2*math.pi/NA),math.sin(a*2*math.pi/NA);r2=1/math.sqrt((c_/.0300)**2+(s_/.0318)**2);r1=r2
        if e_<1:
            hit=skin_.ray_cast(Vector((0,yc,z0)),Vector((c_,s_,0)));r1=min(hit[3],.070) if hit[0] is not None else r2
        rr=r1*(1-e_)+r2*e_;P.append((c_*rr,yc+s_*rr,z0))
P=np.array(P).reshape(len(zn),NA,3)
for _ in range(3):P[1:-1]=P[1:-1]*.5+(np.roll(P,1,1)+np.roll(P,-1,1))[1:-1]*.125+(P[:-2]+P[2:])*.125
P=P.reshape(-1,3);fc=[[i*NA+a,i*NA+(a+1)%NA,(i+1)*NA+(a+1)%NA,(i+1)*NA+a] for i in range(len(zn)-1) for a in range(NA)];add('neck',P,fc,normals(P,fc),np.zeros((len(P),2)),np.zeros(len(P)),np.zeros(len(P)))
# cuffs: a clean tube that carries on the sleeve, with its strap
CU={}
for sx in(-1,1):
    zc_=np.linspace(.558,.608,11);row=[]
    for z0 in zc_:
        q=JP[(JW>.5)&(JP[:,0]*sx>0)&(np.abs(JP[:,2]-z0)<.004)];x0,x1,y0,y1=q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max();row.append([(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2])
    row=np.array(row);fit_=[np.polyfit(zc_[:7],row[:7,k_],1) for k_ in range(4)];at_z=lambda z0,k_:np.polyval(fit_[k_],z0)
    ring=[(.5670,-.0070),(.5600,-.0040),(.5560,-.0020),(.5545,.0006),(.5538,.0036),(.5525,.0046),(.5440,.0046),(.5365,.0042),(.5352,.0032),(.5345,.0010),(.5300,.0011),(.5200,.0013),(.5120,.0015),(.5100,.0010),(.5096,-.0004),(.5110,-.0020),(.5200,-.0024),(.5330,-.0026)];NA=64;P=[]
    for z0,g_ in ring:
        for a in range(NA):
            c_,s_=math.cos(a*2*math.pi/NA),math.sin(a*2*math.pi/NA);P.append((at_z(z0,0)+(max(at_z(z0,2),.0225)+g_)*c_,at_z(z0,1)+(max(at_z(z0,3),.0235)+g_)*s_,z0))
    P=np.array(P);fc=[[i*NA+a,i*NA+(a+1)%NA,(i+1)*NA+(a+1)%NA,(i+1)*NA+a] for i in range(len(ring)-1) for a in range(NA)];n=normals(P,fc);
    if (n[:NA*6]*(P[:NA*6]-np.array([at_z(.55,0),at_z(.55,1),.55]))).sum()<0:n=-n;fc=[t[::-1] for t in fc]
    inner=np.arange(len(P))>=NA*14;cx_=at_z(P[:,2],0);hx_=np.maximum(at_z(P[:,2],2),.0225)
    # the photo of the cuff is laid inside its own outline
    yy_=1238-P[:,2]*1224;zp=np.clip(P[:,2],.5125,1);qx=cx_+(P[:,0]-cx_)*.88;qu=np.c_[qx,P[:,1],zp]
    add('jacket',P,fc,n,juv(qu),np.where(inner,0,ss(.45,.85,-n[:,1])),np.ones(len(P)));CU[sx]=(at_z(.512,0),at_z(.512,1),max(at_z(.512,2),.0225),max(at_z(.512,3),.0235));CU[sx,'line']=(fit_[0],fit_[1])
for sx in(-1,1):
    m=(W>.6)&(B[:,2]<.535)&(B[:,0]*sx>0);q=B.copy();lo=q[m,2].min();wr=q[m&(q[:,2]>.505)].mean(0);d=q-wr
    fing=1-ss(-.062,-.030,d[:,2]);ax_=np.polyfit(d[m,2],d[m,0],1)[0];ay_=np.polyfit(d[m,2],d[m,1],1)[0]
    d[:,0]-=d[:,2]*ax_;d[:,1]-=d[:,2]*ay_;d[:,1]*=.88-.30*fing;d[:,0]*=.95
    r_=-sx*math.radians(28);dx,dy=d[:,0].copy(),d[:,1].copy();d[:,0]=dx*math.cos(r_)-dy*math.sin(r_);d[:,1]=dx*math.sin(r_)+dy*math.cos(r_)
    d[:,2]*=(wr[2]-pz(705))/(wr[2]-lo);sl=G;aw=(sl['jw']>.5)&(sl['jp'][:,0]*sx>0)&(np.abs(sl['jp'][:,2]-.515)<.012);cc=sl['jp'][aw]
    d[:,0]+=(cc[:,0].min()+cc[:,0].max())/2-sx*d[:,2]*-.10+0*d[:,0];d[:,1]+=(cc[:,1].min()+cc[:,1].max())/2+d[:,2]*.10;d[:,2]+=wr[2];q=d
    p,f,_=subset(m,q,2);f,(p,)=prune(f,p[:,2]>0.528,p);tp_=p[np.abs(p[:,2]-.512)<.004];hw=(tp_[:,:2].max(0)-tp_[:,:2].min(0))/2;m2=p[:,2]>.480
    hc=np.array([[(q_[:,0].min()+q_[:,0].max())/2,(q_[:,1].min()+q_[:,1].max())/2] for z0 in (.484,.492,.50,.508,.516,.524) for q_ in [p[np.abs(p[:,2]-z0)<.004]]]);zz_=np.array([.484,.492,.50,.508,.516,.524])
    ch=np.c_[np.interp(p[:,2],zz_,hc[:,0]),np.interp(p[:,2],zz_,hc[:,1])];cl=np.c_[np.polyval(CU[sx,'line'][0],p[:,2]),np.polyval(CU[sx,'line'][1],p[:,2])];cu=np.array(CU[sx]);t_=ss(.468,.503,p[:,2])[:,None];sc=np.minimum(1,cu[2:]*.70/hw)
    p[:,:2]=(ch*(1-t_)+cl*t_)+(p[:,:2]-ch)*(1-(1-sc)*t_);add('hand',p,f,normals(p,f),np.zeros((len(p),2)),np.zeros(len(p)),np.ones(len(p)))

# soft contact shade from everything that surrounds a point
AP=[];AF=[];o_=0
for q in parts:AP+=[tuple(v_) for v_ in q['p']];AF+=[[i+o_ for i in t] for t in q['f']];o_+=len(q['p'])
AF+=[[i+o_ for i in t] for t in faces if all(B[i,2]>.86 for i in t)];AP+=[tuple(v_) for v_ in B];at_=BT.FromPolygons(AP,AF)
rg=np.random.default_rng(3);D_=rg.normal(size=(14,3));D_/=np.linalg.norm(D_,axis=1)[:,None]
from collections import OrderedDict
G2=OrderedDict()
for q in parts:G2.setdefault(q['name'],[]).append(q)
head=[];blob=b''
for name,L_ in G2.items():
    o_=0;F_=[]
    for q in L_:
        for t in q['f']:
            t=[i+o_ for i in t]
            for a in range(1,len(t)-1):F_.append((t[0],t[a],t[a+1]))
        o_+=len(q['p'])
    cat=lambda k_:np.concatenate([q[k_] for q in L_]);p,n,uv,fr,w=map(cat,('p','n','uv','front','w'));ao=np.empty(len(p))
    for i,(c_,m_) in enumerate(zip(p,n)):
        hit=0
        for d_ in D_:
            d_=d_ if d_@m_>0 else -d_;h_=at_.ray_cast(Vector(c_+m_*.0016),Vector(d_),.055);hit+=0 if h_[0] is None else 1-h_[3]/.055
        ao[i]=1-hit/len(D_)
    E_=np.array(F_)
    for _ in range(3):
        s_=np.zeros(len(p));c_=np.zeros(len(p))
        for a,b in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)):np.add.at(s_,E_[:,a],ao[E_[:,b]]);np.add.at(c_,E_[:,a],1)
        ao=(ao+s_/np.maximum(c_,1))/2
    if o_>65535:raise Exception(name+' is too dense')
    pos=np.round(np.c_[p[:,0],p[:,2],-p[:,1]]*S*6000).astype('<i2');nor=np.clip(np.round(np.c_[n[:,0],n[:,2],-n[:,1]]*127),-127,127).astype('i1')
    uq=np.clip(np.round(uv/1024*65535),0,65535).astype('<u2');b8=lambda a:np.clip(np.round(a*255),0,255).astype('u1');we=b8(w*.5+.5)
    body=pos.tobytes()+uq.tobytes()+np.array(F_,'<u2').tobytes()+nor.tobytes()+np.c_[b8(fr),we,b8(ao)].tobytes();body+=b'\0'*(-len(body)%4);head.append([name,o_,len(F_)*3,len(body)]);blob+=body;print(name,o_,len(F_))
hj=json.dumps(dict(parts=head,tone=PH['tone'])).encode();hj+=b' '*(-len(hj)%4)
import zlib;raw=struct.pack('<I',len(hj))+hj+blob;open('../figure.bin','wb').write(zlib.compress(raw,9));print('BYTES',len(raw),len(zlib.compress(raw,9)))
