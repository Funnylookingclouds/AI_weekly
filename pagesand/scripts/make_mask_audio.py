#!/usr/bin/env python3
"""Sticky & Pucky 'goalie mask' episode – music bed made in code (reuses the special's synth kit).
usage: make_mask_audio.py <out-dir>   pond (cold) → warp → 1959 rink organ → end fanfare; plus 'ouch' + 'organ_charge' SFX."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from make_era_music import SR, add, write, loudnorm, T, mtof
from make_sticky_audio import m_cold, m_warp
from make_sticky2_audio import m_organ, m_end, organ

WIN = [("cold", 0, 1.8), ("warp", 1.7, 3.65), ("organ", 3.55, 40.3), ("end", 40.1, 43.0)]
PARTS = {"cold": (m_cold, -26), "warp": (m_warp, -24), "organ": (m_organ, -29), "end": (m_end, -21)}

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    bed = np.zeros(int(SR * 43.2)); xf = 0.3
    for i, (k, a, b) in enumerate(WIN):
        fn, lufs = PARTS[k]; x = loudnorm(fn(b - a + xf), lufs, out / f"_{k}{i}.wav"); f = int(SR * xf)
        if i: x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f); add(bed, x, a)
    write(out / "music.wav", bed / max(1, np.abs(bed).max() / 0.95))
    # classic rink-organ "charge!" riff for the 3–1 win
    ch = np.zeros(int(SR * 2.2)); t = 0
    for n, l in [(67, .18), (72, .18), (76, .18), (79, .36), (76, .18), (79, .7)]: add(ch, organ(mtof(n), l * 0.95, 0.8), t); add(ch, organ(mtof(n - 12), l * 0.95, 0.4), t); t += l
    write(out / "charge.wav", ch / (np.abs(ch).max() + 1e-9) * 0.8)
    print("ok")
if __name__ == "__main__": main()
