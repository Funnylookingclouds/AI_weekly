"""Mocap for our 3D stick cast: drive stick3d/cast3d characters with Mesh2Motion's CC0 human animations
(https://github.com/Mesh2Motion/mesh2motion-assets, CC0-1.0 – clone to /home/user/mesh2motion/mesh2motion-assets with
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 …).  ~150 human clips: locomotion (run, jog, backflip, roll, climb…), emotes
(moonwalk, charleston, body roll, dab…), emotions (victory, angry, crying…), combat (kicks, punches, reactions), activities.

    arm = load_anim("emotes/animation-human-moonwalk.blend", cyclic=True, speed=1.0)
    p = make("sh", "sheriff");  mocapify(p, arm);  rig_place(arm, (x, y), rot_deg, start_t=0.0)

mocapify keeps OUR look: head (face, hat, expr/lipsync/blink still work), coat/torso and props; it hides the hand-posed
stick limbs and rebuilds arms/legs as ink cylinders bone-parented to the rig (upperarm/lowerarm/thigh/calf), gloves on
hand bones, shoes on foot bones.  The rig is scaled so its hips match ours (0.98 m × character scale)."""
import os, bpy
from mathutils import Vector, Matrix
from kit import R
from stick3d import M, FPS

ASSETS = os.environ.get("M2M_ASSETS", "/home/user/mesh2motion/mesh2motion-assets/rigs/human")
HIP_RIG = 0.92


def _fcurves(act):
    fc = getattr(act, "fcurves", None)
    if fc is not None: return list(fc)
    return [f for l in act.layers for s in l.strips for cb in s.channelbags for f in cb.fcurves]


def load_anim(rel, cyclic=True, speed=1.0):
    path = os.path.join(ASSETS, rel)
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.objects = [n for n in src.objects if n == "Armature"]
    arm = dst.objects[0]; bpy.context.scene.collection.objects.link(arm)
    arm.hide_render = True  # bone shapes / armature never render
    act = arm.animation_data.action
    act = act.copy(); arm.animation_data.action = act  # each character its own copy (own speed/offset)
    for fc in _fcurves(act):
        if speed != 1.0:
            for kp in fc.keyframe_points:
                kp.co.x /= speed; kp.handle_left.x /= speed; kp.handle_right.x /= speed
        if cyclic and not any(m.type == "CYCLES" for m in fc.modifiers): fc.modifiers.new("CYCLES")
    arm["m2m"] = rel
    return arm


def rig_place(arm, xy, rot=0.0, start_t=0.0):
    """move/turn the rig (and so the character); start_t shifts the clip so it starts at that time."""
    arm.location = (xy[0], xy[1], 0); arm.rotation_euler = (0, 0, R(rot))
    if start_t:
        for fc in _fcurves(arm.animation_data.action):
            for kp in fc.keyframe_points:
                kp.co.x += start_t * FPS; kp.handle_left.x += start_t * FPS; kp.handle_right.x += start_t * FPS


def _walk(o):
    yield o
    for c in o.children: yield from _walk(c)


def _cyl_between(a, b, r, m):
    d = b - a; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, vertices=12)
    o = bpy.context.object; o.rotation_euler = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o


def _bone_parent(o, arm, bone):
    bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = "BONE"; o.parent_bone = bone
    bpy.context.view_layer.update(); o.matrix_world = mw; bpy.context.view_layer.update()


def mocapify(p, arm, limb_r=0.04, shoe="#141414"):
    s = p["root"].scale[0]
    arm.scale = (s * 0.98 / HIP_RIG,) * 3
    arm.data.pose_position = "REST"; bpy.context.view_layer.update()
    # everything measured at rest, character at the origin
    loc0, rot0 = tuple(arm.location), tuple(arm.rotation_euler)
    arm.location = (0, 0, 0); arm.rotation_euler = (0, 0, 0); p["root"].location = (0, 0, 0); p["root"].rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()
    W = lambda bn, end="head": arm.matrix_world @ getattr(arm.data.bones[bn], end + "_local")
    ink = M("ink", "#141414", 0.5)
    for k in ("armL", "armR", "legL", "legR"):
        for o in _walk(p[k]): o.hide_render = True; o.hide_viewport = True
    for side, sfx in (("L", "l"), ("R", "r")):
        h = p.get(f"arm{side}_hand")
        if h is not None:  # keep the glove/hand + anything it holds, moved onto the rig's wrist
            for o in _walk(h): o.hide_render = False; o.hide_viewport = False
            mw = h.matrix_world.copy(); mw.translation = W(f"hand_{sfx}"); h.matrix_world = mw
            bpy.context.view_layer.update(); _bone_parent(h, arm, f"hand_{sfx}")
        for bn in (f"upperarm_{sfx}", f"lowerarm_{sfx}"):
            _bone_parent(_cyl_between(W(bn), W(bn, "tail"), limb_r, ink), arm, bn)
        for bn in (f"thigh_{sfx}", f"calf_{sfx}"):
            _bone_parent(_cyl_between(W(bn), W(bn, "tail"), limb_r * 1.12, ink), arm, bn)
        a, b = W(f"foot_{sfx}"), W(f"ball_{sfx}", "tail")
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=16, ring_count=8, location=(a + b) / 2 + Vector((0, 0, 0.02)))
        sh = bpy.context.object; sh.scale = (0.075 * s, (b - a).length * 0.7 + 0.04, 0.06 * s); sh.data.materials.append(M("shoe" + shoe, shoe, 0.4))
        bpy.ops.object.shade_smooth(); _bone_parent(sh, arm, f"foot_{sfx}")
    _bone_parent(p["body"], arm, "spine_02")
    _bone_parent(p["head"], arm, "head")
    arm.location, arm.rotation_euler = loc0, rot0
    arm.data.pose_position = "POSE"; bpy.context.view_layer.update()
    p["rig"] = arm
    return p
