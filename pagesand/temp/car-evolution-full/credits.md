# Credits – The Car: 250 Years of Mishaps (story 2, 8-min)

## Format
Style ladder that becomes more cinematic/realistic as we approach the present:
| Era | Visual style | Narrator (Kokoro) | Soundtrack (code-made) |
|---|---|---|---|
| Cold open | Swiss motion flashes | bm_george | ticks + rising drone |
| 1769–1888 | Ink-wash storybook scroll (sumi-e, bristle brush engine) | bm_george | pentatonic pluck + drone |
| 1896–1913 | Silent film (4:3, sepia, scratches, intertitles, iris) | bm_lewis | ragtime piano + projector |
| 1950s | Mid-century UPA cartoon, flat colour, offset print | am_michael | cool jazz |
| 1970s | Psychedelic flower power: sunburst, melting rings, groovy type, rainbow van, lava lamps | am_puck | funk 100 bpm (wah guitar, rhodes) |
| 1980s | Synthwave neon, chrome type, VHS glitches | af_bella | synthwave 108 bpm |
| 1990s | Eurodance & glitter: lasers, disco ball, strobe, neon checker floor, chrome-rainbow type | bf_emma | eurodance 140 bpm |
| 2000s | Early-internet desktop (own design, no real OS branding): glossy windows, pop-ups, error cascade | af_sarah | chill electronic 92 bpm + dial-up/startup SFX |
| Today | Swiss-grid motion graphics, split screens, counters | am_fenrir | 128 bpm electronic |
| Ending | Cinematic 2.39:1, volumetric light, wet floor | bm_george | cinematic pad + piano |

## Audio
* Voices: Kokoro-82M (Apache-2.0), run locally. No ElevenLabs.
* Music and all SFX are synthesised in code (`pagesand/scripts/make_era_music.py`, numpy/scipy). No third-party samples.

## Style references
* **Lemo-Opuscar** (github.com/lemomo-ai/lemo-opuscar): an open catalogue of code-made film styles (code MIT; docs CC BY-NC, with permission to adapt them for your own films, commercial use included). We used its style grammar only (ink-wash, silent-film, midcentury-toon, cel-anime-80s, swiss-motion) and reimplemented everything in our own Remotion code. No code or assets were copied.

## Facts & sources (to double-check before the full episode)
* Cugnot fardier 1769, roughly walking pace; the wall crash is a **legend** (labelled as such).
* Bertha Benz, August 1888: about 106 km from Mannheim to Pforzheim; ligroin bought at the Wiesloch pharmacy.
* Walter Arnold, 1896, Kent: the first speeding fine, at about 8 mph. Sources give the limit as 2 mph (in town) or 4 mph.
* Cadillac electric self-starter: 1912 (Kettering).
* Ford moving assembly line, 1913: Model T assembly time cut from about 12.5 h to about 93 min.
* Nils Bohlin / Volvo three-point belt, 1959: the patent was made open to everyone. Volvo estimates over 1 million lives saved.
* DeLorean DMC-12, 1981: about 130 hp, about 9,000 built, company bankrupt in 1982 (approximate).
* Oil crisis 1973: ~$3 → ~$12 per barrel (History.com, Fortune).
* Moose test: Teknikens Värld rolled a new Mercedes A-Class, 21 Oct 1997; Mercedes recalled it and fitted ESP as standard. ESC is required on new cars in the US (2012) and the EU (2014).
* GM EV1: leased from 1996, taken back and crushed; about 40 survive (NPR, Smithsonian).
* Tesla Roadster: deliveries from 2008; the pack has 6,831 laptop-style lithium-ion cells.
* Today: electric hypercars about 1,900 hp (e.g. Rimac Nevera, 1,914 hp; 412 km/h); about 1.5 billion cars worldwide (estimate).
* Word timings are estimated (silence gaps + phoneme counts), not forced alignment.

## Fonts
All from Fontsource / Google Fonts (SIL OFL): IM Fell English, Limelight, Fredoka, Pacifico, Monoton, Orbitron, Space Grotesk, Cinzel, Caveat Brush, VT323, Alfa Slab One, Shrikhand, Bungee, Nunito, Press Start 2P.

## Additions for the full episode
* Mascot **Sandy** (hourglass with legs): original Pagesand character, drawn in code (`video/src/pagesand/car/sandy.tsx`). Voice: Kokoro `bf_lily`.
* New facts: Bridget Driscoll 1896, Ralph Nader 1965 / 1966 safety act, Prius 1997, DARPA Grand Challenge 2004, robotaxis 2026. Sources in `research.md`.
* Music/SFX: all made in code by `pagesand/scripts/make_era_music.py` (no third-party audio).
* Voices: Kokoro-82M (Apache-2.0): bm_george, bm_lewis, am_michael, am_puck, af_bella, bf_emma, af_sarah, am_fenrir, bf_lily.
