"""Portrait cyclorama, display stand, cloth and hair shaders for the editable human rig."""
# Evaluated in the Blender scene and namespace created by person.py.
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.view_settings.exposure=-.16
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=linear('fff7ef')
bg.inputs[1].default_value=.397
bpy.data.objects['Key'].data.energy=506
bpy.data.objects['Fill'].data.energy=265
bpy.data.objects['Rim'].data.energy=521
bpy.data.objects['Rim'].data.size=2.69
paint('gold','b6a78b',.32)
paint('top0 main','e8dac8',.61)
paint('top0 rib','e4d7c6',.61)
paint('bottom4 main','4a627a',.61)
paint('hair0 hair','271f21',.41)
# At full resolution, a soft two-tone weave reads in the key light.
for m in bpy.data.materials:
    if not m.node_tree or not m.users:continue
    item=m.name.split(' ')[0]
    textile=item.startswith(('top','bottom','shoes','hat','acc')) and ' ' in m.name
    hair=item.startswith('hair') and ' ' in m.name
    if not textile and not hair:continue
    nt=m.node_tree
    node=nt.nodes.get('Principled BSDF')
    if not node:continue
    uv=nt.nodes.new('ShaderNodeTexCoord');uv.location=(-1130,20)
    mapping=nt.nodes.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY'
    mapping.location=(-903,40)
    mapping.inputs[1].default_value=(1.,1.,.087) if hair else (1.15,1.15,2.)
    nt.links.new(uv.outputs['Object'],mapping.inputs[0])
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.location=(-675,40)
    noise.inputs['Scale'].default_value=78. if hair else 90.
    noise.inputs['Detail'].default_value=1.8
    nt.links.new(mapping.outputs[0],noise.inputs[0])
    bump=nt.nodes.new('ShaderNodeBump');bump.location=(-300,-111)
    bump.inputs['Strength'].default_value=.19 if hair else .28
    bump.inputs['Distance'].default_value=.0034 if hair else .0051
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs[0],node.inputs['Normal'])
    ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-388,210)
    rgb=node.inputs['Base Color'].default_value[:3]
    ramp.color_ramp.elements[0].color=tuple(x*(.61 if hair else .76) for x in rgb)+(1.,)
    ramp.color_ramp.elements[1].color=tuple(x*1.144 for x in rgb)+(1.,)
    nt.links.new(noise.outputs['Fac'],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],node.inputs['Base Color'])
    if textile:
        node.inputs['Sheen Weight'].default_value=.146
        node.inputs['Sheen Tint'].default_value=tuple(rgb)+(1.,)
    if hair:
        node.inputs['Coat Weight'].default_value=.092
        node.inputs['Coat Roughness'].default_value=.363

# Separate background collection, independent of the armature.
setcol=bpy.data.collections.new('Photo Set')
scene.collection.children.link(setcol)
def surface(name,col,rough,metal=0.,glow=0.):
    m=bpy.data.materials.new(name)
    if not m.node_tree:m.use_nodes=True
    m.diffuse_color=linear(col)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=linear(col)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Emission Color'].default_value=linear(col)
    p.inputs['Emission Strength'].default_value=glow
    return m
pearl=surface('Pearl plinth','fff4f0',.21,.33)
rose=surface('Enamel','614a45',.278,.17)
gilded=surface('Champagne edge','c6b9ac',.212,.77,.069)
ivory=surface('Star light','fff5db',.32,.09,1.525)
wall=surface('Sand','e8dbd1',.86,0.,.24)
def scenery(name,points,ids,material,smooth=False):
    geom=bpy.data.meshes.new(name)
    geom.from_pydata(points,[],ids,shade_flat=not smooth)
    o=bpy.data.objects.new(name,geom)
    setcol.objects.link(o)
    geom.materials.append(material)
    o.hide_set(True)
    return o
low=min(min(v[2] for v in o.bound_box) for o in bpy.data.collections['shoes0'].objects)-.003
print('Plinth top',low,flush=True)
def base(name,profile,mat):
    points=[];faces=[]
    n=144
    for r,z in profile:
        for j in range(n):
            a=2*pi*j/n
            points.append((r*cos(a),r*sin(a),low+z))
    for i in range(len(profile)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    return scenery(name,points,faces,mat,True)
def ring(name,r,z,d,m):
    base(name,[(r+cos(a*pi/8)*d,z+sin(a*pi/8)*d) for a in range(17)],m)
base('Plinth',[(.01,-.176),(1.302,-.176),(1.329,-.17),(1.336,-.159),(1.345,-.13),(1.345,-.045),(1.336,-.023),(1.318,-.01),(1.304,-.003),(1.28,0.),(1.226,0.),(.001,0.)],pearl)
base('Ribbon',[(1.3451,-.135),(1.346,-.066)],rose)
ring('Upper lip',1.346,-.062,.0112,gilded);ring('Lower lip',1.346,-.136,.0097,gilded)
ring('Gilt inlay',1.255,0,.0062,gilded);ring('Gilt inlay',1.217,0,.0033,gilded)
ring('Lit edge',1.334,-.159,.0077,ivory)
def studio_star(name,x,y,z,r,tilt,mat,ground=False):
    pc=[(x,y,z+.013) if ground else (x,y-.04,z)]
    ids=[]
    for n in range(8):
        t=tilt+n*pi/4
        u=r*(1 if n%2==0 else .291)
        ux=u*cos(t);uy=u*sin(t)
        pc.append((x+ux,y+uy,z) if ground else (x+ux,y,z+1.32*uy))
        ids.append((0,n+1,(n+1)%8+1))
    return scenery(name,pc,ids,mat)
profile=[(-8,low-.177),(2.91,low-.177)]
for n in range(1,25):
    t=n*pi/48
    profile.append((2.91+2.1*sin(t),low-.177+2.1*(1-cos(t))))
profile.append((5.01,9.))
cyclo=scenery('Backdrop',[(x,y,z) for y,z in profile for x in (-12,12)],[(a,a+1,a+3,a+2) for a in range(0,len(profile)*2-2,2)],wall,True)
nt=wall.node_tree
p=nt.nodes.get('Principled BSDF')
coords=nt.nodes.new('ShaderNodeTexCoord');coords.location=(-860,220)
split=nt.nodes.new('ShaderNodeSeparateXYZ');split.location=(-591,220)
ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-354,245)
ramp.color_ramp.elements[0].color=linear('b89980')
ramp.color_ramp.elements[1].color=linear('847567')
ramp.color_ramp.elements.new(.19).color=linear('e7dcd1')
ramp.color_ramp.elements.new(.56).color=linear('bcada2')
nt.links.new(coords.outputs['Generated'],split.inputs[0])
nt.links.new(split.outputs['Z'],ramp.inputs['Fac'])
nt.links.new(ramp.outputs[0],p.inputs['Base Color'])
nt.links.new(ramp.outputs[0],p.inputs['Emission Color'])
# Portrait arch, set back from the actor. Face the camera in projection.
def trace_arch(radius,depth,bevel,mat):
    data=bpy.data.curves.new('Arch','CURVE')
    data.dimensions='3D'
    data.bevel_depth=bevel
    data.bevel_resolution=4
    spline=data.splines.new('POLY')
    path=[(radius,-.17)]+[(radius*cos(k*pi/100),2.98+radius*sin(k*pi/100)) for k in range(101)]+[(-radius,-.17)]
    spline.points.add(len(path)-1)
    for v,(x,z) in zip(spline.points,path):
        v.co=(x-.138*depth+.115,depth-.138*x,z,1)
    o=bpy.data.objects.new('Arch',data)
    data.materials.append(mat)
    setcol.objects.link(o)
    o.hide_set(True)
trace_arch(1.87,2.52,.026,gilded)
trace_arch(1.758,2.44,.014,ivory)
trace_arch(1.706,2.448,.0069,gilded)


