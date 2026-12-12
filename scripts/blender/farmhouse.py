"""TICK TOCK ep 1 – BEFORE world: rainy stone farmhouse at night (~1917), oil lamp, desk buried in hand calculations,
isobar map on the wall, rain-streaked window with cold blue light and a lightning flash. No war imagery."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
sc = setup(exposure=1.3)
world_gradient([(0.0, "#1a2232"), (1.0, "#0a0e18")], strength=0.3)

stone = mat("stone", srgb("#7a6f62"), 0.95, noise=14, ncol=srgb("#5a5048"))
plaster = mat("plaster", srgb("#b8a88a"), 0.9, noise=5, ncol=srgb("#9a8a70"))
floor = mat("floor", srgb("#5a3c24"), 0.7, noise=30, ncol=srgb("#3e2816"))
wood = mat("wood", srgb("#6b4428"), 0.6, noise=25, ncol=srgb("#4a2c18"))
dark = mat("dark", srgb("#2a1c12"), 0.6)
brass = mat("brass", srgb("#c8963e"), 0.3, metal=1.0)
paper = img_mat("calc", f"{TEX}/calc_sheet.png", rough=0.8)
mapm = img_mat("map", f"{TEX}/isobar_map.png", rough=0.8)
glass = emis("rainglass", srgb("#4a6a9a"), 0.8)
flame = emis("flame", srgb("#ffb050"), 30)
lampglass = mat("lampglass", srgb("#ffd9a0"), 0.1, emit=srgb("#ffb060"), estr=4)
coat = mat("coat", srgb("#4a4a3a"), 0.9)

# room 6 x 7 x 3
plane((0, 2.5, 0), (6, 7), floor)
box((0, 6.0, 1.5), (6, 0.3, 3), plaster)
box((-3.0, 2.5, 1.5), (0.3, 7, 3), stone)
box((3.0, 2.5, 1.5), (0.3, 7, 3), stone)
box((0, 2.5, 3.05), (6.3, 7.3, 0.1), dark)
for x in (-2, -0.6, 0.8, 2.2): box((x, 2.5, 2.9), (0.2, 7, 0.2), wood)  # beams
# window on the right wall with rain light
box((2.86, 3.2, 1.7), (0.05, 1.4, 1.2), glass)
for k in range(3): box((2.84, 3.2, 1.2 + k * 0.5), (0.04, 1.45, 0.05), wood)
box((2.84, 3.2, 1.7), (0.04, 0.05, 1.25), wood)
win = light("AREA", (2.6, 3.2, 1.7), 120, "#7a9ad0", rot=(0, R(-90), 0), size=1.3)
key_energy(win, [(1, 120), (60, 120), (62, 1500), (64, 200), (66, 1200), (70, 120), (151, 120)])
# isobar map on back wall
plane((-0.6, 5.84, 1.8), (1.8, 1.35), mapm, rot=(R(90), 0, 0))
box((-0.6, 5.86, 1.8), (1.9, 0.03, 1.45), wood)
# desk buried in sheets
box((0, 3.6, 0.78), (2.2, 1.1, 0.06), wood)
for x in (-1.0, 1.0):
    for y in (3.15, 4.05): box((x, y, 0.38), (0.08, 0.08, 0.76), wood)
random.seed(4)
for k in range(30):
    x, y = random.uniform(-0.95, 0.95), random.uniform(3.15, 4.05)
    plane((x, y, 0.815 + k * 0.0012), (0.3, 0.4), paper, rot=(0, 0, R(random.uniform(-40, 40))))
for k in range(14):  # paper drifts on the floor
    plane((random.uniform(-2.2, 2.2), random.uniform(1.0, 5.0), 0.005 + k * 0.001), (0.3, 0.4), paper, rot=(0, 0, R(random.uniform(0, 180))))
for k in range(5):  # stacks of books
    box((0.85, 4.0, 0.84 + k * 0.07), (0.32, 0.24, 0.065), mat(f"bk{k}", srgb(["#7a2a20", "#2a4a6a", "#4a5a2a", "#6a4a2a", "#3a2a4a"][k]), 0.8), rot=(0, 0, R(random.uniform(-8, 8))))
# pencils + slide rule
for k in range(3): cyl((-0.3 + k * 0.1, 3.4, 0.83), 0.008, 0.18, mat(f"pc{k}", srgb("#d8a030"), 0.6), rot=(0, R(90), R(20 + k * 15)))
box((0.2, 3.3, 0.83), (0.5, 0.05, 0.012), mat("rule", srgb("#e8dcc0"), 0.5), rot=(0, 0, R(-10)))
# oil lamp
LX, LY = -0.65, 3.85
cyl((LX, LY, 0.85), 0.09, 0.06, brass); cyl((LX, LY, 0.93), 0.05, 0.12, brass)
cyl((LX, LY, 1.06), 0.06, 0.16, lampglass); cone((LX, LY, 1.05), 0.018, 0.0, 0.06, flame)
lamp = light("POINT", (LX, LY, 1.1), 220, "#ffa850", size=0.05)
key_energy(lamp, [(f, 220 + random.uniform(-35, 35)) for f in range(1, 160, 9)])
# chair + coat on a hook
box((1.5, 3.0, 0.45), (0.5, 0.5, 0.05), wood); box((1.73, 3.0, 0.75), (0.05, 0.5, 0.6), wood)
for x in (1.28, 1.72):
    for y in (2.8, 3.2): box((x, y, 0.22), (0.04, 0.04, 0.45), wood)
cyl((-2.8, 5.0, 1.9), 0.02, 0.15, brass, rot=(0, R(90), 0))
bpy.ops.mesh.primitive_cone_add(radius1=0.3, depth=1.1, location=(-2.75, 5.0, 1.35)); bpy.context.object.data.materials.append(coat)
# stove glow back-left
box((-2.3, 5.3, 0.5), (0.7, 0.6, 1.0), dark); box((-2.3, 4.99, 0.35), (0.35, 0.02, 0.2), emis("stove", srgb("#ff6020"), 4))
light("POINT", (-2.3, 4.7, 0.4), 40, "#ff7a30", size=0.2)
light("AREA", (0, 0.5, 2.6), 60, "#8090b0", rot=(R(40), 0, 0), size=3, shadow=False)

camera_path([
    (1,   (-0.9, 1.1, 1.5), (0.0, 4.2, 0.95)),
    (151, (-0.4, 1.8, 1.35), (0.0, 4.2, 1.0)),
], lens=24, fstop=3.5)
run()
