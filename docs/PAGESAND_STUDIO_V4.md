# @pagesand – Studio v4 "Living Pop-Up Book" (The Unfolded Files)

Serialized 5-part Shorts (9:16, 1080×1920, 60 fps, ~50–58 s) told by **Margin** (noir ink detective) and
**Kip** (origami daredevil). TTS always says the channel as **"Page and Sand"**.

## Files
| What | Where |
|---|---|
| Episode player (refs → frames, shots, transitions, captions, audio) | `video/src/v4/Episode.tsx` |
| `<PopUpBookHub/>` – book, cover slam, page turn, hinge-up `PopUp`, candle, desk, `@pagesand` tag | `video/src/v4/PopUpBookHub.tsx` |
| `<ParallaxWorld25D/>` – 4 Z planes (0.25 / 0.6 / 1.0 / 1.35), DOF, iso kit, `PortalDive` | `video/src/v4/ParallaxWorld25D.tsx` |
| `<RoughOverlay/>` – roughjs circles/arrows/threads/underlines, `InkStamp` + 4-frame shake, `InkLabel` | `video/src/v4/RoughOverlay.tsx` |
| `<DirectorCamera/>` – `BOOK_ESTABLISH`, `WORLD_25D_WIDE`, `WORLD_25D_MID`, `TIGHT_PORTRAIT`, `Lighting` | `video/src/v4/DirectorCamera.tsx` |
| Rigs (SVG, lip-sync, irregular blinks, saccades, line boil) | `video/src/v4/rigs/Margin.tsx`, `rigs/Kip.tsx`, helpers `life.ts` |
| Model sheet (Still `V4Rigs`) | `video/src/v4/RigSheet.tsx` |
| Sets | `video/src/v4/sets/BankLobby.tsx` (S01E03) |
| Episode = JSON + small scene module | `video/src/v4/episodes/s01e03.json` + `s01e03.tsx` |
| Words (draft or real TTS) | `video/src/v4/data/s01e03.words.json` |
| TTS script (2 voices) | `scripts/episodes/pagesand-s01e03-en.json` |
| Build | `scripts/build_pagesand.sh s01e03 [--draft]` |

## Rigs
* **Margin** `mood`: neutral · sceptical · stern · shocked · smug · grim. `pose`: hip · point · stamp · write.
  Sceptical/stern = **bristle** (ink spikes jitter on the silhouette + heavier line boil). Voice: Grampa Werthers `MKlLqCItoCkvdhrxgtLv`.
* **Kip** `mood`: happy · curious · panic · determined · shocked · sad. `pose`: idle · point · panic · balance · wave · cheer.
  `flat` 0..1 = pancake slapstick (set `kip.flatAt` on a shot). Voice: Odd Todd `SDARFhQygpPvpLh7Ad1B`.
* Both: `open/round/stress` from word timings (`lips()`), `look` (or automatic saccades), irregular blinks.

## Episode JSON
* Time refs: number (s) · `"seg:^"` segment start · `"seg:$"` end · `"seg:word"` · `"seg:word#2"` · plus `+0.2` / `-0.1`.
* `shots[]`: `{ at, set, cam, page?, target?, focus?, z?, in?: "slam"|"dive"|"whip"|"cut", portal?, margin?, kip? }` –
  actor specs inherit from the previous shot in the same set (`x, y, size, mood, pose, flip, hide, flatAt`).
* `cues{}`: named moments the set reacts to (sync blink, unmask, scan, …).
* `fx[]`: RoughOverlay items with `plane`: `screen` (default, fixed) · `stage` (moves with the cast) · `mid` (moves with the 0.6× plane).
* `props[]`: episode-specific pieces rendered by the scene module's `renderProp`.
* `end`: cliffhanger card (eps 1–4). Finale uses the book-close outro (to build: `BookClose`).
* Segment ids start with the speaker letter: `m…` = Margin, `k…` = Kip (drives lip-sync + caption accent).

## Rules baked in
Cold open at frame 0 (book slam + stamp, no logo intro) · BUT/THEREFORE beats · one background comment magnet per episode
(S01E03: sticky note "Applicant #1337 listed 'blinking' as a skill" + Kip's origami face hidden on the monitor wall) ·
claims labelled ("CLAIM: …", "ILLUSTRATION", "made-up example") · captions lower third, keyword mustard, active word
underlined in the speaker's colour (Margin brick red, Kip teal).

## Render
`npx remotion render src/index.ts PagesandS01E03 out.mp4 --gl=swangle` (config already sets swangle + headless shell).
≈ 3 300 frames at 60 fps.
