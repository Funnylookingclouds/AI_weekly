#!/usr/bin/env python3
"""AI Bounce "fact shorts" (13–15 s, loopable) – music beds + SFX made in code (no samples).
usage: make_facts_audio.py <out-dir>
  bed_kidney.wav – tense 120 BPM pulse (heartbeat kick + scanner arp), lifts at the reveal (~6.2 s)
  bed_roblox.wav – bouncy 128 BPM chiptune (square lead + arps)
  bed_security.wav – dark 125 BPM arp, lifts to major at "all patched"; bed_math.wav – mysterious bells 100 BPM
  tick / reveal / key / build / stamp SFX. Beds are mixed under the voice in Remotion (~-28 LUFS rel.)."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, hat, pad_saw, reverb

def sq(f, d, v=1.0, duty=0.5, dec=6.0):
    t = T(d); ph = (f * t) % 1
    return np.where(ph < duty, 1.0, -1.0) * np.exp(-t * dec) * np.minimum(1, t / 0.003) * v * 0.25
def sine(f, d, v=1.0, dec=4.0):
    t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * dec) * np.minimum(1, t / 0.004) * v

def bed_kidney(dur=15.5):
    B = 60 / 120; out = np.zeros(int(SR * dur))
    out += pad_saw([mtof(45), mtof(52), mtof(57), mtof(60)], dur, cutoff=700, att=0.3) * 0.28
    arp = [69, 72, 76, 79, 76, 72]
    reveal = 6.2
    for i in range(int(dur / (B / 4))):
        t0 = i * B / 4
        lift = t0 >= reveal
        add(out, sine(mtof(arp[i % 6] + (12 if lift and i % 2 else 0)), 0.18, 0.18 if not lift else 0.24, 14), t0)
        if i % 4 == 0:  # heartbeat: lub-dub
            add(out, kick(0.3, 0.9), t0); add(out, kick(0.25, 0.5), t0 + 0.16)
        if lift and i % 2 == 1: add(out, hat(0.2), t0)
    if True:  # major lift chord at the reveal
        add(out, pad_saw([mtof(53), mtof(57), mtof(60), mtof(65)], dur - reveal, cutoff=1400, att=0.05) * 0.25, reveal)
    return out

def bed_roblox(dur=13.5):
    B = 60 / 128; out = np.zeros(int(SR * dur))
    lead = [72, None, 76, 79, 81, None, 79, 76, 77, None, 76, 72, 74, None, 71, 67]
    bass = [48, 48, 53, 55]
    for i in range(int(dur / (B / 2))):
        t0 = i * B / 2; b = i // 2
        n = lead[i % 16]
        if n and t0 > 0.15: add(out, sq(mtof(n), B / 2, 0.8, 0.25, 5), t0)
        add(out, sq(mtof(bass[(b // 2) % 4]), B / 2, 0.9, 0.5, 8), t0)
        if i % 2 == 0: add(out, kick(0.25, 0.8), t0)
        if i % 4 == 2: add(out, bp(rng.standard_normal(int(SR * 0.12)), 1500, 7000) * np.exp(-T(0.12) * 30) * 0.5, t0)
        add(out, hat(0.18), t0 + B / 4)
    return out

def bed_security(dur=15.0):
    B = 60 / 125; out = np.zeros(int(SR * dur))
    out += pad_saw([mtof(38), mtof(45), mtof(50)], dur, cutoff=500, att=0.2) * 0.3
    arp = [62, 65, 69, 72, 69, 65, 62, 60]
    for i in range(int(dur / (B / 4))):
        t0 = i * B / 4; b = i // 4
        add(out, sq(mtof(arp[i % 8]), B / 4, 0.55, 0.3, 14), t0)
        if i % 4 == 0: add(out, kick(0.3, 0.9 if t0 > 5.0 else 0.6), t0)
        if i % 8 == 4 and t0 > 5.0: add(out, bp(rng.standard_normal(int(SR * 0.15)), 1200, 6000) * np.exp(-T(0.15) * 22) * 0.6, t0)
        if i % 2 == 1: add(out, hat(0.15), t0)
    add(out, pad_saw([mtof(50), mtof(54), mtof(57), mtof(62)], dur - 11.3, cutoff=1500, att=0.05) * 0.25, 11.3)   # relief: major at "all patched"
    return out

def bed_math(dur=15.6):
    B = 60 / 100; out = np.zeros(int(SR * dur))
    out += pad_saw([mtof(41), mtof(48), mtof(55), mtof(60)], dur, cutoff=800, att=0.4) * 0.3
    bell = [72, 79, 74, 81, 76, 79, 83, 86]
    for i in range(int(dur / (B / 2))):
        t0 = i * B / 2
        add(out, sine(mtof(bell[i % 8]), 1.0, 0.22, 3.5), t0); add(out, sine(mtof(bell[i % 8]) * 2.76, 0.6, 0.05, 6), t0)
        if i % 2 == 0: add(out, kick(0.35, 0.7), t0)
        if i % 4 == 2: add(out, hat(0.2, 0.1), t0)
    return reverb(out)

def sfx():
    S = {}
    t = T(0.08); S["tick"] = sine(2400, 0.08, 0.6, 50) + bp(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 80) * 0.3
    t = T(1.4); S["reveal"] = sum(sine(f, 1.4, 0.5 / (i + 1), 2.5) for i, f in enumerate([523, 659, 784, 1047, 1319])) + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 6) * 0.1
    t = T(0.05); S["key"] = bp(rng.standard_normal(len(t)), 1800, 6000) * np.exp(-t * 120) * 0.8
    S["build"] = np.concatenate([sq(f, 0.06, 1, 0.5, 20) for f in (523, 659, 784, 1047)])
    t = T(0.5); S["stamp"] = np.tanh(np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 9) + 50) / SR) * 3) * np.exp(-t * 9) + bp(rng.standard_normal(len(t)), 400, 3000) * np.exp(-t * 25) * 0.6
    return S

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    write(out / "bed_kidney.wav", loudnorm(bed_kidney(), -16, out / "tmp.wav"))
    write(out / "bed_roblox.wav", loudnorm(bed_roblox(), -16, out / "tmp.wav"))
    write(out / "bed_security.wav", loudnorm(bed_security(), -16, out / "tmp.wav"))
    write(out / "bed_math.wav", loudnorm(bed_math(), -16, out / "tmp.wav"))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    (out / "tmp.wav").unlink(missing_ok=True)
    print("ok")
if __name__ == "__main__": main()
