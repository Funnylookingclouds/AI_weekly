#!/usr/bin/env python3
"""Sheriff Byte ep 5 ("three times AI made history", ~47 s) – one score that changes era with each case. All made in code.
usage: make_sheriff_ep5_audio.py <out-dir>
Timeline (s, video time = Kokoro time − 0.22):
  western 0–4.47 · 1997 chess hall 4.47–16.39 (tense 90s synth, 100 BPM, ticking chess clock)
  protein lab 16.39–28.59 (bright electronic discovery arps, 124 BPM) · Herculaneum 28.59–41.53 (lyre, frame drum, drone, Vesuvius rumble)
  western 41.53–end. Risers + impacts at every world change, a scan riser + silence hole before "purple"."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pad_saw, hat
from make_sheriff_audio import bed as western_bed
from make_sheriff_ep4_audio import rms_to, fade, sine, saw, framedrum, riser, impact, horn

DUR = 47.0
X1, X2, X3, X4 = 4.47, 16.39, 28.59, 41.53
HALF = 15.06            # "three and a half to two and a half" lands
PURPLE = 38.21          # the first word
HOLES = [(37.82, 38.18)]


def square(f, t, pw=0.5):
    return np.where(((f * t) % 1) < pw, 1.0, -1.0)
def tick(v=1.0, hi=True):
    t = T(0.05); return bp(rng.standard_normal(len(t)), 3500 if hi else 2200, 9000) * np.exp(-t * 160) * v
def pluck(f, d=1.4, v=1.0, bright=0.5):
    """Karplus-Strong string (lyre)."""
    n = int(SR * d); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * 0.8; out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = (buf[i % p] * bright + buf[(i + 1) % p] * (1 - bright)) * 0.996
    return out * v
def fmbass(f, d, v=1.0):
    t = T(d); return np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t * 6) * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 3) * v
def rumble(d, v=1.0):
    t = T(d); return lp(rng.standard_normal(len(t)), 120) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * v * 3


def chess(d):
    out = np.zeros(int(SR * d)); B = 0.6
    prog = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]  # Am F Dm E – tense 90s minor
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; ch = prog[bar % 4]
        add(out, pad_saw([mtof(n) for n in ch], 4 * B + 0.3, cutoff=1300, det=0.006, att=0.4), t0, 0.2)
        for s in range(8):  # FM bass eighths
            add(out, fmbass(mtof(ch[0] - 24), 0.28, 0.5 if s % 2 == 0 else 0.3), t0 + s * B / 2)
        for k in range(4):  # chess clock: tick-tock on every beat
            add(out, tick(0.5, k % 2 == 0), t0 + k * B)
        add(out, kick(0.4, 0.8), t0); add(out, kick(0.3, 0.6), t0 + 2.5 * B)
        if bar % 2 == 1:  # square lead stabs
            for k, n in enumerate([ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[2] + 12 - 1]):
                tt = T(0.22); add(out, lp(square(mtof(n), tt, 0.3), 2600) * np.exp(-tt * 9) * 0.15, t0 + (k * 0.75) * B)
    return reverb(out) * 1.0


def lab(d):
    out = np.zeros(int(SR * d)); B = 60 / 124
    prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]]  # Cmaj7 Am7 Fmaj7 G – bright, wonder
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; ch = prog[bar % 4]
        add(out, pad_saw([mtof(n) for n in ch], 4 * B + 0.4, cutoff=1800, det=0.007, att=0.2), t0, 0.22)
        for s in range(16):  # sparkly 16th arp
            n = ch[(s * 3) % 4] + (24 if s % 8 == 7 else 12); tt = T(0.16)
            add(out, (np.sin(2 * np.pi * mtof(n) * tt) + 0.3 * np.sin(2 * np.pi * mtof(n) * 3 * tt)) * np.exp(-tt * 16) * 0.18, t0 + s * B / 4)
        for b in range(4): add(out, kick(0.45, 0.9), t0 + b * B)
        for k in range(8): add(out, hat(0.22 if k % 2 else 0.1), t0 + k * B / 2)
        add(out, sine(mtof(ch[0] - 24), 4 * B, v=0.28) * np.minimum(1, T(4 * B) / 0.05), t0)
    for k in range(18):  # discovery chimes
        add(out, sine(mtof(rng.choice([84, 88, 91, 95, 96])), 0.6, dec=6, v=0.1), rng.uniform(0, d - 0.6))
    return reverb(out) * 1.0


def ancient(d):
    out = np.zeros(int(SR * d)); B = 60 / 80
    add(out, rumble(3.0, 0.6) * np.clip((3.0 - T(3.0)) / 2.0, 0, 1), 0.0)   # Vesuvius on arrival
    add(out, impact(0.6), 0.05)
    drone = (lp(saw(mtof(40), T(d)), 300) + 0.5 * lp(saw(mtof(47), T(d)), 380)) * 0.22
    add(out, drone * np.minimum(1, T(d) / 1.5), 0.0)
    mode = [52, 53, 55, 57, 59, 60, 62, 64]  # E phrygian – old-world colour
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B
        for b, low, v in ((0, True, 1.0), (1.5, False, 0.5), (2, True, 0.7), (3.5, False, 0.4)):
            add(out, framedrum(v * 0.8, low), t0 + b * B)
        for k in range(8):  # lyre figure
            n = mode[[0, 2, 4, 7, 5, 4, 2, 1][k]] + (12 if bar % 2 else 0)
            add(out, pluck(mtof(n), 1.2, 0.35 if k % 2 == 0 else 0.25), t0 + k * B / 2)
    return reverb(out) * 1.0


def main():
    out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
    mix = np.zeros(int(SR * DUR))
    wb = western_bed(16.0)
    secs = [
        (0.0, X1, rms_to(wb[: int(SR * (X1 + 0.3))], 0.12), 0.01),
        (X1, X2, rms_to(chess(X2 - X1 + 0.4), 0.10), 0.1),
        (X2, X3, rms_to(lab(X3 - X2 + 0.4), 0.10), 0.1),
        (X3, X4, rms_to(ancient(X4 - X3 + 0.4), 0.11), 0.05),
        (X4, DUR, rms_to(wb[: int(SR * (DUR - X4))], 0.12), 0.1),
    ]
    for a, b, x, att in secs:
        x = fade(x[: int(SR * (b - a + 0.35))], att, 0.35 if b < DUR else 0.8); add(mix, x, a)
    for k in (X1, X2, X3, X4):
        add(mix, riser(0.7, 0.18), k - 0.7); add(mix, impact(0.35), k)
    add(mix, impact(0.3), HALF)                                     # final score lands
    add(mix, riser(2.2, 0.16), PURPLE - 2.4)                         # scan build-up before the first word
    for a, b in HOLES:
        i0, i1 = int(a * SR), int(b * SR); r = int(0.04 * SR)
        g = np.ones(len(mix)); g[i0:i1] = 0.04; g[i0 - r:i0] = np.linspace(1, 0.04, r); g[i1:i1 + r] = np.linspace(0.04, 1, r); mix *= g
    add(mix, impact(0.45), PURPLE)
    for k in range(6): add(mix, sine(mtof([88, 91, 95, 100, 103, 107][k]), 0.9, dec=4, v=0.08), PURPLE + 0.05 + k * 0.07)  # shimmer
    write(out_dir / "score_ep5.wav", loudnorm(mix, -16, out_dir / "tmp.wav"))
    (out_dir / "tmp.wav").unlink(missing_ok=True); (out_dir / "tmp.n.wav").unlink(missing_ok=True)
    print("ok", DUR)


if __name__ == "__main__":
    main()
