import bpy,sys,numpy as np
which=sys.argv[-1];d=np.load('stage.npz');K=1.65
F=np.load('body.npz')['f']
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
def mk(n,p,f):
    m=bpy.data.meshes.new(n);m.from_pydata([tuple(q*K) for q in p],[],[[int(i) for i in q if i>=0] for q in f]);o=bpy.data.objects.new(n,m);bpy.context.collection.objects.link(o);return o
b=mk('body',d['B'],F);b.modifiers.new('c','COLLISION');b.collision.thickness_outer=.004;b.collision.cloth_friction=8
p,f=d[which+'p'],d[which+'f'];o=mk('cloth',p,f);z=p[:,2]
g=o.vertex_groups.new(name='pin')
if which=='j':pin=np.clip((z-.775)/.04,0,1);sh=-.004
else:pin=np.clip((z-.565)/.03,0,1);sh=-.030
# the ends below the hem are only cut later: a light hold keeps their outline
for i,w in enumerate(pin):
    if w>0:g.add([i],float(w),'REPLACE')
c=o.modifiers.new('c','CLOTH');s=c.settings;s.quality=6;s.mass=.35;s.tension_stiffness=s.compression_stiffness=25;s.shear_stiffness=12;s.bending_stiffness=9 if which=='j' else 1.4
s.vertex_group_mass='pin';s.shrink_min=sh;s.air_damping=2;c.collision_settings.collision_quality=3;c.collision_settings.distance_min=.004;c.point_cache.frame_end=36
sc=bpy.context.scene;sc.frame_end=36
for k in range(1,37):sc.frame_set(k)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;q=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',q);q=q.reshape(-1,3)/K
mv=np.linalg.norm(q-p,axis=1);print('MOVE',which,mv.mean(),np.percentile(mv,[50,95,100]));np.save('drape_%s.npy'%which,q)
