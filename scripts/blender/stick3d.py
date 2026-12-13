"""3D stickman characters for Blender (Cycles) – AI Bounce house style: big white sphere head with black eyes,
thin black limbs, white glove hands, simple coats/hats as meshes. Hierarchy of empties (no armature) so poses are
plain rotation keyframes.  Faces −Y in rest pose; set root rotation to turn.
    ch = stick("tick", outfit="tailcoat", hat="tickcap");  place(ch, (x, y, 0), rotz_deg, scale)
    pose(ch, t_seconds, armL=(fwd, out, elbow), armR=..., legL=(fwd, out, knee), legR=..., lean=deg, head=(nod, tilt, turn))
    lipsync(ch, words_json, off, fps)   blink(ch, times)   brows(ch, t, angle)
Angles in degrees. Arm fwd>0 swings forward, out>0 swings away from the body, elbow>0 bends forward."""
import bpy, math, json, random
from mathutils import Vector
from kit import mat, emis, srgb, R

FPS = 24
INK = None


def F(t):
    return int(round(t * FPS)) + 1


def _empty(name, loc, parent=None):
    o = bpy.data.objects.new(name, None); o.empty_display_size = 0.05; bpy.context.collection.objects.link(o)
    o.location = loc
    if parent is not None: o.parent = parent; o.location = Vector(loc) - parent_world(parent)
    return o


def parent_world(p):
    # all builders work in rest pose (no rotations yet), so world location = sum of parent chain locations
    v = Vector((0, 0, 0)); q = p
    while q is not None: v += q.location; q = q.parent
    return v


def _mesh(op, parent, world_loc, m, **kw):
    op(location=world_loc, **kw); o = bpy.context.object
    if m is not None: o.data.materials.append(m)
    o.parent = parent; o.location = Vector(world_loc) - parent_world(parent)
    return o


def _limb(parent, top, length, r, m, name):
    piv = _empty(name, top, parent)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=length, location=(top[0], top[1], top[2] - length / 2), vertices=12)
    c = bpy.context.object; c.data.materials.append(m); bpy.ops.object.shade_smooth()
    c.parent = piv; c.location = Vector((0, 0, -length / 2))
    sph = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, piv, (top[0], top[1], top[2] - length), m, radius=r * 1.05, segments=12, ring_count=6)
    return piv


COLORS = {}


def M(name, hexcol, rough=0.6, **kw):
    key = (name, hexcol)
    if key not in COLORS: COLORS[key] = mat(name, srgb(hexcol), rough, **kw)
    return COLORS[key]


def stick(name, outfit="tailcoat", hat="tickcap", s=1.0):
    ink = M("ink", "#141414", 0.5); skin = M("headwhite", "#f6f2ea", 0.45); glove = M("glove", "#ffffff", 0.5)
    root = _empty(name + "_root", (0, 0, 0))
    body = _empty(name + "_body", (0, 0, 0.98), root)
    parts = {"root": root, "body": body, "name": name}
    # torso stick + coat
    bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=0.62, location=(0, 0, 1.29), vertices=12)
    t = bpy.context.object; t.data.materials.append(ink); t.parent = body; t.location = (0, 0, 0.31)
    coats = {"tailcoat": ("#24345a", 0.2, 0.17, 0.78, 0.0), "whitecoat": ("#f4f6f8", 0.21, 0.24, 0.9, -0.12), "dress": ("#c86a7a", 0.18, 0.42, 1.3, -0.55),
             "kidjacket": ("#7a5a3a", 0.17, 0.17, 0.5, 0.05), "tshirt": ("#3f9a6a", 0.19, 0.19, 0.52, 0.05), "waistcoat": ("#e0a83a", 0.18, 0.16, 0.55, 0.0)}
    if outfit in coats:
        col, r_top, r_bot, h, zoff = coats[outfit]
        bpy.ops.mesh.primitive_cone_add(radius1=r_bot, radius2=r_top, depth=h, location=(0, 0, 1.6 - h / 2 + zoff * 0 - 0.02), vertices=24)
        c = bpy.context.object; c.data.materials.append(M("coat_" + outfit, col, 0.75)); bpy.ops.object.shade_smooth()
        c.parent = body; c.location = (0, 0, 0.6 - h / 2)
        if outfit == "tailcoat":  # tails + cravat + buttons
            bpy.ops.mesh.primitive_cube_add(location=(0, 0.14, 0.75)); tl = bpy.context.object; tl.scale = (0.14, 0.02, 0.3)
            tl.data.materials.append(M("coat_" + outfit, col)); tl.parent = body; tl.location = (0, 0.15, -0.12)
            _mesh(bpy.ops.mesh.primitive_uv_sphere_add, body, (0, -0.17, 1.55), M("cravat", "#fbfbf6", 0.6), radius=0.07, segments=12, ring_count=6)
            for k in range(3): _mesh(bpy.ops.mesh.primitive_uv_sphere_add, body, (0.07, -0.19 + k * 0.004, 1.4 - k * 0.12), M("gold", "#d8a640", 0.3, metal=1.0), radius=0.02, segments=8, ring_count=4)
        if outfit == "whitecoat":
            bpy.ops.mesh.primitive_torus_add(location=(0, -0.05, 1.5), major_radius=0.17, minor_radius=0.014, rotation=(R(70), 0, 0))
            st = bpy.context.object; st.data.materials.append(M("tube", "#2a2a30", 0.4)); st.parent = body; st.location = (0, -0.05, 0.52)
            _mesh(bpy.ops.mesh.primitive_cylinder_add, body, (0.04, -0.24, 1.32), M("chest", "#9aa3b0", 0.3, metal=0.8), radius=0.045, depth=0.02, rotation=(R(90), 0, 0))
            _mesh(bpy.ops.mesh.primitive_cube_add, body, (0.11, -0.23, 1.48), M("pocket", "#e6eaee", 0.7), size=0.09)
    if hat == "tickcap" or outfit in ("tailcoat", "whitecoat", "waistcoat"):
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, 1.62), major_radius=0.1, minor_radius=0.045)
        sc = bpy.context.object; sc.data.materials.append(M("scarf", "#d63a3a", 0.8)); sc.parent = body; sc.location = (0, 0, 0.64)
        _mesh(bpy.ops.mesh.primitive_cube_add, body, (0.07, -0.1, 1.45), M("scarf", "#d63a3a", 0.8), size=0.1, scale=(0.6, 0.4, 2.2))
    # head
    head = _empty(name + "_head", (0, 0, 1.98), body); parts["head"] = head
    hm = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (0, 0, 1.98), skin, radius=0.36, segments=32, ring_count=16); bpy.ops.object.shade_smooth()
    eyes = []
    for sx in (-1, 1):
        e = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (sx * 0.12, -0.315, 2.03), ink, radius=0.062, segments=16, ring_count=8)
        e.scale = (0.85, 0.45, 1.25); bpy.ops.object.shade_smooth(); eyes.append(e)
        _mesh(bpy.ops.mesh.primitive_uv_sphere_add, e, (sx * 0.12 - 0.018, -0.345, 2.06), emis("eyehi", srgb("#ffffff"), 2), radius=0.016, segments=8, ring_count=4)
    parts["eyes"] = eyes
    brows = []
    for sx in (-1, 1):
        b = _mesh(bpy.ops.mesh.primitive_cube_add, head, (sx * 0.12, -0.31, 2.16), ink, size=1, scale=(0.09, 0.02, 0.022)); b.rotation_euler = (R(-12), 0, 0); brows.append(b)
    parts["brows"] = brows
    mouth = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (0, -0.33, 1.86), M("mouth", "#3a0e0e", 0.6), radius=0.06, segments=16, ring_count=8)
    mouth.scale = (1.3, 0.35, 0.25); mouth.rotation_euler = (R(-15), 0, 0); parts["mouth"] = mouth
    # hats
    if hat == "tickcap":
        cap = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (0, 0.02, 2.06), M("cap", "#7a4a24", 0.8), radius=0.375, segments=24, ring_count=12)
        cap.scale = (1.02, 1.02, 0.9)
        bm_cut = cap  # keep the cap as the top half only: push the bottom up into the head
        for v in cap.data.vertices:
            if v.co.z < 0.08: v.co.z = 0.08
        for sx in (-1, 1):
            g = _mesh(bpy.ops.mesh.primitive_torus_add, head, (sx * 0.11, -0.3, 2.3), M("brass", "#c8963e", 0.3, metal=1.0), major_radius=0.075, minor_radius=0.022, rotation=(R(70), 0, 0))
            _mesh(bpy.ops.mesh.primitive_cylinder_add, head, (sx * 0.11, -0.3, 2.3), M("lens", "#8fd8ff", 0.05, emit=srgb("#8fd8ff"), estr=0.6), radius=0.06, depth=0.02, rotation=(R(70), 0, 0))
    elif hat == "flatcap":
        c = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (0, 0, 2.17), M("flat", "#6a5a44", 0.9), radius=0.33, segments=20, ring_count=10); c.scale = (1.05, 1.1, 0.42)
        _mesh(bpy.ops.mesh.primitive_cylinder_add, head, (0, -0.32, 2.2), M("flat", "#6a5a44", 0.9), radius=0.16, depth=0.03, scale=(1.3, 0.8, 1))
    elif hat == "bonnet":
        c = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, head, (0, 0.06, 2.06), M("bonnet", "#f2e6c8", 0.8), radius=0.39, segments=20, ring_count=10)
        for v in c.data.vertices:
            if v.co.y < -0.12: v.co.y = -0.12
        _mesh(bpy.ops.mesh.primitive_torus_add, head, (0, -0.08, 2.05), M("ribbon", "#7a2a50", 0.7), major_radius=0.36, minor_radius=0.025, rotation=(0, R(90), 0))
    # arms (shoulders at 1.55), legs (hips at 0.98 = body origin)
    parts["armL"] = _limb(body, (-0.14, 0, 1.56), 0.38, 0.032, ink, name + "_armL")
    parts["armR"] = _limb(body, (0.14, 0, 1.56), 0.38, 0.032, ink, name + "_armR")
    for side in ("armL", "armR"):
        sx = -0.14 if side == "armL" else 0.14
        el = _empty(name + "_" + side + "_el", (sx, 0, 1.18), parts[side]); parts[side + "_el"] = el
        bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.34, location=(sx, 0, 1.01), vertices=12)
        c = bpy.context.object; c.data.materials.append(ink); bpy.ops.object.shade_smooth(); c.parent = el; c.location = (0, 0, -0.17)
        h = _mesh(bpy.ops.mesh.primitive_uv_sphere_add, el, (sx, 0, 0.82), glove, radius=0.075, segments=16, ring_count=8); bpy.ops.object.shade_smooth()
        parts[side + "_hand"] = h
    for side, sx in (("legL", -0.09), ("legR", 0.09)):
        parts[side] = _limb(root, (sx, 0, 0.98), 0.48, 0.034, ink, name + "_" + side)
        kn = _empty(name + "_" + side + "_kn", (sx, 0, 0.5), parts[side]); parts[side + "_kn"] = kn
        bpy.ops.mesh.primitive_cylinder_add(radius=0.032, depth=0.44, location=(sx, 0, 0.28), vertices=12)
        c = bpy.context.object; c.data.materials.append(ink); bpy.ops.object.shade_smooth(); c.parent = kn; c.location = (0, 0, -0.22)
        bt = _mesh(bpy.ops.mesh.primitive_cube_add, kn, (sx, -0.06, 0.05), M("boot", "#3a2416" if outfit != "whitecoat" else "#2a2a30", 0.6), size=1, scale=(0.11, 0.22, 0.09))
        md = bt.modifiers.new("b", "BEVEL"); md.width = 0.03; md.segments = 3
    root.scale = (s, s, s)
    return parts


def place(p, loc, rotz=0.0, s=None):
    p["root"].location = loc; p["root"].rotation_euler = (0, 0, R(rotz))
    if s: p["root"].scale = (s, s, s)


def _rot(o, x=0, y=0, z=0):
    o.rotation_euler = (R(x), R(y), R(z))


def pose(p, t, armL=None, armR=None, legL=None, legR=None, lean=None, head=None, turn=None, hop=None, at=None):
    """t seconds. arm=(fwd, out, elbow); leg=(fwd, out, knee); head=(nod, tilt, turn); turn = root yaw (deg, absolute); at = root xy"""
    fr = F(t)
    for side, v in (("armL", armL), ("armR", armR)):
        if v is None: continue
        fwd, out, el = v; sgn = 1 if side == "armL" else -1
        _rot(p[side], -fwd, sgn * out, 0); p[side].keyframe_insert("rotation_euler", frame=fr)
        _rot(p[side + "_el"], -el, 0, 0); p[side + "_el"].keyframe_insert("rotation_euler", frame=fr)
    for side, v in (("legL", legL), ("legR", legR)):
        if v is None: continue
        fwd, out, kn = v; sgn = 1 if side == "legL" else -1
        _rot(p[side], -fwd, sgn * out, 0); p[side].keyframe_insert("rotation_euler", frame=fr)
        _rot(p[side + "_kn"], kn, 0, 0); p[side + "_kn"].keyframe_insert("rotation_euler", frame=fr)
    if lean is not None:
        _rot(p["body"], lean, 0, 0); p["body"].keyframe_insert("rotation_euler", frame=fr)
    if head is not None:
        nod, tilt, tn = head; _rot(p["head"], nod, tilt, tn); p["head"].keyframe_insert("rotation_euler", frame=fr)
    if turn is not None:
        r = p["root"]; r.rotation_euler = (0, 0, R(turn)); r.keyframe_insert("rotation_euler", frame=fr)
    if at is not None:
        r = p["root"]; r.location = (at[0], at[1], r.location.z); r.keyframe_insert("location", frame=fr)
    if hop is not None:
        b = p["body"]; b.location.z = 0.98 + hop; b.keyframe_insert("location", frame=fr)


def brows(p, t, ang, up=0.0):
    for k, b in enumerate(p["brows"]):
        sx = -1 if k == 0 else 1
        b.rotation_euler = (R(-12), R(sx * ang), 0); b.location.z = 0.18 + up
        b.keyframe_insert("rotation_euler", frame=F(t)); b.keyframe_insert("location", frame=F(t))


def eyes_wide(p, t, k=1.0):
    for e in p["eyes"]:
        e.scale = (0.85 * k, 0.45, 1.25 * k); e.keyframe_insert("scale", frame=F(t))


def blink(p, times):
    for t in times:
        for e in p["eyes"]:
            for dt, sz in ((-0.06, 1.25), (0.0, 0.12), (0.08, 1.25)):
                e.scale = (0.85, 0.45, sz); e.keyframe_insert("scale", frame=F(t + dt))


def lipsync(p, words_path, off, t0=0.0, t1=1e9):
    W = json.load(open(words_path)); m = p["mouth"]
    nfr = F(min(t1, W[-1]["end"] - off + 0.5))
    for fr in range(F(max(0, t0)), nfr + 1):
        t = (fr - 1) / FPS + off
        w = next((x for x in W if x["start"] <= t <= x["end"] + 0.02), None)
        o = 0.25 + (0.9 * abs(math.sin((t - w["start"]) * 15)) if w else 0)
        m.scale = (1.3 - 0.25 * (o - 0.25), 0.35, o); m.keyframe_insert("scale", frame=fr)


def show(objs, t_on=None, t_off=None):
    """visibility windows for whole characters/objects (recursive)."""
    def walk(o):
        yield o
        for c in o.children: yield from walk(c)
    for o0 in objs:
        for o in walk(o0):
            if t_on is not None:
                o.hide_render = True; o.keyframe_insert("hide_render", frame=1)
                o.hide_render = False; o.keyframe_insert("hide_render", frame=F(t_on))
            if t_off is not None:
                if t_on is None: o.hide_render = False; o.keyframe_insert("hide_render", frame=1)
                o.hide_render = True; o.keyframe_insert("hide_render", frame=F(t_off))
