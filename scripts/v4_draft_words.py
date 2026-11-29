#!/usr/bin/env python3
"""Draft word timings for an unvoiced Studio v4 episode (animatic before the script is approved).
Estimates each word's duration from its length + punctuation pauses, per-voice speaking rate.
Usage: v4_draft_words.py <episode.json> <out.words.json>
Once the script is approved, scripts/tts.py produces the real timings with the same format."""
import json, re, sys
ep = json.load(open(sys.argv[1]))
kw = {k.lower() for k in ep["keywords"]}
RATE = {"SDARFhQygpPvpLh7Ad1B": 1.02, "MKlLqCItoCkvdhrxgtLv": 0.98}   # Kip faster, Margin slower
t, out, prev_voice = 0.0, [], None
for s in ep["segments"]:
    v = s.get("voice_id", ep["voice_id"])
    if prev_voice is not None:
        t += ep.get("voice_gap", 0.25) + (0.12 if v != prev_voice else 0.05)
    prev_voice = v
    r = RATE.get(v, 1.0) / ep.get("speed", 1.0)
    for w in s["tts"].split():
        letters = len(re.sub(r"[^A-Za-z0-9]", "", w)) or 1
        d = (0.11 + 0.052 * letters) * r
        if re.match(r"^\d{4}", w): d = 0.75 * r
        clean = re.sub(r"[^\w\-,]", "", w).lower().rstrip(",")
        out.append({"word": w, "display": w, "start": round(t, 3), "end": round(t + d, 3), "segment": s["id"],
                    "keyword": clean in kw or clean + "," in kw})
        t += d + 0.03
        if w.endswith((",", ":")): t += 0.18 * r
        elif w.endswith((".", "!", "?", "...")): t += 0.32 * r
print(f"{len(out)} words, {t:.2f}s", file=sys.stderr)
json.dump(out, open(sys.argv[2], "w"), indent=0)
