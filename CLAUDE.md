# Blocking Studio — note per Claude

Editor 3D da browser (Three.js, nessuna build) che produce prompt e richieste per Higgsfield.
Parla con l'utente in italiano; prompt, tag e descrizioni Element in inglese. Per regole di prompt
e routing dei modelli usa la skill `higgsfield-director`.

## Struttura
- `index.html` + `src/viewer.js` — il sito: **solo visualizzatore** di Lova City (punti di vista dagli shot di
  `projects/lova.blocking.json`, tramonto/notte, orbita/cammina). Richiesta dell'utente: vuole solo guardare l'ambiente.
- `editor.html` + `src/main.js` — editor completo, non collegato dal sito; lo usano `tools/handoff.cjs` e `tools/location-pack.cjs`.
- `src/prompt.js` — analisi scena e prompt; `buildMcpRequests()` crea i parametri per il connettore.
- `src/main.js` — UI; `window.blocking` è l'API headless usata da `tools/handoff.cjs`.
- `tools/handoff.cjs` — esporta per ogni shot blockout PNG, video di blocking e `request.json` in `handoff/<SHOT>/`.
- Ogni shot può avere `loc` (`tag`, `desc`, `time`) e `onlyPieces`: `shotLoc()` in `prompt.js` sceglie la location dello shot.
- `src/lova-map.js` + `src/lova.js` — Lova City (città al neon del videoclip L.O.V.A., metri veri, -Z = boulevard verso il sole);
  `tools/make-lova.mjs` scrive `projects/lova.blocking.json`. Gli shot possono avere `showKinds`/`hideKinds` (pezzi
  accesi o spenti solo in quello shot, es. `lova_sky_night`); con pezzi `lova_*` la camera usa near 0,15 m.
- `src/sculpt.js` + `src/sculpt-library.js` — scultura da codice: ricette JSON (base `loft`/`tube`/`ribbon`/`lathe`/... + op
  `brush`, `smooth`, `subdivide`, `noise`, `twist`, `bend`, `paint`), modelli a parti (`copies` `[x,y,z,yaw,pitch]`, `mirror:'x'`).
  Per guardare un modello: `node tools/sculpt-view.cjs <nome|model.json> --out x.png` (4 viste, griglia 1 m, persona 1,8 m).
  Lova City usa `sculptGeometry(RECIPES.palmTrunk/palmFrond)` istanziate per le palme e `SCULPTS.coupe` per `lova_car`.
  `src/sculpt-studio.js`: arredi dello studio (poltrona, divani/poltrone, casse, microfono, cuffie, leggio, tavolini, tappeti, piante,
  sgabelli, sedie, lampade, chitarre, biliardo), rifatto sui riferimenti dell'utente; `studio()` in lova.js (regia, cabina, salotto,
  zona living/cucina) usa `placeSculpt`/`inFrame` e luci puntiformi, che il viewer accende solo con la camera dentro il pezzo. Per controllare una vista: `window.viewer.look(p, target, focal)`.
- `higgsfield/elements.json` — copia locale della libreria "My elements" (git-ignored: contiene progetti dell'utente).

## Connettore Higgsfield: procedura
Comandi tipici dell'utente: "aggiorna libreria", "genera keyframe SC01_SH02", "genera bozza SC01_SH02", "finalizza SC01_SH02".

1. **Libreria Elements** ("aggiorna libreria"): `elements_search` (size 100, segui `cursor`) → riscrivi
   `higgsfield/elements.json` come `{source, synced, elements:[{id,name,category,description}]}`.
2. **Progetto**: l'utente salva il progetto (Progetto → Salva .json) nel repo, oppure usa la demo.
   `node tools/handoff.cjs [progetto.json] --shots SC01_SH02` → `handoff/SC01_SH02/`.
   Leggi `request.json` → `higgsfield` (`keyframe`, `video`, `missing`, `notes`).
   Se `missing` non è vuoto, dillo prima di generare.
3. **Risolvere i segnaposto** in `medias[].value`:
   - `upload:<file>` → `media_upload` (filename) → `curl -X PUT --upload-file handoff/<SHOT>/<file> "<upload_url>"` → `media_confirm` (type image/video).
   - `element:<id>` → `elements_get` → `image_url` → `media_import_url` → media_id.
   - `job:<SHOT>_keyframe_start` → job_id del keyframe approvato dall'utente.
   I `<<<element_id>>>` nel prompt del keyframe restano così (gpt_image_2_6 li risolve).
4. **Costo prima di tutto**: `estimate_image_cost` / `estimate_video_cost` con gli stessi params; riporta il
   costo e **chiedi conferma**. Mai generare né spendere crediti senza un sì esplicito per quella richiesta.
   Non impostare `use_unlim` se l'utente non lo chiede.
5. **Ordine**: keyframe (`generate_image`) → l'utente approva → bozza video (`generate_video`, 480p, `draft: true`
   su Seedance) → l'utente approva → finale (Seedance: `draft_job_id` + risoluzione finale entro 7 giorni;
   CS4: rigenera alla risoluzione finale). Aspetta con `jobs_wait`, controlla inizio/metà/fine.
6. **Preferenze**: prima della prima generazione `get_preferences`; non creare progetti se `auto_create_project` è false.

## Limiti noti
- Gli id del Director's Panel di Cinema Studio 4.0 (`genre_id`, `camera_lens_id`, ...) non sono elencati dal
  connettore: per questo il prompt via connettore scrive per esteso stile, lente e luce.
- Con `start_image` + `image_references`, la numerazione `@Image N` conta solo le `image_references`
  (scelta da verificare sul primo risultato reale).
- Kling 4.0 e Veo 3.1: solo prompt da interfaccia web, nessuna richiesta via connettore.

## Musica e videoclip
- `python3 tools/song-analyze.py <audio> [--lang it --prompt "parole note"]` → `music/<nome>.json`: BPM, battute, sezioni,
  energia, testo con i tempi (librosa + faster-whisper, `pip install -r tools/requirements-audio.txt`). Testo misto
  ita/eng/spa: usa `--lang it` + `--prompt` (non traduce); senza, il rilevamento lingua sbaglia. Il testo scritto
  dall'utente vale più della trascrizione.
- `python3 tools/lyrics-align.py <audio> <testo.txt>` → `<testo>.json`: mette a tempo il testo scritto dall'utente riga per riga
  (`start`, `end`, `sure`; righe con `sure` < 0,5 sono stimate). Usalo al posto della trascrizione quando c'è il testo.
- `music/` è git-ignored (audio e testi inediti dell'utente). Storia e piano di UNDRESSED: `music/undressed-storia.md`.

## Set di ripresa (videoclip solo col software)
- `film.html?scene=<id>` + `src/film.js`: rendering fotogramma per fotogramma. Ogni fotogramma è la media di N campioni
  (`samples`, default 24): obiettivo spostato nel diaframma (profondità di campo vera, focale su sensore full frame 16:9,
  f/stop), otturatore 180° (mosso), jitter dei pixel (anti-aliasing), sole a disco (ombre morbide); poi bloom, grana, vignetta.
  I valori Inf/NaN dei riflessi vanno scartati prima dell'accumulo (altrimenti blocchi neri dal bloom).
- `src/film-scenes.js`: sequenze (attori con `rig`, `outfit`, `clips`, `path`, `timeScale`; shot con `follow`, offset nel
  sistema dell'attore (+Z avanti, +X sua sinistra), `focal`, `fstop`, `focus`). Tempi a battute (136 BPM per UNDRESSED).
- `src/film-figure.js`: personaggi low poly a pezzi rigidi appesi alle ossa Mixamo (`OUTFITS`: andres, nina, kai, roxy, lu).
  La velocità di camminata si misura dal piede a terra (niente scivolamento) e i passi partono dall'appoggio del tallone.
- Scene più ricche (`undressed-auto`): `props` (veicoli, `drive` su percorso con accelerazione/frenata, `glass` = vetri
  trasparenti col tetto opaco), attori con `ride` (seduti: `seat` nel sistema del veicolo, -Z = muso, -X = lato guida, `pose`
  `POSES.sit`), `reach` (mani su un punto, IK a due ossa: volante `WHEEL`, telefono all'orecchio), `show` [t0,t1], `at`/`yaw`
  fissi; shot `in:'car'` (camera nel sistema del veicolo), `target` = attore o veicolo, `split:[A,B]` (split screen),
  `glitches` [{t,dur}] (glitch digitale in post). Outfit `lova`/`kringe` provvisori, `girl` dalla reference dell'utente.
- Regole di ripresa e luce in `docs/cinematografia.md` (lato corto, rapporti chiave:riempimento, linea dei 180°, sguardi
  nello split, lenti per intenzione, tagli sulle battute `bar(n)`). Nel set: `rig` per scena/shot (`key` `side:'short'`,
  `rim`, `fill`, `point` pratiche, `glow` dal ciondolo o `piece:'phoneScreen'`), `light` per shot, `focus:[[t,soggetto|m],...]`
  (rack focus), `lag` (camera car / panoramica in ritardo), `fx` (smaterializza/rimaterializza a frammenti), `glow` (ciondolo),
  `ride.enter` (sale in auto), `look` attore (`at`/`w` a chiavi: testa verso un punto), shot `mirror:true` (visto nello
  specchietto retrovisore: immagine ribaltata nella cornice), prop `parts` (portiere), `at`/`rot`/`reach` a chiavi, `sitAt`, `noCity` + `src/film-sets.js`
  (stanza reale del prologo, rivista SWAG), `audio.delay` (la canzone parte dopo il prologo). Auto: `SCULPTS.camaro`
  (`src/sculpt-camaro.js`, chiusa, `doorL`/`doorR`). Mixamo: +X del modello = sua sinistra (mano destra a -X nel suo sistema).
- UNDRESSED: `undressed-prologo` (PRO=26 s + 2 s di canzone) poi `undressed-auto --frames 48-1022` (dal teletrasporto a 2,0 s).
- Motion capture: `sh tools/fetch-mocap.sh` → `assets/mocap/` (git-ignored, licenza Mixamo).
- `node tools/film-render.cjs <scena> [--stills 0,60] [--samples 24]` → `film/<scena>.mp4` con l'audio (`film/` git-ignored).
  Swiftshader: ~15 s a fotogramma in 1080p con 24 campioni; per controlli veloci `--samples 1 --stills ...`.

## Test
Server: `python3 -m http.server 8765`; Playwright è preinstallato (`require('playwright')`).

## Aggiornamenti e cache del telefono
Dopo ogni modifica ai file dell'app esegui `node tools/stamp-version.cjs` prima del commit: mette una versione
negli URL di CSS e moduli (import map), così Safari e l'app sulla schermata Home scaricano i file nuovi.
La versione è nel `<meta name="app-version">` di index.html ed editor.html.

## Versione online (claude.ai)
Link privato: https://claude.ai/artifact/9PLHmeN6d7aX3WbCzYDxVJ
Per aggiornarla: `node tools/stamp-version.cjs && node tools/build-artifact.cjs` (costruisce il visualizzatore), poi ripubblica
`dist/artifact/index.html` con gli stessi `files` (src/*.js, projects/lova.blocking.json, higgsfield/elements.json).
Dentro claude.ai i download automatici sono bloccati: `deliverFiles` mostra i file in una finestra (salva con tasto destro / pressione lunga).
