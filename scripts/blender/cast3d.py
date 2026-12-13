"""3D character generator on top of stick3d.stick() (owner 2026-12-13: "develop faces – nerdy professor, hard worn cowboy,
viking, nerd, mathematician … different skin tones, sizes, more/less hair, noses, mouths, eyes, dirt, clothes that fit").
Face features: nose (button/big/long/hook/red), glasses (round/square), hair (messy/tufts/bun/curls/cap/braids), beard
(full/braided/stubble), moustache (walrus/handlebar), ears, wrinkles, freckles, scar, dirt smudges, braces, earrings.
Props: bow tie, book, chalk, bandana, toothpick, fur cloak, belt, iron helmet (no horns), plank shield, backpack, pencil.
Archetypes: make(name, kind) for kind in ARCH ("professor", "cowboy", "viking", "nerd", "mathematician", "sheriff").
Build in rest pose (before place()/pose())."""
import math, random
from kit import *
from stick3d import stick, _mesh, M, parent_world

HX, HY, HZ = 0.0, 0.0, 1.98   # head centre (rest)


def _sph(p, parent, loc, r, m, sc=(1, 1, 1), seg=16, rot=(0, 0, 0)):
    o = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, parent, loc, m, radius=r, segments=seg, ring_count=max(6, seg // 2))
    o.scale = sc; o.rotation_euler = rot; bpy.ops.object.shade_smooth(); return o


def shade(hexcol, k):
    c = [int(hexcol[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{max(0, min(255, int(v * k))):02x}" for v in c)


# ------------------------------------------------------------------ face features
def nose(p, kind="button"):
    h = p["head"]; sk = M("nose_" + p["skin"], shade(p["skin"], 0.93), 0.5)
    if kind == "button": _sph(p, h, (0, -0.36, 1.955), 0.05, sk)
    elif kind == "big": _sph(p, h, (0, -0.37, 1.95), 0.085, sk, (1.0, 0.9, 0.95))
    elif kind == "red": _sph(p, h, (0, -0.37, 1.95), 0.08, M("rednose", "#d0604a", 0.5))
    elif kind == "hook": _sph(p, h, (0, -0.375, 1.96), 0.06, sk, (0.75, 1.5, 1.15), rot=(R(-20), 0, 0))
    elif kind == "long":
        o = _mesh(bpy.ops.mesh.primitive_cone_add, h, (0, -0.4, 1.96), sk, radius1=0.055, radius2=0.015, depth=0.17, vertices=16)
        o.rotation_euler = (R(90), 0, 0); bpy.ops.object.shade_smooth()


def ears(p, size=1.0):
    sk = M("skin", p["skin"], 0.5)
    for sx in (-1, 1): _sph(p, p["head"], (sx * 0.355, 0.02, 1.97), 0.07 * size, sk, (0.5, 0.8, 1.15))


def glasses(p, kind="round", col="#1a1a1a", lens="#cfe8ff", big=1.0):
    h = p["head"]; fm = M("frame_" + col, col, 0.3, metal=0.6 if col in ("#c8963e", "#b0b0b8") else 0.0)
    lm = M("lens", lens, 0.05, alpha=0.25)
    for sx in (-1, 1):
        if kind == "round":
            _mesh(bpy.ops.mesh.primitive_torus_add, h, (sx * 0.13, -0.385, 2.05), fm, major_radius=0.1 * big, minor_radius=0.014, rotation=(R(90), 0, 0))
        else:
            o = _mesh(bpy.ops.mesh.primitive_torus_add, h, (sx * 0.13, -0.385, 2.05), fm, major_radius=0.13 * big, minor_radius=0.022, major_segments=4, minor_segments=6, rotation=(R(90), R(45), 0))
            o.scale = (1.15, 1, 0.85)
        _mesh(bpy.ops.mesh.primitive_cylinder_add, h, (sx * 0.13, -0.385, 2.05), lm, radius=0.095 * big, depth=0.004, rotation=(R(90), 0, 0))
        _mesh(bpy.ops.mesh.primitive_cube_add, h, (sx * 0.29, -0.2, 2.06), fm, size=1, scale=(0.012, 0.36, 0.014))
    _mesh(bpy.ops.mesh.primitive_cube_add, h, (0, -0.39, 2.07), fm, size=1, scale=(0.07, 0.012, 0.014))


def hair(p, kind="messy", col="#2a1a10", seed=1):
    h = p["head"]; hm = M("hair_" + col, col, 0.9); rnd = random.Random(seed)
    if kind in ("messy", "curls"):
        n = 22 if kind == "messy" else 46; r0 = (0.09, 0.14) if kind == "messy" else (0.06, 0.08)
        for i in range(n):
            th = rnd.uniform(0, 2 * math.pi); ph = rnd.uniform(0.0, 1.15)
            x, y, z = math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)
            if y < -0.55 and z < 0.75: continue        # keep the face free
            rr = 0.34
            _sph(p, h, (x * rr, y * rr + 0.02, HZ + z * rr + 0.02), rnd.uniform(*r0), hm, seg=10)
    if kind == "tufts":
        for sx in (-1, 1):
            for i in range(5): _sph(p, h, (sx * (0.33 + rnd.uniform(0, 0.05)), rnd.uniform(-0.05, 0.2), 2.02 + rnd.uniform(-0.06, 0.1)), rnd.uniform(0.06, 0.09), hm, seg=10)
    if kind in ("cap", "bun", "braids"):
        c = _sph(p, h, (0, 0.03, 1.99), 0.375, hm, seg=24)
        for v in c.data.vertices:
            if v.co.z < 0.06 and v.co.y < 0.1: v.co.z = 0.06
            if v.co.z < -0.15: v.co.z = -0.15
    if kind == "bun":
        _sph(p, h, (0, 0.14, 2.38), 0.16, hm, seg=14)
        o = _mesh(bpy.ops.mesh.primitive_cylinder_add, h, (0.06, 0.14, 2.45), M("pencil", "#f0c030", 0.5), radius=0.012, depth=0.36, rotation=(R(20), R(60), 0))
    if kind == "viking":
        c = _sph(p, h, (0, 0.04, 2.0), 0.372, hm, seg=24)
        for v in c.data.vertices:
            if v.co.z < 0.2 and v.co.y < 0.15: v.co.z = 0.2
            if abs(v.co.x) > 0.2 and v.co.z < 0.25: v.co.z = 0.25
        for k in range(5): _sph(p, h, (0, 0.2 + k * 0.06, 2.3 - k * 0.1), 0.07 - k * 0.006, hm, seg=10)   # braided top knot down the back
        for sx in (-1, 1):
            for k in range(5): _sph(p, h, (sx * 0.31, 0.06, 1.88 - k * 0.09), 0.05, hm, seg=10)
            _mesh(bpy.ops.mesh.primitive_torus_add, h, (sx * 0.31, 0.06, 1.42), M("ring", "#c8963e", 0.3, metal=1.0), major_radius=0.035, minor_radius=0.01)
    if kind == "braids":
        for sx in (-1, 1):
            for k in range(5): _sph(p, h, (sx * 0.3, 0.12, 1.86 - k * 0.09), 0.055, hm, seg=10)


def beard(p, kind="full", col="#8a3a1a"):
    h = p["head"]; hm = M("hair_" + col, col, 0.9)
    if kind == "stubble":
        o = _sph(p, h, (0, 0, HZ), 0.366, M("stub_" + p["skin"], shade(p["skin"], 0.62), 0.9, alpha=0.6), seg=32)
        for v in o.data.vertices:
            if v.co.z > -0.07: v.co.z = -0.07
            if v.co.y > 0.05: v.co.y = 0.05
        return
    o = _sph(p, h, (0, -0.14, 1.72), 0.28, hm, (1.1, 0.95, 1.05), seg=20)
    for v in o.data.vertices:
        if v.co.z > 0.08: v.co.z = 0.08
    for sx in (-1, 1): _sph(p, h, (sx * 0.27, -0.12, 1.86), 0.11, hm, (0.8, 1.0, 1.5), seg=12)   # sideburns
    if kind == "braided":
        for sx in (-1, 1):
            for k in range(4): _sph(p, h, (sx * 0.08, -0.3, 1.55 - k * 0.08), 0.045, hm, seg=10)
            _mesh(bpy.ops.mesh.primitive_torus_add, h, (sx * 0.08, -0.3, 1.24), M("ring", "#c8963e", 0.3, metal=1.0), major_radius=0.04, minor_radius=0.012)


def moustache(p, kind="walrus", col="#5a3a20"):
    h = p["head"]; hm = M("hair_" + col, col, 0.85)
    if kind == "walrus":
        for sx in (-1, 1): _sph(p, h, (sx * 0.07, -0.345, 1.915), 0.075, hm, (1.4, 0.55, 0.65), rot=(0, R(sx * -25), 0))
    elif kind == "handlebar":
        for sx in (-1, 1):
            _sph(p, h, (sx * 0.06, -0.345, 1.925), 0.055, hm, (1.3, 0.5, 0.45), rot=(0, R(sx * -12), 0))
            _sph(p, h, (sx * 0.15, -0.33, 1.96), 0.03, hm, (1.6, 0.6, 0.6), rot=(0, R(sx * 55), 0))


def wrinkles(p, n=3):
    for k in range(n): _mesh(bpy.ops.mesh.primitive_cube_add, p["head"], (0, -0.34 + k * 0.012, 2.27 + k * 0.035), M("wrinkle", shade(p["skin"], 0.7), 0.8), size=1, scale=(0.16 - k * 0.02, 0.01, 0.007))


def freckles(p, seed=3):
    rnd = random.Random(seed); fm = M("freck_" + p["skin"], shade(p["skin"], 0.75), 0.8)
    for sx in (-1, 1):
        for i in range(6): _sph(p, p["head"], (sx * rnd.uniform(0.13, 0.25), -0.335 + rnd.uniform(0, 0.03), 1.93 + rnd.uniform(-0.04, 0.04)), 0.008, fm, seg=6)


def scar(p):
    _mesh(bpy.ops.mesh.primitive_cube_add, p["head"], (-0.15, -0.355, 2.08), M("scar", "#c8706a", 0.6), size=1, scale=(0.012, 0.01, 0.2)).rotation_euler = (0, R(18), 0)


def dirt(p, n=10, seed=5, col="#5a4a38"):
    rnd = random.Random(seed); dm = M("dirt_" + col, col, 1.0, alpha=0.32)
    for i in range(n):      # face
        th = rnd.uniform(-1.1, 1.1); z = rnd.uniform(-0.2, 0.15)
        rr = math.sqrt(max(0.01, 0.36 ** 2 - z * z))
        _sph(p, p["head"], (math.sin(th) * rr, -math.cos(th) * rr, HZ + z), rnd.uniform(0.04, 0.07), dm, (1.5, 0.15, 0.7), seg=10, rot=(0, 0, th))
    if "coat" in p:
        for i in range(n):
            th = rnd.uniform(-1.4, 1.4); z = rnd.uniform(0.95, 1.55)
            rr = 0.205 * p["coat"].scale.x + 0.01
            _sph(p, p["body"], (math.sin(th) * rr, -math.cos(th) * rr, z), rnd.uniform(0.05, 0.08), dm, (1.5, 0.15, 1.2), seg=10, rot=(0, 0, th))


def braces(p):
    _mesh(bpy.ops.mesh.primitive_cube_add, p["mouth"], (0, -0.35, 1.87), M("braces", "#c8ccd8", 0.2, metal=1.0), size=1, scale=(0.085, 0.01, 0.008))


def earrings(p):
    for sx in (-1, 1): _mesh(bpy.ops.mesh.primitive_torus_add, p["head"], (sx * 0.36, -0.02, 1.88), M("gold", "#d8a640", 0.3, metal=1.0), major_radius=0.03, minor_radius=0.008, rotation=(0, R(90), 0))


# ------------------------------------------------------------------ props
def bowtie(p, col="#b82030"):
    for sx in (-1, 1):
        o = _mesh(bpy.ops.mesh.primitive_cone_add, p["body"], (sx * 0.05, -0.22, 1.6), M("bow_" + col, col, 0.6), radius1=0.05, radius2=0.0, depth=0.1, vertices=4)
        o.rotation_euler = (0, R(-90 * sx), 0)


def lapels(p, col):
    for sx in (-1, 1):
        o = _mesh(bpy.ops.mesh.primitive_cube_add, p["body"], (sx * 0.07, -0.22 * p["coat"].scale.x, 1.45), M("lapel_" + col, col, 0.7), size=1, scale=(0.07, 0.02, 0.26))
        o.rotation_euler = (0, R(sx * 22), 0)
    _mesh(bpy.ops.mesh.primitive_cube_add, p["body"], (0, -0.215 * p["coat"].scale.x, 1.42), M("shirtw", "#f2efe6", 0.7), size=1, scale=(0.06, 0.02, 0.22))


def hood(p, col):
    _mesh(bpy.ops.mesh.primitive_torus_add, p["body"], (0, 0.08, 1.62), M("coat_hood" + col, col, 0.8), major_radius=0.15, minor_radius=0.06, rotation=(R(70), 0, 0))
    for sx in (-1, 1): _mesh(bpy.ops.mesh.primitive_cylinder_add, p["body"], (sx * 0.05, -0.19, 1.45), M("string", "#f2efe6", 0.7), radius=0.008, depth=0.2)
    _mesh(bpy.ops.mesh.primitive_cube_add, p["body"], (0, -0.19, 1.2), M("pocket_" + col, shade(col, 0.8), 0.8), size=1, scale=(0.22, 0.02, 0.1))


def lasso(p):
    _mesh(bpy.ops.mesh.primitive_torus_add, p["body"], (0.27 * p["coat"].scale.x, -0.02, 1.15), M("rope", "#c8a060", 0.9), major_radius=0.11, minor_radius=0.018, rotation=(0, R(80), 0))


def buttons(p, col="#d8c8a0", n=4):
    for k in range(n): _sph(p, p["body"], (0, -0.21 * p["coat"].scale.x - 0.005, 1.5 - k * 0.11), 0.018, M("btn_" + col, col, 0.4), seg=8)


def bandana(p, col="#a8282a"):
    o = _mesh(bpy.ops.mesh.primitive_cone_add, p["body"], (0, -0.05, 1.56), M("band_" + col, col, 0.85), radius1=0.22, radius2=0.12, depth=0.14, vertices=16)
    t = _mesh(bpy.ops.mesh.primitive_cone_add, p["body"], (0, -0.2, 1.47), M("band_" + col, col, 0.85), radius1=0.12, radius2=0.0, depth=0.16, vertices=3)
    t.rotation_euler = (R(180), 0, 0)


def toothpick(p):
    _mesh(bpy.ops.mesh.primitive_cylinder_add, p["head"], (0.1, -0.39, 1.86), M("pick", "#e8d0a0", 0.6), radius=0.007, depth=0.14, rotation=(R(70), R(-25), 0))


def fur_cloak(p, col="#7a6a58", seed=2):
    rnd = random.Random(seed); fm = M("fur_" + col, col, 1.0)
    for i in range(26):
        a = i / 26 * 2 * math.pi
        if -0.45 < math.cos(a) * -1 < 2 and math.sin(a) < -0.7: continue   # open at the front
        _sph(p, p["body"], (math.cos(a) * 0.26, math.sin(a) * 0.24 + 0.02, 1.58 + rnd.uniform(-0.03, 0.03)), rnd.uniform(0.08, 0.11), fm, seg=10)
    o = _mesh(bpy.ops.mesh.primitive_cone_add, p["body"], (0, 0.1, 1.12), fm, radius1=0.42, radius2=0.28, depth=0.95, vertices=20)
    for v in o.data.vertices:  # open the cloak at the front
        if v.co.y < -0.12: v.co.y = -0.12


def belt(p, z=1.05, col="#3a2416"):
    _mesh(bpy.ops.mesh.primitive_cylinder_add, p["body"], (0, 0, z), M("belt_" + col, col, 0.6), radius=0.235 * p["coat"].scale.x, depth=0.07, vertices=24)
    _mesh(bpy.ops.mesh.primitive_cube_add, p["body"], (0, -0.24 * p["coat"].scale.x, z), M("buckle", "#c8963e", 0.3, metal=1.0), size=1, scale=(0.08, 0.02, 0.06))


def iron_helmet(p):
    h = p["head"]; im = M("iron", "#8a8e96", 0.35, metal=0.9)
    c = _sph(p, h, (0, 0.0, 2.02), 0.39, im, seg=24)
    for v in c.data.vertices:
        if v.co.z < 0.27: v.co.z = 0.27
    _mesh(bpy.ops.mesh.primitive_torus_add, h, (0, 0, 2.29), M("rim", "#6a5a3a", 0.5, metal=0.6), major_radius=0.285, minor_radius=0.03)
    _mesh(bpy.ops.mesh.primitive_cube_add, h, (0, -0.33, 2.19), im, size=1, scale=(0.035, 0.02, 0.2))   # nose guard


def shield(p):
    """round plank shield with an iron boss (plain wood – no flag-like design)."""
    hd = p["armL_el"]; base = parent_world(hd)
    sh_ = _mesh(bpy.ops.mesh.primitive_cylinder_add, hd, (base.x - 0.12, base.y - 0.05, base.z - 0.25), M("planks", "#9a6a3a", 0.8, noise=30, ncol=srgb("#6a4422")), radius=0.38, depth=0.04, vertices=32)
    sh_.rotation_euler = (0, R(90), 0)
    _mesh(bpy.ops.mesh.primitive_uv_sphere_add, hd, (base.x - 0.15, base.y - 0.05, base.z - 0.25), M("iron", "#8a8e96", 0.35, metal=0.9), radius=0.09)


def book(p, col="#7a1a2a"):
    hd = p["armR_hand"]; b = parent_world(hd) + hd.location * 0
    _mesh(bpy.ops.mesh.primitive_cube_add, p["armR_el"], (0.14, -0.08, 0.86), M("book_" + col, col, 0.6), size=1, scale=(0.05, 0.2, 0.26))


def chalk(p):
    _mesh(bpy.ops.mesh.primitive_cylinder_add, p["armR_el"], (0.14, -0.07, 0.8), M("chalk", "#f6f6f0", 0.9), radius=0.015, depth=0.1, rotation=(R(90), 0, 0))


def chalk_dust(p, seed=8):
    rnd = random.Random(seed); cm = M("chalkdust", "#f0f0ea", 1.0, alpha=0.3)
    for i in range(6):
        th = rnd.uniform(-1.2, 1.2); z = rnd.uniform(1.05, 1.5)
        _sph(p, p["body"], (math.sin(th) * 0.215, -math.cos(th) * 0.215, z), rnd.uniform(0.05, 0.08), cm, (1.7, 0.15, 1.2), seg=10, rot=(0, 0, th))


def backpack(p, col="#f08a2a"):
    _mesh(bpy.ops.mesh.primitive_cube_add, p["body"], (0, 0.27, 1.32), M("pack_" + col, col, 0.7), size=1, scale=(0.32, 0.16, 0.4))


def pens(p):
    for k, c in enumerate(("#2a5ab8", "#c82a2a", "#2a2a2a")):
        _mesh(bpy.ops.mesh.primitive_cylinder_add, p["body"], (0.1 + k * 0.025, -0.22, 1.47), M("pen" + c, c, 0.4), radius=0.01, depth=0.12)


# ------------------------------------------------------------------ archetypes
ARCH = {
    "professor": dict(outfit="tweed", hat=None, skin="#f2d2bc", hands="skin", head_scale=(1.02, 1.0, 1.12), eye_k=0.92, brow_col="#f4f4f0", brow_k=1.9, girth=1.15),
    "cowboy": dict(outfit="duster", hat="stetson", skin="#a86a40", hands="#4a2e1a", eye_k=0.85, brow_col="#3a2a1a", brow_k=1.5, girth=1.2, s=1.08, mouth_k=0.9),
    "viking": dict(outfit="tunic", hat=None, skin="#efb59a", hands="skin", head_scale=(1.08, 1.05, 1.0), eye_k=0.9, brow_col="#a83a14", brow_k=1.6, girth=1.55, s=1.2),
    "nerd": dict(outfit="hoodie", hat=None, skin="#6e4428", hands="skin", head_scale=(0.98, 1.0, 1.06), eye_k=1.12, brow_col="#141414", brow_k=0.9, girth=0.82, s=0.9, mouth_k=0.9),
    "mathematician": dict(outfit="sweater", hat=None, skin="#4a2e1e", hands="skin", head_scale=(1.0, 1.0, 1.05), eye_k=1.0, brow_col="#9a9a9a", brow_k=1.1, girth=1.0, s=0.97),
    "sheriff": dict(outfit="sheriff", hat="stetson", sheriff=True, skin="#f0d6bc", hands=None),
}


def make(name, kind, **over):
    a = dict(ARCH[kind]); a.update(over); p = stick(name, **a); p["kind"] = kind
    if kind == "professor":
        nose(p, "big"); ears(p, 1.2); glasses(p, "round", "#c8963e", big=1.05); hair(p, "tufts", "#f4f4f0"); moustache(p, "walrus", "#f4f4f0")
        wrinkles(p, 3); lapels(p, "#5a4e34"); bowtie(p); pens(p); book(p)
    elif kind == "cowboy":
        nose(p, "hook"); ears(p, 1.0); beard(p, "stubble"); moustache(p, "handlebar", "#8a8a84"); scar(p); dirt(p, 12); toothpick(p); bandana(p, "#8a2422"); lasso(p); belt(p, 1.12, "#3a2416")
        if p.get("coat"): p["coat"].data.materials[0] = M("coat_duster_dusty", "#5e4128", 0.95, noise=25, ncol=srgb("#7a6a50"))
    elif kind == "viking":
        nose(p, "big"); ears(p, 1.0); hair(p, "viking", "#b8461a"); beard(p, "braided", "#b8461a"); freckles(p); fur_cloak(p); belt(p); shield(p)
    elif kind == "nerd":
        nose(p, "button"); ears(p, 1.15); glasses(p, "square", "#141414", big=1.15); hair(p, "curls", "#141414", seed=4); braces(p); backpack(p); hood(p, "#2f8a8a")
    elif kind == "mathematician":
        nose(p, "button"); ears(p, 0.9); glasses(p, "round", "#b82030", big=0.95); hair(p, "bun", "#c8c8c8"); earrings(p); chalk(p); chalk_dust(p); buttons(p); lapels(p, "#a83a4a")
    return p
