#!/usr/bin/env python3
"""Sheriff Byte ep 4 ("three cases, three disguises", ~46 s) – one score that changes world with each case. All made in code.
usage: make_sheriff_ep4_audio.py <out-dir>
Timeline (s, video time = Kokoro time − 0.22):
  western 0–4.3 · observatory 4.3–19.26 (music box + star twinkle + pad, 84 BPM)
  radiology 19.26–30.46 (120 BPM synth pulse + heartbeat kick) · fjord 30.46–42.1 (frame drum, drone, bowed fiddle, horn)
  western 42.1–end. Risers + impacts at every world change, silence holes before "Case open" and "Gaberil"."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_era_music import SR, rng, add, write, loudnorm, T, mtof, lp, hp, bp, kick, reverb, pad_saw, hat
from make_sheriff_audio import bed as western_bed

DUR = 46.6
X1, X2, X3, X4 = 4.3, 19.26, 30.46, 42.1
HOLES = [(17.92, 18.2), (37.05, 37.42)]


def rms_to(x, r=0.12):
    return x * (r / (np.sqrt(np.mean(x ** 2)) + 1e-9))
def fade(x, a=0.25, r=0.3):
    n = len(x); t = np.arange(n) / SR; d = n / SR
    return x * np.minimum(1, t / max(a, 1e-3)) * np.clip((d - t) / max(r, 1e-3), 0, 1)
def sine(f, d, dec=0.0, v=1.0):
    t = T(d); return np.sin(2 * np.pi * f * t) * (np.exp(-t * dec) if dec else 1) * v
def musicbox(f, d=1.6, v=1.0):
    t = T(d); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4.02 * t) * np.exp(-t * 9) + 0.2 * np.sin(2 * np.pi * f * 2 * t)
    return x * np.exp(-t * 3.2) * np.minimum(1, t / 0.002) * v * 0.5
def saw(f, t, vib=0.0, vr=5.5):
    ph = 2 * np.pi * np.cumsum(f * (1 + vib * np.sin(2 * np.pi * vr * t))) / SR
    return 2 * ((ph / (2 * np.pi)) % 1) - 1
def fiddle(f, d, v=1.0):
    t = T(d); x = lp(saw(f, t, vib=0.006 * np.minimum(1, t / 0.3)), 2400) + 0.3 * lp(saw(f * 2.003, t), 1800)
    return fade(x, 0.12, 0.15) * v * 0.4
def horn(notes, d, v=1.0):
    t = T(d); x = sum(lp(saw(mtof(n), t, vib=0.003), 900) for n in notes) / len(notes)
    return np.tanh(x * 2.0) * np.minimum(1, t / 0.6) * np.clip((d - t) / 0.8, 0, 1) * v * 0.6
def framedrum(v=1.0, low=True):
    t = T(0.6); f0 = 62 if low else 110
    x = np.sin(2 * np.pi * (f0 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * (6 if low else 12))
    x += 0.25 * bp(rng.standard_normal(len(t)), 200, 2000) * np.exp(-t * 30)
    return x * v
def riser(d=0.7, v=1.0):
    t = T(d); x = hp(rng.standard_normal(len(t)), 800) * (t / d) ** 2.5
    return bp(x, 1200, 9000) * v
def impact(v=1.0):
    t = T(1.2); return (np.sin(2 * np.pi * (48 + 60 * np.exp(-t * 18)) * t) * np.exp(-t * 3.5) + 0.3 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 9)) * v


def observatory(d):
    out = np.zeros(int(SR * d)); B = 60 / 84
    chords = [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 69]]  # Dmaj7 Bm7 Gmaj7 A6
    t = 0.0; ci = 0
    while t < d:
        ch = chords[ci % 4]; L = 4 * B
        add(out, pad_saw([mtof(n - 12) for n in ch], min(L + 0.4, d - t + 0.01), cutoff=1100, det=0.005, att=0.8), t, 0.35)
        add(out, sine(mtof(ch[0] - 24), min(L, d - t + 0.01), v=0.25) * np.minimum(1, T(min(L, d - t + 0.01)) / 0.5), t)
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 12, ch[2] + 24]
        for k, n in enumerate(arp):
            add(out, musicbox(mtof(n), 1.6, 0.55 if k % 2 == 0 else 0.4), t + k * B / 2)
        t += L; ci += 1
    for k in range(40):  # star twinkles
        tt = rng.uniform(0, d - 0.5); add(out, sine(mtof(rng.choice([86, 88, 90, 93, 95, 98])), 0.5, dec=7, v=0.12), tt)
    return reverb(out) * 1.0


def radiology(d):
    out = np.zeros(int(SR * d)); B = 0.5
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B; ch = prog[bar % 4]
        add(out, pad_saw([mtof(n) for n in ch], 4 * B + 0.3, cutoff=900, det=0.004, att=0.3), t0, 0.22)
        for s in range(16):  # 16th pulse arp, sidechained by the heartbeat
            n = ch[s % 3] + (12 if s % 4 == 3 else 0); tt = t0 + s * B / 4
            duck = 0.45 if s % 8 in (0, 1) else 1.0
            add(out, lp(saw(mtof(n + 12), T(0.12)), 3200) * np.exp(-T(0.12) * 18) * 0.22 * duck, tt)
        for beat in (0, 2):  # heartbeat lub-dub
            add(out, kick(0.3, 0.9), t0 + beat * B); add(out, kick(0.25, 0.55), t0 + beat * B + 0.2)
        for k in range(8): add(out, hat(0.25 if k % 2 else 0.12), t0 + k * B / 2)
        add(out, sine(mtof(ch[0] - 24), 4 * B, v=0.3) * np.minimum(1, T(4 * B) / 0.05), t0)
    for k in range(10):  # monitor blips
        add(out, sine(mtof(rng.choice([93, 96, 100])), 0.12, dec=20, v=0.12), rng.uniform(0, d - 0.3))
    return out


def fjord(d):
    out = np.zeros(int(SR * d)); B = 60 / 90
    add(out, horn([50, 57], 3.2, 0.9), 0.0)                        # horn call on arrival
    drone = (lp(saw(mtof(38), T(d)), 380) + 0.6 * lp(saw(mtof(45), T(d)), 420)) * 0.25
    add(out, drone * np.minimum(1, T(d) / 1.5), 0.0)
    for bar in range(int(d / (4 * B)) + 1):
        t0 = bar * 4 * B
        for b, low, v in ((0, True, 1.0), (1.5, False, 0.5), (2, True, 0.8), (3, True, 0.7), (3.5, False, 0.45)):
            add(out, framedrum(v * 0.9, low), t0 + b * B)
    melody = [(62, 1.5), (64, 0.5), (65, 1), (67, 1), (69, 2), (67, 1), (65, 1), (64, 2), (62, 1.5), (60, 0.5), (62, 2)]
    t = 4 * B
    for n, L in melody:
        if t > d - 0.5: break
        add(out, fiddle(mtof(n), L * B * 0.98, 0.9), t); t += L * B
    return reverb(out) * 1.0


def main():
    out_dir = Path(sys.argv[1]); out_dir.mkdir(parents=True, exist_ok=True)
    mix = np.zeros(int(SR * DUR))
    wb = western_bed(16.0)
    secs = [
        (0.0, X1, rms_to(wb[: int(SR * (X1 + 0.3))], 0.12), 0.01),
        (X1, X2, rms_to(observatory(X2 - X1 + 0.4), 0.10), 0.2),
        (X2, X3, rms_to(radiology(X3 - X2 + 0.4), 0.10), 0.1),
        (X3, X4, rms_to(fjord(X4 - X3 + 0.4), 0.11), 0.1),
        (X4, DUR, rms_to(wb[: int(SR * (DUR - X4))], 0.12), 0.1),
    ]
    for a, b, x, att in secs:
        x = fade(x[: int(SR * (b - a + 0.35))], att, 0.35 if b < DUR else 0.8); add(mix, x, a)
    for k in (X1, X2, X3, X4):
        add(mix, riser(0.7, 0.18), k - 0.7); add(mix, impact(0.35), k)
    for a, b in HOLES:  # silence holes (short fades)
        i0, i1 = int(a * SR), int(b * SR); r = int(0.04 * SR)
        g = np.ones(len(mix)); g[i0:i1] = 0.04; g[i0 - r:i0] = np.linspace(1, 0.04, r); g[i1:i1 + r] = np.linspace(0.04, 1, r); mix *= g
    add(mix, impact(0.4), HOLES[1][1])                               # "Gaberil" hit
    write(out_dir / "score_ep4.wav", loudnorm(mix, -16, out_dir / "tmp.wav"))
    (out_dir / "tmp.wav").unlink(missing_ok=True); (out_dir / "tmp.n.wav").unlink(missing_ok=True)
    print("ok", DUR)


if __name__ == "__main__":
    main()
