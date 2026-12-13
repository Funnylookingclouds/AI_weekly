"""Sheriff Byte ep 7 (sheriff_7) – "This rolled-up paper changed medicine, partner."  Full 3D film, v2 style (owner 2026-12-13:
speed, dynamics, cool angles, expressive diverse faces, colourful sets with context, camera + light work).
Sheriff Byte plays Laennec (tailcoat + top hat, star + moustache) in 1816 Paris, costume-spins into his own sheriff outfit
in a neon 2025 GP clinic.  Cast from cast3d.py, sets from sets_stetho_v2.py.  ONE camera driven by a per-frame path function
(orbit crash-ins, whip-pans with motion blur, low dutch tracking, crane moves, snap zooms + shake on beats).
Frame 0 = the payoff (paper tube on the chest, heart beating); the last 0.45 s whip back into frame 0 → seamless loop.
Timeline = Kokoro voice (scripts/episodes/sheriff-ep7.words.json) minus OFF.
usage: stetho_v2.py <outdir> [start end] [samples]   (env STILLS=1,90 for test stills)"""
import os, sys, math, json
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import Vector, Quaternion
from stick3d import stick, place, pose, eyes_wide, blink, show, F, FPS, expr, look, lipsync, lids, M
from cast3d import make, nose, ears, hair, glasses, earrings, freckles, wrinkles
from sets_stetho_v2 import build_ward, build_courtyard, build_clinic, CX, DX

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = os.path.join(HERE, "../episodes/sheriff-ep7.words.json")
OFF = 0.22
DUR = 28.6
sc = setup(exposure=0.6, w=720, h=1280)
sc.render.fps = 24
sc.frame_end = min(END, F(DUR))
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.7
world_gradient([(0.0, "#ffb070"), (0.4, "#e0608a"), (1.0, "#3a2a7a")], strength=1.0)
build_ward(); build_courtyard(); scope_fn, holo = build_clinic()
for m_ in bpy.data.materials:  # softer god-ray shafts (hard box edges read as glass panes)
    if m_.name.startswith("ray") and m_.node_tree:
        for n in m_.node_tree.nodes:
            if n.type == "MIX_SHADER": n.inputs["Fac"].default_value = 0.035
pap = mat("paper", srgb("#f4ecd4"), 0.7)
ss = lambda x: x * x * (3 - 2 * x)
clamp = lambda x: max(0.0, min(1.0, x))
rest = dict(armL=(0, 8, 10), armR=(0, 8, 10), legL=(0, 3, 0), legR=(0, 3, 0), lean=0, head=(0, 0, 0), hop=0.0)

# shot boundaries (video seconds)
TA, TB, TC, TD, TE, TF, TG, TI, TJ, TK, TL, TLOOP = 2.40, 5.90, 7.95, 11.50, 13.00, 14.45, 16.30, 18.80, 21.00, 25.10, 28.15, DUR


def vis(objs, windows):
    """visibility: list of (t_on, t_off) windows (recursive)."""
    def walk(o):
        yield o
        for c in o.children: yield from walk(c)
    for o0 in objs:
        for o in walk(o0):
            o.hide_render = True; o.keyframe_insert("hide_render", frame=1)
            for a, b in windows:
                o.hide_render = False; o.keyframe_insert("hide_render", frame=max(1, F(a)))
                o.hide_render = True; o.keyframe_insert("hide_render", frame=F(b))


def walk_cycle(p, t0, t1, x0, x1, rot, step=0.2, lean=10, hop=0.025):
    k = 0; t = t0
    while t <= t1 + 1e-3:
        s = 1 if k % 2 == 0 else -1; u = clamp((t - t0) / (t1 - t0))
        pose(p, t, at=(x0[0] + (x1[0] - x0[0]) * u, x0[1] + (x1[1] - x0[1]) * u), turn=rot, lean=lean,
             legL=(30 * s, 3, 12 if s > 0 else 55), legR=(-30 * s, 3, 55 if s > 0 else 12), armL=(-35 * s, 10, 40), armR=(35 * s, 10, 40), hop=hop)
        u2 = clamp((t + step / 2 - t0) / (t1 - t0))
        pose(p, t + step / 2, at=(x0[0] + (x1[0] - x0[0]) * u2, x0[1] + (x1[1] - x0[1]) * u2), hop=0.0)
        k += 1; t += step


def heart_glow(p, beats):
    """pulsing red glow on a character's chest (+ light) – the heartbeat you can SEE."""
    g = bpy.data.materials.new(p["name"] + "_hg"); g.use_nodes = True; nt = g.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*srgb("#ff2a4a"), 1)
    nt.links.new(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, segments=16, ring_count=8); o = bpy.context.object
    o.data.materials.append(g); o.parent = p["body"]; o.location = (0.0, -0.2, 0.55); o.scale = (1, 0.35, 1)
    bpy.ops.object.light_add(type="POINT"); L = bpy.context.object; L.data.color = srgb("#ff2a4a"); L.data.shadow_soft_size = 0.15
    L.parent = p["body"]; L.location = (0, -0.35, 0.55)
    def key(t, k):
        e.inputs["Strength"].default_value = 2 + 60 * k; e.inputs["Strength"].keyframe_insert("default_value", frame=F(t))
        s = 0.6 + 0.9 * k; o.scale = (s, 0.35 * s, s); o.keyframe_insert("scale", frame=F(t))
        L.data.energy = 2 + 60 * k; L.data.keyframe_insert("energy", frame=F(t))
    key(0, 0.25)
    for b, amp in beats:
        key(max(0, b - 0.05), 0.25); key(b, amp); key(b + 0.16, 0.25)
    return o


# ================================================================ CAST
# Sheriff Byte as Laennec (1816): tailcoat + top hat + star + moustache
L = stick("L", outfit="tailcoat", hat="tophat", sheriff=True); nose(L, "button"); ears(L, 1.0)
LD = stick("LD", outfit="tailcoat", hat="tophat", sheriff=True); nose(LD, "button"); ears(LD, 1.0)
LE = stick("LE", outfit="tailcoat", hat="tophat", sheriff=True); nose(LE, "button"); ears(LE, 1.0)
# patient 1816: new woman – deep brown skin, braids, earrings, rose dress
P = stick("P", outfit="dress", hat=None, skin="#7a4a2c", hands="skin", eye_k=1.08, brow_col="#1a0f08", mouth_k=1.05, head_scale=(0.98, 1.0, 1.04))
nose(P, "button"); ears(P, 0.9); hair(P, "braids", "#1a0f08"); earrings(P)
# kids in the courtyard – small, two skin tones, one nerdy with round glasses
K1 = stick("K1", outfit="kidjacket", hat="flatcap", skin="#f2c8a8", hands="skin", eye_k=1.2, mouth_k=1.1, s=0.66)
nose(K1, "button"); ears(K1, 1.25); freckles(K1)
K2 = stick("K2", outfit="kidjacket", hat=None, skin="#8a5530", hands="skin", eye_k=1.22, mouth_k=1.1, s=0.62, coat="#3a5a8a")
nose(K2, "button"); ears(K2, 1.2); hair(K2, "curls", "#141414", seed=5); glasses(K2, "round", "#2a2a2a", big=1.1)
# 2025: Sheriff Byte in his own outfit, a doctor (mathematician type, white coat) and the worn cowboy as patient
S = make("S", "sheriff")
DOC = stick("DOC", outfit="whitecoat", hat=None, skin="#4a2e1e", hands="skin", head_scale=(1.0, 1.0, 1.05), brow_col="#9a9a9a", brow_k=1.1, s=0.97)
nose(DOC, "button"); ears(DOC, 0.9); glasses(DOC, "round", "#b82030", big=0.95); hair(DOC, "bun", "#c8c8c8"); earrings(DOC)
CW = make("CW", "cowboy")
for p in (L, LD, LE, P, K1, K2, S, DOC, CW): pose(p, 0, **rest); expr(p, 0, "neutral")

# props: paper tubes, desk AI scope + hand AI scope with keyable glow rings
def tube(parent, loc=(0, 0, -0.16)):
    o = cyl((0, 0, 0), 0.055, 0.42, pap); o.parent = parent; o.location = loc; return o
tubeL = tube(L["armR_hand"]); tubeS = tube(S["armL_hand"])
ring_m = bpy.data.materials.new("ai_ring"); ring_m.use_nodes = True; nt = ring_m.node_tree
for n in list(nt.nodes):
    if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
ring_e = nt.nodes.new("ShaderNodeEmission"); ring_e.inputs["Color"].default_value = (*srgb("#3ae0ff"), 1)
nt.links.new(ring_e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
chrome = mat("scope", srgb("#a0a8b4"), 0.2, metal=0.9)
def ai_scope(loc, rot=(0, 0, 0), parent=None):
    a = cyl(loc, 0.09, 0.035, chrome, rot=rot); r = torus(loc, 0.092, 0.015, ring_m, rot=rot)
    tubeo = cyl((loc[0] - 0.25, loc[1], loc[2] + 0.02), 0.012, 0.4, mat("rubber", srgb("#1a1a22"), 0.5), rot=(0, R(80), 0))
    for o in (a, r, tubeo):
        if parent: o.parent = parent
    return [a, r, tubeo]
desk_scope = ai_scope((DX - 1.9, 1.5, 0.8))
for o in desk_scope: o.parent = None
hand_scope = []
for o in ai_scope((0, 0, 0)): o.parent = DOC["armR_hand"]; o.location = (0, 0, -0.14); hand_scope.append(o)
hand_scope[2].hide_render = True
s_scope = []
for o in ai_scope((0, 0, 0))[:2]: o.parent = S["armR_hand"]; o.location = (0, 0, -0.14); s_scope.append(o)
ring_light = light("POINT", (DX - 1.9, 1.5, 1.0), 0, "#3ae0ff", size=0.2, shadow=False)
def ring(t, k):
    ring_e.inputs["Strength"].default_value = 1 + 40 * k; ring_e.inputs["Strength"].keyframe_insert("default_value", frame=F(t))
    ring_light.data.energy = 120 * k; ring_light.data.keyframe_insert("energy", frame=F(t))
ring(0, 0.0); ring(17.95, 0.0); ring(18.2, 1.3); ring(18.5, 0.7)
for b in [18.9 + 0.5 * i for i in range(20)]: ring(b, 1.0); ring(b + 0.25, 0.55)

# ================================================================ WARD: A hook (0–2.4) · B Paris (–5.9) · C awkward (–7.95) · F silence + BA-DUM (13–14.45) · G hero (–16.3)
LA = (-0.22, 0.17); PA = (0.62, 0.2)
place(P, (*PA, 0), -55)
def hook_pose(p_, q_, t):
    """the frame-0 tableau (re-keyed for the loop at the end)."""
    pose(p_, t, at=LA, turn=55, lean=25, head=(10, 25, 0), armR=(70, -20, 0), armL=(40, 10, 30), legL=(0, 3, 0), legR=(0, 3, 0), hop=0.0)
    pose(q_, t, lean=0, head=(0, -14, 25), armL=(0, 8, 10), armR=(0, 8, 10), hop=0.0)
    expr(p_, t, "curious"); expr(q_, t, "curious"); look(p_, t, 0.4, -0.2); look(q_, t, -0.3, -0.4)
place(L, (*LA, 0), 55)
hook_pose(L, P, 0)
# A: heartbeat through the tube (BA-DUM at 0.35/0.62), then he looks up at us: "…partner."
for b in (0.35, 0.62):
    pose(L, b - 0.04, hop=0.0, head=(10, 25, 0)); pose(L, b, hop=0.05, head=(-4, 30, 0)); pose(L, b + 0.14, hop=0.0, head=(10, 25, 0))
eyes_wide(L, 0.3, 1.0); expr(L, 0.36, "surprised"); expr(P, 0.4, "surprised")
pose(L, 1.45, lean=25, head=(10, 25, 0)); pose(L, 1.75, lean=12, head=(-6, 5, -50)); expr(L, 1.7, "grin"); look(L, 1.7, -0.6, 0.1)
pose(P, 1.6, head=(4, -10, 10)); expr(P, 1.5, "happy")
heart_glow(P, [(0.35, 1.0), (0.62, 0.8), (13.78, 1.3), (14.05, 1.0)])
# B: Paris, 1816 – he walks in from the left, tips the top hat at "Laennec", cups an ear at "can't hear"
pose(L, TA - 0.05, at=LA, turn=55)  # hold the hook tableau until the whip
pose(L, TA, at=(-2.4, -0.9), turn=116, lean=8, head=(0, 0, 0), armR=(0, 8, 10), armL=(0, 8, 10)); expr(L, TA, "proud")
walk_cycle(L, TA + 0.05, 3.95, (-2.4, -0.9), (-0.3, 0.12), 116)
pose(L, 4.0, at=(-0.3, 0.12), turn=25, lean=0, legL=(0, 3, 0), legR=(0, 3, 0), armL=(0, 8, 10), armR=(0, 8, 10), hop=0.0)
pose(L, 4.15, armR=(150, 20, 110), head=(-5, -8, -15)); pose(L, 4.6, armR=(150, 20, 110)); pose(L, 4.85, armR=(0, 8, 10)); expr(L, 4.1, "grin")
pose(L, 5.0, armL=(80, 60, 120), head=(4, 18, 10), lean=6); expr(L, 4.95, "worried"); look(L, 4.95, 0.3, 0)
pose(P, TA, head=(0, 0, 0)); expr(P, 3.2, "neutral"); pose(P, 5.1, head=(6, -12, 0), armL=(25, 30, 60), armR=(25, 30, 60)); expr(P, 5.15, "worried")
blink(L, [3.3]); blink(P, [3.6, 5.6])
# C: ear on her chest? way too awkward
pose(L, 5.95, at=(-0.3, 0.12), turn=55, lean=0, armL=(0, 8, 10)); expr(L, 5.95, "curious")
pose(L, 6.45, at=(-0.02, 0.15), lean=38, head=(18, 34, 0), armL=(10, 30, 20), armR=(10, 30, 20)); expr(L, 6.5, "awkward")
pose(P, 6.2, lean=0, head=(0, 0, 0), armL=(0, 8, 10), armR=(0, 8, 10)); pose(P, 6.6, lean=-14, head=(-14, -10, 0), armL=(50, 10, 90), armR=(50, 10, 90))
expr(P, 6.55, "shocked")
pose(L, 7.2, lean=38, head=(18, 34, 0), hop=0.0); pose(L, 7.45, at=(-0.45, 0.1), lean=-12, head=(-10, -10, -20), hop=0.08, armL=(60, 40, 30), armR=(60, 40, 30))
pose(L, 7.7, hop=0.0); expr(L, 7.4, "shocked"); expr(L, 7.6, "awkward"); expr(P, 7.5, "awkward")
# F: back at the bed with the paper tube – silence, eyes shut, listening … BA-DUM! (13.78 / 14.05)
hook_pose(L, P, TE)
lids(L, TE + 0.25, 0.85); expr(P, TE + 0.1, "curious")
pose(L, 13.6, lean=27, head=(12, 25, 0)); pose(L, 13.74, hop=0.0)
pose(L, 13.78, hop=0.09, head=(-8, 30, 0), lean=20); expr(L, 13.78, "shocked"); pose(L, 13.95, hop=0.0)
pose(L, 14.05, hop=0.06); pose(L, 14.2, hop=0.0); expr(P, 13.82, "surprised")
# G: "The stethoscope is born." – stands tall, tube raised, then the costume spin
pose(L, 14.55, lean=-6, armR=(165, 20, 10), armL=(30, 40, 30), head=(-12, 0, -25), hop=0.1); expr(L, 14.55, "grin"); look(L, 14.55, -0.5, 0.3)
pose(L, 14.75, hop=0.0); expr(P, 14.7, "happy"); pose(P, 14.7, head=(0, -8, 20), armL=(60, 40, 40), armR=(60, 40, 40))
pose(L, 15.75, turn=55, armL=(30, 40, 30), armR=(165, 20, 10)); expr(L, 15.6, "proud")
pose(L, 16.25, turn=55 + 720, armL=(90, 80, 0), armR=(90, 80, 0), hop=0.15, lean=0)
# loop tail: back to frame 0
hook_pose(L, P, TL + 0.01)
vis([L["root"]], [(0, TC), (TE, TG), (TL, DUR + 1)])
vis([P["root"]], [(0, TC), (TE, TG), (TL, DUR + 1)])
vis([tubeL], [(0, TA), (TE, TG), (TL, DUR + 1)])

# ================================================================ COURTYARD D (7.95–11.5): he spots kids tapping secret messages through a wooden beam
place(K1, (CX - 2.25, 1.0, 0), 60); place(K2, (CX + 2.2, 1.0, 0), -90)
pose(K2, 0, lean=55, head=(0, 40, 0), armL=(30, 20, 10), armR=(30, 20, 10), legL=(10, 3, 10), legR=(-8, 3, 0))
expr(K1, 0, "grin"); expr(K2, 0, "curious"); look(K2, 0, 0.5, 0.3)
for k in range(10):
    t = 8.6 + k * 0.24; pose(K1, t, armR=(78, 0, 30), lean=10, head=(8, 0, 0)); pose(K1, t + 0.12, armR=(58, 0, 10), lean=6)
expr(K1, 9.3, "happy"); blink(K1, [9.9]); blink(K2, [9.4])
pose(K2, 10.9, lean=55, hop=0.0); pose(K2, 11.07, lean=40, head=(-6, 30, 10), hop=0.04, armL=(100, 40, 40)); expr(K2, 11.07, "grin")
expr(K2, 10.6, "surprised")
place(LD, (CX - 3.2, -0.6, 0), 90)
step = 0.17; k = 0; t = TC
XD = lambda t: CX - 3.4 + 2.4 * clamp((t - TC) / (8.7 - TC))
while t <= 8.65:
    s = 1 if k % 2 == 0 else -1
    pose(LD, t, at=(XD(t), -0.6), turn=90, lean=18, head=(-8, 0, 0), legL=(40 * s, 3, 15 if s > 0 else 70), legR=(-40 * s, 3, 70 if s > 0 else 15),
         armL=(-50 * s, 12, 80), armR=(50 * s, 12, 80), hop=0.03)
    pose(LD, t + step / 2, at=(XD(t + step / 2), -0.6), hop=0.0)
    k += 1; t += step
expr(LD, TC, "determined")
pose(LD, 8.75, at=(XD(8.7) + 0.1, -0.6), lean=-14, legL=(25, 3, 10), legR=(-10, 3, 20), armL=(40, 50, 20), armR=(40, 50, 20), head=(-4, 0, -60), hop=0.0)
expr(LD, 8.75, "surprised")
pose(LD, 9.2, turn=205, lean=4, legL=(0, 3, 0), legR=(0, 3, 0), armL=(0, 8, 10), armR=(10, 8, 30), head=(6, 12, 0)); expr(LD, 9.3, "curious")
pose(LD, 10.2, turn=150, head=(0, 10, 10)); pose(LD, 11.0, turn=120, head=(-6, -8, 15), armR=(60, 30, 100)); expr(LD, 11.05, "grin")
vis([LD["root"], K1["root"], K2["root"]], [(TC, TD)])
# glowing "message" rings travelling along the beam
pulse_m = emis("pulse", srgb("#ffd25a"), 14)
for i, t0 in enumerate((9.15, 9.55, 9.95, 10.35)):
    rg = torus((CX - 1.9, 1.0, 0.92), 0.2, 0.018, pulse_m, rot=(0, R(90), 0))
    rg.scale = (0, 0, 0); rg.keyframe_insert("scale", frame=1); rg.keyframe_insert("scale", frame=F(t0))
    for j in range(9):
        u = j / 8; tt = t0 + u * 0.9
        rg.location = (CX - 1.9 + 3.8 * u, 1.0, 0.92); rg.keyframe_insert("location", frame=F(tt))
        sc_ = 1.0 + 0.5 * math.sin(u * math.pi); rg.scale = (sc_, sc_, sc_) if j < 8 else (0, 0, 0); rg.keyframe_insert("scale", frame=F(tt))

# ================================================================ WARD E (11.5–13.0): paper flies up and rolls itself, he catches it
place(LE, (-1.4, -0.5, 0), -20)
SH = 11.5 - 3.1 - 0.08
pose(LE, TD, head=(-25, 0, -20), armL=(40, 20, 30), armR=(40, 20, 30)); expr(LE, TD, "curious")
pose(LE, 3.9 + SH, head=(-35, 10, -10), armL=(120, 30, 20), armR=(120, 30, 20), lean=-6); expr(LE, 3.6 + SH, "surprised")
pose(LE, 4.45 + SH, head=(-30, 0, 0), armR=(150, 20, 15), armL=(60, 30, 40), hop=0.12)
pose(LE, 4.6 + SH, head=(6, 0, 0), armR=(160, 25, 10), armL=(0, 8, 10), hop=0.0, lean=0); expr(LE, 4.6 + SH, "grin")
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=4, size=1, location=(0, 0, 0))
roll = bpy.context.object; roll.scale = (0.58, 0.42, 1); roll.rotation_euler = (R(90), 0, 0); bpy.ops.object.transform_apply(scale=True, rotation=True)
roll.data.materials.append(pap)
sd = roll.modifiers.new("bend", "SIMPLE_DEFORM"); sd.deform_method = "BEND"; sd.deform_axis = "Z"
so = roll.modifiers.new("solid", "SOLIDIFY"); so.thickness = 0.006
P0, P1 = Vector((-1.9, 0.85, 0.93)), Vector((-1.5, -0.85, 2.8)); HAND = Vector((-1.42, -0.68, 2.3))
def paper(t):
    t = t - SH
    if t < 3.35: return P0, 0.0, 0.0
    if t < 4.15:
        k = ss((t - 3.35) / 0.8); return P0.lerp(P1, k) + Vector((0, 0, 0.25 * math.sin(k * math.pi))), k * 720, ss(clamp((t - 3.45) / 0.65)) * 340
    k = ss(clamp((t - 4.15) / 0.42)); return P1.lerp(HAND, k), 720 + k * 200, 340
for fr in range(F(TD) - 1, F(TE) + 2):
    t = (fr - 1) / FPS; p_, rz, ang = paper(t)
    roll.location = p_; roll.rotation_euler = (R(12 * math.sin(t * 7)), R(18 * math.sin(t * 5)), R(rz))
    roll.keyframe_insert("location", frame=fr); roll.keyframe_insert("rotation_euler", frame=fr)
    sd.angle = R(ang); roll.keyframe_insert('modifiers["bend"].angle', frame=fr)
vis([LE["root"], roll], [(TD, TE)])

# ================================================================ CLINIC I/J/K/L (16.3–28.15)
SP = (DX - 0.6, 0.4)
place(S, (*SP, 0), 25)
pose(S, TG, turn=25 - 540, armL=(90, 80, 0), armR=(90, 80, 0), hop=0.15); expr(S, TG, "grin")
pose(S, 16.6, turn=25, armL=(0, 8, 10), armR=(0, 8, 10), hop=0.0)
pose(S, 16.95, armL=(30, 45, 70), armR=(30, 45, 70), head=(-4, 14, 0)); expr(S, 16.9, "curious")  # "two hundred years later?"
pose(S, 17.6, armL=(0, 8, 10), armR=(60, 20, 40), head=(0, 0, -30)); expr(S, 17.9, "surprised")
pose(S, 18.3, armR=(60, 20, 40)); expr(S, 18.4, "grin")
# K: talking to camera, doctor + cowboy behind
pose(S, TJ, turn=25, head=(0, 0, 0), armR=(0, 8, 10), armL=(0, 8, 10)); expr(S, TJ, "determined")
pose(S, 22.9, armR=(0, 8, 10), hop=0.0); pose(S, 23.08, armR=(165, 15, 10), hop=0.12); expr(S, 23.05, "grin"); pose(S, 23.3, hop=0.0)
pose(S, 24.2, armR=(150, 15, 10)); pose(S, 24.5, armR=(20, 10, 30)); expr(S, 24.4, "proud")
# L: paper tube (left hand) vs AI scope (right hand) – facts first, partner (hat tip)
pose(S, TK, armL=(0, 8, 10), armR=(0, 8, 10)); expr(S, TK, "happy")
pose(S, 25.6, armL=(95, 30, 30)); pose(S, 26.4, armR=(95, 30, 30)); expr(S, 26.4, "grin")
pose(S, 26.95, armL=(95, 30, 30), armR=(95, 30, 30)); pose(S, 27.2, armL=(0, 8, 10), armR=(0, 8, 10)); expr(S, 27.1, "determined")
pose(S, 27.55, armR=(0, 8, 10), head=(0, 0, 0)); pose(S, 27.75, armR=(150, 20, 110), head=(6, 10, 0)); expr(S, 27.75, "proud"); pose(S, 28.05, armR=(150, 20, 110))
blink(S, [17.3, 19.5, 22.2, 25.0]); blink(DOC, [20.0, 23.5]); blink(CW, [19.2, 22.8, 24.9])
vis([S["root"]], [(TG, TL)]); vis([tubeS], [(TK, TL)]); vis(s_scope, [(TK, TL)])
# doctor + cowboy (J, K)
place(DOC, (DX + 0.8, 1.7, 0), 62); place(CW, (DX + 2.1, 1.85, 0), -62)
pose(DOC, TI, armR=(75, -15, 20), lean=10, head=(8, 0, 0)); expr(DOC, TI, "determined")
pose(CW, TI, head=(-6, 0, 0), armL=(10, 20, 20), armR=(10, 20, 20)); expr(CW, TI, "neutral")
pose(CW, 19.9, lean=0); pose(CW, 20.3, lean=-8, head=(-14, 6, 0), armL=(40, 30, 60)); expr(CW, 20.2, "shocked")
pose(DOC, 20.2, head=(-4, -10, -20)); expr(DOC, 20.3, "worried")
pose(DOC, 22.0, armR=(20, 10, 30), lean=0, head=(0, 0, -25)); expr(DOC, 22.0, "happy")
pose(CW, 22.0, lean=0, head=(0, 0, 0), armL=(10, 20, 20)); expr(CW, 22.2, "awkward")
pose(CW, 24.4, head=(10, 0, 0)); pose(CW, 24.6, head=(-6, 0, 0)); pose(CW, 24.8, head=(10, 0, 0)); expr(CW, 24.5, "proud"); expr(DOC, 24.5, "proud")
vis([DOC["root"], CW["root"]] + hand_scope[:2], [(TI, TK)])
# holographic heart beats all through the clinic
for o in holo:
    o.scale = (1, 1, 1); o.keyframe_insert("scale", frame=F(TG))
    b = TG + 0.2
    while b < TL:
        o.scale = (1, 1, 1); o.keyframe_insert("scale", frame=F(b))
        o.scale = (1.18, 1.18, 1.18); o.keyframe_insert("scale", frame=F(b + 0.08))
        o.scale = (1, 1, 1); o.keyframe_insert("scale", frame=F(b + 0.22))
        b += 0.82

# lip-sync (narrator = Sheriff Byte, whatever he wears); BA-DUM keeps its shocked mouth
lipsync(L, WORDS, OFF, 0, 13.7); lipsync(L, WORDS, OFF, 14.4, TG)
lipsync(LD, WORDS, OFF, TC, TD); lipsync(LE, WORDS, OFF, TD, TE); lipsync(S, WORDS, OFF, TG, TL)

# ================================================================ ONE camera, path keyed every frame
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36; cam.rotation_mode = "QUATERNION"
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8


def look_q(loc, tgt, roll=0.0):
    d = (Vector(tgt) - Vector(loc)).normalized()
    return d.to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), R(roll))


def shake(t, t0, amp, dur=0.45):
    if t < t0 or t > t0 + dur: return Vector((0, 0, 0))
    a = amp * (1 - (t - t0) / dur)
    return Vector((math.sin(t * 97) * a, math.cos(t * 83) * a, math.sin(t * 71 + 1) * a))


def win(t, t0, deg=-80): return deg * (1 - ss(clamp((t - t0) / 0.14)))
def wout(t, t1, deg=80): return deg * ss(clamp((t - (t1 - 0.14)) / 0.14))
def V(*a): return Vector(a)


def cam_hook(t):
    """A: orbit crash-in around tube + chest; also the loop target (t = 0 ⇔ end)."""
    k = ss(t / TA); tgt = V(0.2 - 0.25 * k, 0.15, 1.72)
    a = R(-52 - 28 * k); r = 1.95 - 0.35 * ss(clamp(t / 0.35)) + 0.3 * ss(clamp((t - 0.9) / 1.3))
    loc = tgt + V(math.cos(a) * r, math.sin(a) * r, -0.12 - 0.2 * k) + shake(t, 0.35, 0.03) + shake(t, 0.59, 0.02)
    return loc, tgt, -8 + 14 * k, 24 + 4 * k


def camera(t):
    """returns loc, target, roll, lens, whip-yaw (deg)"""
    if t < TA:
        loc, tgt, rl, lens = cam_hook(t); return loc, tgt, rl, lens, wout(t, TA)
    if t < TB:  # B: high crane over the ward, sweeping down to the pair
        k = ss((t - TA) / (TB - TA))
        loc = V(-3.6, -3.4, 4.3).lerp(V(1.5, -2.3, 1.35), k)
        tgt = V(-0.6, 1.2, 1.2).lerp(V(0.0, 0.2, 1.8), k)
        return loc, tgt, 6 - 10 * k, 15 + 9 * k, win(t, TA)
    if t < TC:  # C: low dutch push-in, snap zoom on "awkward"
        k = ss((t - TB) / (TC - TB)); z = ss(clamp((t - 7.38) / 0.1))
        loc = V(0.55, -1.9, 0.95).lerp(V(0.35, -1.5, 1.05), k) + shake(t, 7.42, 0.03)
        return loc, V(0.15, 0.15, 1.72), 13, 20 + 5 * k + 12 * z, wout(t, TC)
    if t < 8.7:  # D1: low tracking, slightly ahead of the sprinting Laennec
        x = XD(t)
        loc = V(x + 1.5, -2.2, 0.55 + 0.06 * math.sin(t * 9)); tgt = V(x + 0.1, -0.6, 1.2)
        return loc, tgt, 14, 18, win(t, TC)
    if t < 9.85:  # D2: over his shoulder onto the tapping kid
        k = ss((t - 8.7) / (9.85 - 8.7))
        loc = V(CX - 1.4, -2.0, 1.7).lerp(V(CX - 1.6, -1.5, 1.5), k); tgt = V(CX - 2.0, 1.0, 1.05)
        return loc, tgt, -6 + 4 * k, 22 + 4 * k, 0
    if t < TD:  # D3: dolly along the beam with the message rings, punch-in on the listening kid
        k = ss((t - 9.85) / (TD - 9.85)); x = CX - 1.7 + 3.0 * k; z = ss(clamp((t - 11.0) / 0.12))
        loc = V(x, -1.6, 1.45) + shake(t, 11.07, 0.02, 0.3); tgt = V(x + 0.8 + 0.4 * k, 1.0, 1.0)
        return loc, tgt, 8, 20 + 10 * z, wout(t, TD)
    if t < TE:  # E: crane drop + orbit following the flying paper, punch-in on the catch
        p_, _, _ = paper(t); k = ss(clamp((t - TD) / 1.4))
        a = R(-40 - 60 * k); r = 2.7 - 0.7 * k
        loc = V(-1.4, 0.2, 0) + V(math.cos(a) * r, math.sin(a) * r, 3.0 - 1.85 * k) + shake(t, 4.57 + SH, 0.02, 0.3)
        tgt = p_.lerp(V(-1.42, -0.6, 2.2), ss(clamp((t - 4.3 - SH) / 0.4)))
        return loc, tgt, -10 + 18 * k, 18 + 7 * ss(clamp((t - 4.55 - SH) / 0.4)), win(t, TD)
    if t < TF:  # F: almost still, slow creep (silence hole) → BA-DUM snap zoom + shake
        k = (t - TE) / (TF - TE); z = ss(clamp((t - 13.75) / 0.06))
        loc = V(0.3, -1.35 + 0.2 * k, 1.42) + shake(t, 13.78, 0.025, 0.5) + shake(t, 14.05, 0.03, 0.35)
        return loc, V(0.2, 0.17, 1.72), -3, 25 + 13 * z, 0
    if t < TG:  # G: low hero orbit, then whip out on the costume spin
        k = ss((t - TF) / (TG - TF)); a = R(-125 + 70 * k); r = 2.1 - 0.3 * k; tgt = V(-0.2, 0.15, 2.0)
        loc = tgt + V(math.cos(a) * r, math.sin(a) * r, -1.55 + 0.2 * k) + shake(t, 14.55, 0.02, 0.3)
        return loc, tgt, -7 + 14 * k, 17, wout(t, TG, 100)
    if t < TI:  # I: whip into the clinic on the spinning sheriff, swing down onto the glowing AI scope
        k = ss(clamp((t - 17.55) / 0.45))
        l1 = V(DX - 0.15, -2.3, 1.75) + V(0, 0.25 * (t - TG), 0); t1 = V(SP[0], SP[1], 1.85)
        l2 = V(DX - 1.45, 0.75, 1.15 + 0.4 * (1 - ss(clamp((t - 17.9) / 0.9)))); t2 = V(DX - 1.9, 1.5, 0.82)
        loc = l1.lerp(l2, k); tgt = t1.lerp(t2, k)
        return loc, tgt, 5 - 12 * k, 22 + 10 * k, win(t, TG, -100)
    if t < TJ:  # J: orbit around doctor + cowboy, holo heart behind
        k = ss((t - TI) / (TJ - TI)); tgt = V(DX + 1.45, 1.8, 1.65); a = R(-118 + 40 * k); r = 2.35 - 0.35 * k
        loc = tgt + V(math.cos(a) * r, math.sin(a) * r, 0.1 + 0.25 * k) + shake(t, 20.2, 0.02, 0.35)
        return loc, tgt, 6, 22, 0
    if t < TK:  # K: sheriff to camera, doctor + cowboy blurred behind; punch-in on "twice"
        k = ss((t - TJ) / (TK - TJ)); z = ss(clamp((t - 23.02) / 0.08))
        loc = V(DX - 0.95, -2.0, 1.6).lerp(V(DX - 0.75, -1.65, 1.7), k) + shake(t, 23.06, 0.03, 0.4)
        return loc, V(SP[0] + 0.05, SP[1], 1.9), -5 + 3 * k, 24 + 9 * z, 0
    if t < TL:  # L: push-in + slow orbit on the sheriff with tube + scope, whip out back to 1816
        k = ss((t - TK) / (TL - TK)); tgt = V(SP[0], SP[1], 1.85); a = R(-70 - 30 * k); r = 2.3 - 0.8 * k
        loc = tgt + V(math.cos(a) * r, math.sin(a) * r, -0.3 + 0.2 * k) + shake(t, 27.75, 0.02, 0.3)
        return loc, tgt, 8 - 12 * k, 22 + 6 * k, wout(t, TL)
    # loop: whip back into the frame-0 shot
    tt = (t - TL) / (DUR - TL)
    loc, tgt, rl, lens = cam_hook(0.0)
    return loc, tgt, rl, lens, -80 * (1 - ss(clamp(tt * 1.4)))


prev = None
for fr in range(1, F(DUR) + 1):
    t = (fr - 1) / FPS
    loc, tgt, rl, lens, whip = camera(t)
    q = Quaternion((0, 0, 1), R(whip)) @ look_q(loc, tgt, rl)
    if prev is not None and prev.dot(q) < 0: q.negate()
    prev = q.copy()
    cam.location = loc; cam.rotation_quaternion = q; cam.data.lens = lens
    cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length
    cam.keyframe_insert("location", frame=fr); cam.keyframe_insert("rotation_quaternion", frame=fr)
    cam.data.keyframe_insert("lens", frame=fr); cam.data.dof.keyframe_insert("focus_distance", frame=fr)
# hard cuts: make every camera key constant so cuts don't smear between shots (motion blur still sees the whips)
act = cam.animation_data.action
for ob in (cam, cam.data):
    a = ob.animation_data.action
    curves = getattr(a, "fcurves", None)
    if curves is None: curves = [fc for l in a.layers for s_ in l.strips for cb in s_.channelbags for fc in cb.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
run()
