"""TICK TOCK ep 2 – full 3D episode (story style): 1816 Paris ward → courtyard kids & beam → paper tube → modern GP clinic
with an AI stethoscope. 3D stick characters from stick3d.py, ~17 camera shots switched with timeline markers. 24 fps.
usage: stetho.py <outdir> [start end] [samples]   (env STILLS=frames for test stills)"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import stick3d as S
from stick3d import stick, place, pose, brows, eyes_wide, blink, lipsync, show, F

TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
WORDS = os.path.abspath(os.path.join(os.path.dirname(__file__), "../episodes/ticktock-ep2.words.json"))
OFF = 0.22
sc = setup(exposure=0.6, w=720, h=1280)
sc.render.fps = 24
END_T = 42.4
sc.frame_end = min(END, F(END_T))
world_gradient([(0.0, "#bcd2e8"), (1.0, "#7fa6d0")], strength=0.6)

# ------------------------------------------------------------------ SET A: 1816 Paris hospital ward (origin)
wood = mat("wfloor", srgb("#8a6038"), 0.6, noise=30, ncol=srgb("#6a4626"))
plaster = mat("plaster", srgb("#e2d6bc"), 0.9, noise=6, ncol=srgb("#cfc0a0"))
iron = mat("iron", srgb("#2a2c30"), 0.4, metal=0.6)
sheet = mat("sheet", srgb("#f6f3ea"), 0.8)
blanket = mat("blanket", srgb("#9a4a3a"), 0.9)
sky = emis("sky", srgb("#cfe2f6"), 2.2)
plane((0, 2, 0), (14, 12), wood)
box((0, 4.2, 2.5), (14, 0.3, 5), plaster)
box((-5.2, 2, 2.5), (0.3, 12, 5), plaster)
box((5.2, 2, 2.5), (0.3, 12, 5), plaster)
for x in (-3.2, 0.0, 3.2):  # tall windows in the back wall (sky + rooftops behind)
    box((x, 4.06, 2.4), (1.5, 0.1, 2.8), mat("winframe", srgb("#5a4028"), 0.6))
    plane((x, 4.0, 2.4), (1.3, 2.6), sky, rot=(R(90), 0, 0))
    for k in range(2): box((x, 3.98, 1.75 + k * 1.3), (1.35, 0.05, 0.06), mat("winframe", srgb("#5a4028"), 0.6))
    box((x, 3.98, 2.4), (0.06, 0.05, 2.65), mat("winframe", srgb("#5a4028"), 0.6))
for k in range(16):  # Paris rooftops + chimneys behind the glass
    x = -6 + k * 0.8; h = random.uniform(0.4, 1.4)
    box((x, 6.0, h / 2 + 0.8), (0.7, 0.3, h), mat("roof", srgb("#3a4458"), 0.9))
    if k % 3 == 0: box((x + 0.2, 6.0, h + 1.0), (0.12, 0.12, 0.4), mat("roof", srgb("#3a4458"), 0.9))
plane((0, 7, 3), (20, 8), sky, rot=(R(90), 0, 0))
for x in (-3.2, 3.2):  # iron beds along the back wall
    box((x, 3.0, 0.5), (1.0, 2.0, 0.12), sheet); box((x, 3.2, 0.62), (0.98, 1.4, 0.1), blanket)
    for dx in (-0.48, 0.48):
        for dy in (2.0, 4.0): cyl((x + dx, dy - 0.02 if dy < 3 else 3.98, 0.45), 0.025, 0.9, iron)
    box((x, 2.0, 0.9), (1.0, 0.04, 0.04), iron)
box((-2.0, 1.0, 0.4), (0.5, 0.5, 0.8), mat("table", srgb("#6a4428"), 0.6))   # side table with candle + books
cyl((-2.0, 1.0, 0.92), 0.04, 0.2, mat("wax", srgb("#f6eccc"), 0.6)); cone((-2.0, 1.0, 1.06), 0.02, 0.0, 0.07, emis("flame", srgb("#ffb050"), 25))
light("POINT", (-2.0, 1.0, 1.15), 25, "#ffa850", size=0.05)
light("SUN", (0, 0, 10), 3.2, "#fff0d6", rot=(R(-55), 0, R(160)), size=R(3))
light("AREA", (0, -4, 3), 180, "#d8e6ff", rot=(R(70), 0, 0), size=6, shadow=False)

# paper sheet that rolls into a tube (SimpleDeform BEND), and the finished tube
pap = mat("paper", srgb("#f4ecd4"), 0.7)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=4, size=1, location=(0, 0, 0))
roll = bpy.context.object; roll.scale = (0.36, 0.26, 1); roll.rotation_euler = (R(90), 0, 0); bpy.ops.object.transform_apply(scale=True, rotation=True)  # sheet stands in XZ; roll.data.materials.append(pap)
roll.location = (-1.9, 0.85, 0.93); roll.rotation_euler = (0, 0, R(15))
sd = roll.modifiers.new("bend", "SIMPLE_DEFORM"); sd.deform_method = "BEND"; sd.deform_axis = "Z"
so = roll.modifiers.new("solid", "SOLIDIFY"); so.thickness = 0.004
for t, a in ((18.2, 0), (18.7, 0), (20.0, 340)):
    sd.angle = R(a); roll.keyframe_insert('modifiers["bend"].angle', frame=F(t))
show([roll], 18.0, 21.0)

# ------------------------------------------------------------------ characters, set A
tick = stick("tick", outfit="tailcoat", hat="tickcap")
pat = stick("pat", outfit="dress", hat="bonnet")
place(tick, (-0.6, 0.2, 0), 55); place(pat, (0.62, 0.2, 0), -55)
def handtube(t0, t1):  # finished paper tube held in Laennec's right hand
    o = cyl((0, 0, 0), 0.055, 0.42, pap); o.parent = tick["armR_hand"]; o.location = (0, 0, -0.16); o.rotation_euler = (0, 0, 0)
    show([o], t0, t1); return o
handtube(None, 3.4); handtube(20.9, 24.4)
rest = dict(armL=(0, 8, 10), armR=(0, 8, 10), legL=(0, 3, 0), legR=(0, 3, 0), lean=0, head=(0, 0, 0))
pose(tick, 0, **rest); pose(pat, 0, **rest)
# S1 hook (0–3.4): paper tube to his eye, head tilt, then puzzled
pose(tick, 0.0, armR=(120, 25, 60), armL=(20, 15, 30), head=(0, 10, -40), turn=40)
pose(tick, 1.4, armR=(120, 25, 60), head=(4, -12, -40))
pose(tick, 2.6, armR=(120, 25, 60), head=(0, 14, -40))
pose(tick, 3.3, armR=(0, 8, 10), armL=(0, 8, 10), head=(0, 0, 0), turn=55)
# S3 problem (6.2–8.3): scratch head
pose(tick, 6.3, armR=(0, 8, 10)); pose(tick, 6.7, armR=(160, 30, 120), head=(0, -10, 0)); pose(tick, 7.4, armR=(165, 30, 135)); pose(tick, 7.7, armR=(160, 30, 120)); pose(tick, 8.0, armR=(165, 30, 135))
pose(tick, 8.3, armR=(0, 8, 10), head=(0, 0, 0))
# S4–S5 leaning in (9.6–12.3), freeze, then pull back on "Awkward"
pose(tick, 9.6, lean=0, head=(0, 0, 0)); pose(tick, 11.2, lean=42, head=(-10, 25, 0), armL=(30, 20, 20), armR=(30, 20, 20))
pose(tick, 12.3, lean=42, head=(-10, 25, 0)); pose(tick, 12.7, lean=-8, head=(8, -6, -60), armL=(60, 40, 80), armR=(60, 40, 80))
pose(pat, 9.6, head=(0, 0, 0)); pose(pat, 11.4, head=(6, -14, 20)); pose(pat, 12.6, head=(-4, -18, 35), armL=(70, 20, 110), armR=(70, 20, 110))
eyes_wide(tick, 12.4, 1.0); eyes_wide(tick, 12.6, 1.5); eyes_wide(tick, 13.4, 1.5); eyes_wide(tick, 13.6, 1.0)
brows(tick, 12.4, 0); brows(tick, 12.6, -20, 0.04); brows(tick, 13.4, -20, 0.04); brows(tick, 13.6, 0)
pose(tick, 13.4, lean=0, head=(0, 0, 0), armL=(0, 8, 10), armR=(0, 8, 10)); pose(pat, 13.4, head=(0, 0, 0), armL=(0, 8, 10), armR=(0, 8, 10))
# S9 rolling paper (18.2–20.8): hands forward at chest
pose(tick, 18.2, armL=(70, -10, 40), armR=(70, -10, 40), head=(18, 0, 0)); pose(tick, 20.0, armL=(70, -14, 45), armR=(70, -14, 45))
# S10 tube ear↔chest (20.9–22.1): lean in with tube, BA-DUM jolt
pose(tick, 20.8, at=(-0.6, 0.2)); pose(tick, 20.9, at=(-0.22, 0.17), lean=25, head=(-10, 25, 0), armR=(70, -20, 0), armL=(40, 10, 30))
pose(tick, 21.5, lean=25, head=(-10, 25, 0), hop=0.0); pose(tick, 21.6, lean=19, head=(-18, 30, 0), hop=0.04); pose(tick, 21.8, lean=25, head=(-10, 25, 0), hop=0.0)
eyes_wide(tick, 21.5, 1.0); eyes_wide(tick, 21.6, 1.6); eyes_wide(tick, 22.6, 1.6); eyes_wide(tick, 22.8, 1.0)
# S11 hero (22.1–24.4): stand up, tube raised
pose(tick, 22.2, at=(-0.22, 0.17)); pose(tick, 22.3, at=(-0.6, 0.2), lean=0, head=(-8, 0, 10), armR=(150, 30, 20), armL=(0, 8, 10), turn=20)
pose(tick, 24.3, armR=(150, 30, 20), head=(-8, 6, 10))
lipsync(tick, WORDS, OFF, 0.0, 24.4); blink(tick, [2.0, 5.1, 9.0, 15.0, 19.5])
brows(tick, 7.4, 15); brows(tick, 8.4, 0)

# ------------------------------------------------------------------ SET B: courtyard with the wooden beam (x = 40)
CX = 40
plane((CX, 2, 0), (16, 14), mat("cobble", srgb("#8a8274"), 0.9, noise=60, ncol=srgb("#5e574c")))
for (x, y, w, d, h, c) in ((CX, 5, 16, 0.4, 5, "#d8c8a4"), (CX - 7, 2, 0.4, 14, 5, "#cbb894"), (CX + 7, 2, 0.4, 14, 5, "#d2bf9a")):
    box((x, y, h / 2), (w, d, h), mat(f"cw{x}{y}", srgb(c), 0.9, noise=6, ncol=srgb("#b8a47c")))
for k in range(5):
    for z in (1.6, 3.4): box((CX - 5 + k * 2.5, 4.78, z), (0.9, 0.08, 1.2), mat("shutter", srgb("#3f6a5a"), 0.7))
for x in (CX - 1.5, CX + 1.5): box((x, 1.0, 0.4), (0.5, 0.5, 0.8), mat("crate", srgb("#7a5a34"), 0.7, noise=20, ncol=srgb("#5a3e22")))
beam = cyl((CX, 1.0, 0.92), 0.13, 4.0, mat("beam", srgb("#8a6038"), 0.7, noise=25, ncol=srgb("#5a3a1e")), rot=(0, R(90), 0))
kidA = stick("kidA", outfit="kidjacket", hat="flatcap"); kidB = stick("kidB", outfit="kidjacket", hat="flatcap")
place(kidA, (CX - 2.25, 1.0, 0), 60, 0.68); place(kidB, (CX + 2.2, 1.0, 0), -90, 0.68)
stickobj = cyl((0, 0, 0), 0.015, 0.4, mat("twig", srgb("#5a3a1e"), 0.8)); stickobj.parent = kidA["armR_el"]; stickobj.location = (0, -0.1, -0.42); stickobj.rotation_euler = (R(70), 0, 0)
pose(kidA, 0, **rest); pose(kidB, 0, **rest)
for k in range(14):  # scratch/tap on the beam end
    t = 13.4 + k * 0.32
    pose(kidA, t, armR=(75, 0, 30), lean=10); pose(kidA, t + 0.16, armR=(60, 0, 10))
pose(kidB, 13.4, lean=55, head=(0, 40, 0), armL=(30, 20, 10), armR=(30, 20, 10), legL=(10, 3, 10), legR=(-8, 3, 0))
pose(kidB, 16.0, lean=55, head=(0, 46, 0)); pose(kidB, 16.4, lean=50, head=(4, 40, 0)); pose(kidB, 17.0, lean=40, head=(-6, 10, 0), armL=(150, 30, 20)); pose(kidB, 18.0, lean=40, head=(-6, 10, 0), armL=(150, 30, 20))
eyes_wide(kidB, 16.8, 1.0); eyes_wide(kidB, 17.0, 1.5)
light("SUN", (0, 0, 10), 3.5, "#fff2d8", rot=(R(-50), R(10), R(200)), size=R(2))

# ------------------------------------------------------------------ SET C: modern GP clinic (x = 80)
DX = 80
plane((DX, 2, 0), (12, 12), mat("vinyl", srgb("#c9d3d6"), 0.35))
box((DX, 4.2, 2), (12, 0.3, 4), mat("cwall", srgb("#a9d4d2"), 0.8))
box((DX - 4.5, 2, 2), (0.3, 12, 4), mat("cwall2", srgb("#d6ece8"), 0.8))
box((DX + 4.5, 2, 2), (0.3, 12, 4), mat("cwall2", srgb("#d6ece8"), 0.8))
plane((DX + 2.2, 4.04, 2.1), (2.2, 1.6), emis("city", srgb("#cfe8ff"), 2.0), rot=(R(90), 0, 0))
box((DX + 2.2, 4.0, 2.1), (2.3, 0.06, 0.08), mat("wf", srgb("#e8eef0"), 0.4)); box((DX + 2.2, 4.0, 2.1), (0.08, 0.06, 1.7), mat("wf", srgb("#e8eef0"), 0.4))
desk = box((DX - 1.9, 1.6, 0.75), (1.6, 0.8, 0.06), mat("desk", srgb("#f2f2ee"), 0.4)); box((DX - 1.9, 1.6, 0.37), (1.5, 0.7, 0.74), mat("deskb", srgb("#d8dcd8"), 0.5))
box((DX - 2.1, 1.85, 1.15), (0.7, 0.05, 0.45), mat("mon", srgb("#1a1e24"), 0.3)); plane((DX - 2.1, 1.82, 1.15), (0.64, 0.4), img_mat("wave", f"{TEX}/heartwave.png", estr=2.5), rot=(R(90), 0, 0))
box((DX + 2.4, 2.6, 0.5), (0.8, 2.0, 0.12), mat("couch", srgb("#3a6a8a"), 0.5)); box((DX + 2.4, 2.6, 0.25), (0.7, 1.9, 0.5), mat("deskb", srgb("#d8dcd8"), 0.5))
cyl((DX - 3.8, 3.5, 0.3), 0.25, 0.6, mat("pot", srgb("#e8e0d0"), 0.6)); sphere((DX - 3.8, 3.5, 0.95), 0.45, mat("leaf", srgb("#3f8a4a"), 0.8), seg=12)
# the AI stethoscope: grey chest piece with a glowing cyan ring, on the desk (S12) and on the patient (S14)
def scope(loc, rot=(0, 0, 0)):
    a = cyl(loc, 0.07, 0.03, mat("scope", srgb("#8a929c"), 0.25, metal=0.9), rot=rot)
    ring = torus(loc, 0.072, 0.012, emis("cyanring", srgb("#3ae0ff"), 8), rot=rot)
    return [a, ring]
desk_scope = scope((DX - 1.5, 1.5, 0.8))
bpy.ops.mesh.primitive_torus_add(location=(DX - 1.75, 1.45, 0.79), major_radius=0.2, minor_radius=0.014); bpy.context.object.data.materials.append(mat("tube2", srgb("#2a2a30"), 0.4))
ringlight = light("POINT", (DX - 1.5, 1.5, 0.9), 0, "#3ae0ff", size=0.05, shadow=False)
key_energy(ringlight, [(F(24.4), 0), (F(25.4), 0), (F(26.6), 60), (F(27.0), 25), (F(29.0), 25)])
gp = stick("gp", outfit="whitecoat", hat="tickcap"); pat2 = stick("pat2", outfit="tshirt", hat=None)
place(gp, (DX - 0.6, 0.4, 0), 55); place(pat2, (DX + 0.6, 0.4, 0), -55)
on_scope = scope((DX + 0.444, 0.291, 1.38), rot=(R(90), 0, R(-55))); show(on_scope, 29.4, END_T)
tablet = box((0, 0, 0), (0.34, 0.02, 0.24), mat("tab", srgb("#111111"), 0.3)); tablet.parent = gp["armL_el"]; tablet.location = (0, -0.16, -0.42); tablet.rotation_euler = (R(-60), 0, 0)
tscreen = plane((0, 0, 0), (0.3, 0.2), img_mat("wave2", f"{TEX}/heartwave.png", estr=2.0), rot=(R(90), 0, 0)); tscreen.parent = tablet; tscreen.location = (0, -0.012, 0)
pose(gp, 0, **rest); pose(pat2, 0, **rest)
pose(gp, 27.3, armL=(0, 8, 10), armR=(0, 8, 10)); pose(gp, 28.4, armR=(20, 20, 40))
pose(gp, 29.2, armR=(80, -10, 10), lean=12); pose(gp, 32.4, armR=(80, -10, 10), lean=12)
pose(gp, 32.8, armR=(0, 8, 10), lean=0, armL=(60, 10, 70), turn=60); pose(gp, 33.9, armR=(110, 10, 20)); pose(gp, 36.8, armR=(110, 10, 20))
pose(gp, 37.4, armL=(0, 8, 10), armR=(150, 40, 40), turn=30); pose(gp, 37.8, armR=(150, 50, 70)); pose(gp, 38.2, armR=(150, 40, 40)); pose(gp, 38.6, armR=(150, 50, 70))
pose(gp, 40.4, armR=(160, 20, 140), head=(0, 8, 0)); pose(gp, 41.2, armR=(150, 30, 40), head=(-6, 0, 0))
pose(pat2, 30.0, head=(10, 0, 0)); pose(pat2, 33.9, head=(-6, 10, 0), armL=(140, 30, 40)); pose(pat2, 36.8, armL=(140, 30, 40))
eyes_wide(gp, 33.8, 1.0); eyes_wide(gp, 34.0, 1.4); eyes_wide(gp, 35.4, 1.4); eyes_wide(gp, 35.6, 1.0)
lipsync(gp, WORDS, OFF, 24.4, END_T); blink(gp, [26.0, 30.5, 36.0, 39.5])
light("SUN", (0, 0, 10), 2.4, "#ffffff", rot=(R(-50), 0, R(150)), size=R(4))

# ------------------------------------------------------------------ shots (camera per shot, bound with markers)
def shot(t0, t1, c0, g0, c1, g1, lens=30, fstop=2.8):
    bpy.ops.object.camera_add(); cam = bpy.context.object
    cam.data.lens = lens; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36
    cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fstop
    bpy.ops.object.empty_add(location=g0); tg = bpy.context.object
    tc = cam.constraints.new("TRACK_TO"); tc.target = tg; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"; cam.data.dof.focus_object = tg
    for t, c, g in ((t0, c0, g0), (t1, c1, g1)):
        cam.location = c; cam.keyframe_insert("location", frame=F(t)); tg.location = g; tg.keyframe_insert("location", frame=F(t))
    m = sc.timeline_markers.new(f"s{t0}", frame=F(t0)); m.camera = cam
    if t0 == 0: sc.camera = cam
    return cam
T = (-0.6, 0.2)  # Laennec
shot(0.0, 3.4, (-0.05, -1.7, 2.0), (-0.5, 0.2, 1.9), (-0.1, -1.35, 2.0), (-0.5, 0.2, 1.95), lens=34)
shot(3.4, 6.2, (-3.4, -4.6, 3.0), (0, 2.0, 1.3), (-2.2, -4.0, 2.2), (0, 2.0, 1.5), lens=22, fstop=6)
shot(6.2, 8.4, (0.3, -1.8, 1.9), (-0.6, 0.2, 1.75), (0.2, -1.5, 1.88), (-0.6, 0.2, 1.8), lens=32)
shot(8.4, 10.2, (0.2, -3.2, 1.7), (0.0, 0.2, 1.5), (0.1, -2.8, 1.65), (0.0, 0.2, 1.5), lens=28)
shot(10.2, 12.3, (0.05, -1.9, 1.75), (0.0, 0.2, 1.55), (0.02, -1.5, 1.7), (0.0, 0.2, 1.6), lens=30)
shot(12.3, 13.4, (-0.1, -0.9, 1.95), (-0.55, 0.2, 1.95), (-0.12, -0.8, 1.95), (-0.55, 0.2, 1.95), lens=40)
shot(13.4, 15.3, (CX - 0.8, -6.2, 2.6), (CX, 1.0, 0.8), (CX + 0.5, -5.6, 2.1), (CX, 1.0, 0.85), lens=26, fstop=6)
shot(15.3, 18.2, (CX + 1.0, -0.6, 1.05), (CX + 1.95, 0.85, 0.95), (CX + 1.15, -0.4, 1.0), (CX + 1.95, 0.85, 0.95), lens=30, fstop=3)
shot(18.2, 20.9, (-1.66, -0.25, 1.3), (-1.9, 0.85, 0.93), (-1.72, -0.05, 1.25), (-1.9, 0.85, 0.93), lens=40, fstop=2.8)
shot(20.9, 22.1, (0.25, -1.8, 1.6), (0.1, 0.2, 1.5), (0.22, -1.45, 1.58), (0.1, 0.2, 1.52), lens=32)
shot(22.1, 24.4, (-1.0, -1.6, 0.6), (-0.6, 0.2, 1.9), (-0.8, -1.4, 0.7), (-0.6, 0.2, 2.0), lens=24, fstop=4)
shot(24.4, 27.3, (DX - 1.3, 0.95, 1.05), (DX - 1.5, 1.5, 0.8), (DX - 1.35, 1.1, 0.95), (DX - 1.5, 1.5, 0.8), lens=45, fstop=2.0)
shot(27.3, 29.0, (DX - 2.6, -3.8, 2.4), (DX, 1.0, 1.3), (DX - 1.8, -3.4, 2.0), (DX, 1.0, 1.35), lens=22, fstop=6)
shot(29.0, 32.6, (DX + 0.1, -1.7, 1.55), (DX + 0.3, 0.3, 1.35), (DX + 0.12, -1.4, 1.5), (DX + 0.32, 0.3, 1.36), lens=34)
shot(32.6, 37.4, (DX + 1.5, -0.5, 1.75), (DX - 0.5, 0.2, 1.3), (DX + 1.35, -0.35, 1.72), (DX - 0.5, 0.2, 1.32), lens=28)
shot(37.4, END_T, (DX - 0.4, -2.6, 1.8), (DX - 0.6, 0.4, 1.7), (DX - 0.45, -2.2, 1.8), (DX - 0.6, 0.4, 1.75), lens=30)
run()
