# Data-driven Blender shots made of painted layers (ChatGPT PNGs) in real 3D space.
# Each shot: a background plate + transparent character cards at different depths, a moving 3D camera with depth of field,
# volumetric fog / light rays, and real 3D effects (particles: sparkles, embers, rain, petals, dust; lightning; moon arc;
# glowing orb; flying arrow). Cards are self-lit (emission) so the painted look is kept; lights only light the fog.
#
# Run: ~/tools/blender-4.2.23-linux-x64/blender -b -P scripts/blender/layer_shots.py -- <shots.json> <img dir> <out dir> [shot names...] [--still] [--res 100]
# shots.json: {"fps":30,"w":1080,"h":1920,"shots":[{...}]}, shot fields:
#   name, dur (s), lens (40), world ([r,g,b], strength)
#   cam: {push: metres forward, dx, dz, rz:[deg start,end], rx:[deg,deg], ease: true}
#   bg: {img, dist (m from camera), cover (1.3), cy (0.5), glow (1), tint [r,g,b]}
#   layers: [{img, dist, cx (-0.5..0.5 of view width), cy (0 bottom..1 top of view, card centre), h (fraction of view height),
#             glow, tint, focus (DOF target), bob (m), sway (deg), breathe (bool),
#             keys: [[t, dcx, dcy, dist_delta, alpha, scale]] (relative offsets in view fractions, interpolated)}]
#   fog: {density, color}, rays: {from:[x,y,z] relative to camera, energy, color, size}
#   fx: [{type: sparkles|embers|rain|petals|dust|snowstars, at:[cx,cy,dist], spread:[w,h], count, start, color, size},
#        {type: lightning, times:[s...]}, {type: moon, from:[cx,cy], to:[cx,cy], dist, size},
#        {type: orb, at:[cx,cy,dist], size, start}, {type: arrow, from:[cx,cy,dist], to:[cx,cy,dist], start, dur},
#        {type: glow, at:[cx,cy,dist], energy, color, start}]
import bpy, sys, math, json, os, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SPEC, IMG, OUT = argv[0], argv[1], argv[2]
STILL = '--still' in argv
RES = int(argv[argv.index('--res') + 1]) if '--res' in argv else 100
ONLY = [a for a in argv[3:] if not a.startswith('--') and not a.isdigit()]
spec = json.load(open(SPEC))
FPS = spec.get('fps', 30)
CAM0 = Vector((0, -3, 1.2))
TAN = None


def reset(shot):
    global TAN
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = spec.get('w', 1080), spec.get('h', 1920), RES
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, max(2, round(shot['dur'] * FPS))
    sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    e = sc.eevee
    e.use_volumetric_shadows = True; e.volumetric_tile_size = '8'; e.volumetric_samples = 32; e.taa_render_samples = 12
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    col, strength = shot.get('world', [[0.01, 0.015, 0.04], 0.4])
    w.node_tree.nodes['Background'].inputs[0].default_value = (*col, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = strength
    lens = shot.get('lens', 40)
    TAN = 18 / lens  # half view height per metre (sensor 36 mm fitted to the long side = height)
    return sc


def view(cx, cy, dist):
    """screen fractions -> world position at distance dist in front of the starting camera"""
    hh = dist * TAN
    hw = hh * 9 / 16
    return Vector((CAM0.x + cx * 2 * hw, CAM0.y + dist, CAM0.z + (cy - 0.5) * 2 * hh)), 2 * hh


def emit_mat(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1); em.inputs[1].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], o.inputs[0])
    return m, em


def card(name, file, loc, height, glow=1.0, tint=(1, 1, 1)):
    img = bpy.data.images.load(os.path.join(IMG, file))
    w, h = img.size
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=(math.radians(90), 0, 0))
    ob = bpy.context.object; ob.name = name
    ob.scale = (height * w / h, height, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True
    if hasattr(m, 'surface_render_method'): m.surface_render_method = 'BLENDED'
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; tex.interpolation = 'Cubic'; tex.extension = 'CLIP'
    mul = nt.nodes.new('ShaderNodeMixRGB'); mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1; mul.inputs[2].default_value = (*tint, 1)
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = glow
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    fade = nt.nodes.new('ShaderNodeMath'); fade.operation = 'MULTIPLY'; fade.inputs[1].default_value = 1.0; fade.name = 'fade'
    mix = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'], mul.inputs[1]); nt.links.new(mul.outputs[0], em.inputs[0])
    nt.links.new(tex.outputs['Alpha'], fade.inputs[0]); nt.links.new(fade.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs[0])
    ob.data.materials.append(m); ob.visible_shadow = False
    return ob, fade


def lerp_keys(keys, t):
    if t <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / max(1e-6, b[0] - a[0]); u = u * u * (3 - 2 * u)
            return [x + (y - x) * u for x, y in zip(a[1:], b[1:])]
    return keys[-1][1:]


def particles(name, loc, size, count, inst, start, end, life, vel, gravity=0.0, brown=0.0, sz=1.0, szr=0.5, down=False, seed=1):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=(math.radians(180) if down else 0, 0, 0))
    em = bpy.context.object; em.name = name; em.scale = (size[0], size[1], 1)
    mod = em.modifiers.new(name, 'PARTICLE_SYSTEM'); ps = em.particle_systems[0]; ps.seed = seed; s = ps.settings
    s.count = count; s.frame_start = start; s.frame_end = end; s.lifetime = life; s.lifetime_random = 0.4
    s.emit_from = 'FACE'; s.physics_type = 'NEWTON'; s.normal_factor = vel; s.factor_random = vel * 0.3
    s.effector_weights.gravity = gravity; s.brownian_factor = brown
    s.render_type = 'OBJECT'; s.instance_object = inst; s.particle_size = sz; s.size_random = szr
    s.use_rotations = False
    em.show_instancer_for_render = False; em.show_instancer_for_viewport = False
    return em


def dot(name, color, strength, radius, stretch=1.0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=radius, location=(0, 0, -200))
    o = bpy.context.object; o.name = name; o.scale = (1, 1, stretch); o.visible_shadow = False
    m, _ = emit_mat(name, color, strength); o.data.materials.append(m)
    return o


def build(shot):
    sc = reset(shot)
    N = sc.frame_end
    cam_spec = shot.get('cam', {})
    bpy.ops.object.camera_add(location=CAM0)
    cam = bpy.context.object; sc.camera = cam
    cam.data.lens = shot.get('lens', 40); cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
    rz, rx = cam_spec.get('rz', [0, 0]), cam_spec.get('rx', [0, 0])
    for f, u in ((1, 0.0), (N, 1.0)):
        cam.location = CAM0 + Vector((cam_spec.get('dx', 0) * u, cam_spec.get('push', 0.8) * u, cam_spec.get('dz', 0) * u))
        cam.rotation_euler = (math.radians(90 + rx[0] + (rx[1] - rx[0]) * u), 0, math.radians(rz[0] + (rz[1] - rz[0]) * u))
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
    for fc in cam.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'; kp.easing = 'EASE_IN_OUT' if cam_spec.get('ease', True) else 'AUTO'

    # background plate
    b = shot['bg']
    loc, vh = view(b.get('cx', 0), b.get('cy', 0.5), b['dist'])
    card('bg', b['img'], loc, vh * b.get('cover', 1.3), b.get('glow', 1.0), b.get('tint', [1, 1, 1]))

    focus = None
    for i, L in enumerate(shot.get('layers', [])):
        loc, vh = view(L.get('cx', 0), L.get('cy', 0.5), L['dist'])
        H = vh * L.get('h', 0.5)
        ob, fade = card(f"L{i}", L['img'], loc, H, L.get('glow', 1.0), L.get('tint', [1, 1, 1]))
        if L.get('focus'): focus = ob
        keys = L.get('keys')
        bob, sway, breathe = L.get('bob', 0), L.get('sway', 0), L.get('breathe', False)
        aspect = ob.scale[0] / ob.scale[1]
        for f in range(1, N + 1, 2):
            t = (f - 1) / FPS
            dcx, dcy, dd, alpha, scl = lerp_keys(keys, t) if keys else (0, 0, 0, 1, 1)
            p, vh2 = view(L.get('cx', 0) + dcx, L.get('cy', 0.5) + dcy, L['dist'] + dd)
            p.z += math.sin(t * 1.6 + i) * bob
            ob.location = p
            s = scl * (1 + (math.sin(t * 2.4 + i) * 0.008 if breathe else 0))
            ob.scale = (aspect * H * scl, H * s, 1)
            ob.rotation_euler = (math.radians(90), math.radians(math.sin(t * 1.1 + i) * sway), 0)
            ob.keyframe_insert('location', frame=f); ob.keyframe_insert('scale', frame=f); ob.keyframe_insert('rotation_euler', frame=f)
            fade.inputs[1].default_value = alpha; fade.inputs[1].keyframe_insert('default_value', frame=f)
    if focus is not None:
        cam.data.dof.use_dof = True; cam.data.dof.focus_object = focus; cam.data.dof.aperture_fstop = shot.get('fstop', 2.8)

    # fog
    fog = shot.get('fog', {'density': 0.006, 'color': [0.7, 0.78, 1.0]})
    if fog.get('density', 0) > 0:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 15, 2)); fb = bpy.context.object; fb.scale = (60, 60, 30)
        fm = bpy.data.materials.new('fog'); fm.use_nodes = True; nt = fm.node_tree; nt.nodes.clear()
        pv = nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = fog['density']; pv.inputs['Color'].default_value = (*fog.get('color', [0.7, 0.78, 1]), 1)
        o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(pv.outputs[0], o.inputs['Volume']); fb.data.materials.append(fm)
    r = shot.get('rays')
    if r:
        bpy.ops.object.light_add(type='SPOT', location=CAM0 + Vector(r['from']))
        sp = bpy.context.object; sp.data.energy = r.get('energy', 25000); sp.data.color = r.get('color', [0.75, 0.82, 1.0])
        sp.data.spot_size = math.radians(r.get('size', 40)); sp.data.shadow_soft_size = 0.5
        sp.rotation_mode = 'QUATERNION'; sp.rotation_quaternion = (CAM0 + Vector((0, 8, -1)) - sp.location).to_track_quat('-Z', 'Y')

    for k, fx in enumerate(shot.get('fx', [])):
        T = fx['type']; st = round(fx.get('start', 0) * FPS) + 1
        if T in ('sparkles', 'embers', 'dust', 'petals', 'rain'):
            cx, cy, d = fx.get('at', [0, 0.3, 6])
            sw, shh = fx.get('spread', [1.0, 0.2])
            loc, vh = view(cx, cy, d)
            vw = vh * 9 / 16
            col = fx.get('color', {'sparkles': [0.75, 0.85, 1], 'embers': [1, 0.55, 0.2], 'dust': [1, 0.9, 0.7], 'petals': [1, 0.85, 0.9], 'rain': [0.7, 0.8, 1]}[T])
            if T == 'rain':
                inst = dot(f'drop{k}', col, 0.9, 0.0025, stretch=40)
                particles(f'p{k}', loc + Vector((0, 0, vh * 0.7)), (vw * sw * 1.6, d * 0.6), fx.get('count', 3000), inst, -60, N, 40, 9, gravity=0.4, down=True, sz=1, szr=0.3, seed=k)
            else:
                spec_ = {'sparkles': (0.02, 12, 0.25, 0.0, 0.35), 'embers': (0.016, 3.5, 0.5, -0.05, 0.25), 'dust': (0.006, 1.2, 0.06, 0.0, 0.08), 'petals': (0.03, 1.5, 0.1, 0.12, 0.3)}[T]
                rad, stren, vel, grav, brown = spec_
                inst = dot(f'd{k}', col, fx.get('glow', stren), fx.get('size', rad))
                particles(f'p{k}', loc - Vector((0, 0, vh * shh * 0.5)) if T != 'petals' else loc + Vector((0, 0, vh * 0.5)), (vw * sw, max(0.3, d * 0.3)),
                          fx.get('count', 160), inst, st - (90 if fx.get('prewarm', T != 'sparkles') else 0), N, fx.get('life', 120), vel if T != 'petals' else -0.1,
                          gravity=grav, brown=brown, sz=1, szr=0.6, down=(T == 'petals'), seed=k + 3)
        elif T == 'lightning':
            bpy.ops.object.light_add(type='SUN', location=(0, 0, 20)); L = bpy.context.object
            L.data.color = (0.75, 0.75, 1.0); L.data.angle = 0.3
            L.rotation_euler = (math.radians(30), 0, math.radians(20))
            L.data.energy = 0; L.data.keyframe_insert('energy', frame=1)
            wbg = sc.world.node_tree.nodes['Background'].inputs[1]; base = wbg.default_value
            wbg.keyframe_insert('default_value', frame=1)
            for tt in fx['times']:
                f0 = round(tt * FPS) + 1
                for df, en, wb in ((-1, 0, base), (0, 40, base * 12), (2, 5, base * 3), (3, 30, base * 9), (7, 0, base)):
                    L.data.energy = en; L.data.keyframe_insert('energy', frame=f0 + df)
                    wbg.default_value = wb; wbg.keyframe_insert('default_value', frame=f0 + df)
        elif T == 'moon':
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, segments=48, ring_count=24); m = bpy.context.object; m.visible_shadow = False
            mm, _ = emit_mat('moon', [0.95, 0.95, 1.0], 3); m.data.materials.append(mm); d = fx.get('dist', 40)
            for f in range(1, N + 1, 3):
                u = (f - 1) / max(1, N - 1)
                a, b2 = fx['from'], fx['to']
                cx = a[0] + (b2[0] - a[0]) * u; cy = a[1] + (b2[1] - a[1]) * u + math.sin(u * math.pi) * fx.get('arc', 0.12)
                p, vh = view(cx, cy, d); m.location = p; s = vh * fx.get('size', 0.045)
                m.scale = (s, s, s); m.keyframe_insert('location', frame=f); m.keyframe_insert('scale', frame=f)
            bpy.ops.object.light_add(type='POINT'); gl = bpy.context.object; gl.parent = m; gl.data.energy = 30000; gl.data.color = (0.8, 0.85, 1); gl.data.shadow_soft_size = 3
        elif T == 'orb':
            cx, cy, d = fx['at']; p, vh = view(cx, cy, d)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=p, segments=48, ring_count=24); o = bpy.context.object; o.visible_shadow = False
            om = bpy.data.materials.new('orb'); om.use_nodes = True; om.surface_render_method = 'BLENDED'; nt = om.node_tree; nt.nodes.clear()
            lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = 0.35
            inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
            em2 = nt.nodes.new('ShaderNodeEmission'); em2.inputs[0].default_value = (0.35, 0.55, 1.0, 1); em2.inputs[1].default_value = 2.5
            tr2 = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); oo = nt.nodes.new('ShaderNodeOutputMaterial')
            nt.links.new(lw.outputs['Facing'], inv.inputs[1]); nt.links.new(inv.outputs[0], mx.inputs[0])
            nt.links.new(tr2.outputs[0], mx.inputs[1]); nt.links.new(em2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], oo.inputs[0])
            o.data.materials.append(om)
            bpy.ops.object.light_add(type='POINT', location=p - Vector((0, 0.3, 0))); gl = bpy.context.object; gl.data.color = (0.5, 0.65, 1.0); gl.data.shadow_soft_size = 0.5
            for f in range(1, N + 1, 2):
                t = (f - st) / FPS; on = 0 if f < st else min(1, t * 1.5)
                s = vh * fx.get('size', 0.05) * on * (1 + 0.12 * math.sin(t * 6))
                o.scale = (s, s, s); o.keyframe_insert('scale', frame=f)
                gl.data.energy = 1200 * on * (1 + 0.3 * math.sin(t * 6)); gl.data.keyframe_insert('energy', frame=f)
            inst = dot('orbspark', [0.8, 0.9, 1], 30, 0.012)
            particles('orbp', p - Vector((0, 0, 0.05)), (vh * 0.06, vh * 0.06), 120, inst, st, N, 40, 0.25, brown=0.6, seed=9)
        elif T == 'arrow':
            a, b2 = fx['from'], fx['to']; f0 = round(fx['start'] * FPS) + 1; f1 = f0 + round(fx.get('dur', 0.4) * FPS)
            pa, vh = view(*a); pb, _ = view(*b2)
            ar = dot('arrow', [1, 0.85, 0.45], 40, 0.03, stretch=1)
            dirv = (pb - pa); ar.rotation_mode = 'QUATERNION'; ar.rotation_quaternion = dirv.to_track_quat('Z', 'Y')
            ln = dirv.length * 0.25 / 0.03
            for f, p, sc_ in ((f0 - 1, pa, 0.0), (f0, pa, 1.0), (f1, pb, 1.0), (f1 + 1, pb, 0.0)):
                ar.location = p; ar.scale = (sc_, sc_, sc_ * ln); ar.keyframe_insert('location', frame=f); ar.keyframe_insert('scale', frame=f)
            # light follows the arrow by keys (parenting to the 0/stretched-scale arrow made Eevee take 5 min/frame)
            bpy.ops.object.light_add(type='POINT', location=pa); gl = bpy.context.object; gl.data.color = (1, 0.8, 0.4); gl.data.use_shadow = False
            for f, p, e in ((f0 - 1, pa, 0), (f0, pa, 3000), (f1, pb, 3000), (f1 + 1, pb, 0)):
                gl.location = p; gl.keyframe_insert('location', frame=f); gl.data.energy = e; gl.data.keyframe_insert('energy', frame=f)
        elif T == 'glow':
            cx, cy, d = fx['at']; p, vh = view(cx, cy, d)
            bpy.ops.object.light_add(type='POINT', location=p); gl = bpy.context.object
            gl.data.color = fx.get('color', [0.55, 0.65, 1.0]); gl.data.shadow_soft_size = 1.5
            for f in range(1, N + 1, 3):
                t = (f - st) / FPS; on = 0 if f < st else min(1, t)
                gl.data.energy = fx.get('energy', 2000) * on * (1 + 0.2 * math.sin(t * 3)); gl.data.keyframe_insert('energy', frame=f)
    return sc


for shot in spec['shots']:
    if ONLY and shot['name'] not in ONLY:
        continue
    sc = build(shot)
    od = os.path.join(OUT, shot['name']); os.makedirs(od, exist_ok=True)
    if STILL:
        sc.frame_set(max(1, sc.frame_end // 2)); sc.render.filepath = os.path.join(OUT, f"_still_{shot['name']}.png")
        bpy.ops.render.render(write_still=True)
    else:
        sc.render.filepath = os.path.join(od, 'f_')
        bpy.ops.render.render(animation=True)
    print('SHOT DONE', shot['name'])
