# Lumi Closet | Procedural couture atelier
import bpy, os, sys, math, json, zlib, struct, array, random, time
from math import sin,cos,sqrt,pi,exp,atan2
from mathutils import Vector, Euler, Matrix
from collections import defaultdict
os.chdir(os.path.dirname(os.path.realpath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
T=2*pi
catalog=defaultdict(lambda:[[],[]])
weave=defaultdict(list)
part='base'
bone='root'
def select(p,b='root'):
 global part,bone
 part,bone=p,b
def skin(b):
 global bone
 bone=b
def geo(mat,v,f):
 data=catalog[(part,bone,mat)]
 i=len(data[0]); data[0].extend(v)
 data[1].extend([tuple(k+i for k in face) for face in f])
def smooth(path,n):
 if n==1:return path
 out=[]
 for i in range(len(path)-1):
  a,b,c,d=path[max(0,i-1)],path[i],path[i+1],path[min(i+2,len(path)-1)]
  for j in range(n):
   t=j/n
   out.append(tuple(y+.5*t*((z-x)+t*((2*x-5*y+4*z-w)+t*(3*y-3*z+w-x))) for x,y,z,w in zip(a,b,c,d)))
 return out+[path[-1]]
def lathe(m,rows,cap=True,flip=False):
 n=len(rows[0]); f=[];v=[]
 for j in range(len(rows)):
  for a in range(n):
   weave[(part,bone,m)].extend((round(127*sin(a*T/n)),round(127*cos(a*T/n)),round(126*j/(len(rows)-1)),round(110*sin(len(catalog[(part,bone,m)][1])*.713))))
 for r,row in enumerate(rows):
  v+=row
  if r:
   for i in range(n):
    j=(i+1)%n;k=r*n
    f.append((k-n+i,k-n+j,k+j,k+i))
 if cap and cap!='top':f.append(tuple(reversed(range(n))))
 if cap:f.append(tuple(range(len(v)-n,len(v))))
 if flip:f=[tuple(reversed(x)) for x in f]
 geo(m,v,f)
def sg(x,q):return math.copysign(abs(x)**q,x)
def loft(m,path,n=40,k=3,q=1,mod=None,cap=True):
 # low -> high, y,rx,rz,cx,cz
 rows=[]
 for y,rx,rz,x,z in smooth([tuple(p)+(0,)*(5-len(p)) for p in path],k):
  row=[]
  for i in range(n):
   a=i*T/n
   v=(x+rx*sg(sin(a),q),y,z+rz*sg(cos(a),q))
   row.append(mod(*v,a) if mod else v)
  rows.append(row)
 lathe(m,rows,cap=cap)
def orb(m,x,y,z,rx,ry=None,rz=None,rot=(0,0,0),n=20,q=1):
 ry=ry or rx; rz=rz or rx
 mat=Euler(rot).to_matrix(); c=Vector((x,y,z))
 rows=[]
 for j in range(n//2+1):
  a=(j/(n//2)-.5)*3.139
  rows.append([tuple(c+mat@Vector((rx*sg(sin(i*T/n)*cos(a),q),ry*sg(sin(a),q),rz*sg(cos(i*T/n)*cos(a),q)))) for i in range(n)])
 lathe(m,rows)
def cord(m,path,k=4,n=12,axis=(0,0,1),loop=False):
 p=smooth([tuple(a)+(a[3],)*(5-len(a)) for a in path],k)
 rows=[];ref=Vector(axis)
 for j,(x,y,z,r,h) in enumerate(p):
  u=Vector(p[min(j+1,len(p)-1)][:3])-Vector(p[max(0,j-1)][:3])
  if loop and (j==0 or j==len(p)-1):u=Vector(p[1][:3])-Vector(p[-2][:3])
  u.normalize()
  if abs(u.dot(ref))>.994:ref=Vector((1,0,0)) if abs(u.x)<.9 else Vector((0,1,0))
  dx=u.cross(ref).normalized();dz=dx.cross(u).normalized();ref=dz
  rows.append([tuple(Vector((x,y,z))+dx*(sin(i*T/n)*r)+dz*(cos(i*T/n)*h)) for i in range(n)])
 if loop:rows[-1]=rows[0]
 lathe(m,rows,not loop)
def line(m,pts,w,k=3,n=8):
 cord(m,[(*p,w) for p in pts],k,n)
def ring(m,y,rx,rz,w,x=0,z=0,tilt=0,n=48,q=1):
 cord(m,[(x+rx*sg(sin(a),q),y+tilt*cos(a),z+rz*sg(cos(a),q),w) for a in (i*T/n for i in range(n+1))],1,10,(0,1,0),True)
def star(m,x,y,z,r,twist=0,tilt=0,points=5,ratio=.55,depth=.32):
 R=Euler((0,tilt,twist)).to_matrix();c=Vector((x,y,z));rows=[]
 for size,d in [(.15,-.72),(.86,-.54),(1,0),(.88,.62),(.65,.86),(.35,1),(.05,1.04)]:
  path=[]
  for j in range(2*points):
   a=j*pi/points;rad=r*size*(1 if j%2==0 else ratio)
   path.append(Vector((rad*sin(a),rad*cos(a),r*depth*d)))
  pts=[]
  for j,p in enumerate(path):
   for t in [.13,.87]:
    pts.append(tuple(c+R@p.lerp(path[(j+1)%len(path)],t)))
  rows.append(pts)
 lathe(m,rows,flip=True)
def bow(m,x,y,z,w,tail=True):
 for s in [-1,1]:
  cord(m,[(x,y,z,.056*w),(x+s*.18*w,y+.05*w,z,.115*w,.07*w),(x+s*.29*w,y+.087*w,z-.02*w,.132*w,.07*w),(x+s*.34*w,y+.095*w,z-.02*w,.005*w)],3)
  if tail:cord(m,[(x,y,z,.05*w),(x+.1*w*s,y-.12*w,z,.08*w,.039*w),(x+.17*w*s,y-.29*w,z-.02*w,.092*w,.022*w)],4)
 orb(m,x,y,z+.04*w,.095*w,.1*w,.085*w)
def heart(m,x,y,z,w):
 for s in [-1,1]:
  orb(m,x+s*w*.31,y+w*.05,z,w*.57,w*.87,w*.34,(0,0,-s*.61))
def flower(m,x,y,z,w):
 for i in range(5):
  a=i*T/5
  orb(m,x+w*.6*sin(a),y+w*.6*cos(a),z,w*.43,w*.55,w*.26,(0,0,-a),12)
 orb('gold',x,y,z+w*.12,w*.42,w*.42,w*.34,n=14)
# body and face
select('body','head')
loft('face',[(2.985,.035,.04,0,.10),(3.018,.19,.226,0,.103),(3.10,.405,.417,0,.073),(3.23,.604,.568,0,.045),(3.42,.773,.68,0,.029),(3.64,.816,.735),(3.88,.819,.743),(4.16,.758,.705),(4.4,.59,.57),(4.56,.31,.32),(4.61,.035,.04)],80,5,q=.965)
orb('nose',0,3.414,.704,.029,.022,.018,n=24)
for s in [-1,1]:
 orb('skin',s*.541,3.605,-.027,.103,.182,.094,(.192,0,-s*.139),n=30)
 orb('blush',s*.594,3.625,.044,.037,.104,.017,(.246,s*.65,-s*.183),n=18)
 cord('skin',[(s*.543,3.702,.041,.019),(s*.584,3.735,.064,.019),(s*.628,3.704,.042,.015),(s*.611,3.598,.045,.014),(s*.584,3.546,.05,.007)],k=5,n=12)
skin('root')
# A continuous neck, collarbone and torso prevent a seam under the jaw.
def shoulder(x,y,z,a):
 clavicle=exp(-((y-2.781-.048*abs(x))/.021)**2)
 neck=exp(-((y-2.926)/.156)**2)
 return x,y,z+.014*max(0,cos(a))*(clavicle*sin(a*2)**2+neck*sin(2.7*a)**2)
loft('skin',[(1.645,.12,.101),(1.71,.342,.172),(1.815,.377,.205),(2.05,.321,.203),(2.29,.326,.21),(2.58,.393,.251),(2.681,.438,.211),(2.743,.401,.188),(2.772,.301,.177),(2.796,.212,.163),(2.834,.17,.15),(2.902,.149,.142,0,-.011),(3.01,.154,.145,0,-.014),(3.087,.162,.16,0,-.027),(3.158,.179,.169,0,-.035)],64,5,mod=shoulder)
for s in [-1,1]:
 skin('arm'+str(s))
 cord('skin',[(s*.365,2.806,0,.049),(s*.44,2.716,0,.134),(s*.553,2.439,.018,.111),(s*.625,2.233,.057,.102),(s*.70,2.022,.126,.096),(s*.772,1.84,.179,.070),(s*.783,1.794,.19,.064)],5,22)
 orb('skin',s*.81,1.737,.206,.076,.129,.087,(-.18,0,s*.30))
 for j in range(4):
  z=.148+j*.042;x=.84+.014*sin(j*.9)
  cord('skin',[(s*x,1.716,z,.029),(s*(x+.015),1.627,z+.018,.026),(s*(x+.008),1.576+.012*abs(j-1.6)**1.7,z+.03,.020),(s*(x-.006),1.562+.012*abs(j-1.6)**1.7,z+.031,.005)],3,10)
 orb('skin',s*.775,1.731,.293,.039,.088,.041,(-.68,0,-s*.22),14)
 skin('leg'+str(s))
 loft('skin',[(.156,.105,.122,s*.317),(.246,.108,.126,s*.316),(.341,.102,.114,s*.313),(.41,.109,.121,s*.309),(.524,.121,.139,s*.304,-.006),(.685,.145,.16,s*.298,-.019),(.793,.15,.166,s*.294,-.025),(.898,.142,.152,s*.286,-.011),(.98,.14,.146,s*.28,.009),(1.03,.145,.155,s*.278,.019),(1.086,.151,.152,s*.272,.012),(1.199,.169,.175,s*.257,.008),(1.346,.194,.206,s*.238,.001),(1.561,.215,.226,s*.214),(1.736,.197,.212,s*.211),(1.856,.119,.125,s*.214)],40,4)

# Shared rib or leather trim

def hem(m,y,r,d,h):
 loft(m,[(y,r*.985,d*.99),(y+.01,r,d),(y+h-.009,r,d),(y+h,r*.986,d*.99)],44,2)
exec(open('orbit.py',encoding='utf-8-sig').read())
exec(open('seoul.py',encoding='utf-8-sig').read())
exec(open('catwalk.py',encoding='utf-8-sig').read())
exec(open('refine.py',encoding='utf-8-sig').read())
exec(open('wardrobe.py',encoding='utf-8-sig').read())
exec(open('collection.py',encoding='utf-8-sig').read())
exec(open('coiffure.py',encoding='utf-8-sig').read())
# Blender mesh assembly and compact runtime stream
from mathutils.bvhtree import BVHTree
fast='fast' in sys.argv
scene=bpy.context.scene
colors=dict(rose='db3569',champagne='ffe7a1',lace='fff7eb',plum='72244e',crystal='ff427c',piping='f394b6',neon='63fcff',main='fb88b1',trim='fff7e6',accent='f55a78',skin='ffceae',face='ffceae',nose='feb599',blush='ed887f',base='272035',gold='ffb62d',ribbon='fa7293',white='fffdf4',sock='fffdf8',silver='b6cbeb',ink='2b2343',sole='fff5e6',hair='533043',glint='774962',light='ffa8b5')
colors.update(skin='e8c6b8',face='e8c6b8',blush='d39983',silver='bebfc3',gold='c5a367',ink='242126',white='faf8f4',sole='e9e5db',leather='33251f',stitch='b39c77',rubber='302d2c',placket='f6f8fc',rib='978d7e',lining='71645d',welt='786456',suede='77583f',zip='8d8884',milk='f9efd9',shadow='353338',sash='c58c92',sheer='c9a79a')
collections={}
for name,col in colors.items():
 mat=bpy.data.materials.new(name);mat.diffuse_color=tuple((int(col[j:j+2],16)/255)**2.2 for j in range(0,6,2))+(1,)
 if name in ['gold','silver']:mat.metallic=.6
for key,(v,f) in catalog.items():
 p,b,m=key
 if p not in collections:
  c=bpy.data.collections.new(p); scene.collection.children.link(c);collections[p]=c
  c.hide_viewport=c.hide_render=p not in ['body','hair0','top0','bottom4','shoes0']
 me=bpy.data.meshes.new('.'.join(key))
 me.from_pydata([(x,-z,y) for x,y,z in v],[],f,shade_flat=False)
 me.update()
 obj=bpy.data.objects.new(me.name,me);collections[p].objects.link(obj);obj.data.materials.append(bpy.data.materials[m])
print(len(catalog),'layers',sum(len(v) for v,f in catalog.values()),'vertices')
if not fast:
 exec(open('atelier.py', encoding='utf-8-sig').read())
buf=bytearray()
desc=[]
def pack(a,kind):
 s=array.array(kind,a)
 buf.extend(s.tobytes())
dirs=[(cos(j*2.39996)*sqrt((j+.5)/18),sin(j*2.39996)*sqrt((j+.5)/18),sqrt(1-(j+.5)/18)) for j in range(18)]
for p,c in collections.items():
 if not fast:
  vs=[];fs=[]
  for obj in c.objects:
   start=len(vs);vs.extend([v.co.copy() for v in obj.data.vertices]);fs.extend([tuple(i+start for i in f.vertices) for f in obj.data.polygons])
  tree=BVHTree.FromPolygons(vs,fs)
 for obj in c.objects:
  me=obj.data
  _,b,m=me.name.split('.')
  n=len(me.vertices);ind=len(me.loop_triangles)*3
  assert n<65536
  desc.append([p,b,m,n,ind])
  # Trims lying on a rebuilt garment would leave jagged shadows on its coarse grid.
  near=.055 if p in ('top4','top6') else .030 if p[:3] in ('top','bot') and p[-1]!='9' else .004
  verts=[];norms=[];light=[]
  for v in me.vertices:
   x,z,y=v.co; nx,nz,ny=v.normal
   verts.extend((round(x*6000),round(y*6000),round(-z*6000)))
   norms.extend((round(nx*127),round(ny*127),round(-nz*127)))
   amt=0;pressed_seam=False
   if not fast and m not in ('face','glint','light'):
    N=v.normal; gap=near
    if p.startswith('bottom') and b.startswith('leg') and v.co.x*N.x<0:
     # Facing inseams sit closer than the offset. Stay between the two legs.
     facing=tree.ray_cast(v.co+N*.003,N,near)[3]
     if facing!=None and facing>.005:gap=.003+.45*facing
     # Where the two legs touch, a ray would start inside the other one and stay bright.
     elif facing!=None:pressed_seam=True
    P=v.co+N*gap
    U=N.orthogonal().normalized();V=N.cross(U)
    for a,h,o in dirs:
     d=tree.ray_cast(P,U*a+V*h+N*o,.26)[3]
     if d!=None:amt+=(1-d/.26)
   if pressed_seam:amt=max(amt,18*.60)
   if p=='top0' and b[:3]=='arm':amt*=.25
   # A thin tee under a jacket keeps a faint, even shade along the opening.
   if m=='placket' and p in ('top10','top11','top12','top14','top15'):amt*=.32
   light.append(round(255*(1-amt/18)))
  pack(verts,'h');pack(norms,'b');pack(light,'B');pack(weave[(p,b,m)],'b');pack((i for t in me.loop_triangles for i in t.vertices),'H')
 print('ready',p,flush=True)
out=json.dumps(desc,separators=(',',':')).encode()
with open('lumi.bin','wb') as fp:fp.write(zlib.compress(struct.pack('<I',len(out))+out+buf,6))
print(len(buf),os.path.getsize('lumi.bin'))
