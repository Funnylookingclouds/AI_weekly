"""Shared helpers for AI Bounce Blender scenes (bpy 5.3, Cycles CPU).
Usage in a scene script:  from kit import *;  setup(); ...;  camera_path(keys); run(OUT)
CLI for every scene:  <scene>.py <outdir> [start end] [samples]   (env STILLS=1,90 renders stills only)
"""
import bpy, math, os, sys, random
from mathutils import Vector

ARGS = sys.argv[1:]
OUT = ARGS[0] if ARGS else "/tmp/scene"
START = int(ARGS[1]) if len(ARGS) > 1 else 1
END = int(ARGS[2]) if len(ARGS) > 2 else 180
SAMPLES = int(ARGS[3]) if len(ARGS) > 3 else 14
R = math.radians


def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def setup(exposure=0.4, look="AgX - Punchy", w=720, h=1280):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = 100
    sc.render.fps = 30; sc.frame_start, sc.frame_end = START, END
    sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = look; sc.view_settings.exposure = exposure
    random.seed(11)
    return sc


def mat(name, col, rough=0.8, metal=0.0, emit=None, estr=0.0, noise=0.0, ncol=None, nscale_w=False, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = estr
    if noise:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = noise; n.inputs["Detail"].default_value = 3
        r = nt.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*(ncol or [c * 0.75 for c in col]), 1)
        nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    return m


def img_mat(name, path, estr=0.0, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    if estr:
        nt.links.new(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = estr
    return m


def emis(name, col, s):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*col, 1); e.inputs["Strength"].default_value = s
    nt.links.new(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    return m


def _put(o, m):
    if m is not None: o.data.materials.append(m)
    return o


def box(loc, size, m, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 2
    return _put(o, m)


def cyl(loc, r, d, m, rot=(0, 0, 0), v=24, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, rotation=rot, vertices=v); o = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    return _put(o, m)


def cone(loc, r1, r2, d, m, rot=(0, 0, 0), v=24):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, rotation=rot, vertices=v); o = bpy.context.object
    bpy.ops.object.shade_smooth(); return _put(o, m)


def sphere(loc, r, m, seg=24, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=r, segments=seg, ring_count=seg // 2); o = bpy.context.object
    o.scale = scale; bpy.ops.object.shade_smooth(); return _put(o, m)


def torus(loc, R1, r2, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=R1, minor_radius=r2, major_segments=48, minor_segments=16)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return _put(o, m)


def plane(loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(location=loc, rotation=rot); o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, 1); bpy.ops.object.transform_apply(scale=True); return _put(o, m)


def text(s, loc, size, m, rot=(R(90), 0, 0), ext=0.01, font=None):
    bpy.ops.object.text_add(location=loc, rotation=rot); o = bpy.context.object
    o.data.body = s; o.data.size = size; o.data.extrude = ext; o.data.align_x = "CENTER"; o.data.align_y = "CENTER"
    return _put(o, m)


def light(kind, loc, energy, col="#ffffff", rot=(0, 0, 0), size=None, spot=None, shadow=True):
    bpy.ops.object.light_add(type=kind, location=loc, rotation=rot); o = bpy.context.object
    o.data.energy = energy; o.data.color = srgb(col)
    if size is not None:
        if kind == "AREA": o.data.size = size
        elif kind == "SUN": o.data.angle = size
        else: o.data.shadow_soft_size = size
    if spot is not None: o.data.spot_size = spot; o.data.spot_blend = 0.4
    o.data.use_shadow = shadow
    return o


def world_gradient(stops, strength=1.0, stars=0.0):
    """stops: [(pos, hex)] over view-direction z (0 = horizon, 1 = zenith). Optional procedural stars."""
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB"); cr = ramp.color_ramp
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    cr.elements[0].position, cr.elements[0].color = stops[0][0], (*srgb(stops[0][1]), 1)
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], (*srgb(stops[-1][1]), 1)
    for p, c in stops[1:-1]:
        e = cr.elements.new(p); e.color = (*srgb(c), 1)
    col_out = ramp.outputs["Color"]
    if stars:
        v = nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 260
        nt.links.new(tc.outputs["Generated"], v.inputs["Vector"])
        st = nt.nodes.new("ShaderNodeMapRange"); st.inputs["From Min"].default_value = 0.0; st.inputs["From Max"].default_value = 0.06
        st.inputs["To Min"].default_value = stars; st.inputs["To Max"].default_value = 0.0
        nt.links.new(v.outputs["Distance"], st.inputs["Value"])
        add = nt.nodes.new("ShaderNodeMix"); add.data_type = "RGBA"; add.blend_type = "ADD"; add.inputs["Factor"].default_value = 1.0
        nt.links.new(col_out, add.inputs[6]); nt.links.new(st.outputs["Result"], add.inputs[7]); col_out = add.outputs[2]
    nt.links.new(col_out, bg.inputs["Color"]); bg.inputs["Strength"].default_value = strength
    return w


def camera_path(keys, lens=26, fstop=4.0, ease=True):
    """keys: [(frame, (cam xyz), (target xyz))]"""
    sc = bpy.context.scene
    bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
    cam.data.lens = lens; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36
    cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fstop
    bpy.ops.object.empty_add(location=keys[0][2]); tgt = bpy.context.object
    tc = cam.constraints.new("TRACK_TO"); tc.target = tgt; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
    cam.data.dof.focus_object = tgt
    for fr, c, t in keys:
        cam.location = c; cam.keyframe_insert("location", frame=fr)
        tgt.location = t; tgt.keyframe_insert("location", frame=fr)
    for ob in (cam, tgt):
        act = ob.animation_data.action
        curves = getattr(act, "fcurves", None)
        if curves is None:
            curves = [fc for l in act.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves]
        for fc in curves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                if ease: kp.easing = "EASE_IN_OUT"
    return cam, tgt


def key_energy(lamp, frames_vals):
    for fr, v in frames_vals:
        lamp.data.energy = v; lamp.data.keyframe_insert("energy", frame=fr)


def run(out=None):
    out = out or OUT; os.makedirs(out, exist_ok=True); sc = bpy.context.scene
    if os.environ.get("STILLS"):
        for fr in [int(x) for x in os.environ["STILLS"].split(",")]:
            sc.frame_set(fr); sc.render.filepath = out.rstrip("/") + f"/s_{fr:04d}.jpg"; bpy.ops.render.render(write_still=True)
    else:
        sc.frame_step = int(os.environ.get("STEP", "1"))
        sc.render.use_overwrite = False
        sc.render.filepath = out.rstrip("/") + "/g_"; bpy.ops.render.render(animation=True)
