#!/usr/bin/env python3
"""TICK TOCK ep 1 (weather by hand vs GraphCast, ~33 s) – score + foley, all made in code.
usage: make_ticktock_ep1_audio.py <out-dir>
Timeline (video time = Kokoro time − 0.22): BEFORE 0–15.74 (rain, crackly 3/4 parlour waltz on a music box/piano, clock ticks)
→ watch-wind + whoosh → AFTER 15.74–26.9 (modern synth pulse, 112 BPM, ticks as hats) → END 26.9–end (both themes, ticks, chime)."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pad_saw, hat
from make_sheriff_ep4_audio import rms_to, fade, sine, saw, riser, impact, musicbox

DUR = 33.1
XA, XE = 15.74, 26.9
WRONG = 10.13
HOLES = [(9.93, 10.1)]
TICK_END = 31.36


def tick(v=1.0, hi=True):
    t = T(0.06); return bp(rng.standard_normal(len(t)), 4200 if hi else 2600, 10000) * np.exp(-t * 140) * v
def piano(f, d=1.4, v=1.0):
    t = T(d); x = sum(np.sin(2 * np.pi * f * h * t) * a * np.exp(-t * (2.5 + h)) for h, a in ((1, 1), (2, 0.4), (3, 0.2), (4, 0.1)))
    return x * np.minimum(1, t / 0.004) * v * 0.4
def rain(d, v=1.0):
    t = T(d); x = bp(rng.standard_normal(len(t)), 1500, 7000) * 0.5 + lp(rng.standard_normal(len(t)), 400) * 0.6
    drops = np.zeros(len(t)); idx = rng.integers(0, len(t), int(d * 40)); drops[idx] = rng.uniform(0.3, 1, len(idx))
    x += bp(np.convolve(drops, np.exp(-np.arange(200) / 30), "same"), 2000, 8000) * 0.8
    return x * v
def crackle(d, v=1.0):
    n = int(SR * d); x = np.zeros(n); idx = rng.integers(0, n, int(d * 25)); x[idx] = rng.uniform(-1, 1, len(idx))
    return hp(x, 2000) * v
def ratchet(d=0.5, v=1.0):
    out = np.zeros(int(SR * d)); k = 0.0
    while k < d - 0.05: add(out, tick(0.8, True), k); k += 0.035
    return out * v
def chime(f=880, v=1.0):
    t = T(2.5); return sum(np.sin(2 * np.pi * f * h * t) * a for h, a in ((1, 1), (2.76, 0.4), (5.4, 0.2))) * np.exp(-t * 1.6) * v * 0.4


def waltz(d):
    out = np.zeros(int(SR * d)); B = 60 / 96  # 3/4
    prog = [[50, 54, 57], [55, 59, 62], [57, 61, 64], [50, 54, 57]]  # D G A D
    mel = [74, 73, 71, 69, 71, 73, 74, 76, 78, 76, 74, 73]
    for bar in range(int(d / (3 * B)) + 1):
        t0 = bar * 3 * B; ch = prog[bar % 4]
        add(out, piano(mtof(ch[0] - 12), 1.6, 0.9), t0)
        for b in (1, 2): add(out, piano(mtof(ch[1]), 0.8, 0.45), t0 + b * B); add(out, piano(mtof(ch[2]), 0.8, 0.4), t0 + b * B)
        add(out, musicbox(mtof(mel[bar % 12]), 1.4, 0.5), t0)
    out = lp(out, 3200)
    return reverb(out) + crackle(d, 0.25)


def pulse(d):
    out = np.zeros(int(SR * d)); B = 60 / 112
    prog = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]  # D Bm G A – same key, modern
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; ch = prog[bar % 4]
        add(out, pad_saw([mtof(n) for n in ch], 4 * B + 0.3, cutoff=1600, det=0.006, att=0.2), t0, 0.22)
        for s in range(16):
            n = ch[s % 3] + (12 if s % 4 == 2 else 0); tt = T(0.12)
            add(out, lp(saw(mtof(n + 12), tt), 3600) * np.exp(-tt * 18) * 0.2, t0 + s * B / 4)
        for b in range(4): add(out, kick(0.45, 0.9), t0 + b * B)
        for k in range(8): add(out, tick(0.35 if k % 2 else 0.2, k % 2 == 0), t0 + k * B / 2)
        add(out, sine(mtof(ch[0] - 24), 4 * B, v=0.3) * np.minimum(1, T(4 * B) / 0.05), t0)
    return reverb(out)


def main():
    out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
    mix = np.zeros(int(SR * DUR))
    add(mix, fade(rms_to(rain(XA + 0.4), 0.05), 0.3, 0.4), 0.0)
    add(mix, fade(rms_to(waltz(XA + 0.4), 0.09), 0.2, 0.35), 0.0)
    for k in range(int(XA)): add(mix, tick(0.35, k % 2 == 0), k + 0.5)      # wall clock, one tick per second
    add(mix, fade(rms_to(pulse(XE - XA + 0.4), 0.10), 0.05, 0.35), XA)
    end = np.zeros(int(SR * (DUR - XE)))
    add(end, rms_to(waltz(DUR - XE), 0.05), 0.0); add(end, rms_to(pulse(DUR - XE), 0.06), 0.0)
    add(mix, fade(end, 0.1, 0.8), XE)
    add(mix, ratchet(0.6, 0.5), XA - 0.9); add(mix, riser(0.8, 0.2), XA - 0.8); add(mix, impact(0.4), XA)
    add(mix, riser(0.6, 0.15), XE - 0.6); add(mix, impact(0.3), XE)
    for a, b in HOLES:
        i0, i1 = int(a * SR), int(b * SR); r = int(0.03 * SR)
        g = np.ones(len(mix)); g[i0:i1] = 0.05; g[i0 - r:i0] = np.linspace(1, 0.05, r); g[i1:i1 + r] = np.linspace(0.05, 1, r); mix *= g
    add(mix, impact(0.35), WRONG)
    add(mix, tick(0.9, True), TICK_END); add(mix, tick(0.9, False), TICK_END + 0.55); add(mix, chime(880, 0.5), TICK_END + 1.0)
    write(out_dir / "score_tt1.wav", loudnorm(mix, -16, out_dir / "tmp.wav"))
    (out_dir / "tmp.wav").unlink(missing_ok=True); (out_dir / "tmp.n.wav").unlink(missing_ok=True)
    print("ok", DUR)


if __name__ == "__main__":
    main()
