"""Sheriff Byte ep 5 – Case 1 world: 1997 chess match hall (grandmaster disguise).
Dark hall, glossy checker floor, lit match table, wall of blue-blinking server racks, audience rows,
big scoreboard. No real logos or names on set."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

sc = setup(exposure=0.5)
world_gradient([(0.0, "#05070d"), (1.0, "#020308")], strength=0.2)

floor = bpy.data.materials.new("floor"); floor.use_nodes = True; nt = floor.node_tree; b = nt.nodes["Principled BSDF"]
ch = nt.nodes.new("ShaderNodeTexChecker"); ch.inputs["Scale"].default_value = 12
ch.inputs["Color1"].default_value = (*srgb("#d9d2c2"), 1); ch.inputs["Color2"].default_value = (*srgb("#141416"), 1)
nt.links.new(ch.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.12
board = bpy.data.materials.new("board"); board.use_nodes = True; nt = board.node_tree; b = nt.nodes["Principled BSDF"]
tc = nt.nodes.new("ShaderNodeTexCoord"); ch = nt.nodes.new("ShaderNodeTexChecker"); ch.inputs["Scale"].default_value = 4
ch.inputs["Color1"].default_value = (*srgb("#e8d9b5"), 1); ch.inputs["Color2"].default_value = (*srgb("#5a3a22"), 1)
nt.links.new(tc.outputs["UV"], ch.inputs["Vector"]); nt.links.new(ch.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.3

wall = mat("wall", srgb("#10131c"), 0.8)
drape = mat("drape", srgb("#3a0c14"), 0.9, noise=30, ncol=srgb("#22060b"))
wood = mat("wood", srgb("#4a2a16"), 0.35, noise=30, ncol=srgb("#33190c"))
cloth = mat("cloth", srgb("#1b2a4a"), 0.9)
rack = mat("rack", srgb("#15181f"), 0.35, metal=0.6)
white = mat("pw", srgb("#efe7d6"), 0.25)
black = mat("pb", srgb("#121214"), 0.2)
seat = mat("seat", srgb("#5a1420"), 0.8)
blue = emis("led_b", srgb("#3aa0ff"), 8)
cyan = emis("led_c", srgb("#7ff0ff"), 6)
amber = emis("led_a", srgb("#ffb040"), 6)
score = emis("score", srgb("#ffcf5a"), 4)
glass = emis("scorebg", srgb("#081020"), 1)

# hall 16 x 22
plane((0, 6, 0), (16, 24), floor)
box((0, 17.5, 3.5), (16, 0.3, 7), wall)
for x in (-8, 8): box((x, 6, 3.5), (0.3, 24, 7), drape)

# stage riser + match table
box((0, 6, 0.15), (5.5, 4.0, 0.3), wood, bevel=0.03)
box((0, 6, 0.95), (2.0, 1.1, 0.08), wood, bevel=0.02)
box((0, 6, 0.6), (1.9, 1.0, 0.6), cloth)
plane((0, 6, 1.0), (0.8, 0.8), board)
# pieces
random.seed(3)
def piece(x, y, m, king=False):
    h = 0.11 if not king else 0.2
    cyl((x, y, 1.0 + 0.012), 0.035, 0.024, m, v=16)
    cone((x, y, 1.0 + 0.024 + h / 2), 0.028, 0.012, h, m, v=16)
    sphere((x, y, 1.0 + 0.024 + h + 0.012), 0.02 if not king else 0.016, m, seg=12)
    if king:
        box((x, y, 1.0 + 0.024 + h + 0.05), (0.012, 0.012, 0.05), m); box((x, y, 1.0 + 0.024 + h + 0.055), (0.036, 0.012, 0.012), m)
sq = 0.1
cells = random.sample([(i, j) for i in range(8) for j in range(8)], 16)
for k, (i, j) in enumerate(cells):
    piece(-0.35 + i * sq, 5.65 + j * sq, white if k % 2 else black, king=k in (0, 1))
# chess clock
box((0.7, 6, 1.06), (0.32, 0.12, 0.14), wood, bevel=0.01)
for dx in (-0.07, 0.07): cyl((0.7 + dx, 5.93, 1.08), 0.045, 0.01, white, rot=(R(90), 0, 0))
# chairs
for sy in (1,):
    box((0, 6 + sy * 1.0, 0.75), (0.6, 0.55, 0.08), seat); box((0, 6 + sy * 1.28, 1.15), (0.6, 0.08, 0.8), seat)

# the machine: wall of server racks behind the stage with blinking LEDs
for k in range(7):
    x = -4.5 + k * 1.5
    box((x, 12.5, 1.6), (1.2, 1.0, 3.2), rack, bevel=0.02)
    for r in range(22):
        for c in range(5):
            if random.random() < 0.55:
                m = blue if random.random() < 0.7 else (cyan if random.random() < 0.6 else amber)
                box((x - 0.4 + c * 0.2, 11.99, 0.35 + r * 0.13), (0.06, 0.02, 0.03), m)
    box((x, 11.99, 3.05), (1.0, 0.02, 0.06), cyan)
led_l = light("AREA", (0, 11.0, 1.6), 900, "#3aa0ff", rot=(R(90), 0, 0), size=8, shadow=False)
key_energy(led_l, [(1, 900), (18, 650), (30, 1000), (48, 700), (66, 950), (84, 620), (100, 1000), (120, 700), (140, 950), (155, 800)])

# scoreboard (no logos): GAME 6 + 3½–2½
box((0, 17.2, 5.0), (6.0, 0.2, 2.0), rack)
plane((0, 17.08, 5.0), (5.6, 1.7), glass, rot=(R(90), 0, 0))
text("GAME 6", (0, 17.0, 5.45), 0.45, score)
text("3½ – 2½", (0, 17.0, 4.7), 0.7, score)

# audience rows (silhouettes) in front-left/right
for row in range(4):
    for k in range(10):
        x = -7 + k * 1.5 + (row % 2) * 0.6
        if abs(x) < 1.8: continue
        y = 1.2 - row * 1.3
        box((x, y, 0.45), (0.55, 0.5, 0.1), seat); box((x, y - 0.25, 0.8), (0.55, 0.08, 0.7), seat)
        if random.random() < 0.6:
            cyl((x, y, 0.95), 0.2, 0.7, black); sphere((x, y, 1.45), 0.15, black, seg=12)

# lights: hard spotlight over the table, cool rim from the racks, dim house
light("SPOT", (0, 6, 6.5), 2500, "#fff2d8", rot=(0, 0, 0), spot=R(28), size=0.15)
light("SPOT", (-4, 2, 5), 900, "#ffe0b0", rot=(R(-45), R(-30), 0), spot=R(30), size=0.2)
light("SPOT", (5, 15, 6), 1200, "#5aa0ff", rot=(R(40), R(30), 0), spot=R(35), size=0.3)
light("AREA", (0, -3, 4), 120, "#8090c0", rot=(R(70), 0, 0), size=8, shadow=False)

camera_path([
    (1,   (-1.8, 3.0, 2.0), (0.0, 6.4, 1.2)),
    (150, (-0.9, 3.7, 1.8), (0.1, 6.6, 1.3)),
], lens=24, fstop=2.8)
run()
