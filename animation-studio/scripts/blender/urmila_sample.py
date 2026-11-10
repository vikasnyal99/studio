# Blender 4.2 scene for the Urmila "real Blender" sample (9:16, 9.5 s).
# Painted layers (ChatGPT 3D-look PNGs) become cards at different depths; real 3D camera dolly,
# volumetric fog + moon rays, glow lights, floating sparkles, Nidra Devi rising and floating.
# Run: ~/tools/blender-4.2.23-linux-x64/blender -b -P scripts/blender/urmila_sample.py -- <img dir> <out dir> [engine] [res%]
import bpy, sys, math, random, os

argv = sys.argv[sys.argv.index('--') + 1:]
IMG, OUT = argv[0], argv[1]
ENGINE = argv[2] if len(argv) > 2 else 'BLENDER_EEVEE_NEXT'
RES = int(argv[3]) if len(argv) > 3 else 100
FPS, SEC = 30, 9.5
N = int(FPS * SEC)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = ENGINE
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, RES
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, N
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, 'f_')
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
if ENGINE == 'BLENDER_EEVEE_NEXT':
    e = sc.eevee
    e.use_volumetric_shadows = True
    e.volumetric_tile_size = '4'
    e.volumetric_samples = 64
    e.taa_render_samples = 32
    e.use_bloom = True if hasattr(e, 'use_bloom') else False
else:
    sc.cycles.samples = 24
    sc.cycles.use_denoising = True
    sc.cycles.device = 'CPU'

world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.01, 0.015, 0.04, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.4


def key(obj, path, frame, value, idx=None):
    if idx is None:
        setattr(obj, path, value) if not isinstance(value, (tuple, list)) else setattr(obj, path, value)
        obj.keyframe_insert(path, frame=frame)
    else:
        getattr(obj, path)[idx] = value
        obj.keyframe_insert(path, index=idx, frame=frame)


def card(name, file, x, y, z, height, glow=1.0, tint=(1, 1, 1)):
    img = bpy.data.images.load(os.path.join(IMG, file))
    w, h = img.size
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z), rotation=(math.radians(90), 0, 0))
    ob = bpy.context.object; ob.name = name
    ob.scale = (height * w / h, height, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if hasattr(m, 'surface_render_method'):
        m.surface_render_method = 'BLENDED'
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; tex.interpolation = 'Cubic'
    mul = nt.nodes.new('ShaderNodeMixRGB'); mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
    mul.inputs[2].default_value = (*tint, 1)
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = glow
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    fade = nt.nodes.new('ShaderNodeMath'); fade.operation = 'MULTIPLY'; fade.inputs[1].default_value = 1.0; fade.name = 'fade'
    mix = nt.nodes.new('ShaderNodeMixShader')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'], mul.inputs[1]); nt.links.new(mul.outputs[0], em.inputs[0])
    nt.links.new(tex.outputs['Alpha'], fade.inputs[0]); nt.links.new(fade.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    return ob, m


# layers (camera looks along +Y)
bg, _ = card('bg', 'u3d_bg.png', 0, 30, 4.0, 40, glow=0.9)
mid, _ = card('mid', 'u3d_mid.png', 0, 14, 2.2, 21, glow=0.75, tint=(0.8, 0.88, 1.0))
nid, nidm = card('nidra', 'u3d_nidra.png', 1.2, 8, 2.9, 5.2, glow=1.3)
lak, _ = card('lakshman', 'u3d_lakshman.png', -0.9, 5, -0.25, 3.6, glow=0.8, tint=(0.78, 0.85, 1.0))
fg, _ = card('fg', 'u3d_fg.png', 0, 2.2, 0.6, 7.5, glow=0.55, tint=(0.6, 0.7, 0.9))

# Nidra: rise out of the mist at 1.3 s, then float
appear = int(1.3 * FPS)
fadeN = nidm.node_tree.nodes['fade']
fadeN.inputs[1].default_value = 0.0; fadeN.inputs[1].keyframe_insert('default_value', frame=appear)
fadeN.inputs[1].default_value = 1.0; fadeN.inputs[1].keyframe_insert('default_value', frame=appear + 40)
for f in range(1, N + 1, 5):
    t = f / FPS
    rise = 0 if f >= appear + 45 else (-1.2 if f < appear else -1.2 * (1 - (f - appear) / 45) ** 2)
    nid.location = (1.2 + math.sin(t * 0.9) * 0.08, 8, 2.6 + rise + math.sin(t * 1.6) * 0.12)
    nid.rotation_euler = (math.radians(90), math.sin(t * 1.1) * 0.035, 0)
    nid.keyframe_insert('location', frame=f); nid.keyframe_insert('rotation_euler', frame=f)
# Lakshman: breathing
for f in range(1, N + 1, 4):
    s = 1 + math.sin(f / FPS * 2.4) * 0.008
    lak.scale[1] = 3.6 * s; lak.keyframe_insert('scale', index=1, frame=f)

# fog volume
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 12, 2))
fog = bpy.context.object; fog.name = 'fog'; fog.scale = (40, 40, 16)
fm = bpy.data.materials.new('fog'); fm.use_nodes = True; nt = fm.node_tree; nt.nodes.clear()
pv = nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = 0.006
pv.inputs['Color'].default_value = (0.7, 0.78, 1.0, 1)
o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(pv.outputs[0], o.inputs['Volume'])
fog.data.materials.append(fm)

# moon rays: spot from behind, upper right
bpy.ops.object.light_add(type='SPOT', location=(4, 26, 12))
moon = bpy.context.object; moon.data.energy = 25000; moon.data.color = (0.75, 0.82, 1.0)
moon.data.spot_size = math.radians(40); moon.data.shadow_soft_size = 0.5
moon.rotation_euler = (math.radians(-60), 0, math.radians(160))
dirv = (0 - 4, 6 - 26, 0 - 12)
moon.rotation_mode = 'QUATERNION'
from mathutils import Vector
moon.rotation_quaternion = Vector(dirv).to_track_quat('-Z', 'Y')
# Nidra glow (point light that follows her, pulses, starts at appear)
bpy.ops.object.light_add(type='POINT', location=(1.4, 7.5, 2.4))
gl = bpy.context.object; gl.data.color = (0.55, 0.65, 1.0); gl.data.shadow_soft_size = 1.5
gl.parent = nid
gl.location = (0, 0, -0.4)
for f in range(1, N + 1, 5):
    t = f / FPS
    gl.data.energy = 0 if f < appear else min(1, (f - appear) / 30) * (2200 + math.sin(t * 3) * 500)
    gl.data.keyframe_insert('energy', frame=f)

# sparkles
spm = bpy.data.materials.new('spark'); spm.use_nodes = True; nt = spm.node_tree; nt.nodes.clear()
se = nt.nodes.new('ShaderNodeEmission'); se.inputs[0].default_value = (0.75, 0.85, 1.0, 1); se.inputs[1].default_value = 40
so = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(se.outputs[0], so.inputs[0])
random.seed(4)
for i in range(70):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.018)
    sp = bpy.context.object; sp.data.materials.append(spm); sp.visible_shadow = False
    x0, y0, z0 = 1.4 + random.uniform(-1.6, 1.6), 8 + random.uniform(-2.5, 1.5), random.uniform(0, 4)
    speed, ph = random.uniform(0.12, 0.35), random.uniform(0, 6.28)
    start = appear + random.randint(0, 40)
    for f in range(1, N + 1, 6):
        t = (f - start) / FPS
        on = 0 if f < start else min(1, t * 2)
        sp.location = (x0 + math.sin(t + ph) * 0.15, y0, z0 + t * speed)
        s = on * (0.6 + 0.4 * math.sin(t * 3 + ph))
        sp.scale = (s, s, s)
        sp.keyframe_insert('location', frame=f); sp.keyframe_insert('scale', frame=f)

# camera: dolly in + slight arc, shallow depth of field on Lakshman
bpy.ops.object.camera_add(location=(0.6, -3.5, 1.1))
cam = bpy.context.object; sc.camera = cam
cam.data.lens = 40
cam.data.dof.use_dof = True; cam.data.dof.focus_object = lak; cam.data.dof.aperture_fstop = 2.8
for f, (x, y, z, rx, rz) in [(1, (0.8, -4.0, 1.4, 88, 3)), (int(4.7 * FPS), (0.2, -2.6, 1.2, 89, 0)), (N, (-0.3, -1.4, 1.05, 91.5, -3))]:
    cam.location = (x, y, z); cam.rotation_euler = (math.radians(rx), 0, math.radians(rz))
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
for fc in cam.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = 'BEZIER'; kp.easing = 'EASE_IN_OUT'

if '--still' in sys.argv:
    for f in (20, 90, 200, 270):
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'still_{f:03d}.png')
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
