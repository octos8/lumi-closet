"""Set up the editable Blender wardrobe. Called by model.py after binary export."""
from mathutils import Vector
import bpy, os,sys
os.chdir(os.path.dirname(os.path.realpath(__file__)))
scene=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
def linear(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1.,)
# Separate part palettes so the variants can be art-directed independently.
palette=['68493c','ebdfcd','999894','506883','c59b9c','f6f4f1','27262a','722437']
haircols=['251f20','53362d','947058','695549','bb958c','424054','d2bca7','14141a']
defaults=dict(zip(['top','bottom','shoes','hair','hat','acc'],[[1,2,6,1,4,7,1,6,0,2,1,2,0,6,5,3],[6,1,3,6,3,0,4,6,5,6,1,7,2,3,0,6],[2,6,0,6,7,7,6,5,6,2],[0,0,0,7,7,1,0,7,1,5],[0,2,2,6,6,7,1,2,5,6],[0,6,2,2,0,6,6,2,6,7]]))
mats={}
for obj in list(scene.objects):
 if obj.type!='MESH':continue
 name,bone,channel=obj.name.split('.')
 obj['pivot_group']=bone
 c=obj.users_collection[0]
 if name!='body':
  kind=name.rstrip('0123456789').replace('doll','hair');sel=defaults[kind][int(name[len(name.rstrip('0123456789')):])]
  if channel in ('main','trim','hair','glint','accent','light','rib','shadow') or (channel=='sock' and name=='shoes1'):
   key=name+' '+channel
   if key not in mats:
    m=obj.active_material.copy();m.name=key
    col=haircols[sel] if kind=='hair' else palette[sel]
    if channel=='trim':col='ece3d9' if sel!=5 else '88817a'
    if channel=='accent':col='b86571'
    if name=='hat4':col={'main':'30394a','trim':'464f60','shadow':'1c202c'}.get(channel,col)
    if name=='hat3' and channel=='trim':col='39393e'
    if name=='shoes1' and channel=='sock':col='a09a98'
    rgb=linear(col)
    if channel in ('glint','light'):rgb=tuple(v*.949+.051 for v in rgb)
    if channel=='shadow':rgb=tuple(v*.51 for v in rgb[:3])+(1.,)
    m.diffuse_color=rgb;mats[key]=m
   obj.active_material=mats[key]
for m in list(bpy.data.materials):
 if m.users==0:continue
 col=tuple(m.diffuse_color)
 m.use_nodes=True
 node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Base Color'].default_value=col
 node.inputs['Metallic'].default_value=.68 if m.name in ['silver','gold'] else 0.
 node.inputs['Roughness'].default_value=.34 if 'hair' in m.name else .51
 if m.name=='neon':
  node.inputs['Emission Color'].default_value=col;node.inputs['Emission Strength'].default_value=.77
face=bpy.data.objects['body.head.face']
mesh=face.data
layer=mesh.uv_layers.new(name='Lumi makeup')
for loop in mesh.loops:
 x,y,z=mesh.vertices[loop.vertex_index].co
 layer.data[loop.index].uv=(.5+x*.5,.5+(z-3.643)*.5) if y<-.15 else (0,0)
texmat=face.active_material
nt=texmat.node_tree
node=nt.nodes.get('Principled BSDF')
tex=nt.nodes.new('ShaderNodeTexImage')
tex.location=(-735,275);tex.label='Lumi | Expression';tex.extension='CLIP'
for j,name in enumerate(['Smile','Wink','Happy','Surprise']):
 im=bpy.data.images.load(os.path.abspath(f'decal{j}.png'))
 im.name='Lumi '+name;im.pack();im.use_fake_user=True
 if j==0:tex.image=im
mix=nt.nodes.new('ShaderNodeMixRGB');mix.location=(-355,230)
mix.inputs[1].default_value=tuple(texmat.diffuse_color)
nt.links.new(tex.outputs['Color'],mix.inputs[2]);nt.links.new(tex.outputs['Alpha'],mix.inputs[0]);nt.links.new(mix.outputs[0],node.inputs['Base Color'])
# Always include a usable camera and a neutral studio lighting setup.
studio=bpy.data.collections.new('Studio');scene.collection.children.link(studio)
def place(name,data,pos,target):
 obj=bpy.data.objects.new(name,data);studio.objects.link(obj);obj.location=pos
 obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler();return obj
camera=bpy.data.cameras.new('Lumi Camera');camera.type='ORTHO';camera.ortho_scale=5.72
scene.camera=place('Portrait',camera,(2.06,-12,3.36),(0,0,2.38))
for i,(p,energy,co) in enumerate([((-4,-5,7.71),680,(1,.84,.78)),((5,-3.21,5),434,(.72,.84,1)),((.21,3.07,7),717,(1,.8,.89))]):
 a=bpy.data.lights.new('Softbox','AREA');a.shape='DISK';a.size=4;a.color=co;a.energy=energy
 place(['Key','Fill','Rim'][i],a,p,(0,0,2.5))
for ob in studio.objects:ob.hide_set(True)
scene.world=bpy.data.worlds.new('Lumi Studio')
scene.world.color=(.68,.63,.58)
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get("Background")
if bg:
 bg.inputs[0].default_value=(.7,.66,.62,1.)
 bg.inputs[1].default_value=.84
scene.render.engine='CYCLES'
scene.cycles.samples=24;scene.cycles.use_denoising=True
scene.render.resolution_x=1200;scene.render.resolution_y=1500
scene.render.resolution_percentage=100
for col in bpy.data.collections:
 col.hide_viewport=col.hide_render=col.name not in ['body','Studio','top0','bottom4','shoes0','hair0']
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active
   v.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
   v.region_3d.view_location=(0,0,2.397);v.region_3d.view_distance=7.77;v.region_3d.view_perspective='ORTHO'
   v.overlay.show_overlays=False;v.shading.type='MATERIAL';v.shading.color_type='MATERIAL'
scene['About']='Lumi Closet | Material Preview or F12 to see face decals. Show or hide numbered outfit collections in the Outliner.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Lumi.blend'),compress=True)
if 'preview' in sys.argv:
 scene.cycles.samples=4;scene.render.resolution_percentage=40;scene.render.filepath=os.path.abspath('blender-preview.png')
 bpy.ops.render.render(write_still=True)

