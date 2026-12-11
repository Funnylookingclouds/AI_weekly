#!/usr/bin/env python3
"""Sheriff Byte ep 3 ("three cases", 54 s) – one continuous 3-act score + foley, all made in code.
usage: make_sheriff_ep3_audio.py <out-dir>
Timeline (s, already trimmed of Kokoro's 0.22 s lead): space 0–24.5 · vault 24.5–37.9 · hospital 37.9–49.1 · finale 49.1–54.2.
120 BPM, A minor → A major finale. Silence holes before the twists (20.0, 32.0). Risers into each act."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pluck, pad_saw, snare, hat

DUR = 54.4; B = 0.5                                     # 120 BPM
A1, A2, A3, A4 = 0.0, 24.5, 37.9, 49.1
HOLES = [(19.95, 20.3), (31.75, 32.05)]                 # music drops out right before the twist lines

def sine(f, d, dec=0.0, v=1.0):
    t = T(d); return np.sin(2 * np.pi * f * t) * (np.exp(-t * dec) if dec else 1) * v
def tri(f, d, dec=6, v=1.0):
    t = T(d); x = 2 * np.abs(2 * ((f * t) % 1) - 1) - 1; return x * np.exp(-t * dec) * v
def env_ad(x, a=0.01, r=0.1):
    n = len(x); t = np.arange(n) / SR; d = n / SR
    return x * np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def piano(f, d=1.4, v=1.0):
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.5 + k * 1.5)) / k ** 1.3 for k in range(1, 6))
    return env_ad(x * v * 0.5, 0.004, 0.2)
def strings(notes, d, v=1.0, cutoff=1600):
    return pad_saw([mtof(n) for n in notes], d, cutoff=cutoff, det=0.008, att=0.5) * v
def brass(notes, d, v=1.0):
    t = T(d); x = pad_saw([mtof(n) for n in notes], d, cutoff=2800, det=0.004, att=0.02)
    return np.tanh(x * 2.4 * (1 + 0.5 * np.exp(-t * 7))) * v * 0.5
def riser(d=1.0, v=1.0):
    t = T(d); x = bp(rng.standard_normal(len(t)), 800, 9000) * (t / d) ** 2
    return (x + sine(1, d) * 0 + np.sin(2 * np.pi * np.cumsum(200 + 1600 * (t / d) ** 2) / SR) * 0.2 * (t / d)) * v
def sub(f, d, v=1.0):
    t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 4) * v

def score():
    out = np.zeros(int(SR * DUR))
    # ---------------- act 1: space (A minor arps, airy pad)
    prog1 = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]                       # Am F C G
    for bar in range(int((A2 - A1) / (4 * B)) + 1):
        t0 = A1 + bar * 4 * B; ch = prog1[bar % 4]
        add(out, strings([n - 12 for n in ch] + [ch[0]], 4 * B + 0.4, 0.35, 1200), t0)
        for k in range(16):                                                                # 16th arps
            n = (ch + [c + 12 for c in ch])[[0, 1, 2, 3, 4, 5, 4, 3][k % 8]] + 12
            add(out, tri(mtof(n), 0.22, 14, 0.18 if bar < 2 else 0.26), t0 + k * B / 4)
        if t0 >= 15.5:                                                                     # "a moving dot" → beat in
            for k in range(4): add(out, kick(0.3, 0.8), t0 + k * B)
            for k in range(8): add(out, hat(0.18, 0.04), t0 + k * B / 2 + B / 4)
    # ---------------- act 2: vault (sub pulse, ticks, low strings, cluster)
    for k in range(int((A3 - A2) / B)):
        t0 = A2 + k * B
        add(out, sub(41 if k % 8 < 6 else 44, 0.45, 0.9), t0)                              # heartbeat-ish pulse
        if k % 2: add(out, sub(41, 0.3, 0.5), t0 + 0.18)
        add(out, bp(rng.standard_normal(int(SR * 0.02)), 3000, 9000) * 0.35, t0 + B / 2)    # lock tick
    for i, ch in enumerate([[38, 45, 50], [38, 44, 50], [36, 43, 48], [37, 44, 49]]):
        add(out, strings(ch, 4 * B * 1.6 + 0.3, 0.45, 900), A2 + i * 4 * B * 1.6)
    add(out, strings([50, 51, 56, 57], 2.2, 0.35, 2000), 33.0)                             # "Nobody's saying" cluster
    # ---------------- act 3: hospital (warm piano, EKG beep on the beat, rising strings)
    prog3 = [[53, 57, 60, 65], [48, 52, 55, 64], [45, 48, 52, 57], [43, 47, 50, 55]]       # F C Am G
    for bar in range(int((A4 - A3) / (4 * B)) + 1):
        t0 = A3 + bar * 4 * B; ch = prog3[bar % 4]
        for k, n in enumerate([ch[0] - 12, ch[1], ch[2], ch[3], ch[2], ch[1], ch[3], ch[2]]): add(out, piano(mtof(n), 1.0, 0.7), t0 + k * B / 2)
        add(out, strings(ch, 4 * B + 0.4, 0.22 + 0.1 * bar, 1400 + 300 * bar), t0)
        for k in range(4): add(out, sine(1000, 0.07, 0, 0.12), t0 + k * B)               # monitor beep
        for k in range(2): add(out, kick(0.3, 0.5), t0 + k * 2 * B)
    # ---------------- finale: A major, brass hits
    for i, (tt, ch) in enumerate([(A4, [57, 61, 64, 69]), (A4 + 0.75, [57, 61, 64, 69]), (A4 + 1.5, [53, 57, 60, 65]), (A4 + 2.5, [55, 59, 62, 67]), (52.55, [57, 61, 64, 69, 73])]):
        add(out, brass(ch, 0.6 if i < 4 else 1.8, 0.9), tt)
    for k in range(int((DUR - A4) / B)):
        add(out, kick(0.35, 1.0), A4 + k * B); add(out, hat(0.25, 0.05), A4 + k * B + B / 2)
        if k % 2: add(out, snare(0.4), A4 + k * B)
    for k in range(16): add(out, tri(mtof([69, 73, 76, 81][k % 4] + 12), 0.2, 12, 0.2), A4 + k * B / 4)
    add(out, sub(55, 1.6, 1.0), 52.55)
    # risers into each act + the silence holes
    for t in (A2 - 1.1, A3 - 1.1, A4 - 1.1): add(out, riser(1.1, 0.5), t)
    out = reverb(out, ((0.045, .25), (0.09, .2), (0.17, .14), (0.26, .08)))
    for a, b in HOLES:
        i, j = int(a * SR), int(b * SR); fade = int(0.03 * SR)
        out[i:i + fade] *= np.linspace(1, 0, fade); out[i + fade:j] = 0; out[j:j + fade] *= np.linspace(0, 1, fade)
    return out

def sfx():
    S = {}
    x = np.zeros(int(SR * 0.9))
    for k in range(7): add(x, env_ad(bp(rng.standard_normal(int(SR * 0.03)), 2000, 8000), 0.001, 0.02) * (0.6 + 0.4 * rng.random()), k * 0.11 + 0.02 * rng.random())
    S["typing"] = x
    t = T(1.2); S["servo"] = np.sin(2 * np.pi * np.cumsum(220 + 60 * np.sin(2 * np.pi * 1.5 * t)) / SR) * 0.3 * np.sin(np.pi * t / 1.2) + bp(rng.standard_normal(len(t)), 300, 1500) * 0.15 * np.sin(np.pi * t / 1.2)
    t = T(0.5); S["blip"] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) for f in (1760, 2637)) * 0.5
    t = T(0.25); S["lockclick"] = bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 60) + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 50) * 0.4
    t = T(2.0); S["vault"] = (lp(rng.standard_normal(len(t)), 120) * 6 * np.exp(-t * 2.5) + np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 2) + 30) / SR) * np.exp(-t * 2.2))
    t = T(1.6); S["hum"] = (np.sin(2 * np.pi * 120 * t) * 0.4 + np.sin(2 * np.pi * 240 * t) * 0.2 + bp(rng.standard_normal(len(t)), 400, 2000) * 0.2) * np.sin(np.pi * t / 1.6)
    t = T(0.6); S["swap"] = bp(rng.standard_normal(len(t)), 600, 6000) * np.sin(np.pi * t / 0.6) ** 2 * 0.8 + np.pad(np.sin(2 * np.pi * 900 * T(0.12)) * np.exp(-T(0.12) * 30), (int(SR * 0.42), len(t) - int(SR * 0.42) - int(SR * 0.12)))
    t = T(0.4); S["stamp"] = np.tanh(np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 10) + 50) / SR) * 4) * np.exp(-t * 12) + bp(rng.standard_normal(len(t)), 400, 4000) * np.exp(-t * 40) * 0.6
    t = T(1.0); S["sparkle"] = sum(np.sin(2 * np.pi * f * t) * (t >= k * 0.07) * np.exp(-((t - k * 0.07) * 10).clip(0)) for k, f in enumerate([1568, 2093, 2637, 3136, 4186])) * 0.4
    t = T(0.45); S["whoosh"] = bp(rng.standard_normal(len(t)), 500, 5000) * np.sin(np.pi * t / t[-1]) ** 2
    t = T(1.2); S["zoom"] = bp(rng.standard_normal(len(t)), 300, 6000) * (t / 1.2) ** 1.5 * np.exp(-((t - 1.2) * 0)) + np.sin(2 * np.pi * np.cumsum(150 + 900 * (t / 1.2) ** 2) / SR) * 0.25 * (t / 1.2)
    return S

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    write(out / "score_ep3.wav", loudnorm(score(), -16, out / "tmp.wav"))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    print("ok")
if __name__ == "__main__": main()
