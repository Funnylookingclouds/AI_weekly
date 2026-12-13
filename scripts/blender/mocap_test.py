"""5-second mocap test (owner 2026-12-13): our cast3d characters driven by Mesh2Motion CC0 animations in the colourful
courtyard – Sheriff Byte moonwalks, the professor dances the charleston, the nerd backflips, the cowboy throws a roundhouse
kick, the viking body-rolls.  Same per-frame camera system as stetho_v2 (orbit, whip-pan + motion blur, punch-in).
usage: mocap_test.py <outdir> [start end] [samples]   (env STILLS=1,60 for stills)"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import Vector, Quaternion
from stick3d import F, FPS, expr, look, blink
from cast3d import make
from sets_stetho_v2 import build_courtyard, CX
from mocap3d import load_anim, mocapify, rig_place

DUR = 5.0
sc = setup(exposure=0.6, w=720, h=1280)
sc.render.fps = 24; sc.frame_end = min(END, F(DUR))
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.6
world_gradient([(0.0, "#ffb070"), (0.4, "#e0608a"), (1.0, "#3a2a7a")], strength=1.0)
build_courtyard()

cast = [  # name, archetype, clip, xy, facing, start offset (s), speed, expression
    ("S", "sheriff", "emotes/animation-human-moonwalk.blend", (CX + 0.0, -0.7), 15, 0.0, 1.0, "grin"),
    ("P", "professor", "emotes/animation-human-dance-charleston.blend", (CX - 1.7, -0.2), 30, 0.3, 1.0, "happy"),
    ("N", "nerd", "locomotion/animation-human-backflip.blend", (CX + 1.8, -0.1), -25, 0.6, 1.0, "surprised"),
    ("C", "cowboy", "combat/unarmed/animation-human-kick-roundhouse.blend", (CX - 3.3, 0.2), 50, 0.2, 0.9, "determined"),
    ("V", "viking", "emotes/animation-human-dance-body-roll.blend", (CX + 3.4, 0.4), -40, 0.0, 1.0, "grin"),
]
chars = {}
for name, kind, clip, xy, rot, off, spd, ex in cast:
    p = make(name, kind); arm = load_anim(clip, cyclic=True, speed=spd)
    mocapify(p, arm); rig_place(arm, xy, rot, start_t=-off)
    expr(p, 0, ex); look(p, 0, 0.0, 0.1); blink(p, [1.1 + 0.4 * len(chars), 3.4])
    chars[name] = (p, arm, xy)
expr(chars["S"][0], 2.4, "proud"); expr(chars["N"][0], 1.5, "grin")

# ---------------------------------------------------------------- camera (per-frame path, as stetho_v2)
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36; cam.rotation_mode = "QUATERNION"
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 3.2
ss = lambda x: x * x * (3 - 2 * x); clamp = lambda x: max(0.0, min(1.0, x)); V = lambda *a: Vector(a)


def look_q(loc, tgt, roll=0.0):
    return (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), R(roll))


def camera(t):
    if t < 2.3:  # low wide orbit across the whole dance floor
        k = ss(t / 2.3); tgt = V(CX, 0.6, 1.3); a = R(-125 + 55 * k); r = 6.2 - 1.2 * k
        return tgt + V(math.cos(a) * r, math.sin(a) * r, -0.6 + 0.3 * k), tgt, -8 + 10 * k, 18, 80 * ss(clamp((t - 2.16) / 0.14))
    if t < 3.7:  # whip in: low tracking on the moonwalking sheriff
        k = ss((t - 2.3) / 1.4); tgt = V(CX, -0.7, 1.4)
        return V(CX + 1.6 - 0.9 * k, -2.9 + 0.4 * k, 0.55), tgt, 10, 22, -80 * (1 - ss(clamp((t - 2.3) / 0.14))) + 80 * ss(clamp((t - 3.56) / 0.14))
    k = ss((t - 3.7) / 1.3); tgt = V(CX + 1.8, -0.1, 1.5)  # crane down onto the backflip + punch-in
    return V(CX + 2.8 - 0.6 * k, -2.9, 2.9 - 1.6 * k), tgt, -10 + 6 * k, 20 + 6 * k, -80 * (1 - ss(clamp((t - 3.7) / 0.14)))


prev = None
for fr in range(1, F(DUR) + 1):
    t = (fr - 1) / FPS; loc, tgt, rl, lens, whip = camera(t)
    q = Quaternion((0, 0, 1), R(whip)) @ look_q(loc, tgt, rl)
    if prev is not None and prev.dot(q) < 0: q.negate()
    prev = q.copy()
    cam.location = loc; cam.rotation_quaternion = q; cam.data.lens = lens; cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length
    cam.keyframe_insert("location", frame=fr); cam.keyframe_insert("rotation_quaternion", frame=fr)
    cam.data.keyframe_insert("lens", frame=fr); cam.data.dof.keyframe_insert("focus_distance", frame=fr)
run()
