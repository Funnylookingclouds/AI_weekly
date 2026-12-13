#!/usr/bin/env python3
"""Sheriff Byte ep 7 (paper tube → AI stethoscope, ~28.6 s, full 3D) – hard metallic score + foley, all made in code.
Video time (= Kokoro time − 0.22), cues = scripts/blender/stetho_v2.py:
  0–13.0   BEFORE (1816 Paris): baroque metal (harpsichord run + drop-D gallop), anvil + crash hit on frame 0, heartbeat in the hook,
           whooshes on the whip-pans, kids' taps on the beam + pinging "message" rings, paper flutter + catch
  13.0–13.78  SILENCE HOLE (just a faint clock tick)  →  13.78 BA-DUM: giant heartbeat + braam + anvil + crash
  14.3–16.3 baroque metal returns for "the stethoscope is born", riser + whoosh into the costume spin
  16.3–28.15 AFTER (2025 clinic): industrial metal (heartbeat kick, gated chugs, anvils), AI power-up at "AI brain",
           scan blips, anvil + crash on "twice"; harpsichord run over the industrial groove on "Paper tube to AI"
  28.15–end whip + riser that resolves into the frame-0 hit when the short loops.
usage: make_sheriff_ep7_audio.py <out-dir>   → score_ep7.wav"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, T, mtof, lp, hp, bp, reverb
from make_ticktock_ep2_audio import harp, heartbeat, knock, blip, powerup
from make_ticktock_ep1_audio import tick
from make_stetho_v2_music import baroque_metal, industrial, braam, anvil, crash, whoosh, riser, guitar, kick2

DUR = 28.6
TA, TC, TD, TE, BOOM, TG, TK, TL = 2.40, 7.95, 11.50, 13.00, 13.78, 16.30, 25.10, 28.15


def rms_to(x, r):
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * r


def fade(x, a=0.02, r=0.1):
    x = x.copy(); na, nr = int(SR * a), int(SR * r)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x


def ping(f=1760, v=1.0):
    t = T(0.5); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 9) * v * 0.35


def flutter(d=0.8, v=1.0):
    t = T(d); am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t))
    return bp(rng.standard_normal(len(t)), 1200, 6000) * am * np.sin(np.pi * t / d) * v * 0.5


def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    mus = np.zeros(int(SR * DUR)); fx = np.zeros(int(SR * DUR))
    # ---------------- music beds
    bm = rms_to(baroque_metal(TE + 0.5), 0.16)
    add(mus, fade(bm[: int(SR * (TE + 0.03))], 0.0, 0.03), 0.0)
    bm2 = rms_to(baroque_metal(TG - 14.2 + 0.4), 0.16)
    add(mus, fade(bm2[: int(SR * (TG - 14.2))], 0.03, 0.12), 14.2)
    ind = rms_to(industrial(TL - TG + 0.6), 0.15)
    add(mus, fade(ind[: int(SR * (TL - TG + 0.1))], 0.01, 0.15), TG)
    # paper tube → AI: harpsichord run on top of the industrial groove
    run = [74, 73, 74, 76, 77, 76, 74, 72, 70, 72, 74, 70, 69, 70, 72, 73]
    B = 60 / 124
    for s in range(int((TL - TK) / (B / 4))):
        add(mus, harp(mtof(run[s % 16]), 0.4, 0.8) * 0.9, TK + 0.35 + s * B / 4)
    # loop tail: riser that lands on frame 0
    add(mus, riser(TL - 27.6 + DUR - TL, 0.7), 27.6)
    # ---------------- hits + foley (not ducked as much)
    add(fx, anvil(420, 0.9), 0.0); add(fx, crash(0.6), 0.0); add(fx, guitar(26, 1.2, False, 0.8), 0.0)
    add(fx, heartbeat(1.1, True), 0.35)
    for t in (TA, TC, TD, TG, TL): add(fx, whoosh(0.5, 0.9), t - 0.25)
    add(fx, anvil(500, 0.45), TA + 0.05)                     # "Paris"
    add(fx, anvil(380, 0.4), 7.42)                           # "awkward" snap zoom
    for k in range(10): add(fx, knock(0.9), 8.6 + k * 0.24 + 0.04)       # kid tapping the beam
    for t0 in (9.15, 9.55, 9.95, 10.35): add(fx, ping(1760, 0.5), t0); add(fx, ping(2349, 0.35), t0 + 0.9)
    add(fx, flutter(0.9, 0.8), 11.65); add(fx, knock(1.0), 12.87); add(fx, ping(1175, 0.4), 12.9)
    # silence hole 13.0–13.78: one faint tick only
    add(fx, tick(0.25), 13.3)
    add(fx, heartbeat(1.6, True), BOOM); add(fx, braam(26, 1.8, 1.0), BOOM); add(fx, anvil(420, 0.9), BOOM); add(fx, crash(0.8), BOOM)
    add(fx, crash(0.5), 14.45)
    add(fx, riser(0.55, 0.8), 15.75); add(fx, braam(26, 1.4, 0.8), TG); add(fx, anvil(520, 0.7), TG)
    add(fx, powerup(0.6, 1.0), 17.7); add(fx, anvil(640, 0.5), 18.2)                       # "AI brain"
    for k in range(5): add(fx, blip(1320 if k < 4 else 1760, 0.6), 18.9 + k * 0.45)      # 15-second scan blips
    add(fx, anvil(300, 0.6), 20.2)                                                       # "heart failure"
    add(fx, anvil(520, 0.9), 23.06); add(fx, crash(0.7), 23.06); add(fx, kick2(1.0), 23.06)  # "twice"
    add(fx, anvil(420, 0.5), 26.35); add(fx, crash(0.5), 26.98)                          # "AI", "Facts"
    # stems: music (ducked in Remotion) + fx
    m = reverb(mus * 1.0); peak = max(np.abs(m).max(), np.abs(fx).max()) + 1e-9
    write(out / "music_ep7.wav", m / peak * 0.9)
    write(out / "fx_ep7.wav", fx / peak * 0.9)
    print("ok")


if __name__ == "__main__":
    main()
