#!/usr/bin/env python3
"""Pagesand voiceover with Kokoro (free, local, Apache-2.0).

usage: kokoro_tts.py <script.md> <out-dir> <episode-id> [--voice bm_george] [--lang en-gb] [--speed 1.0]

* Parses the approved script.md: '## ' headings = chapters, every paragraph that is not a
  visual note (*[...]*), heading, rule or the Notes block is spoken. Segment ids: cold_01, ch1_01, …
* Synthesises sentence by sentence, joins with pauses, writes <out>/voiceover.wav + .mp3 (-14 LUFS)
* Word timings: silence gaps inside a sentence are matched to its punctuation, then words are
  spread inside each clause by phoneme count (espeak-ng). Good to ~±0.1 s, enough for captions.
* Writes video/scripts/episodes/<id>.words.json (+ <id>.json meta) in the format the Remotion docs use.
* Multi-voice: a heading may end with {id=ink voice=am_michael speed=1.05 lang=en-us gap=1.2} to give that
  chapter its own id, narrator, speed, language and the pause after it. A line "Keywords: a, b, c" anywhere
  in the script adds caption keywords.
"""
import argparse, json, re, subprocess, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

MODEL = "/home/user/kokoro-models/kokoro-v1.0.onnx"
VOICES = "/home/user/kokoro-models/voices-v1.0.bin"
SR = 24000
GAP_SENT, GAP_PARA, GAP_CHAP = float(os.environ.get("GAP_SENT", 0.32)), float(os.environ.get('GAP_PARA', 0.55)), 1.9
BEAT_AFTER = float(os.environ.get('BEAT_MISHAP', 0))  # extra pause after 'Mishap number …' sentences
KEYWORDS = {"bertha", "karl", "benz", "cugnot", "ford", "daimler", "maybach", "getaway", "pharmacy", "hatpin", "garter",
            "shoemaker", "telegram", "ligroin", "wiesloch", "pforzheim", "mannheim", "patent", "horse", "horses", "manure",
            "wall", "flag", "dowry", "investor", "steals", "invention", "brakes", "hills", "pushed", "velo", "model",
            "billion", "permission", "road", "trip", "first", "legend", "nobody", "toy", "proof"}

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def two(n: int) -> str:
    if n < 20: return ONES[n]
    return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
def year(m) -> str:
    y = int(m.group(0)); hi, lo = divmod(y, 100)
    return two(hi) + (" hundred" if lo == 0 else (" oh " + ONES[lo] if lo < 10 else " " + two(lo)))
# pronunciation respellings (spoken text only; captions keep the real spelling)
SAY = {"Cugnot": "Coon-yo", "Nicolas-Joseph": "Nicola Joseph", "Pforzheim": "Fortz-hime", "Wiesloch": "Veess-lock",
       "Patent-Motorwagen": "Patent Motor-vahgen", "Motorwagen": "Motor-vahgen", "Eugen": "Oy-gain", "Daimler": "Dime-ler",
       "Maybach": "My-bahk", "Mannheim": "Mann-hime", "ligroin": "lig-roh-in", "Velo": "Vay-lo", "Bohlin": "Boo-leen", "DeLorean": "Deh-Lorian", "EV1": "E V one", "GM": "G M", "A-Class": "A Class", "Driscoll": "Driss-coll", "Nader": "Nay-der", "Prius": "Pree-us", "robotaxis": "robo-taxis", "Paddock": "Paddock", "AI": "A.I.", "Hmph": "Hmmf", "Plante": "Plahnt", "NHL": "N H L", "fibreglass": "fiberglass"}
def say(s: str) -> str:
    s = re.sub(r"\b1[0-9]{3}\b", year, s)
    for a, b in SAY.items(): s = re.sub(rf"\b{re.escape(a)}\b", b, s)
    return s

def chapters(md: str):
    body = md.split("\n---\n", 1)[1].split("\n---\n")[0]
    out, cur, n = [], None, 0
    for block in re.split(r"\n\s*\n", body):
        b = block.strip()
        if not b: continue
        if b.startswith("## "):
            head = b.split("\n")[0][3:].strip()
            opts = dict(kv.split("=", 1) for kv in (re.search(r"\{(.*?)\}", head).group(1).split() if "{" in head else []))
            head = re.sub(r"\s*\{.*?\}", "", head)
            title = re.sub(r"\s*\(\d.*?\)\s*$", "", head)
            m = re.match(r"CHAPTER (\d)", title)
            cur = opts.get("id") or ("cold" if title.startswith("COLD") else ("end" if title.startswith("ENDING") else f"ch{m.group(1)}"))
            n = 0; out.append((cur, title, [], opts)); continue
        if b.startswith("*[") or b.startswith("#") or b.startswith("Keywords:") or cur is None: continue
        txt = re.sub(r"\*\[.*?\]\*", "", b, flags=re.S).replace("⚠", "").strip()
        if not txt: continue
        n += 1
        m2 = re.match(r"^\[(\w+)([^\]]*)\]\s*", txt)  # explicit "[seg_id voice=.. speed=..]" paragraph prefix
        if m2:
            popts = dict(kv.split("=", 1) for kv in m2.group(2).split())
            out[-1][2].append((m2.group(1), txt[m2.end():], popts))
        else:
            out[-1][2].append((f"{cur}_{n:02d}", txt, {}))
    return out

def sentences(p: str):
    parts = re.split(r"(?<=[.!?…])\s+(?=[A-Z\"'0-9])", p.strip())
    return [s.strip() for s in parts if s.strip()]

def phon_len(word: str, lang: str) -> int:
    w = re.sub(r"[^A-Za-z0-9']", "", word)
    if not w: return 1
    if w.isdigit(): return max(2, len(w) * 3)
    try:
        r = subprocess.run(["espeak-ng", "-q", "-x", "-v", "en-gb" if lang == "en-gb" else "en-us", w], capture_output=True, text=True, timeout=10)
        return max(1, len(re.sub(r"[^a-zA-Z@3]", "", r.stdout)))
    except Exception:
        return max(1, len(w))

def speech_span(a: np.ndarray, thr=0.012):
    env = np.convolve(np.abs(a), np.ones(240) / 240, mode="same")
    idx = np.where(env > thr)[0]
    return (idx[0] / SR, idx[-1] / SR) if len(idx) else (0, len(a) / SR)

def gaps(a: np.ndarray, s0: float, s1: float, thr=0.008, min_len=0.11):
    env = np.convolve(np.abs(a), np.ones(240) / 240, mode="same")
    quiet = env < thr; out = []; i = int(s0 * SR); end = int(s1 * SR)
    while i < end:
        if quiet[i]:
            j = i
            while j < end and quiet[j]: j += 1
            if (j - i) / SR >= min_len: out.append((i / SR, j / SR))
            i = j
        else: i += 1
    return out

def time_words(sent: str, a: np.ndarray, lang: str):
    toks = sent.split()
    s0, s1 = speech_span(a)
    # clause boundaries = words ending with internal punctuation
    brk = [i for i, t in enumerate(toks[:-1]) if re.search(r"[,;:—–…]$|\.\.\.$", t)]
    g = gaps(a, s0, s1)
    g = sorted(sorted(g, key=lambda x: x[0] - x[1])[:len(brk)])  # longest gaps, time-ordered
    bounds = [s0] + [x for gg in g for x in gg] + [s1]
    clauses, start = [], 0
    cuts = brk[:len(g)]
    for c in cuts + [len(toks) - 1]:
        clauses.append(toks[start:c + 1]); start = c + 1
    res = []
    for k, cl in enumerate(clauses):
        c0, c1 = bounds[2 * k], bounds[2 * k + 1]
        w = [phon_len(t, lang) for t in cl]; tot = sum(w); t = c0
        for tok, ww in zip(cl, w):
            d = (c1 - c0) * ww / tot
            res.append((tok, t, t + d)); t += d
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script"); ap.add_argument("out"); ap.add_argument("id")
    ap.add_argument("--voice", default="bm_george"); ap.add_argument("--lang", default="en-gb"); ap.add_argument("--speed", type=float, default=1.0)
    A = ap.parse_args()
    os.makedirs(A.out, exist_ok=True)
    k = Kokoro(MODEL, VOICES)
    md = open(A.script).read()
    for m in re.finditer(r"^Keywords:(.*)$", md, flags=re.M): KEYWORDS.update(x.strip().lower() for x in m.group(1).split(",") if x.strip())
    chs = chapters(md)
    audio, words, meta, t = [], [], {"chapters": [], "segments": []}, 0.25
    audio.append(np.zeros(int(SR * 0.25), np.float32))
    for ci, (cid, title, paras, opts) in enumerate(chs):
        voice = opts.get("voice", A.voice); speed = float(opts.get("speed", A.speed))
        lang = opts.get("lang", "en-us" if voice[:1] == "a" else A.lang); gapc = float(opts.get("gap", GAP_CHAP))
        meta["chapters"].append({"id": cid, "title": title, "start": round(t, 3), "voice": voice})
        cvoice, cspeed, clang = voice, speed, lang
        for pi, (sid, ptxt, popts) in enumerate(paras):
            voice = popts.get("voice", cvoice); speed = float(popts.get("speed", cspeed))
            lang = popts.get("lang", ("en-us" if voice[:1] == "a" else "en-gb") if "voice" in popts else clang)
            seg0 = t
            for si, s in enumerate(sentences(ptxt)):
                spoken = say(s.replace("…", "...").replace("—", ", "))
                a, sr = k.create(spoken, voice=voice, speed=speed, lang=lang)
                assert sr == SR
                a = a.astype(np.float32)
                for tok, ws, we in time_words(s, a, lang):
                    clean = re.sub(r"[^A-Za-z0-9']", "", tok).lower()
                    words.append({"word": re.sub(r"^[^\w']+|[^\w']+$", "", tok), "display": tok, "start": round(t + ws, 3), "end": round(t + we, 3),
                                  "segment": sid, "keyword": clean in KEYWORDS or bool(re.match(r"^\d", clean))})
                audio.append(a); t += len(a) / SR
                g_ = GAP_SENT + (BEAT_AFTER if s.lower().startswith("mishap number") else 0)
                audio.append(np.zeros(int(SR * g_), np.float32)); t += g_
            meta["segments"].append({"id": sid, "start": round(seg0, 3), "end": round(t, 3), "text": ptxt, "voice": voice})
            audio.append(np.zeros(int(SR * GAP_PARA), np.float32)); t += GAP_PARA
        meta["chapters"][-1]["end"] = round(t, 3)
        audio.append(np.zeros(int(SR * gapc), np.float32)); t += gapc
        print(f"{cid}: {title} → {t:.1f}s", flush=True)
    wav = os.path.join(A.out, "voiceover_raw.wav")
    sf.write(wav, np.concatenate(audio), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", os.path.join(A.out, "voiceover.wav")], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(A.out, "voiceover.wav"), "-b:a", "192k", os.path.join(A.out, "voiceover.mp3")], check=True)
    meta["total"] = round(t, 3); meta["voice"] = A.voice; meta["tts"] = "kokoro-v1.0 (Apache-2.0)"; meta["tail"] = 0.6
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "scripts", "episodes")
    json.dump(words, open(os.path.join(root, f"{A.id}.words.json"), "w"), indent=1)
    json.dump(meta, open(os.path.join(root, f"{A.id}.json"), "w"), indent=1)
    json.dump(meta, open(os.path.join(A.out, "meta.json"), "w"), indent=1)
    print(f"TOTAL {t:.1f}s, {len(words)} words")

if __name__ == "__main__":
    main()
