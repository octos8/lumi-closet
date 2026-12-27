"""Produce an editable person-shaped variant from the wardrobe and the runtime sculpt.
Run in Blender after node check.cjs authoring. The original doll file remains untouched.
"""
import bpy, json, os, sys, math
from pathlib import Path
from math import sin, cos, pi
from mathutils import Quaternion, Vector
import numpy as np
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'Lumi.blend'),load_ui=False,use_scripts=False)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
scene=bpy.context.scene
source=json.loads((ROOT/'Human/model.json').read_text(encoding='utf-8'))
def blender(p):
    return Vector((p[0],-p[2],p[1]))
def sstep(a,b,v):
    t=np.clip((v-a)/(b-a),0.,1.)
    return t*t*(3.-2.*t)
def xyz(data):
    return data[:,[0,2,1]]*np.asarray([1.,-1.,1.],dtype=np.float32)
def replace(o,data):
    old=o.data
    me=bpy.data.meshes.new('Person | '+o.name)
    pos=np.asarray(data['verts'],np.float32).reshape(-1,3)
    tris=np.asarray(data['indices'],np.int32).reshape(-1,3)
    me.from_pydata(xyz(pos).tolist(),[],tris.tolist(),shade_flat=False)
    me.materials.append(o.active_material)
    o.data=me
    if old.users==0:bpy.data.meshes.remove(old)
    return pos

def fit(pos,bone,name):
    x,y,z=pos.T
    if bone=='head' or bone.startswith(('ear','tail')):
        X=x*.399
        Y=3.938+.465*(y-2.985)
        Z=z*.44
        if name.startswith('hair'):
            low=1-sstep(2.1,3.35,y)
            Y-=np.maximum(0,3.36-y)*.565*low
            X+=x*low*.136
            front=sstep(.05,.411,z)
            if name=='hair8':
                X-=x*low*.06
                X*=1.-.052*np.exp(-((y-3.6)*3.28)**2)
                Z+=-.156*low*(1-front)+.102*(1-sstep(2.659,3.137,y))*front
            else:
                Z+=-.219*low*(1-front)+.135*(1-sstep(2.617,3.137,y))*front
        elif name in ('acc1','acc6'):
            Y+=.019;X*=.984;Z-=.013
        X*=.915;Z*=.865;Y=3.938+.775*(Y-3.938)
    else:
        Y=y*1.368-.113*sstep(0,.54,y)
        if not bone.startswith('arm'):
            Y+=.274*sstep(.334,1.324,y)*(1.-sstep(1.528,2.706,y))
        waist=np.exp(-((y-2.071)*4.1)**2)
        shoulders=sstep(2.14,2.7,y)
        neck=sstep(2.735,3.03,y)
        X=x*(.937+.027*shoulders-.115*waist-.316*neck)
        Z=z*(.861+.058*shoulders-.073*waist-.229*neck)
        if name=='acc7':
            Y-=.255*sstep(2.63,2.994,y)
            X*=.909
            Z+=.054*sstep(.21,.357,z)
        elif name in ('acc2','acc9'):
            collar=sstep(2.65,2.95,y)
            X*=1.-.161*collar;Z*=1.-.205*collar;Y-=.132*collar
        elif bone.startswith('arm'):
            # Same steps as fitted() in tailor.js.
            reach=1-sstep(1.66,2.681,y)
            below=1-sstep(2.40,2.68,y);hand=1-sstep(1.70,1.86,y)
            slim=1-below*(.15-.07*hand)
            cx=np.where(y>2.42,.545+(.42-.545)*(y-2.42)/.186,np.where(y>2.03,.709+(.545-.709)*(y-2.03)/.39,.815+(.709-.815)*np.clip((y-1.725)/.305,0,1)))
            cz=.212*(1-sstep(1.70,2.52,y))
            px=np.sign(x)*(cx+(np.abs(x)-cx)*slim);pz=cz+(z-cz)*slim
            X=px*(.875-.084*reach);Z=pz*.923;Y-=.061*reach
        elif bone.startswith('leg'):
            pants=1. if name in ('bottom2','bottom4','bottom7','bottom10','bottom12','bottom14','bottom15') else 0.
            free=1-pants
            taper=1-sstep(.938,1.719,y)
            W=.949-.181*taper+pants*.052*taper;D=.909-.089*taper
            if name.startswith('bottom') and name!='bottom9':
                rise=sstep(1.36,1.8,y)
                W=(.949-.036*taper)*(1-rise)+(.937+.027*shoulders-.115*waist)*rise
                D=D*(1-rise)+(.861+.058*shoulders-.073*waist)*rise
            outer=sstep(-.05,.05,np.abs(x)-.286);off=x-np.sign(x)*.286
            calf=np.exp(-((y-(.755+.06*outer))*5.8)**2);knee=np.exp(-((y-1.04)*9.)**2);shin=np.exp(-((y-.44)*6.)**2)
            X=x*W+off*(.150*calf-.085*knee-.095*shin)*free
            Z=z*D*(1+(.075*calf-.070*knee-.085*shin)*free)
            thigh=sstep(1.02,1.42,y);feet=1-sstep(.24,.40,y)
            X+=free*off*(.21*thigh-.11*feet);Z*=1+free*.10*thigh
            X-=free*np.sign(x)*.075*(1-sstep(.15,1.35,y))
            behind=1-sstep(-.10,.04,z)
            Z+=free*(-.030*calf*(.35+.65*behind)+.016*knee*(1-behind)+.010*np.exp(-((y-1.02)*8.)**2)*behind)
        if not bone.startswith('leg'):
            a=1. if bone.startswith('arm') else 0.
            k=np.where(a>0,1.008-.063*sstep(2.5,3.2,Y)+.19*np.exp(-((Y-3.70)*4.4)**2),1-.055*sstep(2.8,3.25,Y)+.13*np.exp(-((Y-3.68)*5.5)**2)-.055*np.exp(-((Y-3.02)*4.6)**2))
            k=k+(1-k)*sstep(3.70,3.90,Y);X=X*k;Y0=Y
            Y=Y0+.030*sstep(.16,.42,np.abs(X))*sstep(3.0,3.36,Y0)*(1-sstep(3.68,3.9,Y0))+.045*sstep(3.10,3.60,Y0)+(1-a)*.040*sstep(3.70,3.98,Y0)-a*.026*sstep(3.46,3.74,Y0)
            Z=Z+.024*(1-a)*np.exp(-((Y-3.02)*5)**2)-.030*np.exp(-((Y-3.40)*4.2)**2)
        if not bone.startswith('arm') and name not in ('acc2','acc7','acc9'):
            Z=Z-.060*np.exp(-((Y-2.44)*3.6)**2)*(1-sstep(-.24,0,Z))
            Z=Z+.032*np.exp(-((Y-3.36)*4.2)**2)*sstep(.04,.24,Z)
        if bone.startswith('leg') and name=='body':
            # Contain the upper leg inside the narrowest skirt waist.
            high=sstep(1.34,1.74,y)
            X=X*(1.-.193*high);Z=Z*(1.-.141*high)
    return np.stack([X,Y,Z],axis=1).astype(np.float32)

bpy.ops.object.select_all(action='DESELECT')
studio=bpy.data.collections['Studio']
actors=bpy.data.collections.new('Motion')
scene.collection.children.link(actors)
arm=bpy.data.armatures.new('Lumi | Person Rig')
rig=bpy.data.objects.new('Lumi Rig',arm)
actors.objects.link(rig)
rig.show_in_front=True
arm.display_type='STICK'
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
joints=source['joints']
def bone(name,head,tail,parent=None):
    p=arm.edit_bones.new(name)
    p.head=blender(head);p.tail=blender(tail)
    if parent:p.parent=arm.edit_bones[parent]
    p.use_connect=False
bone('World',(0,0,0),(0,.56,0))
bone('root',joints['root'],joints['head'],'World')
bone('head',joints['head'],(0,4.67,0),'root')
for s in (-1,1):
    side=str(s)
    elbow=(s*.541,2.914,.054);wrist=(s*.657,2.31,.183)
    bone('arm'+side,joints['arm'+side],elbow,'root')
    bone('forearm'+side,elbow,wrist,'arm'+side)
    bone('hand'+side,wrist,(s*.697,2.038,.213),'forearm'+side)
    knee=(s*.226,1.486104,.01476);ankle=(s*.241,.331842,0.)
    bone('leg'+side,joints['leg'+side],knee,'World')
    bone('shin'+side,knee,ankle,'leg'+side)
    bone('foot'+side,ankle,(s*.245,.098,.366),'shin'+side)
    bone('tail'+side,joints['tail'+side],(s*.523,3.47,-.21),'head')
    bone('ear'+side,joints['ear'+side],(s*.363,3.89,.095),'head')
    bone('wing'+side,joints['wing'+side],(s*1.23,3.78,-.49),'root')
for name in ('bag','scarf','tag'):
    h=joints[name];bone(name,h,(h[0],h[1]-.443,h[2]),'root')
bpy.ops.object.mode_set(mode='OBJECT')

def bind(o,item,pivot,pos):
    up=pos[:,1]
    def group(n,amount):
        vg=o.vertex_groups.new(name=n)
        if amount is None:
            vg.add(list(range(len(pos))),1,'REPLACE')
            return
        w=np.rint(np.clip(amount,0.,1.)*128).astype(np.uint8)
        for k in np.unique(w):
            if k>0:vg.add(np.flatnonzero(w==k).tolist(),float(k)/128.,'REPLACE')
    if pivot.startswith('arm'):
        side=pivot[3:]
        fore=1-sstep(2.046,2.415,up)
        palm=1-sstep(1.717,1.92,up) if item=='body' else np.zeros_like(up)
        group(pivot,1-fore);group('forearm'+side,fore-palm);group('hand'+side,palm)
    elif pivot.startswith('leg'):
        side=pivot[3:]
        shin=1-sstep(.86,1.19,up);foot=1-sstep(.26,.5,up)
        group(pivot,1-shin);group('shin'+side,shin-foot);group('foot'+side,foot)
    else:
        group(pivot,None)
    mod=o.modifiers.new('Lumi | Motion','ARMATURE');mod.object=rig
    mod.use_deform_preserve_volume=True
    o.parent=rig
    o['wardrobe_part']=item

def tuck_under_hat(o,pos,pivot,item):
    # Mirror the game's head-space fit for the editable human file. Both
    # hidden channels of the collection are watched so F12 and Material
    # Preview respond when a new hat is enabled in the Outliner.
    if not item.startswith('hair'):return
    x,y,z=pos.T
    if float(np.max(y))<3.:return
    o.shape_key_add(name='Basis',from_mix=False)
    rx=x/.749
    rz=(z+.062)/.848
    r=np.maximum(.001,np.hypot(rx,rz))
    c=rz/r
    scale=np.minimum(1.,(.983-.43*sstep(4.113,4.79,y))/r)
    for hat in (4,3):
        cap=hat==4
        edge=(3.846+.302*c+.032*(2*c*c-1.)) if cap else (3.825+.187*c+.044*(2*c*c-1.))
        influence=sstep(edge-.588,edge+.013,y)
        m=1+(scale-1)*influence
        adjusted=np.stack([x*m,np.where(y>4.16,4.16+.318*(y-4.16),y),(z+.062)*m-.062],axis=1)
        key=o.shape_key_add(name='Cap fit' if cap else 'Beanie fit',from_mix=False)
        key.data.foreach_set('co',xyz(fit(adjusted,pivot,item)).ravel())
        driver=key.driver_add('value').driver
        for label,h in [('cap',4),('knit',3)]:
            for suffix,path in [('v','hide_viewport'),('r','hide_render')]:
                v=driver.variables.new()
                v.type='SINGLE_PROP';v.name=label+suffix
                v.targets[0].id_type='COLLECTION'
                v.targets[0].id=bpy.data.collections['hat'+str(h)]
                v.targets[0].data_path=path
        driver.expression='1-capv*capr' if cap else '(1-knitv*knitr)*capv*capr'
all_meshes=[]
for o in list(scene.objects):
    if o.type!='MESH':continue
    item,pivot,channel=o.name.split('.')
    if o.name=='body.head.nose':
        bpy.data.objects.remove(o,do_unlink=True)
        continue
    if o.name=='body.head.face':
        pos=replace(o,source['model']['body'])
        me=o.data
        uv=me.uv_layers.new(name='Lumi | Makeup')
        for poly in me.polygons:
            forward=all(pos[index,2]>.202 for index in poly.vertices)
            for i in poly.loop_indices:
                x,y,z=pos[me.loops[i].vertex_index]
                uv.data[i].uv=(.5+x*.5,.5+(y-3.643)*.5) if forward else (0.,0.)
    elif pivot.startswith('arm') and item=='body':
        pos=replace(o,source['model'][pivot])
    else:
        temp=np.empty(len(o.data.vertices)*3,np.float32)
        o.data.vertices.foreach_get('co',temp)
        pos=temp.reshape(-1,3)[:,[0,2,1]].copy()
        pos[:,2]*=-1
    out=fit(pos,pivot,item)
    o.data.vertices.foreach_set('co',xyz(out).ravel())
    o.data.update()
    bind(o,item,pivot,pos)
    tuck_under_hat(o,pos,pivot,item)
    all_meshes.append(o)
print('Fitted',len(all_meshes),'parts,',len(arm.bones),'bones',flush=True)


def linear(c):
    def convert(a):
        q=int(a,16)/255
        return q/12.92 if q<=.04045 else ((q+.055)/1.055)**2.4
    return tuple(convert(c[i:i+2]) for i in (0,2,4))+(1.,)
def paint(name,c,roughness):
    m=bpy.data.materials.get(name)
    if not m:
        print('No material',name)
        return
    rgb=linear(c)
    m.diffuse_color=rgb
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=rgb
    p.inputs['Roughness'].default_value=roughness
paint('skin','e8c6b8',.49)
paint('hair0 hair','251f20',.355)
paint('hair0 glint','382f30',.39)
face=bpy.data.objects['body.head.face'].active_material
nt=face.node_tree
tex=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
tex.interpolation='Linear'
tex.label='Lumi | Expression'
for j,label in enumerate(('Smile','Wink','Happy','Surprise')):
    im=bpy.data.images.load(str(ROOT/'Human'/f'face{j}.png'))
    im.name='Portrait '+label
    im.pack()
    im.use_fake_user=True
    if j==0:tex.image=im
for im in list(bpy.data.images):
    if im.name in ('Lumi Smile','Lumi Wink','Lumi Happy','Lumi Surprise'):
        bpy.data.images.remove(im,do_unlink=True)
next(n for n in nt.nodes if n.type=='MIX_RGB').inputs[1].default_value=linear('e8c6b8')
face.diffuse_color=linear('e8c6b8')
face.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.51
# Numbered collections can be toggled in the Outliner without re-binding the garments.
default=['body','Studio','Motion','top0','bottom4','shoes0','hair0']
for c in bpy.data.collections:
    c.hide_viewport=c.hide_render=c.name not in default
for key in ('Key','Fill','Rim'):
    light=bpy.data.objects[key]
    light.data.energy*=.72 if key!='Rim' else .99
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=.36
scene.render.fps=24
scene.frame_start=1;scene.frame_end=120
scene.render.resolution_x=1200;scene.render.resolution_y=1500
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.cycles.samples=24
scene.view_settings.view_transform='AgX'
camera=scene.camera
camera.data.ortho_scale=5.71
camera.location=(1.65,-13.,3.45)
camera.rotation_euler=(Vector((.021,0,2.35))-camera.location).to_track_quat('-Z','Y').to_euler()
exec(compile((ROOT/'studio.py').read_text(encoding='utf-8-sig'),'studio.py','exec'))
# A repeating greeting with shoulder roll, elbow curl, palm rotation, and follow-through.
basis={p.name:p.bone.matrix_local.to_3x3().normalized().to_quaternion() for p in rig.pose.bones}
previous={}
def rotation(name,z=0,x=0,y=0):
    q=Quaternion((0,-1,0),z) @ Quaternion((1,0,0),x) @ Quaternion((0,0,1),y)
    b=basis[name]
    local=b.inverted()@q@b
    if name in previous and local.dot(previous[name])<0:local.negate()
    previous[name]=local.copy()
    p=rig.pose.bones[name]
    p.rotation_mode='QUATERNION'
    p.rotation_quaternion=local
    p.keyframe_insert(data_path="rotation_quaternion",frame=f,group=name)
for f in range(1,122,3):
    t=(f-1)*2*pi/120
    def envelope(delay=0):
        return float(sstep(15+delay,38+delay,f)*(1.-sstep(71+delay,91+delay,f)))
    w=envelope()
    u=envelope(3)
    sway=sin(t*6-.28)
    rotation('root',-.012-.018*sin(t)-.031*w,.011*cos(t*2),.025+.043*w)
    rotation('head',.017+.031*sin(t)+.098*envelope(-3),-.022+.031*cos(2*t)-.044*w,.067-.069*w)
    rotation('arm1',.09+.011*sin(t)+.825*w,.075-.295*w,0)
    rotation('forearm1',-.057+(1.955+.262*sway)*u,-.224+.05*u,0)
    rotation('hand1',.092*sin(t*6-.65)*u,.046*u,-.43+1.82*u)
    rotation('arm-1',-.026-.044*w-.011*sin(t),-.035-.02*w,0)
    rotation('forearm-1',.057,-.104-.029*cos(2*t),0)
    rotation('hand-1',0,0,.43)
    for s in (-1,1):
        rotation('tail'+str(s),s*.021*sin(2*t+.38),.024*sin(2*t+.15))
        rotation('ear'+str(s),.039*sin(2*t+.21),.014*sin(t))
        rotation('wing'+str(s),s*.042*cos(t*2),0,s*.044*sin(t*2))
    rotation('tag',.032*cos(t+.68),.015*sin(2*t))
    rotation('bag',.013*cos(t+.41),.015*sin(2*t))
    rotation('scarf',.018*cos(t+.48),.02*sin(2*t))
if rig.animation_data and rig.animation_data.action:
    rig.animation_data.action.name='Lumi | Hello (5 seconds)'
for frame,label in ((1,'Stand'),(16,'Raise'),(43,'Wave'),(73,'Relax'),(121,'Loop')):
    scene.timeline_markers.new(label,frame=frame)
scene.frame_set(1)
rig.show_in_front=False
rig.select_set(False)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_rotation=camera.rotation_euler.to_quaternion()
            v.region_3d.view_location=(0,0,2.396)
            v.region_3d.view_distance=7.81
            v.region_3d.view_perspective='ORTHO'
            v.overlay.show_overlays=False
            v.shading.type='MATERIAL'
            v.shading.color_type='MATERIAL'
        elif area.type=='OUTLINER':
            a=area.spaces.active
            if hasattr(a,'show_restrict_column_viewport'):a.show_restrict_column_viewport=True
            if hasattr(a,'show_restrict_column_render'):a.show_restrict_column_render=True
scene['About']='Lumi Closet | Human. Space plays a 5 s greeting. Read the included README for editing tips.'
readme=bpy.data.texts.new('README · 루미 클로젯')
readme.write("""루미 클로젯 | 사람형 아바타
스페이스 바로 인사 동작을 재생합니다. F12로 현재 프레임을 렌더링합니다.
기본 컬렉션은 body, Motion, Studio입니다. Photo Set은 렌더링 전용 사진관입니다. 보이는 의상을 바꾸려면 번호가 붙은 컬렉션의 모니터와 카메라 아이콘을 함께 바꾸세요.
top 상의 · bottom 하의 · shoes 신발 · hair 헤어 · hat 머리 장식 · acc 소품
hat4 워시드 볼캡 또는 hat3 소프트 비니를 표시하면 자동으로 헤어가 안쪽으로 들어갑니다. 두 모자를 동시에 켜면 볼캡에 맞춥니다.
Motion의 Lumi Rig를 선택하고 오버레이를 켜면 뼈를 볼 수 있습니다. 포즈 모드에서 관절을 편집하세요.
표정을 바꾸려면 body.head.face의 이미지 텍스처 노드에서 Portrait로 시작하는 이미지 네 개 중 하나를 선택하세요.
편집용 파일은 웹 게임과 별개로 저장됩니다. 렌더 재질, 가려지는 부위와 움직임은 웹 버전과 차이가 있습니다.
""")
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Lumi Human.blend'),compress=True)
if 'preview' in sys.argv:
    scene.cycles.samples=6
    scene.render.resolution_percentage=52
    for frame,name in ((1,'human-blender'),(43,'human-wave')):
        scene.frame_set(frame)
        scene.render.filepath=str(ROOT/(name+'.png'))
        bpy.ops.render.render(write_still=True)

