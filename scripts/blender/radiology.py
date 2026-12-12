"""Sheriff Byte ep 4 – Case 2 world: hospital radiology room (doctor disguise).
Cold cyan fluorescent light, MRI scanner, wall lightboxes with brain scans, glowing monitors."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
sc = setup(exposure=0.1)
world_gradient([(0.0, "#bfe6ee"), (1.0, "#e8f6fa")], strength=0.3)

# floor: checker tiles
tiles = bpy.data.materials.new("tiles"); tiles.use_nodes = True; nt = tiles.node_tree; b = nt.nodes["Principled BSDF"]
ch = nt.nodes.new("ShaderNodeTexChecker"); ch.inputs["Scale"].default_value = 18
ch.inputs["Color1"].default_value = (*srgb("#dfe9ec"), 1); ch.inputs["Color2"].default_value = (*srgb("#b9cfd6"), 1)
nt.links.new(ch.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.25
wall = mat("wall", srgb("#3f8f9c"), 0.7)
wall2 = mat("wall2", srgb("#7fb8c2"), 0.7)
white = mat("white", srgb("#f4f7f8"), 0.35)
grey = mat("grey", srgb("#8a959c"), 0.4, metal=0.3)
teal = mat("teal", srgb("#1f8f9a"), 0.4)
dark = mat("dark", srgb("#1a2228"), 0.4)
bedpad = mat("pad", srgb("#2a6f8a"), 0.6)
light_box = img_mat("lb", f"{TEX}/mri_sheet.png", estr=2.2, rough=0.3)
screen = img_mat("scr", f"{TEX}/monitor.png", estr=3.0, rough=0.2)
panel = emis("panel", srgb("#e6fbff"), 2.0)
red = emis("redlamp", srgb("#ff4a3a"), 6)
cyanglow = emis("cyan", srgb("#4ff0ff"), 5)

# room 10 x 14 x 3.6
plane((0, 6, 0), (10, 14), tiles)
box((0, 13.1, 1.8), (10, 0.2, 3.6), wall)        # back wall
box((-5.1, 6, 1.8), (0.2, 14, 3.6), wall2)       # left
box((5.1, 6, 1.8), (0.2, 14, 3.6), wall2)        # right
box((0, 6, 3.7), (10.4, 14.4, 0.2), wall2)       # ceiling
box((0, 13.0, 0.45), (10, 0.05, 0.9), teal)      # wainscot stripe
for x in (-5.0, 5.0): box((x * 0.99, 6, 0.45), (0.05, 14, 0.9), teal)
# ceiling fluorescent panels
for y in (2.5, 6.0, 9.5):
    for x in (-2.2, 2.2):
        box((x, y, 3.58), (1.2, 2.2, 0.04), panel)
        light("AREA", (x, y, 3.5), 70, "#bfefff", rot=(0, 0, 0), size=1.6)

# MRI scanner (back centre-right)
MX, MY = 1.4, 10.6
box((MX, MY, 1.15), (3.6, 1.8, 2.3), white, bevel=0.25)
torus((MX, MY - 0.92, 1.2), 0.72, 0.12, grey, rot=(R(90), 0, 0))
cyl((MX, MY - 0.9, 1.2), 0.62, 0.06, dark, rot=(R(90), 0, 0))
cyl((MX, MY - 0.88, 1.2), 0.6, 0.02, cyanglow, rot=(R(90), 0, 0))  # bore glow ring
box((MX, MY - 0.86, 2.15), (2.2, 0.04, 0.12), cyanglow)            # light strip
# bed sliding out of the bore
box((MX, MY - 2.4, 0.55), (0.9, 3.0, 0.5), white, bevel=0.06)
box((MX, MY - 2.4, 0.84), (0.75, 2.8, 0.1), bedpad, bevel=0.04)
box((MX, MY - 3.4, 0.25), (0.5, 0.5, 0.5), grey)

# lightboxes on the left wall (brain scans) + one on back wall
for y in (4.0, 6.6, 9.2):
    box((-4.95, y, 2.0), (0.12, 2.2, 1.5), white)
    plane((-4.88, y, 2.0), (2.0, 1.3), light_box, rot=(R(90), 0, R(-90)))
box((-2.6, 12.95, 2.1), (2.4, 0.12, 1.6), white)
plane((-2.6, 12.88, 2.1), (2.2, 1.4), light_box, rot=(R(90), 0, 0))
# workstation with monitors (front-right)
box((3.9, 4.5, 0.8), (1.6, 3.0, 0.1), white)
box((3.9, 4.5, 0.4), (1.4, 2.8, 0.8), grey)
for k, y in enumerate((3.6, 4.6, 5.6)):
    box((4.2, y, 1.45), (0.08, 0.95, 0.62), dark)
    plane((4.15, y, 1.45), (0.88, 0.55), screen, rot=(R(90), 0, R(90)))
    cyl((4.25, y, 1.0), 0.04, 0.35, dark)
# red "MRI IN USE" lamp over the door (back-left) + door
box((-4.0, 12.98, 1.1), (1.2, 0.1, 2.2), mat("door", srgb("#c9d6da"), 0.4))
box((-4.0, 12.9, 2.45), (0.7, 0.1, 0.22), red)
light("POINT", (-4.0, 12.5, 2.4), 25, "#ff4a3a", size=0.2, shadow=False)
# IV stand + cabinet for depth
cyl((-2.8, 5.0, 1.0), 0.03, 2.0, grey); torus((-2.8, 5.0, 0.05), 0.3, 0.03, grey)
box((-2.8, 5.0, 2.0), (0.5, 0.05, 0.05), grey); box((-2.65, 5.0, 1.75), (0.12, 0.05, 0.35), mat("iv", srgb("#d8f2ff"), 0.1))
box((-4.6, 1.8, 0.9), (0.8, 1.6, 1.8), white, bevel=0.03)

# cyan glow from the bore + monitors spill
light("POINT", (MX, MY - 1.4, 1.2), 300, "#4ff0ff", size=0.5, shadow=False)
light("AREA", (3.2, 4.6, 1.6), 60, "#6ff4ff", rot=(0, R(-90), 0), size=1.2, shadow=False)
light("AREA", (0, -2.0, 2.6), 150, "#9fdfff", rot=(R(80), 0, 0), size=5, shadow=False)
light("SPOT", (MX - 0.5, MY - 4.5, 3.4), 900, "#e8fbff", rot=(R(-35), 0, 0), spot=R(40), size=0.3)

camera_path([
    (1,   (-1.0, 2.6, 1.7), (0.9, 10.4, 1.5)),
    (150, (0.0, 4.4, 1.5), (1.2, 10.6, 1.4)),
], lens=20, fstop=8)
run()
