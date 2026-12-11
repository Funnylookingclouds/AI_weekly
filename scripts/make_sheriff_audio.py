#!/usr/bin/env python3
"""Sheriff Byte – western bed + SFX made in code (no samples).
usage: make_sheriff_audio.py <out-dir>
  bed_western.wav – 100 BPM spaghetti-western shuffle: twangy plucked guitar (Karplus-Strong + slap-back), hoof clip-clop,
                    whistle melody, low tom; lift at "Verified?" (~10.8 s)
  ding / slap / thud / tumble / spur SFX."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pluck

def twang(f, d=0.9, v=1.0):
    x = pluck(f, d, 1.2) * v
    y = x.copy(); k = int(SR * 0.11); y[k:] += x[:-k] * 0.45                      # slap-back echo
    return np.tanh(y * 1.6) * 0.5
def whistle(f, d, v=1.0):
    t = T(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    env = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.08)
    return (np.sin(ph) + 0.05 * rng.standard_normal(len(t))) * env * v * 0.35
def hoof(v=1.0):
    t = T(0.08); return bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t * 70) * v * 0.6
def tom(v=1.0):
    t = T(0.5); return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 3) + 60) / SR) * np.exp(-t * 6) * v

def bed(dur=16.0):
    B = 60 / 100; out = np.zeros(int(SR * dur))
    bass = [45, 45, 52, 52, 50, 50, 52, 40]                                       # A minor walk
    for i in range(int(dur / B)):
        t0 = i * B
        add(out, twang(mtof(bass[i % 8]), 0.6, 0.9), t0)
        add(out, twang(mtof(bass[i % 8] + 12 + (7 if i % 2 else 0)), 0.4, 0.45), t0 + B / 2)
        for k, a in enumerate((0, 0.18, 0.5, 0.68)): add(out, hoof(0.8 if k % 2 == 0 else 0.5), t0 + a * B)   # gallop
        if i % 4 == 0: add(out, tom(0.6), t0)
    mel = [(69, 1.2), (76, 0.6), (74, 0.3), (72, 0.3), (69, 1.2), (None, 0.6), (64, 0.6), (67, 0.6), (69, 1.8)]
    t = 2.4
    for n, d in mel:
        if n: add(out, whistle(mtof(n), d * B / 0.6 * 0.6), t)
        t += d * B / 0.6 * 0.6
    add(out, reverb(whistle(mtof(81), 1.6, 0.9)), 10.8)                          # lift at "Verified?"
    add(out, tom(1.0), 10.8)
    return reverb(out, ((0.05, .25), (0.11, .2), (0.19, .12)))

def sfx():
    S = {}
    t = T(1.2); S["ding"] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) / (i + 1) for i, f in enumerate([2093, 3136, 4186])) * 0.5
    t = T(0.35); S["slap"] = bp(rng.standard_normal(len(t)), 600, 6000) * np.exp(-t * 30) + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 25) * 0.6
    t = T(0.6); S["thud"] = np.tanh(np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 8) + 45) / SR) * 3) * np.exp(-t * 8) + bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t * 30) * 0.5
    t = T(1.4); S["tumble"] = bp(rng.standard_normal(len(t)), 400, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t) ** 2) * np.sin(np.pi * t / t[-1]) * 0.5
    t = T(0.5); S["spur"] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) for f in (3500, 4700, 6100)) * 0.3 * (np.floor(t * 24) % 2)
    return S

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    write(out / "bed_western.wav", loudnorm(bed(), -16, out / "tmp.wav"))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    (out / "tmp.wav").unlink(missing_ok=True); print("ok")
if __name__ == "__main__": main()
