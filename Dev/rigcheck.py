"""Check the saved rig on disk without saving any changes."""
import bpy,sys,json
from pathlib import Path
root=Path(__file__).resolve().parent
scene=bpy.context.scene
assert Path(bpy.data.filepath).name=='Lumi Human.blend'
rig=bpy.data.objects['Lumi Rig']
assert rig.type=='ARMATURE' and len(rig.data.bones)==24 and rig.animation_data.action
imgs=[im for im in bpy.data.images if im.name.startswith('Portrait ')]
assert len(imgs)==4 and all(a.packed_file and a.packed_file.size>100000 for a in imgs)
assert not any(i.source=='FILE' and not i.packed_file for i in bpy.data.images)
parts=[o for o in scene.objects if o.type=='MESH' and o.get('wardrobe_part')]
import struct,zlib
stream=zlib.decompress((root/'lumi.bin').read_bytes())
raw=json.loads(stream[4:4+struct.unpack_from('<I',stream)[0]])
expected={'.'.join(x[:3]) for x in raw}-{'body.head.nose'}
assert {o.name for o in parts}==expected
assert len(parts)>=300 and all(o.parent==rig and o.modifiers['Lumi | Motion'].object==rig and o.vertex_groups for o in parts)
# The ten doll-only hairstyles share their ids with hair0-hair9 and are not separate items.
kinds={o['wardrobe_part'] for o in parts}
assert len({k for k in kinds if not k.startswith('doll')})==71 and len(kinds)==81
def coords(f):
    scene.frame_set(f)
    return [rig.pose.bones[n].tail.copy() for n in ('hand1','arm1','head','root')]
a,b,c=coords(1),coords(43),coords(121)
assert (a[0]-b[0]).length>1.43
assert max((x-y).length for x,y in zip(a,c))<1e-5
assert len(scene.timeline_markers)==5
print('Verified',len(parts),'meshes, 70 items, 4 embedded portraits, 24 joints and a seamless 120-frame motion.',flush=True)
report={'meshParts':len(parts),'items':70,'packedPortraits':len(imgs),'bones':len(rig.data.bones),'loopFrames':scene.frame_end,'loopFPS':scene.render.fps,'waveDeltaMeters':round((a[0]-b[0]).length*scene.unit_settings.scale_length,4)}
(root/'QA'/'rig.json').write_text(json.dumps(report,indent=2),encoding='utf8')
# Check actual, reloaded collection drivers. Do not modify the saved file.
locks=[o for o in parts if o['wardrobe_part']=='hair8' and o.data.shape_keys]
assert locks
cap=bpy.data.collections['hat4']
knit=bpy.data.collections['hat3']
for name in ['hat4','hat3','none']:
    cap.hide_render=name!='hat4'
    knit.hide_render=name!='hat3'
    bpy.data.collections['hair8'].hide_viewport=False
    scene.frame_set(1)
    bpy.context.view_layer.update()
    for o in locks:
        keys=o.data.shape_keys.key_blocks
        assert (keys['Cap fit'].value>.99)==(name=='hat4'),(name,o.name,keys['Cap fit'].value)
        assert (keys['Beanie fit'].value>.99)==(name=='hat3'),(name,o.name,keys['Beanie fit'].value)
print('Verified automatic cap, beanie and uncovered hair fit in the saved Blender file.',flush=True)
if 'preview' in sys.argv:
    scene.cycles.samples=8
    scene.render.resolution_percentage=52
    for asset,outfit,frame in [('runway',('top2','bottom0','hair8','hat4','shoes1'),1),('hanok',('top6','bottom6','hair2','hat8','acc3','shoes7'),1),('orbit',('top9','bottom9','hair9','hat9','acc9','shoes9'),43)]:
        for col in bpy.data.collections:
            if col.name not in ['Motion','body','Studio','Photo Set']:col.hide_render=col.name not in outfit
        scene.frame_set(frame)
        scene.render.filepath=str(root/'QA'/('blender-'+asset+'.png'))
        bpy.ops.render.render(write_still=True)

