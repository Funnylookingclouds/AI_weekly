"""Sheriff Byte ep 5 – Case 3 world: Roman villa ruin at dusk, Vesuvius smoking behind (roman disguise).
Columns, mosaic floor, marble table with charred scrolls, an X-ray scanner arch sweeping blue light."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

sc = setup(exposure=0.6)
world_gradient([(0.0, "#ff9a50"), (0.08, "#e0603a"), (0.25, "#7a3a4a"), (0.6, "#2a1a30"), (1.0, "#120c1c")], strength=1.0)

mosaic = bpy.data.materials.new("mosaic"); mosaic.use_nodes = True; nt = mosaic.node_tree; b = nt.nodes["Principled BSDF"]
ch = nt.nodes.new("ShaderNodeTexChecker"); ch.inputs["Scale"].default_value = 90
ch.inputs["Color1"].default_value = (*srgb("#8a5a40"), 1); ch.inputs["Color2"].default_value = (*srgb("#cbbd9c"), 1)
nt.links.new(ch.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.7
marble = mat("marble", srgb("#e8e0d2"), 0.35, noise=8, ncol=srgb("#c8bca8"))
stone = mat("stone", srgb("#a89884"), 0.9, noise=10, ncol=srgb("#7a6c5c"))
fresco = mat("fresco", srgb("#8a2a20"), 0.8, noise=4, ncol=srgb("#6a1c16"))
ash = mat("ash", srgb("#4a4442"), 0.95, noise=3, ncol=srgb("#2e2a28"))
char = mat("char", srgb("#1a1412"), 0.9, noise=60, ncol=srgb("#2e2420"))
mount = mat("mount", srgb("#3a2e34"), 0.95, noise=2, ncol=srgb("#2a2026"))
lava = emis("lava", srgb("#ff4a10"), 12)
beam = emis("beam", srgb("#5ad0ff"), 10)
purple = emis("purple", srgb("#b050ff"), 4)
brass = mat("brass", srgb("#3a3f48"), 0.3, metal=0.8)
lamp_brass = mat("lbrass", srgb("#c8963e"), 0.3, metal=1.0)
glow = emis("crack", srgb("#ff8a30"), 6)

# ground + ash outside, mosaic inside
plane((0, 30, -0.02), (200, 200), ash)
plane((0, 6, 0.0), (10, 14), mosaic)
box((0, 6, -0.1), (10.4, 14.4, 0.2), stone)
# fresco walls (broken), back + left
box((-5.0, 6, 1.2), (0.3, 14, 2.4), fresco)
box((-1.5, 13.0, 0.9), (7, 0.3, 1.8), fresco)
box((3.4, 13.0, 0.5), (2.4, 0.3, 1.0), fresco)
# columns: right row, some broken
random.seed(9)
for k, y in enumerate((5.0, 8.0, 11.0, 14.0)):
    h = [3.6, 3.6, 2.1, 3.6][k]
    cyl((2.2, y, h / 2), 0.32, h, marble, v=20)
    for f in range(12):
        a = f / 12 * 2 * math.pi
        box((2.2 + 0.32 * math.cos(a), y + 0.32 * math.sin(a), h / 2), (0.05, 0.05, h), stone, rot=(0, 0, a))
    box((2.2, y, 0.08), (0.85, 0.85, 0.16), marble)
    if h > 3: box((2.2, y, h + 0.1), (0.9, 0.9, 0.2), marble)
box((2.2, 9.5, 3.8), (0.9, 3.8, 0.35), marble)  # architrave piece
sphere((1.9, 8.6, 0.25), 0.35, marble, scale=(1.6, 0.9, 0.7))   # fallen chunk
cyl((-2.2, 9.8, 0.32), 0.3, 1.6, marble, rot=(0, R(90), R(20)))  # fallen drum

# marble table with charred scrolls + scanner arch
TX, TY = 0.0, 6.5
box((TX, TY, 0.95), (2.4, 1.2, 0.12), marble, bevel=0.03)
for dx in (-1.0, 1.0): box((TX + dx, TY, 0.45), (0.25, 0.9, 0.9), marble, bevel=0.02)
for k in range(5):
    x = TX - 0.8 + k * 0.4; r = random.uniform(0.07, 0.11)
    cyl((x, TY + random.uniform(-0.25, 0.25), 1.01 + r), r, random.uniform(0.6, 0.9), char, rot=(R(90), 0, R(random.uniform(-15, 15))))
# arch
for dx in (-1.4, 1.4): box((TX + dx, TY, 1.2), (0.12, 0.3, 2.4), brass)
box((TX, TY, 2.4), (2.92, 0.3, 0.14), brass)
sweep = box((TX, TY, 2.3), (2.2, 0.04, 0.03), beam)
scan_plane = plane((TX, TY, 1.6), (2.6, 1.4), emis("sheet", srgb("#3ab0ff"), 1.2), rot=(0, 0, 0))
scan_plane.scale = (1, 0.02, 1)
sl = light("SPOT", (TX, TY - 0.6, 1.8), 400, "#5ad0ff", rot=(R(10), 0, 0), spot=R(50), size=0.05, shadow=False)
for o, ys in ((sweep, None), (scan_plane, None), (sl, None)):
    base_y = o.location.y
    for fr, dy in ((1, -0.5), (75, 0.5), (155, -0.5)):
        o.location.y = base_y + dy; o.keyframe_insert("location", frame=fr)
scan_plane.location.z = 1.2
# glowing letters hovering above the scrolls (purple = the first word)
for k in range(8):
    box((TX - 0.6 + k * 0.17, TY - 0.1, 1.55 + 0.03 * math.sin(k)), (0.08, 0.01, 0.12), purple, rot=(0, R(random.choice([0, 15, -15])), 0))
# oil lamps / braziers
for (x, y) in ((-3.5, 3.0), (2.8, 3.0)):
    cyl((x, y, 0.5), 0.05, 1.0, lamp_brass); cyl((x, y, 1.05), 0.22, 0.12, lamp_brass)
    sphere((x, y, 1.17), 0.15, glow, seg=12, scale=(1, 1, 1.4))
    fl = light("POINT", (x, y, 1.4), 260, "#ff9a40", size=0.2)
    key_energy(fl, [(f, 260 + random.uniform(-70, 70)) for f in range(1, 160, 11)])

# Vesuvius behind: big cone, glowing crater, smoke column
bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=60, radius2=8, depth=34, location=(-10, 140, 16))
v = bpy.context.object
for p in v.data.vertices:
    p.co.x *= random.uniform(0.9, 1.08); p.co.y *= random.uniform(0.9, 1.08)
v.data.materials.append(mount); bpy.ops.object.shade_smooth()
cyl((-10, 140, 33.1), 7.5, 0.5, lava)
for k in range(5):  # lava streaks
    a = R(-70 - k * 10)
    box((-10 + 18 * math.cos(a), 140 + 18 * math.sin(a), 22), (0.8, 0.4, 24), lava, rot=(R(-35) * math.sin(a), R(35) * math.cos(a), 0))
smoke = mat("smoke", srgb("#3e3434"), 1.0, noise=1.5, ncol=srgb("#222020"))
for k in range(16):
    sphere((-10 + random.uniform(-5, 5) + k * 0.9, 140 + random.uniform(-4, 4), 36 + k * 2.7), 5 + k * 0.6, smoke, seg=16)
light("POINT", (-10, 135, 40), 900_000, "#ff5a20", size=6, shadow=False)

light("SUN", (0, 0, 10), 2.2, "#ffb070", rot=(R(78), 0, R(195)), size=R(2))
light("AREA", (2, -3, 4), 220, "#ffcfa0", rot=(R(60), 0, R(20)), size=4, shadow=False)
light("AREA", (-2, 12, 3), 200, "#7a6aff", rot=(R(-70), 0, 0), size=5, shadow=False)

camera_path([
    (1,   (0.9, 1.2, 1.25), (-0.6, 8.0, 2.4)),
    (155, (0.4, 2.6, 1.3), (-0.5, 8.0, 2.6)),
], lens=22, fstop=5)
run()
