#!/usr/bin/env python3
"""AI Bounce pilot "AI Won't Replace You" – slowed-phonk style beat made in code (no samples).
usage: make_stairs_audio.py <out-dir>
86 BPM, 32 beats (≈22.3 s): intro (pad + cowbell) → b4 drums/808 → b8 filtered temptation → b12 riser → b13 DROP → b24 outro hit.
Also: impact / smash / glitch SFX."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, snare, hat, pad_saw, reverb

BPM = 86; B = 60 / BPM; NB = 32; DUR = NB * B + 1.2

def cowbell(f, d=0.35, v=1.0):
    t = T(d); x = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    return bp(x, f * 0.8, f * 4) * np.exp(-t * 9) * v * 0.35
def b808(f, d=1.2, v=1.0, glide=0.0):
    t = T(d); fr = f * (1 + glide * np.exp(-t * 8)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.tanh(np.sin(ph) * 2.2) * np.exp(-t * 1.6) * np.minimum(1, t / 0.004) * v * 0.7
def clap(v=1.0):
    t = T(0.3); x = sum(np.roll(bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 18), int(SR * k)) for k in (0, 0.009, 0.019))
    return x * v * 0.5

def music():
    out = np.zeros(int(SR * DUR)); filt = np.zeros(int(SR * DUR))
    mel = [76, 79, 78, 76, 74, 76, 71, None, 76, 79, 81, 79, 78, 76, 74, 71]          # E minor phonk cowbell line (8th notes)
    bassl = [40, 40, 43, 38]                                                          # E2 E2 G2 D2 per 2 beats
    pad = pad_saw([mtof(52), mtof(55), mtof(59), mtof(64)], DUR, cutoff=900, att=1.2) * 0.35
    out += pad * np.minimum(1, np.linspace(0, DUR, len(pad)) / 2.0)
    for b in range(NB):
        t0 = b * B
        sec = "intro" if b < 4 else "verse" if b < 8 else "tempt" if b < 12 else "riser" if b < 13 else "drop" if b < 24 else "outro"
        tgt = filt if sec == "tempt" else out
        if sec in ("intro", "verse", "tempt", "drop"):
            for k in range(2):
                n = mel[(b * 2 + k) % 16]
                if n and (sec != "intro" or b >= 1): add(tgt, cowbell(mtof(n), 0.3, 0.9 if sec == "drop" else 0.55), t0 + k * B / 2)
        if sec in ("verse", "drop"):
            add(out, kick(0.45, 1.0), t0) if b % 2 == 0 else None
            if b % 2 == 1: add(out, snare(0.7), t0); add(out, clap(0.8), t0)
            for k in range(4 if sec == "drop" else 2): add(out, hat(0.25 if k % 2 else 0.4), t0 + k * B / (4 if sec == "drop" else 2))
            if b % 2 == 0: add(out, b808(mtof(bassl[(b // 2) % 4]), 2 * B, 1.0, 0.5 if b % 4 == 0 else 0.0), t0)
        if sec == "tempt" and b % 2 == 0: add(filt, b808(mtof(bassl[(b // 2) % 4]), 2 * B, 0.7), t0)
    # temptation section → muffled + dreamy
    out += reverb(lp(filt, 700), ((0.09, .4), (0.17, .3), (0.31, .2)))
    # riser into the drop (beat 12 → 13)
    tr = T(B); add(out, hp(rng.standard_normal(len(tr)), 800) * (tr / B) ** 2 * 0.5 + np.sin(2 * np.pi * np.cumsum(200 + 1200 * (tr / B) ** 2) / SR) * (tr / B) * 0.2, 12 * B)
    # outro: big 808 + reverb tail
    add(out, b808(mtof(40), 3.5, 1.3, 0.8), 24 * B); add(out, kick(0.6, 1.2), 24 * B)
    for b in range(24, NB):
        if b % 2 == 0: add(out, cowbell(mtof([76, 71, 74, 76][(b - 24) // 2 % 4]), 0.5, 0.5), b * B)
    return out

def sfx():
    S = {}
    t = T(0.9); S["smash"] = (np.tanh(np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 5) + 45) / SR) * 3) * np.exp(-t * 5) + bp(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 9) * 0.8) * 0.8
    t = T(0.6); S["puff"] = bp(rng.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * t / t[-1]) ** 2 * 0.6
    t = T(0.5); S["glitch"] = np.sign(np.sin(2 * np.pi * (300 + 900 * (np.floor(t * 40) % 3)) * t)) * 0.3 * np.exp(-t * 4)
    t = T(0.7); S["shine"] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 4) / (i + 1) for i, f in enumerate([1568, 2093, 2637, 3136])) * 0.4
    return S

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    write(out / "beat.wav", loudnorm(music(), -14, out / "tmp.wav"))
    for k, v in sfx().items(): write(out / f"{k}.wav", v / (np.abs(v).max() + 1e-9) * 0.8)
    print("ok", round(NB * B, 3), "s, beat", round(B, 4))
if __name__ == "__main__": main()
