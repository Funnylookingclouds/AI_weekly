#!/usr/bin/env python3
"""TICK TOCK ep 2 (paper tube → AI stethoscope, ~42 s, full-3D story style) – score + foley, all made in code.
usage: make_ticktock_ep2_audio.py <out-dir>
Video time (= Kokoro time − 0.22): BEFORE 0–24.4 (1816 Paris: plucked harpsichord minuet in D minor, wall clock, kids tapping a beam,
big BA-DUM heartbeat on "booms") → watch ratchet + whoosh → AFTER 24.4–36.9 (clinic synth pulse in D, AI power-up, 15-s scan blips)
→ END 36.9–end (both themes + heartbeat, tick / tock, chime)."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pad_saw
from make_sheriff_ep4_audio import rms_to, fade, sine, saw, riser, impact
from make_ticktock_ep1_audio import tick, ratchet, chime, crackle

DUR = 42.4
XA, XE = 24.4, 36.9
TAPS = [13.4 + k * 0.32 + 0.12 for k in range(14)]
BOOM = 21.55
SCAN = (29.4, 32.4)
TICK_T, TOCK_T = 40.59, 41.13


def harp(f, d=1.2, v=1.0):  # plucked harpsichord-ish (bright, fast decay, slight buzz)
    t = T(d); x = sum(np.sin(2 * np.pi * f * h * t + h) * a * np.exp(-t * (4 + 2.2 * h)) for h, a in ((1, 1), (2, 0.7), (3, 0.5), (4, 0.35), (5, 0.25), (7, 0.15)))
    return x * np.minimum(1, t / 0.002) * v * 0.3
def knock(v=1.0):  # small wooden tap/scratch
    t = T(0.12); x = bp(rng.standard_normal(len(t)), 700, 2600) * np.exp(-t * 60) + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 50) * 0.6
    return x * v
def heartbeat(v=1.0, big=False):  # BA-DUM
    out = np.zeros(int(SR * 0.9))
    for k, (dt, a) in enumerate(((0.0, 1.0), (0.24, 0.75))):
        t = T(0.4); f0 = 55 if big else 62
        x = np.sin(2 * np.pi * (f0 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + lp(rng.standard_normal(len(t)), 180) * np.exp(-t * 30) * 0.4
        add(out, x * a, dt)
    out = np.tanh(out * (2.5 if big else 1.4))
    return out * v
def blip(f=1320, v=1.0):
    t = T(0.09); return np.sin(2 * np.pi * f * t) * np.exp(-t * 35) * v * 0.6
def powerup(d=1.4, v=1.0):
    t = T(d); f = 180 * np.exp(np.log(6) * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.2) * np.exp(-np.maximum(0, t - d + 0.25) * 12) * v * 0.4


def minuet(d):
    out = np.zeros(int(SR * d)); B = 60 / 132  # 3/4, D minor: Dm A7 Dm Gm / Dm A Dm
    prog = [[50, 53, 57], [45, 49, 52], [50, 53, 57], [43, 46, 50], [50, 53, 57], [45, 49, 52], [46, 50, 53], [45, 49, 52]]
    mel = [74, 76, 77, 76, 74, 73, 74, 69, 70, 72, 74, 72, 70, 69, 77, 76, 74, 73, 74, 77, 76, 74, 73, 69]
    for bar in range(int(d / (3 * B)) + 1):
        t0 = bar * 3 * B; ch = prog[bar % 8]
        add(out, harp(mtof(ch[0] - 12), 1.4, 0.9), t0)
        for b in (1, 2): add(out, harp(mtof(ch[1]), 0.6, 0.4), t0 + b * B); add(out, harp(mtof(ch[2]), 0.6, 0.35), t0 + b * B)
        for b in range(3): add(out, harp(mtof(mel[(bar * 3 + b) % 24]), 0.8, 0.6), t0 + b * B)
    return reverb(lp(out, 5200)) + crackle(d, 0.15)


def pulse(d):
    out = np.zeros(int(SR * d)); B = 60 / 108
    prog = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]]  # Dm Bb C A – same tonic, modern
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; ch = prog[bar % 4]
        add(out, pad_saw([mtof(n) for n in ch], 4 * B + 0.3, cutoff=1500, det=0.006, att=0.25), t0, 0.22)
        for s in range(16):
            n = ch[s % 3] + (12 if s % 4 == 2 else 0); tt = T(0.12)
            add(out, lp(saw(mtof(n + 12), tt), 3400) * np.exp(-tt * 18) * 0.17, t0 + s * B / 4)
        for b in (0, 2): add(out, heartbeat(0.5), t0 + b * B)      # the beat is a heartbeat
        for k in range(8): add(out, tick(0.25 if k % 2 else 0.15, k % 2 == 0), t0 + k * B / 2)
        add(out, sine(mtof(ch[0] - 24), 4 * B, v=0.3) * np.minimum(1, T(4 * B) / 0.05), t0)
    return reverb(out)


def main():
    out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
    mix = np.zeros(int(SR * DUR))
    add(mix, fade(rms_to(minuet(XA + 0.4), 0.085), 0.15, 0.35), 0.0)
    for k in range(int(XA)): add(mix, tick(0.3, k % 2 == 0), k + 0.5)
    for t in TAPS: add(mix, knock(0.55), t)
    add(mix, riser(0.5, 0.12), BOOM - 0.5); add(mix, heartbeat(1.0, big=True), BOOM); add(mix, impact(0.25), BOOM)
    for k in range(1, 4): add(mix, heartbeat(0.5 / k, big=True), BOOM + k * 0.85)
    add(mix, fade(rms_to(pulse(XE - XA + 0.4), 0.10), 0.05, 0.35), XA)
    add(mix, ratchet(0.6, 0.5), XA - 0.9); add(mix, riser(0.8, 0.2), XA - 0.8); add(mix, impact(0.4), XA)
    add(mix, powerup(1.4, 0.8), 25.2); add(mix, chime(1320, 0.25), 26.5)
    n = 15; a, b = SCAN
    for k in range(n): add(mix, blip(1320 if k < n - 1 else 1760, 0.5), a + k * (b - a) / n)
    add(mix, chime(1760, 0.3), b)
    end = np.zeros(int(SR * (DUR - XE)))
    add(end, rms_to(minuet(DUR - XE), 0.05), 0.0); add(end, rms_to(pulse(DUR - XE), 0.06), 0.0)
    add(mix, fade(end, 0.1, 0.8), XE)
    add(mix, riser(0.6, 0.15), XE - 0.6); add(mix, impact(0.3), XE)
    add(mix, tick(0.9, True), TICK_T); add(mix, tick(0.9, False), TOCK_T); add(mix, chime(880, 0.5), TOCK_T + 0.45)
    write(out_dir / "score_tt2.wav", loudnorm(mix, -16, out_dir / "tmp.wav"))
    (out_dir / "tmp.wav").unlink(missing_ok=True); (out_dir / "tmp.n.wav").unlink(missing_ok=True)
    print("ok", DUR)


if __name__ == "__main__":
    main()
