"""Sheriff Byte ep 4 – Case 3 world: Viking fjord at blue hour (viking disguise).
Steep mountains, still water, longship with striped sail, turf longhouse with glowing door,
a red-painted runestone in front and a campfire. (Historical look: no horned helmets.)"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import bmesh

sc = setup(exposure=1.0)
world_gradient([(0.0, "#f0a070"), (0.06, "#c77a8a"), (0.2, "#5a5a9a"), (0.5, "#1f2a55"), (1.0, "#0c1230")], strength=0.9, stars=2.0)

water = mat("water", srgb("#1c2c48"), 0.05, metal=0.0)
grass = mat("grass", srgb("#3f5a34"), 0.95, noise=12, ncol=srgb("#2c4226"))
rock = mat("rock", srgb("#4a4f5e"), 0.9, noise=6, ncol=srgb("#353948"))
snow = mat("snow", srgb("#dfe6f2"), 0.6)
wood = mat("wood", srgb("#5a3a22"), 0.8, noise=40, ncol=srgb("#3f2816"))
turf = mat("turf", srgb("#4f6a3a"), 0.95, noise=20, ncol=srgb("#3a5229"))
stone = mat("stone", srgb("#b0a898"), 0.85, noise=9, ncol=srgb("#8a8476"))
runered = mat("runered", srgb("#b8321f"), 0.6)
doorglow = emis("doorglow", srgb("#ffa040"), 6)
fire = emis("fire", srgb("#ff5a10"), 3.5)
fire2 = emis("fire2", srgb("#ffb030"), 5)
sailw = mat("sailw", srgb("#efe6d0"), 0.8)
sailr = mat("sailr", srgb("#b0301f"), 0.8)
gold = mat("gold", srgb("#c8963e"), 0.3, metal=1.0)

# water + shore
plane((0, 60, 0), (400, 400), water)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=20, size=1, location=(0, 0, 0))
shore = bpy.context.object; shore.scale = (40, 18, 1); bpy.ops.object.transform_apply(scale=True)
for v in shore.data.vertices:
    v.co.z = 0.35 + 0.25 * math.sin(v.co.x * 0.3) * math.cos(v.co.y * 0.4) - max(0, v.co.y - 4) * 0.12
shore.location = (0, 2, 0); shore.data.materials.append(grass)

# mountains: jagged cones along both sides of the fjord
def mountain(x, y, r, h, snowcap=True):
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r, depth=h, location=(x, y, h / 2 - 1))
    o = bpy.context.object
    for v in o.data.vertices:
        if v.co.z < h / 2 - 0.1:
            v.co.x *= random.uniform(0.75, 1.2); v.co.y *= random.uniform(0.75, 1.2); v.co.z += random.uniform(-h * 0.08, h * 0.08)
    o.data.materials.append(rock)
    if snowcap:
        bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r * 0.28, depth=h * 0.27, location=(x, y, h - 1 - h * 0.13))
        bpy.context.object.data.materials.append(snow)
for (x, y, r, h) in [(-46, 70, 24, 46), (-40, 115, 30, 64), (-75, 150, 44, 86), (48, 80, 26, 50), (44, 125, 30, 66), (80, 160, 46, 90), (-6, 260, 60, 96), (30, 230, 40, 70)]:
    mountain(x, y, r, h)
for (x, y, r, h) in [(-34, 38, 12, 16), (36, 46, 12, 14)]:
    mountain(x, y, r, h, snowcap=False)

# longhouse (left), turf roof, glowing door
LX, LY = -7.5, 12
box((LX, LY, 1.2), (5, 12, 2.4), wood)
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=3.4, depth=12.6, location=(LX, LY, 2.1), rotation=(R(90), 0, 0))
rf = bpy.context.object; rf.scale = (0.9, 1, 0.55); rf.data.materials.append(turf)
box((LX + 2.52, LY - 2, 0.9), (0.1, 1.1, 1.8), doorglow)
light("POINT", (LX + 3.4, LY - 2, 1.2), 400, "#ff9a40", size=0.6)
cyl((LX + 2.0, LY + 4.5, 4.2), 0.2, 1.2, wood)  # smoke hole post

# longship on the water, broadside to camera
SX, SY = -2.5, 24
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16, location=(SX, SY, 0.45))
hull = bpy.context.object; hull.scale = (6.5, 1.3, 1.1)
bm = bmesh.new(); bm.from_mesh(hull.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.05], context="VERTS"); bm.to_mesh(hull.data); bm.free()
md = hull.modifiers.new("s", "SOLIDIFY"); md.thickness = 0.08; hull.data.materials.append(wood); bpy.ops.object.shade_smooth()
for sgn in (1, -1):  # curled stem posts
    bpy.ops.mesh.primitive_torus_add(location=(SX + sgn * 6.2, SY, 1.5), rotation=(R(90), 0, 0), major_radius=0.9, minor_radius=0.13)
    bpy.context.object.data.materials.append(wood)
cyl((SX, SY, 3.8), 0.12, 7, wood)
box((SX, SY, 6.9), (5.0, 0.12, 0.12), wood)
for k in range(7):  # striped sail facing camera
    box((SX - 2.25 + k * 0.643 + 0.32, SY - 0.12, 4.7), (0.643, 0.05, 4.2), sailr if k % 2 == 0 else sailw)
for k in range(7):  # shields on the near side
    cyl((SX - 4.2 + k * 1.4, SY - 1.25, 0.75), 0.4, 0.06, [runered, gold, sailw][k % 3], rot=(R(90), 0, 0))

# runestone (foreground right) facing the camera, red serpent band + rune strokes
RX, RY = 2.3, 4.2
bpy.ops.mesh.primitive_cube_add(location=(RX, RY, 1.5)); rs = bpy.context.object
rs.scale = (0.75, 0.28, 1.5); bpy.ops.object.transform_apply(scale=True)
for v in rs.data.vertices:
    if v.co.z > 2.5: v.co.x *= 0.65
md = rs.modifiers.new("b", "BEVEL"); md.width = 0.22; md.segments = 4
md2 = rs.modifiers.new("sub", "SUBSURF"); md2.levels = 2
rs.data.materials.append(stone)
bpy.ops.mesh.primitive_torus_add(location=(RX, RY - 0.29, 1.55), rotation=(R(90), 0, 0), major_radius=0.5, minor_radius=0.045)
bpy.context.object.scale = (1, 1.75, 1); bpy.context.object.data.materials.append(runered)
random.seed(5)
for k in range(8):
    zz = 1.55 + (k - 3.5) * 0.15
    box((RX + random.uniform(-0.12, 0.12), RY - 0.3, zz), (0.22, 0.02, 0.035), runered, rot=(0, random.choice([0, R(30), R(-30)]), 0))
    box((RX + random.uniform(-0.15, 0.15), RY - 0.3, zz), (0.03, 0.02, 0.12), runered)

# campfire (foreground left) with stones
FX, FY = -2.4, 5.0
for k in range(9):
    a = k / 9 * 2 * math.pi
    sphere((FX + math.cos(a) * 0.55, FY + math.sin(a) * 0.55, 0.45), 0.18, rock, seg=12)
for k in range(3):
    box((FX, FY, 0.5), (1.0, 0.12, 0.12), wood, rot=(0, R(15), k * R(60)))
cone((FX, FY, 0.8), 0.32, 0.0, 0.7, fire)
cone((FX + 0.08, FY, 0.72), 0.16, 0.0, 0.45, fire2)
cone((FX - 0.12, FY + 0.05, 0.7), 0.14, 0.0, 0.5, fire)
fl = light("POINT", (FX, FY, 1.1), 700, "#ff8a2a", size=0.3)
key_energy(fl, [(1, 700), (12, 520), (24, 780), (37, 560), (50, 720), (63, 600), (76, 760), (90, 540), (103, 700), (116, 620), (130, 760), (143, 560), (155, 700)])

light("AREA", (SX + 2, SY - 8, 5), 1400, "#ffb070", rot=(R(60), 0, R(-35)), size=4, shadow=False)  # warm wash on the sail
# moonlight / skylight
light("SUN", (0, 0, 10), 2.0, "#9fb2ff", rot=(R(60), 0, R(160)), size=R(2))
light("AREA", (RX - 1.8, RY - 2.4, 2.0), 320, "#ffa860", rot=(R(70), 0, R(-40)), size=1.5)
light("SUN", (0, 0, 10), 1.6, "#ffb07a", rot=(R(84), 0, R(180)), size=R(3))

camera_path([
    (1,   (0.5, -7.0, 3.0), (1.0, 40, 2.6)),
    (155, (0.2, -3.6, 2.3), (1.6, 40, 2.9)),
], lens=24, fstop=6)
run()
