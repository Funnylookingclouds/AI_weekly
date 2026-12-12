"""Sheriff Byte ep 4 – Case 1 world: old observatory at night (professor disguise).
Moonlight through the open dome slit, brass telescope, warm desk lamp, star charts, bookshelves."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import bmesh

TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
sc = setup(exposure=0.9)
world_gradient([(0.0, "#1a2446"), (0.35, "#0d1330"), (1.0, "#05060f")], strength=0.6, stars=14.0)

wood = mat("wood", srgb("#7a4b2a"), 0.7, noise=40, ncol=srgb("#5a361d"))
plank = mat("plank", srgb("#8a5a34"), 0.6, noise=60, ncol=srgb("#6a4224"))
stone = mat("stone", srgb("#5a5f72"), 0.9, noise=8, ncol=srgb("#454a5c"))
dome = mat("dome", srgb("#3a4258"), 0.6, metal=0.4, noise=5, ncol=srgb("#2c3346"))
brass = mat("brass", srgb("#c8963e"), 0.28, metal=1.0)
dark = mat("dark", srgb("#1c1a1e"), 0.5)
paper = mat("paper", srgb("#efe3c4"), 0.8)
rug = mat("rug", srgb("#8a2c2a"), 0.95, noise=25, ncol=srgb("#6a1f1e"))
chart = img_mat("chart", f"{TEX}/starchart.png", estr=0.15)
lampshade = mat("shade", srgb("#2f6b4a"), 0.4, emit=srgb("#ffcf7a"), estr=0.6)
bulb = emis("bulb", srgb("#ffd59a"), 30)
moon = emis("moon", srgb("#e8eeff"), 8)

C = (0, 7, 0)  # room centre
# floor + rug
cyl((0, 7, -0.05), 8, 0.1, plank, v=64, smooth=False)
cyl((0, 5.0, 0.01), 2.6, 0.02, rug, v=48)
# wall: open cylinder (inside visible)
bpy.ops.mesh.primitive_cylinder_add(location=(0, 7, 2.6), radius=7.6, depth=5.2, vertices=64, end_fill_type="NOTHING")
w = bpy.context.object; w.data.materials.append(stone); md = w.modifiers.new("s", "SOLIDIFY"); md.thickness = 0.3
# wooden wainscot ring + beams
bpy.ops.mesh.primitive_cylinder_add(location=(0, 7, 0.6), radius=7.45, depth=1.2, vertices=64, end_fill_type="NOTHING")
bpy.context.object.data.materials.append(wood)
for k in range(16):
    a = k / 16 * 2 * math.pi
    box((math.cos(a) * 7.35, 7 + math.sin(a) * 7.35, 2.6), (0.25, 0.25, 5.2), wood, rot=(0, 0, a))
# dome with a slit toward +y/top
bpy.ops.mesh.primitive_uv_sphere_add(location=(0, 7, 5.2), radius=7.6, segments=64, ring_count=32)
d = bpy.context.object
bm = bmesh.new(); bm.from_mesh(d.data)
del_faces = [f for f in bm.faces if f.calc_center_median().z < -0.05 or (abs(f.calc_center_median().x) < 1.25 and f.calc_center_median().y > -2.5)]
bmesh.ops.delete(bm, geom=del_faces, context="FACES"); bm.to_mesh(d.data); bm.free()
d.data.materials.append(dome); md = d.modifiers.new("s", "SOLIDIFY"); md.thickness = 0.25
bpy.ops.object.shade_smooth()
# moon + stars glimpse through slit
sphere((-3, 60, 48), 4.5, moon)

# telescope: pier, fork, tube pointing up through the slit
cyl((0, 9.2, 0.9), 0.55, 1.8, dark)
cyl((0, 9.2, 1.85), 0.9, 0.18, brass)
for sx in (-0.65, 0.65): box((sx, 9.2, 2.35), (0.12, 0.35, 1.1), brass)
tube_rot = (R(-52), 0, 0)
cyl((0, 9.6, 3.1), 0.48, 5.6, brass, rot=tube_rot)
for t in (-2.4, -0.8, 0.9, 2.5):
    torus((0, 9.6 + math.sin(R(52)) * t, 3.1 + math.cos(R(52)) * t), 0.5, 0.06, dark, rot=tube_rot)
cyl((0, 9.6 + math.sin(R(52)) * -2.9, 3.1 + math.cos(R(52)) * -2.9), 0.16, 0.6, dark, rot=tube_rot)  # eyepiece
cyl((0.62, 9.3, 3.3), 0.14, 1.6, brass, rot=tube_rot)  # finder scope

# desk + lamp + papers (back-left), facing the room
DX, DY = -3.4, 10.6
box((DX, DY, 0.85), (2.6, 1.3, 0.12), wood, bevel=0.03)
for dx in (-1.15, 1.15):
    for dy in (-0.5, 0.5): box((DX + dx, DY + dy, 0.4), (0.1, 0.1, 0.8), wood)
for k in range(5):
    plane((DX + random.uniform(-0.8, 0.8), DY + random.uniform(-0.3, 0.3), 0.92 + k * 0.004), (0.6, 0.8), paper, rot=(0, 0, random.uniform(-0.5, 0.5)))
cyl((DX - 0.9, DY + 0.3, 0.95), 0.18, 0.06, brass); cyl((DX - 0.9, DY + 0.3, 1.25), 0.03, 0.6, brass)
cone((DX - 0.85, DY + 0.15, 1.55), 0.32, 0.12, 0.3, lampshade, rot=(R(25), 0, 0))
sphere((DX - 0.85, DY + 0.15, 1.47), 0.08, bulb)
lamp = light("POINT", (DX - 0.8, DY, 1.4), 700, "#ffb35a", size=0.15)
sphere((DX + 0.8, DY, 1.15), 0.24, mat("globe", srgb("#3a6aa0"), 0.4, noise=4, ncol=srgb("#6a9a5a")))
cyl((DX + 0.8, DY, 0.96), 0.06, 0.1, brass)
box((DX, DY - 1.0, 0.5), (0.6, 0.6, 0.08), wood)  # stool
cyl((DX, DY - 1.0, 0.25), 0.05, 0.5, wood)

# star charts on the curved wall, facing the centre
for ang in (62, 80, 100, 118, 140):
    a = R(ang)
    plane((7.25 * math.cos(a), 7 + 7.25 * math.sin(a), 2.9), (1.5, 1.5), chart, rot=(R(90), 0, a + R(90)))
# bookshelf (back-right), books face the room
BX, BY = 3.9, 11.0
box((BX, BY, 1.6), (2.6, 0.5, 3.2), wood)
cols = ["#8a2c2a", "#2f5a8a", "#3f7a3a", "#c89a3e", "#5a3a6a", "#2b2622"]
for row in range(4):
    zz = 0.35 + row * 0.75
    box((BX, BY - 0.05, zz - 0.06), (2.5, 0.52, 0.06), wood)
    xx = BX - 1.15
    while xx < BX + 1.1:
        wd = random.uniform(0.07, 0.14); hh = random.uniform(0.45, 0.62)
        box((xx, BY - 0.2, zz + hh / 2), (wd, 0.32, hh), mat(f"bk{row}{xx:.2f}", srgb(random.choice(cols)), 0.6), rot=(0, random.uniform(-0.08, 0.08), 0))
        xx += wd + 0.015

# lights: moonbeam through the slit, cold fill, warm lamp
light("SPOT", (0, 6.0, 11), 26000, "#a9c4ff", rot=(R(-12), 0, 0), spot=R(32), size=0.4)
light("AREA", (0, 0.5, 3.5), 2600, "#6f86c8", rot=(R(75), 0, 0), size=5, shadow=False)
light("AREA", (-3.0, 8.0, 4.0), 900, "#ffb870", rot=(0, R(-30), 0), size=2.5)
light("AREA", (3.5, 8.5, 4.5), 1200, "#8aa2ff", rot=(0, R(35), 0), size=3, shadow=False)
light("POINT", (3.5, 4.0, 2.2), 400, "#7a8fd8", size=1.0, shadow=False)
key_energy(lamp, [(1, 700), (40, 760), (80, 660), (120, 740), (180, 700)])

camera_path([
    (1,   (-2.6, 1.0, 1.9), (0.0, 9.0, 2.9)),
    (180, (2.0, 1.6, 1.6), (0.3, 9.3, 3.2)),
], lens=18, fstop=8)
run()
