#!/usr/bin/env python3
"""Era soundtrack for style-shift episodes, synthesised in code (no third-party audio).

usage: make_era_music.py <meta.json> <out-dir>
  Reads the chapter windows from the TTS meta (ids cold/ink/silent/fifties/eighties/today/end) and writes
  music.wav: one bed where every era has its own genre, each part loudness-matched, 0.5 s crossfades.
  Plus SFX: whoosh, burn (film burn), projector (loop), crt_on, vhs_glitch, impact, sweep, stamp, tick, riser, ding.
"""
import json, os, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, lfilter

SR = 48000
rng = np.random.default_rng(250)

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc, o=2): b, a = butter(o, fc / (SR / 2), "low"); return lfilter(b, a, x)
def hp(x, fc, o=2): b, a = butter(o, fc / (SR / 2), "high"); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], "band"); return lfilter(b, a, x)
def T(d): return np.arange(int(SR * d)) / SR
def add(out, x, t, g=1.0):
    s = int(t * SR)
    if s >= len(out): return
    e = min(len(out), s + len(x)); out[s:e] += x[:e - s] * g
def env_ad(t, a=0.005, d=3.0): return (1 - np.exp(-t / a)) * np.exp(-t * d)
def reverb(x, taps=((0.029, .3), (0.041, .25), (0.067, .2), (0.089, .15), (0.131, .1), (0.173, .07))):
    y = x.copy()
    for d, g in taps:
        k = int(d * SR); y[k:] += x[:-k] * g
    return y
def saw(f, t, det=0.0):
    return sum(2 * (((f * (1 + d)) * t) % 1) - 1 for d in (-det, 0, det)) / 3 if det else 2 * ((f * t) % 1) - 1
def write(path, x):
    x = np.clip(x, -1, 1); st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
def loudnorm(x, lufs, tmp):
    write(tmp, x / (np.abs(x).max() + 1e-9) * 0.8)
    o = tmp.with_suffix(".n.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af", f"loudnorm=I={lufs}:TP=-3:LRA=11", "-ar", str(SR), str(o)], check=True)
    with wave.open(str(o)) as w: y = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2)[:, 0] / 32767
    tmp.unlink(); o.unlink(); return y.astype(np.float64)

# ---------------------------------------------------------------- instruments
def pluck(f, d=1.6, bright=1.0):  # guzheng-ish: KS string
    n = int(SR * d); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * bright; y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    t = T(d); return y * (1 - np.exp(-t / 0.002)) + 0.15 * np.sin(2 * np.pi * f * t) * np.exp(-t * 2)
def piano(f, d=0.6, v=1.0, detune=0.0):
    t = T(d); x = sum(np.sin(2 * np.pi * f * (1 + detune * (h % 2)) * h * t) / h ** 1.5 for h in range(1, 8))
    return x * env_ad(t, 0.002, 3.5) * v
def vibes(f, d=1.2, v=1.0):
    t = T(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 8)
    return x * env_ad(t, 0.003, 2.2) * (1 + 0.35 * np.sin(2 * np.pi * 5.5 * t)) * v
def bass_pluck(f, d=0.4, v=1.0):
    t = T(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)
    return x * env_ad(t, 0.004, 5) * v
def kick(d=0.35, v=1.0):
    t = T(d); f = 50 + 120 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * v
def noise_hit(d, lo, hi, dec, v=1.0):
    t = T(d); return bp(rng.standard_normal(len(t)), lo, hi) * np.exp(-t * dec) * v
def snare(v=1.0): t = T(0.25); return (noise_hit(0.25, 1500, 8000, 18) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)) * v
def hat(v=1.0, d=0.06): return noise_hit(d, 7000, 15000, 60, v)
def brush(d=0.3, v=1.0): t = T(d); return bp(rng.standard_normal(len(t)), 2000, 9000) * np.sin(np.pi * t / d) ** 2 * v
def pad_saw(freqs, d, cutoff=1800, det=0.006, att=0.6):
    t = T(d); x = sum(saw(f, t, det) for f in freqs) / len(freqs)
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.4).clip(0)
    return lp(x, cutoff) * e

# ---------------------------------------------------------------- eras
def era_cold(d):  # ticking clock + rising drone, impacts on the beat → fast montage
    out = np.zeros(int(SR * d)); bpm = 120; b = 60 / bpm; t = 0
    while t < d:
        add(out, hat(0.5, 0.03), t); add(out, kick(0.3, 0.9), t) if int(t / b) % 2 == 0 else None; t += b / 2
    tt = T(d); raw = saw(mtof(33), tt, 0.01) + saw(mtof(40), tt, 0.01); k = (tt / d) ** 2
    drone = (lp(raw, 300) * (1 - k) + lp(raw, 2800) * k) * (0.3 + 0.7 * tt / d)
    return out + 0.5 * drone
def era_ink(d):  # pentatonic plucks over a soft drone, 66 bpm, lots of air
    out = np.zeros(int(SR * d)); b = 60 / 66; scale = [62, 64, 67, 69, 71, 74, 76, 79, 81]
    phrase = [0, 2, 4, 5, 4, 2, 3, None, 4, 6, 7, 6, 4, 3, 2, None]
    t, i = 0.4, 0
    while t < d - 1:
        m = phrase[i % len(phrase)]
        if m is not None: add(out, pluck(mtof(scale[m]), 2.2), t, 0.5)
        if i % 4 == 0: add(out, pluck(mtof(50), 3.0, 0.7), t, 0.35)
        t += b * (1 if i % 8 not in (3, 7) else 2); i += 1
    tt = T(d); drone = (np.sin(2 * np.pi * mtof(38) * tt) + 0.5 * np.sin(2 * np.pi * mtof(45) * tt)) * 0.06 * (1 + 0.2 * np.sin(tt * 0.7))
    return reverb(out + drone, ((0.05, .4), (0.11, .3), (0.17, .25), (0.29, .18), (0.43, .1)))
def era_silent(d):  # honky-tonk ragtime 132 bpm, detuned piano, + projector clatter
    out = np.zeros(int(SR * d)); b = 60 / 132
    prog = [(48, [64, 67, 72]), (48, [64, 67, 72]), (45, [64, 69, 72]), (45, [64, 69, 72]), (50, [65, 69, 74]), (43, [65, 71, 74]), (48, [64, 67, 72]), (43, [65, 71, 74])]
    mel = [[76, 75, 76, 79, 81, 79, 76, 72], [74, 76, 77, 76, 74, 72, 71, 72], [76, 77, 78, 79, 84, 81, 79, 76], [77, 76, 74, 71, 74, 72, None, 67]]
    t, i = 0, 0
    while t < d:
        root, ch = prog[i % 8]
        for k in range(4):
            tb = t + k * b
            if k % 2 == 0: add(out, piano(mtof(root - 12 + (7 if k == 2 else 0)), 0.4, 0.7, 0.003), tb)
            else: [add(out, piano(mtof(c - 12), 0.25, 0.25, 0.004), tb) for c in ch]
        for k in range(8):
            m = mel[(i // 2) % 4][k]
            if m is not None and i % 16 < 14: add(out, piano(mtof(m), 0.3, 0.45, 0.004), t + k * b / 2 + (0.025 if k % 2 else 0))
        t += 4 * b; i += 1
    clat = np.zeros(len(out)); k = 0
    while k < len(out): add(clat, noise_hit(0.012, 1000, 5000, 300, 0.25), k / SR); k += int(SR / 18)
    return lp(out, 6000) + clat
def era_fifties(d):  # cool jazz combo: walking bass, brushes, vibes comping, swing 116
    out = np.zeros(int(SR * d)); b = 60 / 116
    prog = [(50, [65, 69, 72, 76]), (43, [65, 71, 74, 77]), (48, [64, 67, 71, 74]), (45, [61, 64, 67, 71])]
    walk = {50: [50, 53, 57, 60], 43: [43, 47, 50, 53], 48: [48, 52, 55, 57], 45: [45, 49, 52, 55]}
    t, i = 0, 0
    while t < d:
        root, ch = prog[i % 4]
        for k in range(4):
            tb = t + k * b
            add(out, bass_pluck(mtof(walk[root][k] - 12), b * 0.95, 0.8), tb)
            add(out, brush(b * 0.9, 0.12), tb); add(out, hat(0.18, 0.04), tb + b * 0.66) if k % 2 else None
        if i % 2 == 0: [add(out, vibes(mtof(c), 1.6, 0.18), t + b * 1.66) for c in ch]
        m = [ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 10][i % 4]
        add(out, vibes(mtof(m), 1.0, 0.3), t + b * 0.66); add(out, vibes(mtof(m - 3), 1.0, 0.25), t + b * 2.0)
        t += 4 * b; i += 1
    return reverb(out)
def era_eighties(d):  # synthwave 108 bpm: octave saw bass, gated snare, big pad, lead
    out = np.zeros(int(SR * d)); b = 60 / 108; prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
    lead = [76, 74, 72, 74, 76, None, 79, 76, 77, 76, 74, 72, 71, None, 67, None]
    t, i = 0, 0
    while t < d:
        root, ch = prog[i % 4]
        add(out, pad_saw([mtof(c) for c in ch] + [mtof(ch[0] + 12)], 4 * b, 2200, 0.008, 0.15), t, 0.35)
        for k in range(8):
            tb = t + k * b / 2; tt = T(b / 2 * 0.9)
            bs = lp(saw(mtof(root - 12 + (12 if k % 2 else 0)), tt), 900) * env_ad(tt, 0.002, 6)
            add(out, bs, tb, 0.45)
            if k % 2 == 0: add(out, kick(0.3, 0.9), tb) if k in (0, 4) else add(out, reverb(snare(0.7), ((0.02, .6), (0.04, .5), (0.06, .4), (0.08, .3))), tb)
            add(out, hat(0.15), tb + b / 4)
        if i >= 2:
            for k in range(4):
                m = lead[(i * 4 + k) % 16]
                if m is not None: tt = T(b * 0.95); add(out, lp(saw(mtof(m), tt, 0.004), 3000) * np.minimum(1, tt / 0.02) * np.exp(-tt * 1.5), t + k * b, 0.22)
        t += 4 * b; i += 1
    return reverb(out, ((0.11, .25), (0.23, .18), (0.37, .1)))
def era_today(d):  # modern electronic 128: 4-on-floor, sidechained pluck chords, sub, fast hats
    out = np.zeros(int(SR * d)); b = 60 / 128; prog = [(41, [65, 69, 72, 76]), (43, [67, 71, 74, 77]), (45, [64, 69, 72, 76]), (45, [64, 69, 72, 76])]
    t, i = 0, 0; duck = np.ones(len(out))
    while t < d:
        root, ch = prog[i % 4]
        for k in range(4):
            tb = t + k * b; add(out, kick(0.32, 1.0), tb)
            s = int(tb * SR); n = min(int(b * SR), len(duck) - s)
            if n > 0: duck[s:s + n] = np.minimum(duck[s:s + n], 0.25 + 0.75 * (1 - np.exp(-np.arange(n) / SR / 0.09)))
            if k % 2: add(out, snare(0.5), tb)
            for h in range(4): add(out, hat(0.12 + 0.06 * (h == 2), 0.03), tb + h * b / 4)
        syn = np.zeros(len(out))
        for k in range(8):
            if k in (0, 3, 6, 7) or i % 2:
                tt = T(b * 0.45); x = sum(saw(mtof(c), tt, 0.005) for c in ch) / 4
                add(syn, lp(x, 3200) * env_ad(tt, 0.002, 6), t + k * b / 2, 1.0)
        tt = T(4 * b); add(syn, np.sin(2 * np.pi * mtof(root - 12) * tt) * 0.25, t)
        out += syn * duck
        t += 4 * b; i += 1
    return out
def era_end(d):  # cinematic: low string pad swell + sparse piano + final hit
    out = np.zeros(int(SR * d)); chords = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [43, 50, 55, 59, 62]]
    seg = d / 4
    for i, ch in enumerate(chords): add(out, pad_saw([mtof(c) for c in ch], seg + 0.8, 1200 + 400 * i, 0.004, 1.2), i * seg, 0.6)
    for i, m in enumerate([76, 72, 69, 72, 74, 71, 67, 72]): add(out, piano(mtof(m), 2.0, 0.35), 0.6 + i * d / 8)
    tt = T(min(4, d)); boom = np.sin(2 * np.pi * (40 + 30 * np.exp(-tt * 4)) * tt) * np.exp(-tt * 1.2)
    add(out, boom, max(0, d - 4.2), 0.9)
    return reverb(out, ((0.07, .4), (0.13, .3), (0.21, .25), (0.34, .18), (0.55, .1)))

def rhodes(f, d=1.2, v=1.0):
    t = T(d); return (np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 8)) * env_ad(t, 0.003, 2.2)) * v
def clap(v=1.0): return sum(np.roll(noise_hit(0.2, 900, 6000, 22, v), int(SR * k)) for k in (0, 0.008, 0.017)) / 2
def era_seventies(d):  # funk 100 bpm: wah guitar, clavinet-ish stabs, rhodes, syncopated drums, slap bass
    out = np.zeros(int(SR * d)); b = 60 / 100; prog = [(40, [52, 55, 59, 62]), (45, [57, 60, 64, 67])]
    t, i = 0, 0
    while t < d:
        root, ch = prog[(i // 2) % 2]
        for k in range(16):
            tb = t + k * b / 4
            if k in (0, 6, 10): add(out, kick(0.3, 0.9), tb)
            if k in (4, 12): add(out, snare(0.55), tb)
            add(out, hat(0.1 + 0.08 * (k % 2 == 0), 0.04), tb)
            if k in (0, 3, 6, 8, 11, 14):
                bn = root - 12 + (12 if k in (3, 11) else 0) + (7 if k == 14 else 0)
                add(out, bass_pluck(mtof(bn), 0.22, 0.75), tb)
            if k % 2 == 1:  # wah guitar: muted saw chord through a moving bandpass
                tt = T(b / 4 * 0.8); x = sum(saw(mtof(c), tt, 0.003) for c in ch[1:]) / 3
                lo = 500 + 1400 * (0.5 + 0.5 * np.sin(2 * np.pi * (tb / (2 * b))))
                add(out, bp(x, lo, lo * 2.2) * env_ad(tt, 0.002, 18), tb, 0.55)
        for c in ch: add(out, rhodes(mtof(c), 2 * b, 0.12), t)
        if i % 2: [add(out, rhodes(mtof(c + 12), 0.5, 0.1), t + 2.5 * b) for c in ch[:2]]
        t += 4 * b; i += 1
    return reverb(out)
def era_nineties(d):  # eurodance 140: 4-on-floor, offbeat octave bass, piano house stabs, claps, sparkle arps
    out = np.zeros(int(SR * d)); b = 60 / 140; prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (40, [56, 59, 64])]
    t, i = 0, 0
    while t < d:
        root, ch = prog[i % 4]
        add(out, pad_saw([mtof(c + 12) for c in ch], 4 * b, 2600, 0.01, 0.1), t, 0.18)
        for k in range(4):
            tb = t + k * b; add(out, kick(0.28, 1.0), tb)
            if k % 2: add(out, clap(0.6), tb)
            tt = T(b * 0.45); add(out, lp(saw(mtof(root - 12), tt, 0.006) + saw(mtof(root), tt), 1400) * env_ad(tt, 0.002, 7), tb + b / 2, 0.4)
            add(out, hat(0.22, 0.05), tb + b / 2)
        for k in (0, 1.5, 3, 3.5 if i % 2 else 2.5):
            [add(out, piano(mtof(c + 12), 0.35, 0.33), t + k * b) for c in ch]
        for k in range(8):
            add(out, vibes(mtof(ch[k % 3] + 24 + (12 if k == 7 else 0)), 0.3, 0.08), t + k * b / 2 + b / 4)
        t += 4 * b; i += 1
    return reverb(out, ((0.05, .25), (0.11, .18), (0.19, .1)))
def era_y2k(d):  # chill electronic 92 bpm: glassy bells, warm pad, soft beat, bubbly bass
    out = np.zeros(int(SR * d)); b = 60 / 92; prog = [(48, [60, 64, 67, 71]), (45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (43, [55, 59, 62, 67])]
    t, i = 0, 0
    while t < d:
        root, ch = prog[i % 4]
        add(out, pad_saw([mtof(c) for c in ch], 4 * b + 0.3, 1500, 0.006, 0.5), t, 0.3)
        for k in range(4):
            tb = t + k * b
            if k in (0, 2): add(out, kick(0.3, 0.7), tb)
            if k in (1, 3): add(out, snare(0.3), tb)
            add(out, hat(0.08), tb + b / 2)
            add(out, bass_pluck(mtof(root - 12 + (7 if k == 3 else 0)), 0.5, 0.6), tb)
        for k, n in enumerate([ch[3] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12]):
            add(out, vibes(mtof(n), 1.4, 0.16), t + k * b * 0.66)
        t += 4 * b; i += 1
    return reverb(out, ((0.09, .3), (0.17, .22), (0.29, .15), (0.43, .08)))

ERAS = {"cold": (era_cold, -24), "ink": (era_ink, -27), "silent": (era_silent, -27), "fifties": (era_fifties, -27),
        "seventies": (era_seventies, -26), "eighties": (era_eighties, -25.5), "nineties": (era_nineties, -25.5), "y2k": (era_y2k, -26), "today": (era_today, -25.5), "end": (era_end, -26)}

# ---------------------------------------------------------------- sfx
def sfx():
    S = {}
    t = T(0.5); S["whoosh"] = bp(rng.standard_normal(len(t)), 300, 3000) * np.sin(np.pi * t / t[-1]) ** 3 * 0.8
    t = T(1.2); cr = (rng.random(len(t)) > 0.996) * rng.uniform(-1, 1, len(t))
    S["burn"] = (lp(rng.standard_normal(len(t)), 900) * np.sin(np.pi * t / t[-1]) * 0.9 + hp(cr, 2000) * 1.5)
    t = T(2.0); S["projector"] = np.zeros(len(t))
    for k in range(0, len(t), int(SR / 18)): add(S["projector"], noise_hit(0.01, 1200, 6000, 400, 0.8), k / SR)
    S["projector"] += lp(rng.standard_normal(len(t)), 400) * 0.15
    t = T(1.0); S["crt_on"] = (np.sin(2 * np.pi * 60 * t) * np.exp(-t * 6) * 0.9 + np.sin(2 * np.pi * 7800 * t) * 0.05 * (t > 0.05)
                              + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 4) * 0.5)
    t = T(0.7); g = (np.sin(2 * np.pi * 13 * t) > 0.2).astype(float)
    S["vhs_glitch"] = hp(rng.standard_normal(len(t)), 1500) * g * 0.6 + np.sin(2 * np.pi * 120 * t) * g * 0.2
    t = T(2.0); S["impact"] = np.sin(2 * np.pi * (35 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 2.5) + lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 12) * 0.6
    t = T(1.6); S["sweep"] = sum(np.sin(2 * np.pi * mtof(m) * t * (1 + 0.15 * t)) for m in (84, 88, 91, 96)) / 4 * np.sin(np.pi * t / t[-1]) ** 2 * 0.5
    t = T(0.5); S["stamp"] = np.sin(2 * np.pi * (70 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + noise_hit(0.5, 200, 3000, 25, 0.7)
    S["tick"] = noise_hit(0.04, 2500, 9000, 120, 0.8)
    t = T(2.5); S["riser"] = bp(rng.standard_normal(len(t)), 800, 6000) * (t / t[-1]) ** 2 * 0.6 + saw(110 * 2 ** (t / t[-1] * 2), t) * (t / t[-1]) ** 2 * 0.15
    t = T(1.5); S["ding"] = (np.sin(2 * np.pi * mtof(84) * t) + 0.5 * np.sin(2 * np.pi * mtof(84) * 2.76 * t)) * np.exp(-t * 3) * 0.6
    t = T(0.9); S["bloop"] = np.sin(2 * np.pi * (300 + 500 * np.sin(np.pi * t / t[-1])) * t) * np.sin(np.pi * t / t[-1]) * 0.7
    S["sparkle"] = np.zeros(int(SR * 1.4))
    for k in range(14): add(S["sparkle"], vibes(mtof(96 + [0, 4, 7, 12, 16][k % 5] - (k % 3) * 2), 0.5, 0.5), k * 0.06)
    S["startup"] = np.zeros(int(SR * 3.0))
    for k, (ch, at) in enumerate([([63, 70, 75], 0), ([66, 70, 73, 78], 0.45), ([68, 75, 80, 84], 1.0)]):
        add(S["startup"], pad_saw([mtof(c) for c in ch], 2.2 - at, 2400, 0.005, 0.05), at, 0.6); [add(S["startup"], vibes(mtof(c + 12), 1.5, 0.3), at) for c in ch]
    t = T(1.6); S["dialup"] = (np.sin(2 * np.pi * (1200 + 900 * (t * 7 % 1)) * t) * (t < 0.6) * 0.4 + bp(rng.standard_normal(len(t)), 1500, 4000) * (t >= 0.6) * 0.5
                              + np.sin(2 * np.pi * 2100 * t) * ((t * 9 % 1) > 0.5) * (t >= 0.9) * 0.3)
    t = T(1.0); S["crunch"] = lp(rng.standard_normal(len(t)), 1800) * (rng.random(len(t)) > 0.7) * np.exp(-t * 3) + np.sin(2 * np.pi * (50 + 30 * np.exp(-t * 6)) * t) * np.exp(-t * 3) * 0.8
    t = T(0.6); S["tipover"] = np.sin(2 * np.pi * (80 + 40 * np.exp(-t * 9)) * t) * np.exp(-t * 6) + noise_hit(0.6, 300, 5000, 9, 0.8)
    return S

def main():
    meta = json.load(open(sys.argv[1])); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    chs = meta["chapters"]; total = max(meta["total"] + 6.0, float(os.environ.get("MUSIC_TOTAL", 0)))
    bed = np.zeros(int(SR * total)); xf = 0.5
    for i, c in enumerate(chs):
        a = 0 if i == 0 else (chs[i - 1]["end"] + 0.4 if os.environ.get("ERA_AFTER_PREV") else chs[i]["start"] - 0.9)  # era music starts with the transition
        b = ((chs[i]["end"] + 0.4 if os.environ.get("ERA_AFTER_PREV") else chs[i + 1]["start"] - 0.9)) if i + 1 < len(chs) else total
        fn, lufs = ERAS[c["id"]]
        x = loudnorm(fn(b - a + xf), lufs, out / f"_{c['id']}.wav")
        n = len(x); fade = int(SR * xf)
        x[:fade] *= np.linspace(0, 1, fade) if i else 1; x[-fade:] *= np.linspace(1, 0, fade)
        add(bed, x, a)
        print(f"{c['id']}: {a:.2f}–{b:.2f}s", flush=True)
    write(out / "music.wav", bed / max(1, np.abs(bed).max() / 0.95))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    print("ok", out)

if __name__ == "__main__":
    main()
