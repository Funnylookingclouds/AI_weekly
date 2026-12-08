#!/usr/bin/env python3
"""Sticky & Pucky part 2 audio, synthesised in code (no third-party audio).
usage: make_sticky2_audio.py <meta.json> <words.json> <out-dir> [pre_seconds]
Beds: warp arps between chapters, baroque harpsichord + recorder (painting), victorian waltz (Montreal 1875),
sneaky bassoon/pizzicato (workshop), rink organ swing (1949), night-pond reprise (home), fanfare (end card).
New SFX: scribble, bonk, cheer, slice, freezer, engine, goal."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from make_era_music import (SR, rng, add, env_ad, reverb, saw, write, loudnorm, mtof, lp, hp, bp, T, piano, vibes,
                            bass_pluck, kick, noise_hit, snare, hat, brush, pad_saw, pluck)
from make_sticky_audio import m_cold, m_warp, flute, pizz, wood, tom

def harpsi(f, d=0.5, v=1.0):
    t = T(d); x = sum(np.sign(np.sin(2 * np.pi * f * h * t)) * 0.15 / h + np.sin(2 * np.pi * f * h * t) / h ** 1.2 for h in (1, 2, 3, 4, 6))
    return lp(x, 6000) * env_ad(t, 0.001, 6) * v * 0.5
def organ(f, d, v=1.0):
    t = T(d); vib = 1 + 0.004 * np.sin(2 * np.pi * 6.5 * t)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    x = np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph) + 0.15 * np.sin(6 * ph) + 0.3 * np.sin(0.5 * ph)
    e = np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.04).clip(0); return x * e * v * 0.25
def brass(f, d, v=1.0):
    t = T(d); x = lp(saw(f, t, 0.004), 1400 + 1200 * np.exp(-t * 6)[0]) if False else lp(saw(f, t, 0.004), 1800)
    e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06).clip(0); return x * e * v
def bassoon(f, d, v=1.0):
    t = T(d); x = lp(saw(f, t), 900) + 0.3 * np.sin(2 * np.pi * f * t)
    e = np.minimum(1, t / 0.02) * np.exp(-t * 3) * np.minimum(1, (d - t) / 0.03).clip(0); return x * e * v

def m_paint(d):  # baroque dance 3/4, 104 bpm, G major: harpsichord arps + recorder tune
    out = np.zeros(int(SR * d)); b = 60 / 104
    prog = [(55, [67, 71, 74]), (50, [66, 69, 74]), (52, [67, 71, 76]), (50, [66, 69, 72]), (48, [64, 67, 72]), (50, [66, 69, 74]), (55, [67, 71, 74]), (50, [66, 69, 74])]
    tune = [79, 78, 76, 74, None, 76, 78, 79, 81, 79, 78, 76, 74, 76, 74, 71, None, 74, 72, 71, 69, 71, 74, 79]
    t, bar = 0, 0
    while t < d:
        root, ch = prog[bar % 8]
        add(out, harpsi(mtof(root - 12), 1.2, 0.9), t)
        for k in range(6): add(out, harpsi(mtof(ch[k % 3] + (12 if k >= 3 else 0)), 0.4, 0.45), t + k * b / 2)
        for k in range(3):
            n = tune[(bar * 3 + k) % len(tune)]
            if n and bar >= 2: add(out, flute(mtof(n), b * 0.9, 0.2), t + k * b)
        t += 3 * b; bar += 1
    return reverb(out, ((0.05, .3), (0.09, .2), (0.17, .12)))
def m_waltz(d):  # victorian waltz 3/4, 150 bpm: oom-pah-pah + brass melody + glock
    out = np.zeros(int(SR * d)); b = 60 / 150
    prog = [(48, [64, 67, 72]), (43, [62, 65, 71]), (43, [62, 65, 71]), (48, [64, 67, 72]), (41, [65, 69, 72]), (48, [64, 67, 72]), (43, [62, 67, 71]), (48, [64, 67, 72])]
    mel = [76, 79, 77, 76, 74, 74, 74, 77, 76, 74, 72, 72, 77, 81, 79, 77, 76, 76, 74, 76, 74, 72, 72, None]
    t, bar = 0, 0
    while t < d:
        root, ch = prog[bar % 8]
        add(out, brass(mtof(root - 12), b * 0.8, 0.5), t)
        for k in (1, 2):
            for n in ch: add(out, brass(mtof(n - 12), b * 0.4, 0.14), t + k * b)
        for k in range(3):
            n = mel[(bar * 3 + k) % len(mel)]
            if n and bar >= 1: add(out, brass(mtof(n), b * 0.95, 0.22), t + k * b); add(out, vibes(mtof(n + 12), 0.5, 0.06), t + k * b)
        add(out, kick(0.2, 0.25), t); add(out, brush(0.15, 0.08), t + b); add(out, brush(0.15, 0.08), t + 2 * b)
        t += 3 * b; bar += 1
    return reverb(out, ((0.06, .35), (0.11, .25), (0.21, .15), (0.33, .08)))
def m_shop(d):  # sneaky workshop 116 bpm, A minor: staccato bassoon + pizz + woodblock tick-tock
    out = np.zeros(int(SR * d)); b = 60 / 116
    line = [45, None, 52, None, 48, 47, 45, None, 45, None, 52, 53, 52, 50, 48, 47]
    hi = [None, 76, None, 72, None, 74, None, 71, None, 76, None, 77, 76, None, 72, None]
    t, i = 0, 0
    while t < d:
        n = line[i % 16]
        if n: add(out, bassoon(mtof(n), b * 0.45, 0.7), t)
        if hi[i % 16] and i >= 16: add(out, pizz(mtof(hi[i % 16]), 0.4), t)
        add(out, wood(0.25 if i % 2 == 0 else 0.15), t)
        t += b / 2; i += 1
    return reverb(out, ((0.05, .25), (0.1, .15)))
def m_organ(d):  # rink organ swing 132 bpm, F major
    out = np.zeros(int(SR * d)); b = 60 / 132
    prog = [(41, [65, 69, 72]), (38, [62, 65, 69]), (43, [65, 70, 74]), (36, [64, 67, 70])]
    mel = [72, 74, 76, 77, 79, None, 77, 76, 74, 76, 77, None, 74, 72, 70, None]
    t, bar = 0, 0
    while t < d:
        root, ch = prog[bar % 4]
        for k in range(4):
            add(out, bass_pluck(mtof(root + [0, 7, 12, 7][k] - 12), b * 0.9, 0.6), t + k * b)
            if k % 2 == 1:
                for n in ch: add(out, organ(mtof(n), b * 0.5, 0.35), t + k * b + b * 0.0)
            add(out, hat(0.18), t + k * b + b * 0.66); add(out, brush(0.2, 0.12), t + k * b)
        for k in range(4):
            n = mel[(bar * 4 + k) % 16]
            if n and bar >= 1: add(out, organ(mtof(n), b * (0.62 if k % 2 == 0 else 0.3), 0.55), t + k * b + (b * 0.66 if k % 2 else 0) * 0)
        t += 4 * b; bar += 1
    return reverb(out, ((0.04, .3), (0.08, .2), (0.14, .12)))
def m_end(d):  # triumphant fanfare + pond theme, D major
    out = np.zeros(int(SR * d)); b = 60 / 120
    fan = [(62, .5), (66, .5), (69, .5), (74, 1.5), (71, .5), (74, 2)]
    t = 0.1
    for n, l in fan: add(out, brass(mtof(n), l * b * 0.95, 0.45), t); add(out, brass(mtof(n - 12), l * b * 0.95, 0.3), t); t += l * b
    for k, m in enumerate([62, 66, 69, 74, 78]): add(out, vibes(mtof(m + 12), 2.5, 0.25), t + k * 0.08)
    add(out, pad_saw([mtof(n) for n in (50, 57, 62, 66)], d - 0.2, 1500, 0.006, 0.8), 0.1, 0.3)
    for k in range(int(d / b)): add(out, kick(0.3, 0.5 if k % 2 == 0 else 0.25), k * b); add(out, brush(0.2, 0.15), k * b + b / 2)
    return reverb(out, ((0.06, .35), (0.12, .25), (0.25, .15), (0.4, .08)))

def sfx():
    S = {}
    S["scribble"] = np.zeros(int(SR * 1.0))
    for k in range(9): add(S["scribble"], noise_hit(0.09, 2500, 9000, 25, 0.5 + 0.3 * rng.random()), k * 0.1 + rng.random() * 0.03)
    t = T(0.45); S["bonk"] = np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 4) + 180) / SR) * np.exp(-t * 9) + noise_hit(0.45, 300, 3000, 30, 0.4)
    t = T(2.4); cr = np.zeros(len(t))
    for k in range(40): add(cr, bp(rng.standard_normal(int(SR * 0.3)), 400 + rng.random() * 600, 2500) * np.hanning(int(SR * 0.3)) * 0.4, rng.random() * 2.0)
    S["cheer"] = (bp(rng.standard_normal(len(t)), 300, 4000) * 0.35 + cr) * np.sin(np.pi * t / t[-1]) ** 0.7
    t = T(0.5); S["slice"] = bp(rng.standard_normal(len(t)), 3000, 11000) * np.exp(-t * 7) * (t / t[-1] < 0.6) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 12) * 0.3
    t = T(2.0); S["freezer"] = (np.sin(2 * np.pi * 60 * t) * 0.3 + np.sin(2 * np.pi * 120 * t) * 0.15 + bp(rng.standard_normal(len(t)), 2000, 8000) * 0.4 * np.exp(-t * 2)) * np.minimum(1, t / 0.05) * np.minimum(1, (2 - t) / 0.3)
    t = T(3.5); S["engine"] = (lp(saw(48 + 4 * np.sin(2 * np.pi * 3 * t), t), 500) * 0.6 + bp(rng.standard_normal(len(t)), 100, 900) * 0.3) * np.minimum(1, t / 0.4) * np.minimum(1, (3.5 - t) / 0.8)
    S["goal"] = np.zeros(int(SR * 2.6)); tt = T(2.4)
    add(S["goal"], (np.sin(2 * np.pi * 1318 * tt) + 0.5 * np.sin(2 * np.pi * 2637 * tt)) * np.exp(-tt * 2.2) * 0.6, 0)
    add(S["goal"], lp(saw(233, tt[: int(SR * 1.6)], 0.01), 1200) * np.minimum(1, tt[: int(SR * 1.6)] / 0.05) * np.minimum(1, (1.6 - tt[: int(SR * 1.6)]) / 0.3) * 0.7, 0.15)
    return S

def main():
    meta = json.load(open(sys.argv[1])); words = json.load(open(sys.argv[2])); out = Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
    P = float(sys.argv[4]) if len(sys.argv) > 4 else 14 / 30
    seg = {s["id"]: s for s in meta["segments"]}
    w = lambda sg, pre: next(x["start"] for x in words if x["segment"] == sg and x["word"].lower().startswith(pre)) + P
    s0 = lambda sg: seg[sg]["start"] + P; s1 = lambda sg: seg[sg]["end"] + P
    win = [("warp", 0, w("wrong_01", "painting")), ("paint", w("wrong_01", "painting") - 0.3, s1("wrong_08") + 0.5),
           ("warp", s1("wrong_08") + 0.3, s0("mtl_01") + 0.2), ("waltz", s0("mtl_01"), s1("mtl_09") + 0.6),
           ("warp", s1("mtl_09") + 0.4, w("rub_01", "later") + 0.4), ("shop", w("rub_01", "later") + 0.2, s1("rub_08") + 0.6),
           ("warp", s1("rub_08") + 0.4, w("mach_01", "california")), ("organ", w("mach_01", "california") - 0.2, s1("mach_06") + 0.7),
           ("warp", s1("mach_06") + 0.5, s0("home_01") - 0.2), ("cold", s0("home_01") - 0.3, s1("home_04") + 1.3), ("end", s1("home_04") + 1.2, s1("home_04") + 1.2 + 6.4)]
    PARTS = {"warp": (m_warp, -25), "paint": (m_paint, -27), "waltz": (m_waltz, -27), "shop": (m_shop, -27), "organ": (m_organ, -27), "cold": (m_cold, -28), "end": (m_end, -22)}
    total = win[-1][2] + 0.5; bed = np.zeros(int(SR * total)); xf = 0.35
    for i, (k, a, b) in enumerate(win):
        fn, lufs = PARTS[k]; x = loudnorm(fn(b - a + xf), lufs, out / f"_{k}{i}.wav"); f = int(SR * xf)
        if i: x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f); add(bed, x, a); print(k, round(a, 2), round(b, 2))
    write(out / "music.wav", bed / max(1, np.abs(bed).max() / 0.95))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    print("ok")
if __name__ == "__main__": main()
