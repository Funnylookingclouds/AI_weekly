"""Shared sets for TICK TOCK ep 2 (stethoscope): 1816 Paris ward (origin), courtyard with beam (x=CX), modern GP clinic (x=DX).
Sliced from stetho.py so v2 scripts can rebuild the same worlds."""
import os
from kit import *
from stick3d import F
TEX = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"))
CX, DX = 40, 80


def build_ward():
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


def build_courtyard():
    plane((CX, 2, 0), (16, 14), mat("cobble", srgb("#8a8274"), 0.9, noise=60, ncol=srgb("#5e574c")))
    for (x, y, w, d, h, c) in ((CX, 5, 16, 0.4, 5, "#d8c8a4"), (CX - 7, 2, 0.4, 14, 5, "#cbb894"), (CX + 7, 2, 0.4, 14, 5, "#d2bf9a")):
        box((x, y, h / 2), (w, d, h), mat(f"cw{x}{y}", srgb(c), 0.9, noise=6, ncol=srgb("#b8a47c")))
    for k in range(5):
        for z in (1.6, 3.4): box((CX - 5 + k * 2.5, 4.78, z), (0.9, 0.08, 1.2), mat("shutter", srgb("#3f6a5a"), 0.7))
    for x in (CX - 1.5, CX + 1.5): box((x, 1.0, 0.4), (0.5, 0.5, 0.8), mat("crate", srgb("#7a5a34"), 0.7, noise=20, ncol=srgb("#5a3e22")))
    beam = cyl((CX, 1.0, 0.92), 0.13, 4.0, mat("beam", srgb("#8a6038"), 0.7, noise=25, ncol=srgb("#5a3a1e")), rot=(0, R(90), 0))
    light("SUN", (0, 0, 10), 3.5, "#fff2d8", rot=(R(-50), R(10), R(200)), size=R(2))
    return beam


def build_clinic():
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
    return scope
