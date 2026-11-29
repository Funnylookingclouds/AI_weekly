# AI Bounce – project briefing (for handoff / co-development)

## 1. The channel
- **AI Bounce** (YouTube @AIBounce, tagline "KEEP UP WITH AI"). English-language, faceless, animated.
- Core series: **"What did AI solve this week?"** – weekly YouTube Shorts (9:16, 1080×1920, ≤ 58 s) covering 3 concrete problems AI solved (or is *claimed* to have solved) in the last 7 days. Broad-appeal stories (medicine, science, records, mysteries); unverified claims are always phrased as claims ("claimed", "under review"); illustrative mock-ups are labelled "ILLUSTRATION".
- Other formats: **Specials** (history/explainer Shorts), **AI joke Shorts** (Comedy Club), and new **AI Bounce Docs** (8-minute 16:9 humorous documentaries).
- Tone: snappy, funny, jargon-free; explain *why* a story matters.

## 2. Production pipeline (all code, no manual editing)
- **Research → script (owner approves) → voice → animation → render → delivery.**
- **Voice:** ElevenLabs TTS with word-level timestamps (Python script); multiple voices per episode (narrator + characters). Music jingles generated with ElevenLabs Music.
- **Animation:** Remotion (React/TypeScript), 60 fps for Shorts, 30 fps for docs. Every visual is keyed to the exact spoken words (word timestamps).
- **Render & delivery:** loudness normalised to −14 LUFS, committed to GitHub; long videos delivered via GitHub Releases (a GitHub Actions workflow reassembles files > 100 MB from split parts).
- **Archive naming:** `weekly_N_wkNN`, `special_N_topic`, `joke_N_topic`, `daily_N_topic`, docs as releases.

## 3. Characters
- **The new cast (code-drawn, pseudo-3D, lip-synced):**
  - **Wattson** – grumpy, sceptical battery (charge meter = mood). Voice: "Grampa Werthers".
  - **Chip** – nervous, panicky processor. Voice: "Odd Todd".
  - **Lumi** – smart, slightly smug lightbulb that glows with ideas. Voice: Laura.
  - **Pixel** – hyper, meme-loving cube robot with a screen face. Voice: Liam.
  - **Cloudy** – chill, sleepy cloud (rain/thunder/rainbow by mood). Voice: Gus.
  - **Bouncy** – the mascot (the logo's glowing ball), always happy, comic relief. Voice: "Little Dude II".
- Older illustrated presenters (Rune, Ture, Saga, Cara) still exist; Ture appears in the roast special.
- **Facial animation:** mouth shapes per vowel (round/wide visemes), brows lift and head nods on stressed words, irregular natural blinks incl. double blinks, eye saccades; 10 expressions (neutral, happy, laugh, surprised, sad, angry, smug, confused, scared, love) with arm poses and effects (tears, sweat, hearts, "?").

## 4. Visual design (current state)
- **Paper-cutout look:** torn cream paper (#f3ead6), ink #2b2622, teal/mustard/brick-red accents, handwritten labels (Caveat font).
- **Shorts – "Studio v3":**
  - **Set:** an angled 2.5D paper studio corner with parallax layers, ceiling spotlights with visible light cones and dust, and a vignette.
  - **Camera:** live – continuous push-in, a whip-pan with motion blur into every new plate, a punch-in on keywords.
  - **Graphics:** story boards appear on a hanging studio monitor; the topic shows as an LED wall sign.
  - **Captions:** lower third, 2–3 words at a time, white with black outline, keywords in teal.
  - **Branding:** poster intro (2.5 s) and outro (3 s) with music jingles.
- **Comedy Club** (joke Shorts): brick wall, velvet curtains, neon sign, marquee-bulb cue cards, silhouette audience that laughs on cue, rimshot.
- **Docs (16:9):**
  - **Lounge set:** a colourful 2.5D "Lounge" where the whole cast hangs out on/around a sofa with a city window and neon sign.
  - **Light and grade:** coloured rim lights (magenta/cyan), god rays, glow, colour grading.
  - **Ensemble behaviour:** the cast grooves constantly, looks at whoever speaks and reacts (laugh, hop, high-five, dance, shock, facepalm, cheer).
  - **Shots:** tight portrait close-ups for punchlines; colourful fact cards with a character cameo; chapter cards and a timeline strip.

## 5. Last 5 weekly episodes (stories)
1. **Week 43 – "AI Just Doubled Long-Range Weather Forecasts"**
   - A Nature study (Oct 14): a machine-learning method that corrects forecast-model errors, reported to double skill for the 2–6-week window.
   - Hugging Face's **Carbon-X**: an open 14.8B model to "chat with DNA", runs on a laptop; benchmarks self-reported.
   - **Warp Sciences**: Kevin Weil's AI + robotics chemistry labs for drug discovery, reported $215M.
2. **Week 44 – "AI Claims 3 of Science's Hardest Problems in 1 Day"**
   - **OpenAI** (Oct 26) claimed AI proofs: the local smoothing conjecture (would also resolve the Kakeya and Stein restriction conjectures), a refutation of the Exponential Time Hypothesis, and a Yang–Mills result. Lean-formalised, not peer-reviewed.
   - Google DeepMind's **Genie 4**: text → interactive worlds with sound, live steering.
   - Meta's reported humanoid home robot **"Max"**: built with Fourier in ~3 months; unconfirmed.
3. **Week 46 – "AI Just Beat 8 Brain Tumor Experts"**
   - At the AMP 2026 pathology conference, a Mayo Clinic test: AI hit 97% on 100 brain-tumor cases (52 types) and beat all 8 neuropathologists. Conference data, not peer-reviewed.
   - DeepMind's **AlphaProof Code** formally verified Signal's core encryption library (libsignal) down to machine code.
   - **AlphaGenome 2** predicts DNA-variant effects per cell type.
4. **Week 47 – "AI May Have Solved a $1,000,000 Math Problem"**
   - Levent Alpöge's claimed **Riemann Hypothesis** proof made with Claude (Nov 20), written in Lean; unverified at the time.
   - AI on a single heart ultrasound found 78% vs 48% of hidden heart failure (HFpEF) cases; an AI trained on Swedish data spots sudden-cardiac-death warning signs.
   - **Inkling 2 Mini**: an open-weight model that runs offline on a 32 GB laptop.
5. **Week 48 (guest host Wattson) – "The AI Riemann Proof Just Passed Its Computer Check"**
   - The Lean FRO and Mathlib Initiative said the Lean proof is correct (Nov 21); human review is ongoing. Disclosed: Claude is made by Anthropic.
   - OpenAI says GPT-6 designs proteins: 35 of 322 binders worked in the lab; preprint.
   - Big pharma says AI is shrinking drug-discovery timelines; an Eli Lilly exec warns against hype.

## 6. Other finished content
- **Specials:**
  1. When AI was first named (1955 Dartmouth proposal, Turing 1950).
  2. How fast AI improves (METR task length ~10×/yr, Epoch AI cost ~13× cheaper/yr).
  3. AI electricity use (data centres ≈1.5% of world electricity, AI ≈0.5%, ~3% by 2030 per the IEA).
  4. AlphaGo's Move 37.
  5. Can AI be funny? (2023 vs 2026).
  6. Has AI won a roast battle? (Bouncy vs Ture, 1–1).
- **AI joke Shorts:** joke #1 "Why did the AI cross the road? – trained on chicken data"; jokes #2–6 are 3-joke Comedy Club sets with a cast heckler:
  - Work (Wattson heckles)
  - Dating (Lumi)
  - Smart home (Cloudy)
  - School (Pixel)
  - Robots (Chip)
- **AI Bounce Docs #1 – "The History of AI (explained by people who are literally AI)"**, 8:07:
  - **9 chapters:** Turing 1950 · the one-summer Dartmouth plan & Perceptron hype · ELIZA 1966 · the two AI winters · Deep Blue 1997 · the 2012 cat neural network & AlexNet · AlphaGo 2016 · Transformers & ChatGPT · what AI solves today.
  - **Ending:** a speed recap and an outro.

## 7. Recent owner feedback & direction
- Wants **more colour, dynamics and energy**: characters should have fun and interact throughout.
- Wants **better lighting and 2.5D depth**, **closer portrait shots** and **richer facial expressions**.
- Wants **longer formats** (8+ min docs for mid-roll ads) with humour as the base.
- Considering a free Claude "skill" for 2D documentaries (from the YouTube video "I Gave Claude ONE Skill… It Created an Entire 2D Documentary!" by AI Playbook); the skill file hasn't been shared yet.

## 8. Open ideas / next steps
- Cut 3–4 vertical Shorts from Docs #1 as trailers.
- Week 49 weekly episode (research → script approval).
- Next doc topics: e.g. "Did AI just solve a $1M math problem? The full story", "AI in medicine".
- More joke sets / daily shorts (`daily_N`).
- Possible: 60 fps for docs on faster hardware; Git LFS for large files.
