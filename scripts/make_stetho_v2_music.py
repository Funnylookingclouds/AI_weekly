#!/usr/bin/env python3
"""Hard, metallic score kit for the stethoscope episode v2 (owner 2026-12-13: "cooler music, more metallic and hard").
BEFORE (1816) = baroque metal: harpsichord riff doubled by distorted drop-D guitars, gallop chugs, double kick, metal-ring snare.
AFTER (AI clinic) = industrial metal: distorted sub bass, gated saw stabs, anvil clangs, heartbeat kick, glitch ticks.
usage: make_stetho_v2_music.py <out.wav> [preview]   (preview = 10 s baroque metal → whoosh → 10 s industrial)"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, T, mtof, lp, hp, bp, reverb
from make_ticktock_ep2_audio import harp, heartbeat

def dist(x, g=9.0): return np.tanh(x * g) / np.tanh(g)
def guitar(midi, d, mute=False, v=1.0):
    """drop-D power chord (root + fifth + octave), 3 detuned saws per note, hard clip, cab filter."""
    t = T(d); x = np.zeros(len(t))
    for n in (midi, midi + 7, midi + 12):
        for det in (-0.08, 0.0, 0.07):
            f = mtof(n + det); x += 2 * ((t * f) % 1.0) - 1
    env = np.exp(-t * (28 if mute else 1.6)) * np.minimum(1, t / 0.003)
    y = dist(lp(x * env, 3800 if not mute else 1800) * 0.4, 10)
    return hp(lp(y, 5200), 90) * v * 0.5
def kick2(v=1.0):
    t = T(0.25); f = 50 + 120 * np.exp(-t * 40)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t * 200) * 0.4) * v
def snare(v=1.0):
    t = T(0.3); x = bp(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 18) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.8
    x += sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * 0.12 for f in (540, 815, 1230, 1990))  # metallic ring
    return dist(x, 2.0) * v * 0.8
def hat(v=1.0, open_=False):
    t = T(0.25 if open_ else 0.05); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (12 if open_ else 90)) * v * 0.4
def crash(v=1.0):
    t = T(2.0); x = hp(rng.standard_normal(len(t)), 4500) * np.exp(-t * 2.2)
    x += sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * 3) * 0.05 for f in rng.uniform(3000, 9000, 30))
    return x * v * 0.5
def anvil(f0=420, v=1.0):
    t = T(1.6); return sum(np.sin(2 * np.pi * f0 * h * t) * a * np.exp(-t * (3 + h)) for h, a in ((1, 1), (2.76, 0.6), (5.4, 0.4), (8.93, 0.25))) * np.minimum(1, t / 0.001) * v * 0.45
def braam(midi=26, d=1.6, v=1.0):
    t = T(d); x = sum(2 * ((t * mtof(midi + det)) % 1) - 1 for det in (-0.12, 0, 0.1)) + sum(2 * ((t * mtof(midi + 12 + det)) % 1) - 1 for det in (-0.1, 0.1)) * 0.6
    return dist((lp(x, 2300) * np.exp(-t * 2) + lp(x, 900) * (1 - np.exp(-t * 2))) * 0.5, 4) * np.exp(-t * 1.2) * np.minimum(1, t / 0.02) * v * 0.6
def whoosh(d=0.6, v=1.0):
    t = T(d); return bp(rng.standard_normal(len(t)), 400, 5000) * np.sin(np.pi * t / d) ** 2 * v
def riser(d=1.0, v=1.0):
    t = T(d); f = 200 * 2 ** (3 * t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + hp(rng.standard_normal(len(t)), 3000) * 0.5) * (t / d) ** 2 * v * 0.6


def baroque_metal(d, bpm=152):
    out = np.zeros(int(SR * d)); B = 60 / bpm
    prog = [38, 38, 34, 33]   # D D Bb A (drop-D power chords)
    riff = [74, 73, 74, 76, 77, 76, 74, 72, 70, 72, 74, 70, 69, 70, 72, 73]  # harpsichord D-minor run (16ths)
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; r = prog[bar % 4]
        for b in range(4):  # gallop: 8th + two 16ths, root on beat 1 rings
            tb = t0 + b * B
            if b == 0: add(out, guitar(r, B * 0.95, False, 0.9), tb)
            else:
                add(out, guitar(r, B * 0.45, True, 0.8), tb); add(out, guitar(r, B * 0.22, True, 0.7), tb + B / 2); add(out, guitar(r, B * 0.22, True, 0.7), tb + 3 * B / 4)
            add(out, kick2(0.9), tb); add(out, kick2(0.7), tb + B / 2)
            add(out, kick2(0.55), tb + B / 4); add(out, kick2(0.55), tb + 3 * B / 4)
            if b % 2: add(out, snare(1.0), tb)
            add(out, hat(0.6), tb + B / 2)
        if bar % 2 == 0: add(out, crash(0.7), t0)
        for s in range(16): add(out, harp(mtof(riff[(s + bar * 4) % 16]), 0.4, 0.9), t0 + s * B / 4)
    return reverb(out * 0.8)


def industrial(d, bpm=124):
    out = np.zeros(int(SR * d)); B = 60 / bpm
    prog = [26, 26, 29, 24]  # D D F C
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; r = prog[bar % 4]
        for s in range(16):
            ts = t0 + s * B / 4
            if s in (0, 3, 6, 8, 10, 11, 14): add(out, guitar(r + 12, B * 0.24, True, 0.75), ts)
            if s % 4 == 2: add(out, hat(0.5), ts)
            if s in (5, 13) and bar % 2: add(out, anvil(380 + 40 * (s == 13), 0.35), ts)
        for b in range(4):
            add(out, heartbeat(0.9, True) if b in (0, 2) else kick2(0.6), t0 + b * B)
            if b in (1, 3): add(out, snare(0.9), t0 + b * B)
        tt = T(4 * B); sub = np.sin(2 * np.pi * mtof(r) * tt); add(out, dist(sub * 0.6, 3) * 0.35 * np.minimum(1, tt / 0.02), t0)
        if bar % 4 == 0: add(out, crash(0.6), t0); add(out, anvil(520, 0.6), t0)
    return reverb(out * 0.8)


def main():
    path = Path(sys.argv[1]); preview = len(sys.argv) > 2
    if preview:
        mix = np.zeros(int(SR * 21.5))
        add(mix, braam(26, 1.6, 1.0), 0.0); add(mix, anvil(420, 0.8), 0.0)
        add(mix, baroque_metal(10.0), 0.0)
        add(mix, riser(1.2, 0.8), 8.9); add(mix, whoosh(0.7, 0.9), 9.8)
        add(mix, braam(26, 1.8, 1.1), 10.3); add(mix, anvil(520, 0.9), 10.3)
        add(mix, industrial(11.0), 10.3)
        mix = mix / (np.abs(mix).max() + 1e-9) * 0.95
        write(path, mix); print("preview ok")


if __name__ == "__main__":
    main()
