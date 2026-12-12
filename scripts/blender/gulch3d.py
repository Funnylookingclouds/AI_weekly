"""Bounce Gulch in 3D – Blender (bpy) scene for Sheriff Byte.

Run:  /home/user/bpy-venv/bin/python scripts/blender/gulch3d.py <outdir> [start end] [scale%] [samples]
Renders a 9:16 camera move (crane down into main street) with Cycles CPU.
Stylised toon look: flat warm colours, low sunset sun, long shadows.
"""
import bpy, math, sys, random
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/gulch"
START = int(sys.argv[2]) if len(sys.argv) > 2 else 1
END = int(sys.argv[3]) if len(sys.argv) > 3 else 240
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
SAMPLES = int(sys.argv[5]) if len(sys.argv) > 5 else 24
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 1
sc.cycles.transmission_bounces = 1
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = SCALE
sc.render.fps = 30
sc.frame_start, sc.frame_end = START, END
sc.render.image_settings.file_format = "JPEG"
sc.render.image_settings.quality = 93
sc.render.filepath = OUT.rstrip("/") + "/g_"
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Punchy"
sc.view_settings.exposure = 0.55

# ------------------------------------------------------------------ materials
def mat(name, col, rough=0.85, emit=None, estr=0.0, noise=0.0, ncol=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = estr
    if noise:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = noise
        n.inputs["Detail"].default_value = 3
        r = nt.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].color = (*col, 1)
        r.color_ramp.elements[1].color = (*(ncol or [c * 0.75 for c in col]), 1)
        nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
        nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    return m

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]

M = {
    "sand": mat("sand", srgb("#d9955a"), 0.95, noise=6, ncol=srgb("#c07a45")),
    "street": mat("street", srgb("#c98552"), 0.95, noise=14, ncol=srgb("#a8673c")),
    "mesa": mat("mesa", srgb("#c0607a"), 0.9, noise=2.5, ncol=srgb("#a24a68")),
    "mesatop": mat("mesatop", srgb("#d98a8a"), 0.9),
    "wood": mat("wood", srgb("#9a6236"), 0.8, noise=30, ncol=srgb("#7a4a28")),
    "wood2": mat("wood2", srgb("#c8894e"), 0.8, noise=30, ncol=srgb("#a86e3a")),
    "wood3": mat("wood3", srgb("#7d8fa0"), 0.8, noise=30, ncol=srgb("#61707e")),
    "wood4": mat("wood4", srgb("#b8b09a"), 0.8, noise=30, ncol=srgb("#958d78")),
    "dark": mat("dark", srgb("#2b1d14"), 0.7),
    "win": mat("win", srgb("#3a2a1c"), 0.3, emit=srgb("#ffb25a"), estr=1.4),
    "roof": mat("roof", srgb("#5a3a26"), 0.85),
    "sign": mat("sign", srgb("#f3ead6"), 0.7),
    "ink": mat("ink", srgb("#2b2622"), 0.6),
    "red": mat("red", srgb("#b8402e"), 0.7),
    "gold": mat("gold", srgb("#f2b33d"), 0.35, emit=srgb("#f2b33d"), estr=0.4),
    "cactus": mat("cactus", srgb("#3f8a3a"), 0.8, noise=20, ncol=srgb("#2f6e2c")),
    "metal": mat("metal", srgb("#6b7178"), 0.45),
    "water": mat("water", srgb("#8a5a32"), 0.8),
    "bulb": mat("bulb", srgb("#ffd08a"), 0.3, emit=srgb("#ffc070"), estr=8),
}

def link(o, m=None):
    if m: o.data.materials.append(m)
    return o

def box(loc, size, m, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL"); mod.width = bevel; mod.segments = 2
    return link(o, m)

def cyl(loc, r, d, m, rot=(0, 0, 0), v=16):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, rotation=rot, vertices=v)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return link(o, m)

def text(s, loc, size, m, rot=(math.radians(90), 0, 0), ext=0.02, align="CENTER"):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.data.body = s; o.data.size = size; o.data.extrude = ext
    o.data.align_x = align; o.data.align_y = "CENTER"
    return link(o, m)

# ------------------------------------------------------------------ world / sun
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; bg = nt.nodes["Background"]
# hand-made sunset gradient (view direction z): warm horizon -> pink -> violet
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB"); cr = ramp.color_ramp
nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
cr.elements[0].position = 0.0; cr.elements[0].color = (*srgb("#ffb35c"), 1)
cr.elements[1].position = 0.55; cr.elements[1].color = (*srgb("#2a1f5c"), 1)
e = cr.elements.new(0.08); e.color = (*srgb("#ff8a5c"), 1)
e = cr.elements.new(0.22); e.color = (*srgb("#d9587a"), 1)
e = cr.elements.new(0.38); e.color = (*srgb("#6a3f8f"), 1)
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0

bpy.ops.object.light_add(type="SUN", rotation=(math.radians(82), 0, math.radians(180)))
sun = bpy.context.object; sun.data.energy = 4.2; sun.data.angle = math.radians(2.5)
sun.data.color = srgb("#ffb070")
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), 0, math.radians(20)))
fill = bpy.context.object; fill.data.energy = 0.5; fill.data.color = srgb("#8a7cff")
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(70), 0, math.radians(0)))
fr = bpy.context.object; fr.data.energy = 1.6; fr.data.color = srgb("#ffcf9a"); fr.data.use_shadow = False
for zr in (90, -90):  # warm side fills so street-facing facades read
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(60), 0, math.radians(zr)))
    o = bpy.context.object; o.data.energy = 1.5; o.data.color = srgb("#ffd2a0"); o.data.use_shadow = False; fill.data.use_shadow = False

# big glowing sun disk on the horizon (street looks toward -y ... sun behind town end)
bpy.ops.mesh.primitive_uv_sphere_add(location=(-30, 700, 95), radius=48)
link(bpy.context.object, mat("sundisk", srgb("#ffcf7a"), emit=srgb("#ffb050"), estr=14))
bpy.context.object.visible_shadow = False

# ------------------------------------------------------------------ ground
bpy.ops.mesh.primitive_plane_add(size=1200, location=(0, 0, 0)); link(bpy.context.object, M["sand"])
box((0, 40, 0.01), (9, 150, 0.02), M["street"])
# wheel ruts
for x in (-1.3, 1.3):
    box((x, 40, 0.025), (0.35, 150, 0.01), mat("rut" + str(x), srgb("#9a5f36"), 1.0))

# ------------------------------------------------------------------ buildings
PAL = ["wood", "wood2", "wood3", "wood4"]
SIGNS_L = ["SALOON", "GENERAL STORE", "TELEGRAPH", "HOTEL", "BARBER", "ASSAY"]
SIGNS_R = ["SHERIFF", "FACT CHECK", "BANK", "POST OFFICE", "SALOON", "STABLES"]

def building(x, y, side, sign, wmat, hero=False):
    wdt = random.uniform(6.5, 8.5); dep = 9; h = random.uniform(4.2, 5.4); ff = h + random.uniform(1.2, 2.4)
    face = x - side * 0  # facade plane faces street (x toward 0)
    cx = x + side * dep / 2
    box((cx, y, h / 2), (dep, wdt, h), M[wmat])
    # false front (tall facade board)
    box((x + side * 0.15, y, ff / 2), (0.3, wdt + 0.2, ff), M[wmat], bevel=0.03)
    # trim + roof slab
    box((cx, y, h + 0.1), (dep, wdt, 0.2), M["roof"])
    box((x - side * 0.05, y, ff + 0.08), (0.45, wdt + 0.5, 0.16), M["dark"])
    # porch roof on posts + boardwalk
    box((x - side * 1.4, y, 3.1), (2.9, wdt + 0.3, 0.14), M["roof"], rot=(0, side * math.radians(-6), 0))
    box((x - side * 1.4, y, 0.15), (2.9, wdt + 0.3, 0.3), M["wood"])
    for py in (-wdt / 2 + 0.3, 0, wdt / 2 - 0.3):
        box((x - side * 2.7, y + py, 1.55), (0.18, 0.18, 3.0), M["dark"])
    # door + windows (warm glow)
    box((x - side * 0.02, y, 1.3), (0.12, 1.4, 2.5), M["dark"])
    for py in (-wdt / 2 + 1.3, wdt / 2 - 1.3):
        box((x - side * 0.02, y + py, 1.7), (0.12, 1.3, 1.4), M["win"])
    box((x - side * 0.02, y, h - 0.4 + 0.6), (0.12, 2.2, 0.9), M["win"])
    # sign board on false front
    sw = min(wdt - 0.6, 0.55 * len(sign) + 1.2)
    box((x - side * 0.32, y, ff - 0.85), (0.1, sw, 1.0), M["sign"], bevel=0.02)
    t = text(sign, (x - side * 0.39, y, ff - 0.85), 0.62 if len(sign) < 9 else 0.5, M["red" if hero else "ink"],
             rot=(math.radians(90), 0, math.radians(-90 * side)))
    if hero:  # string of bulbs + gold star on the sheriff's office
        for k in range(9):
            yy = y - wdt / 2 + 0.4 + k * (wdt - 0.8) / 8
            bpy.ops.mesh.primitive_uv_sphere_add(location=(x - side * 2.75, yy, 3.0 - 0.18 * math.sin(k / 8 * math.pi)), radius=0.09)
            link(bpy.context.object, M["bulb"])
        bpy.ops.mesh.primitive_circle_add(vertices=10, radius=0.6, fill_type="NGON", location=(x - side * 0.4, y, ff + 0.7), rotation=(math.radians(90), 0, math.radians(-90 * side)))
        st = bpy.context.object
        for i, v in enumerate(st.data.vertices):
            if i % 2: v.co *= 0.45
        sol = st.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.1
        link(st, M["gold"])
    return wdt

y = -6
for i, s in enumerate(SIGNS_L):
    wd = building(-7.5, y, -1, s, PAL[i % 4]); y += wd + random.uniform(1.0, 3.5)
y = -4
for i, s in enumerate(SIGNS_R):
    wd = building(7.5, y, 1, s, PAL[(i + 2) % 4], hero=(s in ("SHERIFF", "FACT CHECK"))); y += wd + random.uniform(1.0, 3.5)

# water tower + windmill at the end of street
for dx in (-1.6, 1.6):
    for dy in (-1.6, 1.6):
        box((16 + dx, 70 + dy, 4), (0.25, 0.25, 8), M["dark"])
cyl((16, 70, 9.5), 2.4, 3.2, M["water"])
bpy.ops.mesh.primitive_cone_add(location=(16, 70, 11.7), radius1=2.6, depth=1.3, vertices=16); link(bpy.context.object, M["roof"])
box((-15, 78, 6), (0.4, 0.4, 12), M["dark"])
for k in range(6):
    a = k * math.pi / 3
    box((-15 - 0.3, 78 + math.cos(a) * 1.6, 12 + math.sin(a) * 1.6), (0.08, 0.45, 3.2), M["wood4"], rot=(a, 0, 0))

# ------------------------------------------------------------------ props
def cactus(x, y, s):
    cyl((x, y, 1.5 * s), 0.32 * s, 3 * s, M["cactus"])
    bpy.ops.mesh.primitive_uv_sphere_add(location=(x, y, 3 * s), radius=0.32 * s); link(bpy.context.object, M["cactus"]); bpy.ops.object.shade_smooth()
    for sd, hh in ((1, 1.4), (-1, 1.9)):
        cyl((x + sd * 0.55 * s, y, hh * s), 0.18 * s, 0.6 * s, M["cactus"], rot=(0, math.radians(90), 0))
        cyl((x + sd * 0.85 * s, y, (hh + 0.5) * s), 0.18 * s, 1.0 * s, M["cactus"])
        bpy.ops.mesh.primitive_uv_sphere_add(location=(x + sd * 0.85 * s, y, (hh + 1.0) * s), radius=0.18 * s); link(bpy.context.object, M["cactus"]); bpy.ops.object.shade_smooth()

for (x, y, s) in [(-5.6, -9, 1.0), (6.2, -14, 1.2), (-22, 20, 1.5), (24, 34, 1.3), (-30, 60, 2), (34, 90, 2.2), (-12, -22, 1.4), (14, -30, 1.6)]:
    cactus(x, y, s)
for (x, y) in [(-4.2, 2), (4.3, 18), (-4.5, 33)]:  # barrels
    cyl((x, y, 0.55), 0.45, 1.1, M["wood"])
    for z in (0.2, 0.9): cyl((x, y, z), 0.47, 0.08, M["dark"])
# hitching post + wagon wheel
box((4.2, 7, 0.9), (0.15, 3.2, 0.12), M["wood"])
for dy in (-1.4, 1.4): box((4.2, 7 + dy, 0.45), (0.15, 0.15, 0.9), M["wood"])
bpy.ops.mesh.primitive_torus_add(location=(-4.6, 12, 0.9), rotation=(0, math.radians(90), math.radians(12)), major_radius=0.85, minor_radius=0.06)
link(bpy.context.object, M["dark"])

# ------------------------------------------------------------------ mesas (far)
def mesa(x, y, w, d, h):
    bpy.ops.mesh.primitive_cylinder_add(vertices=9, location=(x, y, h / 2), radius=1, depth=h)
    o = bpy.context.object; o.scale = (w, d, 1)
    for v in o.data.vertices:
        if v.co.z > 0: v.co.x *= 0.78; v.co.y *= 0.78
        v.co.x += random.uniform(-0.12, 0.12); v.co.y += random.uniform(-0.12, 0.12)
    link(o, M["mesa"])
    box((x, y, h + 0.4), (w * 1.5, d * 1.5, 0.8), M["mesatop"])
for (x, y, w, d, h) in [(-60, 230, 26, 14, 34), (-15, 280, 30, 16, 48), (55, 250, 34, 18, 30), (110, 300, 40, 20, 56), (-120, 320, 50, 22, 44), (20, 380, 60, 30, 70)]:
    mesa(x, y, w, d, h)

# ------------------------------------------------------------------ camera
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 24; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 5.6
bpy.ops.object.empty_add(location=(0, 40, 4)); tgt = bpy.context.object
tc = cam.constraints.new("TRACK_TO"); tc.target = tgt; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
cam.data.dof.focus_object = tgt

# keyframes (frame, cam xyz, target xyz)
KEYS = [
    (1,   (-26, -48, 46), (0, 40, 2)),      # high establishing crane over the town
    (90,  (-9, -22, 14), (0, 30, 3.5)),     # swoop down toward the street
    (165, (-1.2, -14, 2.4), (0.6, 30, 3.2)),  # street level, low hero angle
    (240, (-0.6, -10.5, 2.0), (0.2, 30, 3.0)),  # slow push-in, sheriff stands here
]
for fr, c, t in KEYS:
    cam.location = c; cam.keyframe_insert("location", frame=fr)
    tgt.location = t; tgt.keyframe_insert("location", frame=fr)
for ob in (cam, tgt):
    if ob.animation_data and ob.animation_data.action:
        act = ob.animation_data.action
        curves = getattr(act, "fcurves", None)
        if curves is None:  # Blender 5 layered actions
            curves = [fc for l in act.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves]
        for fc in curves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"; kp.easing = "EASE_IN_OUT"

if __name__ == "__main__":
    import os
    os.makedirs(OUT, exist_ok=True)
    if os.environ.get("STILLS"):
        for fr in [int(x) for x in os.environ["STILLS"].split(",")]:
            sc.frame_set(fr); sc.render.filepath = OUT.rstrip("/") + f"/s_{fr:04d}.jpg"
            bpy.ops.render.render(write_still=True)
    else:
        bpy.ops.render.render(animation=True)
