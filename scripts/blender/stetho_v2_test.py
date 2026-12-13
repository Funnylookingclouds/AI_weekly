"""TICK TOCK ep 2 v2 – 5-second camera-style test (owner: "too sleepy, needs speed, dynamics, cool angles").
Every shot MOVES: orbiting crash-in with shake on the BA-DUM, whip-pans with motion blur between shots, low dutch tracking
camera on a sprinting Laennec, crane-drop + orbit on paper that flies up and rolls itself mid-air, punch-in at the end.
Cameras are driven by Python path functions keyed every frame (loc + quaternion + lens) so any move is possible.
usage: stetho_v2_test.py <outdir> [start end] [samples]"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import Vector, Quaternion, Matrix
from stick3d import stick, place, pose, eyes_wide, blink, show, F, FPS
from sets_stetho import build_ward, build_courtyard, CX

sc = setup(exposure=0.6, w=720, h=1280)
sc.render.fps = 24
DUR = 5.0
sc.frame_end = min(END, F(DUR))
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.7
world_gradient([(0.0, "#bcd2e8"), (1.0, "#7fa6d0")], strength=0.6)
build_ward(); build_courtyard()
pap = mat("paper", srgb("#f4ecd4"), 0.7)
rest = dict(armL=(0, 8, 10), armR=(0, 8, 10), legL=(0, 3, 0), legR=(0, 3, 0), lean=0, head=(0, 0, 0))
ss = lambda x: x * x * (3 - 2 * x)
lerp = lambda a, b, k: tuple(a[i] + (b[i] - a[i]) * k for i in range(len(a)))
clamp = lambda x: max(0.0, min(1.0, x))

# ---------------------------------------------------------------- shot A (0–1.4): tube on the chest, BA-DUM
TA, TB, TC = 1.4, 3.1, DUR
tickA = stick("tickA", outfit="tailcoat", hat="tickcap"); patA = stick("patA", outfit="dress", hat="bonnet")
place(tickA, (-0.22, 0.17, 0), 55); place(patA, (0.62, 0.2, 0), -55)
pose(tickA, 0, **rest); pose(patA, 0, **rest)
pose(tickA, 0.0, lean=25, head=(10, 25, 0), armR=(70, -20, 0), armL=(40, 10, 30))
pose(tickA, 0.30, lean=25, head=(10, 25, 0), hop=0.0); pose(tickA, 0.36, lean=17, head=(-6, 32, 0), hop=0.06); pose(tickA, 0.6, lean=25, head=(10, 25, 0), hop=0.0)
pose(tickA, 0.95, lean=19, head=(-4, 30, 0), hop=0.04); pose(tickA, 1.15, lean=25, head=(10, 25, 0), hop=0.0)
pose(patA, 0.36, head=(-8, -10, 20)); pose(patA, 0.8, head=(0, -14, 25))
eyes_wide(tickA, 0.30, 1.0); eyes_wide(tickA, 0.38, 1.7); eyes_wide(patA, 0.36, 1.0); eyes_wide(patA, 0.45, 1.5)
tubeA = cyl((0, 0, 0), 0.055, 0.42, pap); tubeA.parent = tickA["armR_hand"]; tubeA.location = (0, 0, -0.16)
show([tickA["root"], patA["root"], tubeA], None, TA)

# ---------------------------------------------------------------- shot B (1.4–3.1): sprint through the courtyard past the kids
tickB = stick("tickB", outfit="tailcoat", hat="tickcap")
kidA = stick("kidA", outfit="kidjacket", hat="flatcap"); kidB = stick("kidB", outfit="kidjacket", hat="flatcap")
place(kidA, (CX - 2.25, 1.0, 0), 60, 0.68); place(kidB, (CX + 2.2, 1.0, 0), -90, 0.68)
pose(kidA, 0, **rest); pose(kidB, 0, **rest)
pose(kidB, 0, lean=55, head=(0, 40, 0), armL=(30, 20, 10), armR=(30, 20, 10), legL=(10, 3, 10), legR=(-8, 3, 0))
for k in range(8):
    t = TA + k * 0.22; pose(kidA, t, armR=(75, 0, 30), lean=10); pose(kidA, t + 0.11, armR=(60, 0, 10))
pose(kidB, 2.5, lean=55, head=(0, 40, 0)); pose(kidB, 2.75, lean=20, head=(-10, -20, 30), armL=(150, 30, 20))  # looks up as he flies past
XB0, XB1, YB = CX - 3.2, CX + 1.8, -0.35
xb = lambda t: XB0 + (XB1 - XB0) * clamp((t - TA) / (TB - TA))
place(tickB, (XB0, YB, 0), 90); pose(tickB, 0, **rest)
step = 0.17; k = 0; t = TA
while t <= TB + 0.01:
    s = 1 if k % 2 == 0 else -1
    pose(tickB, t, at=(xb(t), YB), lean=18, head=(-8, 0, 0), legL=(40 * s, 3, 15 if s > 0 else 70), legR=(-40 * s, 3, 70 if s > 0 else 15),
         armL=(-50 * s, 12, 80), armR=(50 * s, 12, 80), hop=0.03)
    pose(tickB, t + step / 2, at=(xb(t + step / 2), YB), hop=0.0)
    k += 1; t += step
show([tickB["root"], kidA["root"], kidB["root"]], TA, TB)

# ---------------------------------------------------------------- shot C (3.1–5.0): paper flies up, rolls itself mid-air, he catches it
tickC = stick("tickC", outfit="tailcoat", hat="tickcap")
place(tickC, (-1.4, -0.5, 0), -20); pose(tickC, 0, **rest)
pose(tickC, TB, head=(-25, 0, -20), armL=(40, 20, 30), armR=(40, 20, 30))
pose(tickC, 3.9, head=(-35, 10, -10), armL=(120, 30, 20), armR=(120, 30, 20), lean=-6)
pose(tickC, 4.45, head=(-30, 0, 0), armR=(150, 20, 15), armL=(60, 30, 40), hop=0.12)
pose(tickC, 4.6, head=(6, 0, 0), armR=(160, 25, 10), armL=(0, 8, 10), hop=0.0, lean=0)
eyes_wide(tickC, 3.3, 1.0); eyes_wide(tickC, 3.6, 1.6)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=4, size=1, location=(0, 0, 0))
roll = bpy.context.object; roll.scale = (0.58, 0.42, 1); roll.rotation_euler = (R(90), 0, 0); bpy.ops.object.transform_apply(scale=True, rotation=True)
roll.data.materials.append(pap)
sd = roll.modifiers.new("bend", "SIMPLE_DEFORM"); sd.deform_method = "BEND"; sd.deform_axis = "Z"
so = roll.modifiers.new("solid", "SOLIDIFY"); so.thickness = 0.006
P0, P1 = Vector((-1.9, 0.85, 0.93)), Vector((-1.5, -0.85, 2.8))
HAND = Vector((-1.42, -0.68, 2.3))
def paper(t):
    if t < 3.35: return P0, 0.0, 0.0
    if t < 4.15:
        k = ss((t - 3.35) / 0.8); return P0.lerp(P1, k) + Vector((0, 0, 0.25 * math.sin(k * math.pi))), k * 720, ss(clamp((t - 3.45) / 0.65)) * 340
    k = ss(clamp((t - 4.15) / 0.42)); return P1.lerp(HAND, k), 720 + k * 200, 340
fr = F(TB)
while fr <= F(TC):
    t = (fr - 1) / FPS; p, rz, ang = paper(t)
    roll.location = p; roll.rotation_euler = (R(12 * math.sin(t * 7)), R(18 * math.sin(t * 5)), R(rz))
    roll.keyframe_insert("location", frame=fr); roll.keyframe_insert("rotation_euler", frame=fr)
    sd.angle = R(ang); roll.keyframe_insert('modifiers["bend"].angle', frame=fr)
    fr += 1
show([tickC["root"], roll], TB, None)

# ---------------------------------------------------------------- one camera, path keyed every frame
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36; cam.rotation_mode = "QUATERNION"
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8

def look(loc, tgt, roll=0.0):
    d = (Vector(tgt) - Vector(loc)).normalized()
    q = d.to_track_quat("-Z", "Y")
    return q @ Quaternion((0, 0, 1), R(roll))

def shake(t, t0, amp, dur=0.45):
    if t < t0 or t > t0 + dur: return Vector((0, 0, 0))
    a = amp * (1 - (t - t0) / dur)
    return Vector((math.sin(t * 97) * a, math.cos(t * 83) * a, math.sin(t * 71 + 1) * a))

def camera(t):
    """returns loc, target, roll, lens, whip-yaw (deg)"""
    if t < TA:  # A: orbit crash-in around the tube/chest
        k = ss(t / TA); tgt = Vector((0.1, 0.1, 1.68))
        a = R(-40 - 45 * k); r = 1.55 - 0.4 * ss(clamp(t / 0.35)) + 0.35 * ss(clamp((t - 0.6) / 0.8))
        loc = tgt + Vector((math.cos(a) * r, math.sin(a) * r, 0.1 - 0.35 * k)) + shake(t, 0.33, 0.035) + shake(t, 0.95, 0.02)
        whip = 80 * ss(clamp((t - (TA - 0.14)) / 0.14))
        return loc, tgt, -8 + 14 * k, 24 + 6 * k, whip
    if t < TB:  # B: low dutch tracking shot, slightly ahead of the runner
        x = xb(t); k = (t - TA) / (TB - TA)
        loc = Vector((x + 1.5 - 0.5 * k, -1.7, 0.6 + 0.08 * math.sin(t * 9)))
        tgt = Vector((x + 0.15, YB, 1.05))
        whip = -80 * (1 - ss(clamp((t - TA) / 0.14))) + 80 * ss(clamp((t - (TB - 0.14)) / 0.14))
        return loc, tgt, 14 - 4 * k, 18, whip
    # C: crane drop + orbit following the flying paper, punch-in on the catch
    p, _, _ = paper(t); k = ss(clamp((t - TB) / 1.5))
    a = R(-40 - 60 * k); r = 2.0 - 0.6 * k
    base = Vector((-1.4, 0.2, 0))
    loc = base + Vector((math.cos(a) * r, math.sin(a) * r, 3.0 - 1.85 * k)) + shake(t, 4.57, 0.02, 0.3)
    tgt = p.lerp(Vector((-1.42, -0.6, 2.2)), ss(clamp((t - 4.3) / 0.4)))
    lens = 18 + 7 * ss(clamp((t - 4.55) / 0.4))
    whip = -80 * (1 - ss(clamp((t - TB) / 0.14)))
    return loc, tgt, -10 + 18 * k, lens, whip

prev = None
for fr in range(1, F(DUR) + 1):
    t = (fr - 1) / FPS
    loc, tgt, rl, lens, whip = camera(t)
    q = Quaternion((0, 0, 1), R(whip)) @ look(loc, tgt, rl)
    if prev is not None and prev.dot(q) < 0: q.negate()
    prev = q.copy()
    cam.location = loc; cam.rotation_quaternion = q; cam.data.lens = lens
    cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length
    cam.keyframe_insert("location", frame=fr); cam.keyframe_insert("rotation_quaternion", frame=fr)
    cam.data.keyframe_insert("lens", frame=fr); cam.data.dof.keyframe_insert("focus_distance", frame=fr)
run()
