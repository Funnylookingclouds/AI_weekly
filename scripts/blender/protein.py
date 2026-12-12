"""Sheriff Byte ep 5 – Case 2 world: night lab with a giant glowing protein ribbon (scientist disguise)."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

sc = setup(exposure=0.2)
world_gradient([(0.0, "#0a0716"), (1.0, "#05030c")], strength=0.25)

floor = mat("floor", srgb("#1a1726"), 0.15)
wall = mat("wall", srgb("#1e1a30"), 0.8)
bench = mat("bench", srgb("#d8dce6"), 0.4)
steel = mat("steel", srgb("#9aa2b0"), 0.3, metal=0.8)
dark = mat("dark", srgb("#14141c"), 0.4)
glassm = mat("glass", srgb("#b8e8ff"), 0.05, alpha=0.3)
scr = emis("scr", srgb("#5af0ff"), 3)
scr2 = emis("scr2", srgb("#c070ff"), 3)
teal = emis("teal", srgb("#2ef2d0"), 7)
purple = emis("purple", srgb("#b050ff"), 7)
pink = emis("pink", srgb("#ff4fb0"), 6)
gold = emis("gold", srgb("#ffd060"), 5)

plane((0, 6, 0), (16, 22), floor)
box((0, 15, 3.5), (16, 0.3, 7), wall)
for x in (-7, 7): box((x, 6, 3.5), (0.3, 22, 7), wall)
# neon strips on walls
for x in (-6.8, 6.8):
    box((x, 6, 3.2), (0.05, 18, 0.06), purple)
box((0, 14.8, 0.2), (14, 0.05, 0.06), teal)
# window grid of a city at night on back wall
for i in range(9):
    for j in range(5):
        if random.random() < 0.5: box((-6 + i * 1.5, 14.82, 1.5 + j * 0.9), (0.6, 0.02, 0.3), gold if random.random() < 0.3 else scr)

# protein ribbon: alpha helices + loops + beta strand, as a beveled curve
def ribbon(pts, m, depth=0.09):
    cu = bpy.data.curves.new("rib", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = depth; cu.bevel_resolution = 3
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    sp.order_u = 4; sp.use_endpoint_u = True; sp.resolution_u = 6
    o = bpy.data.objects.new("rib", cu); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    return o
random.seed(7)
C = (0, 7.5, 2.2)
def helix(c, axis, turns=3.5, r=0.45, pitch=0.35, n=10):
    out = []
    for k in range(int(turns * n)):
        a = k / n * 2 * math.pi; h = k / n * pitch
        x, y, z = r * math.cos(a), r * math.sin(a), h
        if axis == "z": out.append((c[0] + x, c[1] + y, c[2] + z - turns * pitch / 2))
        else: out.append((c[0] + z - turns * pitch / 2, c[1] + y, c[2] + x))
    return out
# 4-helix bundle: helices alternate up/down around a circle, joined by loops
pts = [(C[0] - 2.2, C[1] - 0.6, C[2] - 1.9)]
up = True
for k, ang in enumerate((200, 290, 20, 110)):
    cx, cy = C[0] + 0.95 * math.cos(R(ang)), C[1] + 0.95 * math.sin(R(ang))
    hl = helix((cx, cy, C[2]), "z", turns=4, r=0.32, pitch=0.85, n=9)
    if not up: hl = hl[::-1]
    pts += hl; up = not up
    pts.append((cx * 0.5 + C[0] * 0.5 + 0.3, cy, C[2] + (1.95 if not up else -1.95)))
pts += [(C[0] + 2.0, C[1] + 0.4, C[2] + 1.6)]
rib = ribbon(pts, teal)
pts2 = [(C[0] - 1.6, C[1] + 1.6, C[2] + 2.0), (C[0] - 0.6, C[1] + 1.8, C[2] + 2.3)] + helix((C[0] + 0.4, C[1] + 1.6, C[2] + 2.0), "x", turns=3, r=0.28, pitch=0.6) + [(C[0] + 2.0, C[1] + 1.6, C[2] + 1.2), (C[0] + 2.4, C[1] + 1.0, C[2] - 0.4)]
ribbon(pts2, purple)
for k in range(4):
    box((C[0] - 1.9 + k * 0.22, C[1] - 1.2, C[2] - 0.2), (0.1, 0.03, 1.4), pink, rot=(R(8), 0, R(-15)))
pivot = bpy.data.objects.new("pivot", None); bpy.context.collection.objects.link(pivot); pivot.location = C
bpy.context.view_layer.update()
for o in list(bpy.data.objects):
    if o.type == "CURVE" or (o.type == "MESH" and o.data.materials and o.data.materials[0].name == "pink"):
        o.parent = pivot; o.matrix_parent_inverse = pivot.matrix_world.inverted()
pivot.scale = (0.85, 0.85, 0.85); pivot.rotation_euler = (0, 0, 0); pivot.keyframe_insert("rotation_euler", frame=1)
pivot.rotation_euler = (0, 0, R(40)); pivot.keyframe_insert("rotation_euler", frame=155)
# glowing atoms dots around the ribbon
for k in range(60):
    a = random.random() * 6.28; r = random.uniform(2.0, 3.6); z = random.uniform(0.6, 4.6)
    sphere((C[0] + r * math.cos(a), C[1] + r * math.sin(a) * 0.6, z), random.uniform(0.02, 0.05), random.choice([teal, purple, gold]), seg=8)
# projector ring under the hologram
cyl((C[0], C[1], 0.15), 1.6, 0.3, dark); torus((C[0], C[1], 0.32), 1.5, 0.04, teal)
light("POINT", (C[0], C[1], 2.6), 600, "#40f0e0", size=1.0, shadow=False)
light("POINT", (C[0] - 1, C[1] + 1, 3.6), 350, "#b050ff", size=1.0, shadow=False)

# lab benches with screens, microscope, flasks
for side in (-1, 1):
    bx = side * 4.6
    box((bx, 6.5, 0.9), (1.4, 8, 0.08), bench); box((bx, 6.5, 0.45), (1.3, 7.8, 0.9), dark)
    for k, y in enumerate((3.5, 6.0, 8.5)):
        box((bx + side * 0.4, y, 1.45), (0.08, 1.1, 0.7), dark)
        plane((bx + side * 0.35, y, 1.45), (1.0, 0.6), scr if k % 2 else scr2, rot=(R(90), 0, R(-90 * side)))
    for k in range(5):
        y = 2.6 + k * 1.6
        cyl((bx - side * 0.3, y, 1.06), 0.07, 0.24, glassm)
        cyl((bx - side * 0.3, y, 1.0), 0.06, 0.1, [teal, purple, pink][k % 3])
# microscope on the left bench, front
mx, my = -4.4, 2.4
box((mx, my, 0.97), (0.35, 0.45, 0.06), dark); box((mx, my + 0.15, 1.25), (0.08, 0.08, 0.55), steel, rot=(R(-15), 0, 0))
cyl((mx, my - 0.02, 1.45), 0.07, 0.35, steel, rot=(R(25), 0, 0)); box((mx, my, 1.1), (0.25, 0.22, 0.03), steel)

light("AREA", (0, 1, 5.5), 200, "#d8c8ff", rot=(0, 0, 0), size=6, shadow=False)
light("SPOT", (-3, 2, 5.5), 700, "#ff7ad0", rot=(R(-30), R(-25), 0), spot=R(40), size=0.3)
light("SPOT", (3.5, 3, 5.5), 700, "#5af0ff", rot=(R(-30), R(25), 0), spot=R(40), size=0.3)

camera_path([
    (1,   (-1.6, -0.2, 1.8), (0.0, 7.5, 2.1)),
    (155, (0.6, 0.8, 2.0), (0.0, 7.5, 2.2)),
], lens=22, fstop=4)
run()
