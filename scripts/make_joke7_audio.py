#!/usr/bin/env python3
"""AI Bounce joke 7 (stickman comedy club) audio, all made in code / with Kokoro (no third-party audio).
usage: make_joke7_audio.py <out-dir> <seconds>
club_bed.wav  – cool jazz combo (walking bass, brushes, vibes) at -28 LUFS
laugh_big/laugh_mid/laugh_small.wav – crowd laughter: ~18 Kokoro voices saying "ha ha", pitch/time jittered, layered
applause.wav  – code-made clapping crowd"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pagesand" / "scripts"))
from make_era_music import SR, rng, add, write, loudnorm, era_fifties, clap, lp, hp, bp, T
from scipy.signal import resample

def laughs():
    from kokoro_onnx import Kokoro
    k = Kokoro("/home/user/kokoro-models/kokoro-v1.0.onnx", "/home/user/kokoro-models/voices-v1.0.bin")
    voices = ["am_puck", "am_adam", "am_echo", "am_eric", "am_liam", "am_michael", "am_onyx", "am_fenrir", "bm_lewis", "bm_daniel",
              "bm_george", "af_heart", "af_bella", "af_nicole", "af_sarah", "af_sky", "bf_emma", "bf_isabella", "bf_alice", "af_nova"]
    lines = ["Ha ha ha ha!", "Hahaha!", "Ha! Ha ha ha.", "Ha ha!", "Hah ha ha ha ha!", "Heh heh heh!", "Ho ho ho!"]
    clips = []
    for i, v in enumerate(voices):
        txt = lines[i % len(lines)]
        a, sr = k.create(txt, voice=v, speed=1.15 + 0.15 * rng.random(), lang="en-gb" if v[0] == "b" else "en-us")
        a = a.astype(np.float64)
        a = resample(a, int(len(a) * SR / sr / (0.9 + 0.25 * rng.random())))  # → SR + pitch jitter
        clips.append(a)
    return clips

def crowd(clips, n, spread, dur, seed):
    r = np.random.default_rng(seed); out = np.zeros(int(SR * dur))
    for j in range(n):
        c = clips[r.integers(len(clips))]
        t0 = abs(r.normal(0, spread * 0.45)) + 0.04 * j / n
        add(out, c * (0.4 + 0.6 * r.random()), min(t0, dur - 1.2))
    murmur = bp(r.standard_normal(len(out)), 300, 2500) * 0.08
    t = T(dur); env = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.6) * 1.4)
    out = out + murmur * env
    out = out * np.minimum(1, (dur - t) / 0.4).clip(0)
    return hp(out, 120)

def applause(dur):
    out = np.zeros(int(SR * dur)); r = np.random.default_rng(7)
    for p in range(40):
        rate = 3.5 + r.random() * 2.5; t = r.random() * 0.3
        while t < dur - 0.3:
            add(out, clap(0.25 + 0.3 * r.random()), t); t += 1 / rate * (0.9 + 0.2 * r.random())
    tt = T(dur); return out * np.minimum(1, tt / 0.2) * np.minimum(1, (dur - tt) / 1.2).clip(0)

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); d = float(sys.argv[2])
    write(out / "club_bed.wav", loudnorm(era_fifties(d), -28, out / "tmp.wav"))
    c = laughs()
    write(out / "laugh_big.wav", loudnorm(crowd(c, 34, 1.0, 3.6, 1), -16, out / "tmp.wav"))
    write(out / "laugh_mid.wav", loudnorm(crowd(c, 22, 0.8, 3.0, 2), -18, out / "tmp.wav"))
    write(out / "laugh_small.wav", loudnorm(crowd(c, 12, 0.6, 2.4, 3), -20, out / "tmp.wav"))
    write(out / "applause.wav", loudnorm(applause(3.2), -18, out / "tmp.wav"))
    print("ok")

if __name__ == "__main__": main()
