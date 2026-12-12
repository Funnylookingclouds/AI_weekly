"""TICK TOCK ep 1 – AFTER world: modern forecast control room, a giant glowing globe with storm swirls,
curved wall of radar screens, cyan floor strips. Generic, no logos."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
sc = setup(exposure=0.3)
world_gradient([(0.0, "#04080f"), (1.0, "#020408")], strength=0.2)

floor = mat("floor", srgb("#0c1018"), 0.12)
wall = mat("wall", srgb("#0e1420"), 0.6)
desk = mat("desk", srgb("#1a2030"), 0.3, metal=0.4)
cyan = emis("cyan", srgb("#3ae0ff"), 6)
radar = img_mat("radar", f"{TEX}/radar.png", estr=2.5, rough=0.2)

plane((0, 6, 0), (20, 24), floor)
box((0, 16, 4), (20, 0.3, 8), wall)
for x in (-8, 8): box((x, 6, 4), (0.3, 24, 8), wall)
for x in (-6, -3, 3, 6): box((x, 6, 0.01), (0.06, 22, 0.02), cyan)
# globe
G = (0, 9.5, 3.2)
earth = bpy.data.materials.new("earth"); earth.use_nodes = True; nt = earth.node_tree; b = nt.nodes["Principled BSDF"]
t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{TEX}/earth.png")
nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); nt.links.new(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 0.35
glob = sphere(G, 2.2, earth, seg=64)
cm = bpy.data.materials.new("clouds"); cm.use_nodes = True; nt = cm.node_tree
for n in list(nt.nodes):
    if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
tc = nt.nodes.new("ShaderNodeTexImage"); tc.image = bpy.data.images.load(f"{TEX}/clouds.png")
em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*srgb("#e8f6ff"), 1); em.inputs["Strength"].default_value = 1.4
tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.55
nt.links.new(tc.outputs["Color"], mul.inputs[0]); nt.links.new(mul.outputs[0], mx.inputs["Fac"]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
cloud = sphere(G, 2.27, cm, seg=64)
for o, sp_ in ((glob, 25), (cloud, 40)):
    o.rotation_euler = (R(15), 0, 0); o.keyframe_insert("rotation_euler", frame=1)
    o.rotation_euler = (R(15), 0, R(sp_)); o.keyframe_insert("rotation_euler", frame=151)
torus((G[0], G[1], 0.3), 2.4, 0.05, cyan); cyl((G[0], G[1], 0.15), 2.3, 0.3, desk)
torus(G, 3.3, 0.02, cyan, rot=(R(75), 0, R(20)))
torus(G, 3.6, 0.015, emis("v", srgb("#b06aff"), 5), rot=(R(60), R(30), 0))
light("POINT", (G[0], G[1] - 3.5, 3.0), 600, "#6ac8ff", size=1.0, shadow=False)
# curved wall of screens behind
for k in range(9):
    a = R(-60 + k * 15); x, y = 7.5 * math.sin(a), 9.5 + 6.0 * math.cos(a)
    for row in range(2):
        s = plane((x, y, 1.6 + row * 1.6), (2.0, 1.25), radar, rot=(R(90), 0, a + math.pi))
        box((x + 0.04 * math.sin(a), y + 0.04 * math.cos(a), 1.6 + row * 1.6), (2.1, 0.04, 1.35), desk, rot=(0, 0, a))
# operator desks in front with small screens
for side in (-1, 1):
    box((side * 3.2, 4.0, 0.75), (2.4, 0.9, 0.08), desk); box((side * 3.2, 4.0, 0.38), (2.3, 0.8, 0.75), desk)
    box((side * 3.2, 4.4, 0.8), (2.4, 0.03, 0.03), cyan)
    for k in range(2):
        plane((side * 3.2 - 0.55 + k * 1.1, 4.25, 1.15), (0.9, 0.55), radar, rot=(R(80), 0, 0))
light("AREA", (0, 2, 6), 300, "#7ab8ff", size=8, shadow=False)
light("SPOT", (-4, 3, 6), 800, "#b06aff", rot=(R(-35), R(-30), 0), spot=R(40), size=0.3)

camera_path([
    (1,   (-1.4, -2.0, 2.0), (0.0, 9.5, 3.0)),
    (151, (0.9, -0.4, 2.2), (0.0, 9.5, 3.1)),
], lens=22, fstop=5)
run()
