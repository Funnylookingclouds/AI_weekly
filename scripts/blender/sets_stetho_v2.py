"""Colourful, story-driven sets for the stethoscope episode v2 (owner 2026-12-13: "more interesting, colourful backgrounds
with context, work with camera and light").  Textures: textures_stetho.py.
  build_ward()      – 1816 Paris hospital: teal walls + mahogany wainscot, checker floor, crimson curtains, sunset Paris
                      skyline (no Eiffel tower in 1816) through tall windows, warm god rays, anatomy poster, apothecary jars, candles.
  build_courtyard() – sunset courtyard at x=CX: ochre/pink/blue facades, coloured doors + shutters, bunting, flower boxes,
                      string lights, long low sun shadows; the long wooden beam on crates.
  build_clinic()    – modern GP clinic at x=DX: navy room, glossy floor, neon cyan/magenta strips, AI heart dashboard wall,
                      floating holographic heart; returns scope(loc, rot) to place the AI stethoscope."""
import os, math, random
from kit import *
TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
CX, DX = 40, 80


def tile_mat(name, path, scale=6.0, rough=0.35):
    m = img_mat(name, path, rough=rough); nt = m.node_tree
    tex = next(n for n in nt.nodes if n.type == "TEX_IMAGE")
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, 1)
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    return m


def beam_mat(name, col, strength=2.0, alpha=0.08):
    """fake volumetric light shaft: emission mixed with transparency."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mx = nt.nodes.new("ShaderNodeMixShader"); e.inputs["Color"].default_value = (*srgb(col)[:3], 1) if len(srgb(col)) == 4 else (*srgb(col), 1); e.inputs["Strength"].default_value = strength
    mx.inputs["Fac"].default_value = alpha
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    try: m.blend_method = "BLEND"
    except Exception: pass
    return m


def glass(name, col, estr=0.6):
    return mat(name, srgb(col), 0.1, emit=srgb(col), estr=estr)


def build_ward():
    random.seed(7)
    plane((0, 2, 0), (14, 12), tile_mat("checker", f"{TEX}/checker.png", 7.0, 0.3))
    teal = mat("teal", srgb("#2f7c80"), 0.85, noise=5, ncol=srgb("#276a6e")); maho = mat("maho", srgb("#7a3424"), 0.5, noise=12, ncol=srgb("#5a2418"))
    gold = mat("trim", srgb("#d8a640"), 0.3, metal=1.0); wood = mat("winframe", srgb("#4a2c18"), 0.6)
    box((0, 4.05, 0.6), (14, 0.05, 1.2), maho); box((0, 4.0, 1.22), (14, 0.06, 0.06), gold)
    for sx in (-1, 1):
        box((sx * 5.2, 2, 3.1), (0.3, 12, 3.8), teal); box((sx * 5.05, 2, 0.6), (0.05, 12, 1.2), maho); box((sx * 5.0, 2, 1.22), (0.06, 12, 0.06), gold)
    box((0, 2, 5.05), (14, 12, 0.1), mat("ceil", srgb("#e8d8b8"), 0.9))
    sunset = img_mat("sunset", f"{TEX}/paris_sunset.png", estr=2.4)
    plane((0, 9.0, 3.2), (18, 9), sunset, rot=(R(90), 0, 0))
    curtain = mat("curtain", srgb("#b8202e"), 0.75, noise=8, ncol=srgb("#8a1420"))
    ray = beam_mat("ray", "#ffb26a", 3.0, 0.07)
    for x in (-3.2, 0.0, 3.2):
        box((x, 4.12, 1.0), (1.7, 0.2, 0.12), wood); box((x, 4.12, 4.0), (1.7, 0.2, 0.12), wood)
        for dx in (-0.8, 0.8): box((x + dx, 4.12, 2.5), (0.1, 0.2, 3.1), wood)
        box((x, 4.1, 2.5), (0.06, 0.1, 3.0), wood); box((x, 4.1, 2.5), (1.6, 0.1, 0.06), wood)
        for dx in (-1.0, 1.0):  # crimson curtains (wavy)
            for k in range(5): cyl((x + dx + (k - 2) * 0.06 * (1 if dx > 0 else -1), 3.95, 2.6), 0.07, 3.6, curtain)
        box((x, 3.95, 4.45), (2.4, 0.12, 0.35), curtain)
        # god rays: slanted shafts from the window into the room
        o = box((x - 0.4, 2.2, 1.6), (1.2, 4.0, 2.4), ray, rot=(R(-28), 0, R(8)))
        light("AREA", (x, 5.2, 3.4), 520, "#ffa060", rot=(R(-62), 0, 0), size=1.6)
    # back wall built around the three window openings
    for (x0, x1) in ((-7, -4.0), (-2.4, -0.8), (0.8, 2.4), (4.0, 7)): box(((x0 + x1) / 2, 4.2, 3.1), (x1 - x0, 0.3, 3.8), teal)
    box((0, 4.2, 4.55), (14, 0.3, 0.9), teal); box((0, 4.2, 1.1), (14, 0.3, 0.2), teal)
    # anatomy poster + apothecary shelf + beds + candles
    plane((-5.02, 1.4, 2.5), (1.1, 1.5), img_mat("poster", f"{TEX}/heart_poster.png", estr=0.25), rot=(R(90), 0, R(90)))
    box((-5.0, 1.4, 2.5), (0.04, 1.24, 1.64), wood)
    for z in (1.6, 2.3, 3.0):
        box((4.85, 1.0, z), (0.35, 2.2, 0.05), wood)
        for k in range(6):
            col = random.choice(["#3ae08a", "#ffb030", "#4a8aff", "#ff4a6a", "#b06aff"])
            h = random.uniform(0.18, 0.34); cyl((4.85, 0.1 + k * 0.36, z + h / 2 + 0.03), random.uniform(0.06, 0.09), h, glass(f"jar{z}{k}", col, 1.2))
    iron = mat("iron", srgb("#2a2c30"), 0.4, metal=0.6); sheet = mat("sheet", srgb("#f6f3ea"), 0.8); blanket = mat("blanket", srgb("#e0a83a"), 0.9)
    for x in (-3.2, 3.2):
        box((x, 3.0, 0.5), (1.0, 2.0, 0.12), sheet); box((x, 3.2, 0.62), (0.98, 1.4, 0.1), blanket)
        for dx in (-0.48, 0.48): cyl((x + dx, 2.0, 0.45), 0.025, 0.9, iron)
    box((-2.0, 1.0, 0.4), (0.5, 0.5, 0.8), mat("table", srgb("#6a3418"), 0.5))
    for (cx_, cy_) in ((-2.0, 1.0), (-2.12, 1.12), (2.6, 3.6)):
        cyl((cx_, cy_, 0.92), 0.035, 0.2, mat("wax", srgb("#f6eccc"), 0.6)); cone((cx_, cy_, 1.06), 0.02, 0.0, 0.07, emis("flame", srgb("#ffb050"), 30))
        light("POINT", (cx_, cy_, 1.15), 18, "#ff9a40", size=0.05)
    light("AREA", (-3.5, -4.5, 3.0), 260, "#8a7aff", rot=(R(70), 0, R(-35)), size=4, shadow=False)  # cool violet rim/fill
    light("AREA", (2.5, -3.0, 4.5), 120, "#ffd8a8", rot=(R(40), 0, R(30)), size=3)


def build_courtyard():
    random.seed(9)
    plane((CX, 2, 0), (18, 16), mat("cobble", srgb("#9a8a78"), 0.85, noise=70, ncol=srgb("#6a5a48")))
    fac = [("#e8a840", -6), ("#e86a8a", -2), ("#5ab0e0", 2), ("#f0d070", 6)]
    for col, dx in fac:
        box((CX + dx, 5.0, 3.0), (4.0, 0.4, 6.0), mat(f"fac{dx}", srgb(col), 0.85, noise=6, ncol=srgb("#ffffff")))
        door = random.choice(["#2a6a4a", "#8a2a3a", "#2a3a8a"])
        box((CX + dx, 4.78, 1.1), (1.0, 0.08, 2.2), mat(f"door{dx}", srgb(door), 0.5))
        for k in (-1, 1):
            box((CX + dx + k * 1.2, 4.78, 3.6), (0.8, 0.08, 1.1), mat(f"win{dx}{k}", srgb("#ffd890"), 0.2, emit=srgb("#ffc870"), estr=0.8))
            box((CX + dx + k * 1.2 - 0.55, 4.74, 3.6), (0.3, 0.06, 1.2), mat(f"sh{door}", srgb(door), 0.6)); box((CX + dx + k * 1.2 + 0.55, 4.74, 3.6), (0.3, 0.06, 1.2), mat(f"sh{door}", srgb(door), 0.6))
            box((CX + dx + k * 1.2, 4.6, 2.95), (0.9, 0.3, 0.2), mat("fbox", srgb("#6a3a1a"), 0.7))
            for f in range(5): sphere((CX + dx + k * 1.2 - 0.36 + f * 0.18, 4.6, 3.12), 0.09, mat(f"fl{f%3}", srgb(["#ff3a4a", "#ffd030", "#ff7ad0"][f % 3]), 0.6), seg=10)
    for sx in (-1, 1): box((CX + sx * 8.2, 2, 3.0), (0.4, 16, 6.0), mat(f"side{sx}", srgb("#d8b890"), 0.9, noise=6, ncol=srgb("#c0a070")))
    cols = ["#ff3a4a", "#ffd030", "#3ab0ff", "#3ae08a", "#ff7ad0", "#ffffff"]
    for row, (y, z) in enumerate(((2.6, 4.2), (0.2, 4.6))):  # bunting + string lights
        cyl((CX, y, z), 0.008, 16, mat("string", srgb("#222222"), 0.8), rot=(0, R(90), 0), v=6)
        for k in range(32):
            x = CX - 7.8 + k * 0.5; sag = 0.35 * math.sin(math.pi * k / 31)
            if row == 0: cone((x, y, z - sag - 0.12), 0.13, 0.0, 0.26, mat(f"bunt{k%6}", srgb(cols[k % 6]), 0.7), rot=(R(180), 0, 0), v=3)
            else: sphere((x, y, z - sag - 0.05), 0.045, emis(f"bulb", srgb("#ffd890"), 12), seg=8)
    for x in (CX - 1.5, CX + 1.5): box((x, 1.0, 0.4), (0.5, 0.5, 0.8), mat("crate", srgb("#7a5a34"), 0.7, noise=20, ncol=srgb("#5a3e22")))
    beam = cyl((CX, 1.0, 0.92), 0.13, 4.0, mat("beam", srgb("#8a6038"), 0.7, noise=25, ncol=srgb("#5a3a1e")), rot=(0, R(90), 0))
    light("SUN", (CX, 0, 10), 4.5, "#ffb070", rot=(R(-72), R(0), R(-95)), size=R(1.5))  # low warm sun from -X: long shadows
    light("AREA", (CX + 3, -5, 3.5), 300, "#7a8aff", rot=(R(65), 0, R(30)), size=6, shadow=False)
    return beam


def build_clinic():
    navy = mat("navy", srgb("#1a2250"), 0.8)
    plane((DX, 2, 0), (12, 12), mat("gloss", srgb("#20284a"), 0.08))
    box((DX, 4.2, 2.2), (12, 0.3, 4.4), navy); box((DX - 4.5, 2, 2.2), (0.3, 12, 4.4), navy); box((DX + 4.5, 2, 2.2), (0.3, 12, 4.4), navy)
    box((DX, 2, 4.45), (12, 12, 0.1), mat("cc", srgb("#10163a"), 0.9))
    for z, col in ((0.08, "#3ae0ff"), (4.3, "#ff3ac8")):
        box((DX, 4.04, z), (12, 0.04, 0.05), emis(f"neon{col}", srgb(col), 25))
        for sx in (-1, 1): box((DX + sx * 4.34, 2, z), (0.04, 12, 0.05), emis(f"neon{col}", srgb(col), 25))
    plane((DX, 4.03, 2.3), (3.6, 2.1), img_mat("dash", f"{TEX}/ai_dash.png", estr=3.0), rot=(R(90), 0, 0))
    box((DX, 4.07, 2.3), (3.8, 0.04, 2.3), mat("bez", srgb("#0a0a14"), 0.3))
    desk = mat("desk", srgb("#f2f2ee"), 0.25)
    box((DX - 1.9, 1.6, 0.75), (1.6, 0.8, 0.06), desk); box((DX - 1.9, 1.6, 0.37), (1.5, 0.7, 0.74), mat("deskb", srgb("#c8ccd8"), 0.4))
    box((DX + 2.4, 2.6, 0.5), (0.8, 2.0, 0.12), mat("couch", srgb("#ff6a3a"), 0.5)); box((DX + 2.4, 2.6, 0.25), (0.7, 1.9, 0.5), mat("deskb", srgb("#c8ccd8"), 0.4))
    # holographic heart: two spheres + cone, wireframe, glowing pink
    holo = emis("holo", srgb("#ff3a8a"), 14)
    parts = [sphere((DX - 0.14, 2.6, 2.95), 0.22, holo, seg=16), sphere((DX + 0.14, 2.6, 2.95), 0.22, holo, seg=16),
             cone((DX, 2.6, 2.62), 0.34, 0.0, 0.5, holo, rot=(R(180), 0, 0), v=16)]
    for o in parts:
        w = o.modifiers.new("w", "WIREFRAME"); w.thickness = 0.012
    light("POINT", (DX, 2.4, 2.8), 120, "#ff3a8a", size=0.3, shadow=False)
    light("AREA", (DX - 3, -3.5, 3.2), 380, "#3ae0ff", rot=(R(65), 0, R(-40)), size=4)
    light("AREA", (DX + 3.5, -2.5, 3.0), 300, "#ff3ac8", rot=(R(65), 0, R(45)), size=3, shadow=False)
    light("AREA", (DX, 0, 4.3), 200, "#e8f0ff", rot=(0, 0, 0), size=5)

    def scope(loc, rot=(0, 0, 0)):
        a = cyl(loc, 0.09, 0.035, mat("scope", srgb("#a0a8b4"), 0.2, metal=0.9), rot=rot)
        ring = torus(loc, 0.092, 0.015, emis("cyanring", srgb("#3ae0ff"), 12), rot=rot)
        return [a, ring]
    return scope, parts
