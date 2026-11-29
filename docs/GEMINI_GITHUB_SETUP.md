# Koppla Google Gemini till GitHub-repot AI_weekly (samma flöde som med Claude)

## Så fungerar uppsättningen idag
- **Repot** `Funnylookingclouds/AI_weekly` innehåller allt:
  - Remotion-projektet (`video/`)
  - skripten (`scripts/`: TTS, rendering, release)
  - avsnittsfilerna (`scripts/episodes/*.json` + `*.words.json`)
  - instruktionsfilen `CLAUDE.md`
  - de färdiga filmerna (`output/`, korta videor) och GitHub Releases (långa filer)
- **AI-agenten** arbetar i en maskin med repot klonat. Den:
  1. läser `CLAUDE.md`,
  2. skriver manus,
  3. kör `scripts/tts.py` (ElevenLabs) och renderar med Remotion + ffmpeg,
  4. committar och pushar till en arbetsbranch,
  5. startar workflowet `.github/workflows/release.yml` för stora filer.
- **ElevenLabs-nyckeln** ligger aldrig i repot. Den läses från miljövariabeln `ELEVENLABS_API_KEY`.

Gemini kan göra samma sak på tre sätt. **Rekommendation: A för det dagliga arbetet, plus C för långa renderingar.**

---

## A) Gemini CLI på din egen dator (närmast det vi gör här)
Gemini CLI är Googles öppna terminalagent. Den kan läsa och ändra filer, köra kommandon och använda git, precis som Claude Code.

1. **Installera verktygen:** Node 20+ (vi kör 22), Python 3, ffmpeg och git. Installera också GitHub CLI `gh` och logga in med `gh auth login`.
2. **Klona och installera:**
   ```bash
   git clone https://github.com/Funnylookingclouds/AI_weekly.git
   cd AI_weekly && git checkout claude/ai-veckonyheter-youtube-shorts-s4pb6h
   cd video && npm ci && cd ..
   ```
3. **ElevenLabs-nyckel:** sätt den lokalt, aldrig i repot och aldrig i chatten:
   `export ELEVENLABS_API_KEY=...` (lägg den gärna i `~/.bashrc` / `~/.zshrc`).
4. **Instruktionsfil:** Gemini läser `GEMINI.md` på samma sätt som Claude läser `CLAUDE.md`. Skapa den:
   `cp CLAUDE.md GEMINI.md` och lägg till `docs/HANDOFF_GEMINI.md` sist (bakgrund och de senaste avsnitten).
5. **Installera och starta Gemini CLI:** `npm install -g @google/gemini-cli`, kör sedan `gemini` i repomappen och logga in med ditt Google-konto (eller en Gemini API-nyckel).
6. **Ge den uppgifter som vanligt**, till exempel:
   *"Följ GEMINI.md. Gör veckans avsnitt: research → manus (vänta på mitt OK) → tts.py → rendera med scripts/render_episode.sh → spara i output/videos/ → commit & push."*
7. **Releaser:** från din egen dator finns inte spärren för taggar som min molnsession har. Gemini kan köra:
   `gh release create <tag> <filer> --title "..." --notes-file notes.md`
   Alternativt kan den använda `scripts/publish_release.sh` plus workflowet (`gh workflow run release.yml -f manifest=release/<tag>.json`).

**Bra att veta:**
- **Renderingstid:** den beror på datorn. En Short tar 10–45 min, en 8-minutersdokumentär 1–2 h på 4 kärnor.
- **Chromium:** Remotion laddar ner sin egen Chromium första gången.
- **Branch-hygien:** låt Gemini jobba på en egen branch, till exempel `gemini/...`, och slå ihop via pull request. Då krockar inte Claude och Gemini.

---

## B) Jules (Googles kodagent i molnet)
Jules kopplas till GitHub via en GitHub-app: du väljer repo och branch, och Jules arbetar i en egen virtuell maskin och lämnar ändringar som pull request.
- **Passar för:** kodändringar som nya scener, grafik och komponenter, samt nya avsnittsfiler.
- **Mindre lämplig för:** att rendera långa filmer i Jules maskin (tid och resurser är begränsade). Kombinera med C, så renderar GitHub åt den.
- **ElevenLabs-nyckeln:** lägg den som hemlighet eller miljövariabel i Jules inställningar. Klistra aldrig in den i en prompt.

---

## C) Rendering i GitHub Actions (fungerar med alla AI-verktyg)
GitHub renderar på egna servrar. Agenten, oavsett om det är Gemini, Jules eller Claude, behöver då bara committa avsnittsfilerna och starta ett workflow.
1. Repo → **Settings → Secrets and variables → Actions → New repository secret:** `ELEVENLABS_API_KEY`.
2. Lägg till ett workflow, till exempel `.github/workflows/render.yml`, som vid `workflow_dispatch` (med indata `episode-id`, `module`, `composition`):
   - installerar Node, ffmpeg och Python,
   - kör `npm ci` i `video/`,
   - kör `python3 scripts/tts.py scripts/episodes/<id>.json temp/<id>` med hemligheten som miljövariabel,
   - renderar med `scripts/render_episode.sh` (Shorts) eller `scripts/render_doc_chunks.sh` (dokumentärer),
   - laddar upp resultatet som GitHub Release (`gh release create`) eller committar det till `output/videos/`.
3. Agenten startar renderingen med `gh workflow run render.yml -f episode-id=... -f module=...`.
   Alternativt gör du det själv via **Actions → Run workflow**.

**Begränsningar:**
- **Datorkraft:** standardmaskinerna har 2–4 kärnor och ett jobb får köra högst 6 timmar. Det räcker för Shorts och för dokumentärer på cirka 8 min.
- **Gratisminuter:** privata repon har en begränsad mängd per månad, och en dokumentär kan ta 2–3 timmar.

---

## Viktiga regler att ta med (finns i CLAUDE.md, ska till GEMINI.md)
- **Godkännande:** manus och storyval godkänns alltid av dig innan röst och animation.
- **Påståenden:** obekräftade påståenden formuleras som påståenden, och illustrationer märks "ILLUSTRATION".
- **Ljud:** −14 LUFS.
- **Format:** Shorts i 9:16, 60 fps, ≤ 58 s, ~40 MB. Dokumentärer i 16:9, 30 fps, ≥ 8:00.
- **Leverans:** commit + push, permalänk med commit-SHA, filnamn enligt `output/videos/<kategori>_<n>_<slug>.mp4`, och YouTube-beskrivningen klistras in i chatten.
- **Nycklar:** aldrig i repot eller chatten.
