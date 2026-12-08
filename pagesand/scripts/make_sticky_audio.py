#!/usr/bin/env python3
"""Sticky & Pucky audio, synthesised in code (no third-party audio).
usage: make_sticky_audio.py <meta.json> <out-dir>
Music bed by chapter: cold (night pond, pizzicato + glockenspiel), warp (rising arps), bone/snack (stone-age drums + flute).
SFX: crack, windup, portal, skate, chomp, boing, thud, pop, sting."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from make_era_music import (SR, rng, add, env_ad, reverb, saw, write, loudnorm, mtof, lp, hp, bp, T, piano, vibes,
                            bass_pluck, kick, noise_hit, snare, hat, brush, pad_saw)

def tom(f, v=1.0, d=0.45):
    t = T(d); fr = f * (1 + 0.6 * np.exp(-t * 25)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 7) * v
def wood(v=1.0): t = T(0.08); return np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 70) * v + noise_hit(0.08, 1500, 5000, 90, 0.3 * v)
def flute(f, d, v=1.0):
    t = T(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.3)
    x = np.sin(2 * np.pi * f * np.cumsum(vib) / SR) + 0.12 * np.sin(4 * np.pi * f * t) + bp(rng.standard_normal(len(t)), f, f * 3) * 0.08
    e = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08).clip(0); return x * e * v
def pizz(f, v=1.0): t = T(0.35); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env_ad(t, 0.002, 11) * v

def m_cold(d):  # sneaky night: pizzicato walk + glockenspiel, 112 bpm, D minor
    out = np.zeros(int(SR * d)); b = 60 / 112
    bass = [50, 53, 57, 53, 50, 57, 55, 53, 48, 52, 55, 52, 49, 52, 57, 52]
    mel = [74, None, 77, 76, 74, None, 69, None, 72, None, 76, 74, 73, None, 69, 70]
    t, i = 0, 0
    while t < d:
        add(out, pizz(mtof(bass[i % 16] - 12), 0.8), t); add(out, pizz(mtof(bass[i % 16]), 0.35), t + b / 2)
        if i % 2 == 0 and mel[(i // 2) % 16] is not None: add(out, vibes(mtof(mel[(i // 2) % 16] + 12), 0.9, 0.22), t)
        add(out, brush(0.18, 0.12), t + b / 2)
        t += b; i += 1
    add(out, pad_saw([mtof(n) for n in (50, 57, 62, 65)], d, 900, 0.004, 1.5), 0, 0.12)
    return reverb(out, ((0.07, .35), (0.13, .25), (0.23, .18), (0.37, .1)))
def m_warp(d):  # rising arps 150 bpm
    out = np.zeros(int(SR * d)); s = 60 / 150 / 4; k = 0; t = 0
    while t < d:
        root = 50 + int(t / d * 12); n = root + [0, 7, 12, 16, 19, 24][k % 6]
        tt = T(s * 0.9); add(out, lp(saw(mtof(n), tt, 0.005), 3500) * env_ad(tt, 0.002, 14), t, 0.5)
        if k % 4 == 0: add(out, kick(0.25, 0.7), t)
        t += s; k += 1
    add(out, pad_saw([mtof(n) for n in (50, 57, 62)], d, 2500, 0.01, d * 0.8), 0, 0.3)
    return reverb(out)
def m_stone(d):  # tribal toms + wood clicks + pentatonic flute, 96 bpm, playful
    out = np.zeros(int(SR * d)); b = 60 / 96
    melody = [(69, 1), (72, .5), (74, .5), (76, 1), (74, 1), (72, .5), (69, .5), (67, 1), (69, 2),
              (76, 1), (79, .5), (76, .5), (74, 1), (72, 1), (74, .5), (72, .5), (69, 1), (69, 2)]
    t, i = 0, 0
    while t < d:
        for k in range(8):
            tb = t + k * b / 2
            if k in (0, 3, 4): add(out, tom(70, 0.9), tb)
            if k in (2, 6): add(out, tom(110, 0.55), tb)
            if k % 2 == 1: add(out, wood(0.35), tb)
        add(out, bass_pluck(mtof(45), 1.5, 0.45), t); add(out, bass_pluck(mtof(52), 1.0, 0.3), t + 2 * b)
        t += 4 * b; i += 1
    t = 4 * b; j = 0
    while t < d - 1:
        n, l = melody[j % len(melody)]
        if (j // len(melody)) % 2 == 0 or j % 3: add(out, flute(mtof(n), l * b * 0.95, 0.22), t)
        t += l * b; j += 1
    return reverb(out, ((0.05, .25), (0.11, .18), (0.19, .1)))

def sfx():
    S = {}
    t = T(0.9); S["crack"] = noise_hit(0.9, 1500, 12000, 30, 1.0) + np.sin(2 * np.pi * (60 + 140 * np.exp(-t * 25)) * t) * np.exp(-t * 6) * 0.9 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 40) * 0.4
    t = T(0.7); S["windup"] = bp(rng.standard_normal(len(t)), 200, 1500) * (t / t[-1]) ** 2 * 0.7
    t = T(2.2); S["portal"] = (bp(rng.standard_normal(len(t)), 500, 7000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
                              + sum(np.sin(2 * np.pi * mtof(m) * t * (1 + 0.4 * t)) for m in (72, 79, 84, 91)) / 4 * np.sin(np.pi * t / t[-1]) * 0.4)
    t = T(1.4); S["skate"] = hp(rng.standard_normal(len(t)), 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.4 * t) ** 2) * np.sin(np.pi * t / t[-1]) * 0.5
    S["chomp"] = np.zeros(int(SR * 0.45)); tt = T(0.1)
    for k in (0, 0.18): add(S["chomp"], np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 40) + noise_hit(0.1, 400, 4000, 50, 0.7), k)
    t = T(0.6); S["boing"] = np.sin(2 * np.pi * np.cumsum(180 + 260 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)) / SR) * np.exp(-t * 4) * 0.8
    t = T(0.5); S["thud"] = np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 20)) * t) * np.exp(-t * 9) + noise_hit(0.5, 200, 2500, 25, 0.5)
    t = T(0.25); S["pop"] = np.sin(2 * np.pi * (400 + 900 * np.exp(-t * 30)) * t) * np.exp(-t * 20) * 0.8
    S["sting"] = np.zeros(int(SR * 2.5))
    for k, m in enumerate([62, 66, 69, 74]): add(S["sting"], piano(mtof(m), 2.2, 0.6), k * 0.07)
    add(S["sting"], kick(0.5, 1.0), 0.28); add(S["sting"], noise_hit(1.5, 3000, 12000, 3, 0.3), 0.28)
    t = T(0.5); S["whoosh"] = bp(rng.standard_normal(len(t)), 300, 3000) * np.sin(np.pi * t / t[-1]) ** 3 * 0.8
    S["sparkle"] = np.zeros(int(SR * 1.4))
    for k in range(14): add(S["sparkle"], vibes(mtof(96 + [0, 4, 7, 12, 16][k % 5] - (k % 3) * 2), 0.5, 0.5), k * 0.06)
    return S

PARTS = {"cold": (m_cold, -27), "warp": (m_warp, -25), "bone": (m_stone, -27)}
def main():
    meta = json.load(open(sys.argv[1])); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    total = meta["total"] + 6.0; ch = {c["id"]: c for c in meta["chapters"]}
    win = [("cold", 0, ch["cold"]["end"] + 0.2), ("warp", ch["warp"]["start"] - 1.3, ch["bone"]["start"] - 0.2), ("bone", ch["bone"]["start"] - 0.4, ch["snack"]["end"] + 0.4)]
    bed = np.zeros(int(SR * total)); xf = 0.4
    for i, (k, a, b) in enumerate(win):
        fn, lufs = PARTS[k]; x = loudnorm(fn(b - a + xf), lufs, out / f"_{k}.wav"); f = int(SR * xf)
        if i: x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f); add(bed, x, a); print(k, round(a, 2), round(b, 2))
    write(out / "music.wav", bed / max(1, np.abs(bed).max() / 0.95))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    print("ok")
if __name__ == "__main__": main()
