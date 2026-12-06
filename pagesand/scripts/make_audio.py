#!/usr/bin/env python3
"""Pagesand music + SFX, synthesised in code (no external assets → no licence issues).

usage: make_audio.py <out-dir> [seconds]
  music.wav   playful "ragtime-ish" piano + pizzicato bass loop, normalised to -28 LUFS
  whoosh.wav  paper whoosh for scene changes
  flip.wav    paper flip for chapter cards
  ding.wav    little bell for the logo sting / end screen
"""
import subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
rng = np.random.default_rng(1888)

def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def note(freq, dur, kind="piano", vel=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    if kind == "piano":
        x = sum(np.sin(2 * np.pi * freq * h * t) / h ** 1.6 for h in range(1, 7))
        env = np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
    elif kind == "pluck":
        x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)
        env = np.exp(-t * 9) * (1 - np.exp(-t * 300))
    else:  # bell
        x = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.76 * t) + 0.25 * np.sin(2 * np.pi * freq * 5.4 * t)
        env = np.exp(-t * 4)
    return x * env * vel

def mtof(m): return 440 * 2 ** ((m - 69) / 12)

def music(seconds):
    bpm = 112; beat = 60 / bpm; bar = beat * 4
    # I – VI – II – V (C major, ragtime-ish), 2 bars each, melody motifs
    prog = [(48, [60, 64, 67]), (45, [57, 61, 64]), (50, [62, 65, 69]), (43, [55, 59, 62, 65])]
    motifs = [[72, 74, 76, 79, 76, 74, 72, None], [73, 76, 81, 79, 76, 73, None, 69], [74, 77, 81, 77, 74, 72, 74, None], [71, 74, 79, 77, 74, 71, 67, None]]
    total = int(SR * seconds); out = np.zeros(total + SR * 2)
    t = 0.0; i = 0
    while t < seconds:
        root, chord = prog[i % 4]; mel = motifs[(i + (i // 4)) % 4]
        for b in range(8):  # 2 bars of 4 beats → 8 beats
            tb = t + b * beat
            s = int(tb * SR)
            # oom-pah: bass on 1/3, chord on 2/4
            if b % 2 == 0:
                x = note(mtof(root - (0 if b % 4 == 0 else -7 + 12 if False else 0) - (5 if b % 4 == 2 else 0)), beat * 0.9, "pluck", 0.55)
            else:
                x = sum(note(mtof(c), beat * 0.6, "piano", 0.12) for c in chord)
            out[s:s + len(x)] += x
            m = mel[b]
            if m is not None and (i % 8) not in (6, 7):  # breathe every few bars
                swing = 0.03 if b % 2 else 0
                s2 = int((tb + swing) * SR)
                x = note(mtof(m), beat * 0.8, "piano", 0.22)
                out[s2:s2 + len(x)] += x
        t += bar * 2; i += 1
    out = out[:total]
    # light room reverb
    for d, g in ((0.031, 0.25), (0.047, 0.2), (0.071, 0.14), (0.113, 0.09)):
        k = int(d * SR); out[k:] += out[:-k] * g
    fade = int(SR * 2); out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
    return out / (np.abs(out).max() + 1e-9) * 0.7

def whoosh():
    n = int(SR * 0.45); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    y = np.zeros(n); a = 0.0
    for i in range(n):  # sweeping one-pole low-pass
        c = 0.02 + 0.25 * np.sin(np.pi * i / n)
        a += c * (x[i] - a); y[i] = a
    env = np.sin(np.pi * t / t[-1]) ** 2
    return y * env / np.abs(y).max() * 0.6

def flip():
    n = int(SR * 0.25); t = np.arange(n) / SR
    x = rng.standard_normal(n) * np.exp(-t * 30)
    x += 0.5 * rng.standard_normal(n) * np.exp(-((t - 0.1) * 60) ** 2)
    return x / np.abs(x).max() * 0.5

def ding():
    x = note(mtof(84), 1.4, "bell", 0.6) + note(mtof(91), 1.4, "bell", 0.3)
    return x / np.abs(x).max() * 0.6

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 560
    raw = out / "music_raw.wav"; write(raw, music(secs))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-28:TP=-6:LRA=11", "-ar", str(SR), str(out / "music.wav")], check=True)
    raw.unlink()
    write(out / "whoosh.wav", whoosh()); write(out / "flip.wav", flip()); write(out / "ding.wav", ding())
    print("ok", out)

if __name__ == "__main__":
    main()
