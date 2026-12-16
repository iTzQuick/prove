# Blocking Studio — regia 3D per Higgsfield

Editor 3D da browser per **dirigere una scena con forme e manichini** e trasformarla in materiale pronto per Higgsfield: frame puliti, video di blocking, location pack, prompt Seedance 2.5 / Cinema Studio 4.0 / Kling 4.0 / Veo 3.1, asset bible e shot list.
Le regole di scrittura seguono la skill **Higgsfield Director**.

## Avvio

Non servono installazioni né build: basta un server statico.

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

Al primo avvio si apre una scena demo con due shot. *Progetto → Nuovo progetto* riparte da zero. Il lavoro si salva da solo nel browser; per conservarlo usa *Progetto → Salva progetto (.json)*.

## Su iPhone

Sul telefono l'app diventa una **modalità guidata a 5 passi**: ogni schermata mostra solo ciò che serve.

1. **Ambiente**: pulsanti grandi per aggiungere muri e arredi; tocchi un oggetto e lo trascini.
2. **Attori**: aggiungi i personaggi, scegli la posa, colleghi l'Element; "Braccia e gambe" per pose a mano.
3. **Camera**: inquadrature pronte (campo lungo, figura intera, piano medio, primo piano) e movimenti pronti (avvicina, allontana, laterale, gira attorno, gru, a mano): la camera si anima da sola.
4. **Azione**: play, cursore del tempo e "Segna posizione" per far muovere i personaggi; sotto c'è il testo che finirà nel prompt.
5. **Prompt**: scegli il modello e prendi prompt e file (primo frame, video di blocking, location vuota).

In alto ci sono annulla, lo shot corrente (tocca per cambiarlo o crearne uno nuovo) e il menu ⋯ per progetto e impostazioni.
Quando esporti si apre il menu Condividi di iOS; da Safari puoi usare *Condividi → Aggiungi alla schermata Home*.
`?layout=desktop` nell'indirizzo apre la versione completa.

## Arena (dalla mappa)

*Progetto → Carica arena (mappa)* apre un'arena costruita dalla piantina disegnata a mano:
- prato fiorito di circa 250 × 275 m;
- montagne frastagliate a nord e bosco a ovest;
- fiume che scende dalle montagne e finisce in un laghetto a sud-est;
- al centro un fiore di metallo dorato su una pedana bianca, con 24 pedane intorno;
- scudo ai bordi.

I 5 numeri della mappa sono i 5 shot: il numero è la posizione della camera, la freccia è dove guarda.
I pezzi sono nel menu *Aggiungi → Arena*. Per rigenerare il progetto: `node tools/make-arena.mjs`. Le misure della piantina sono in `src/arena-map.js`.
Nei prompt lo stile è descritto con parole generiche (paradiso artificiale, fiori saturi, design retro-futurista anni '70), senza nomi di film né di franchise.

## Persia (mappa low-poly)

*Progetto → Carica Persia (mappa low-poly)* apre l'intera città persiana costruita dagli Element low-poly di Higgsfield:
- città murata di circa 380 × 400 m con porta a sud, case in argilla con cupolette e torri del vento;
- **palazzo** con iwan turchese e oro, due minareti sul portale e cupola d'oro su base alta;
- **giardino del palazzo** (chahar bagh): vasca lunga, fontana ottagonale turchese, due file di cipressi, aiuole di rose rosse, viali in cotto, 12 lanterne accese, portale verso la piazza;
- **piazza** con portici a due piani e vasca centrale;
- **bazar coperto** con volte a campate e lame di sole, banco degli ottoni a sinistra, banco di tappeti e spezie a destra, tende zafferano e indaco; in fondo il portale turchese della **moschea** (cupola turchese, due minareti) con il santuario dalla cupola d'oro;
- **terrazza sul bazar** con due tende a righe, tre lanterne, panca, due giare e kilim viola arrotolato;
- fuori: dune, tre piramidi a sud-ovest, montagne blu a nord, nuvole sfaccettate e cielo al tramonto con il sole a ovest.

I 4 shot sono le 4 location Element: `SC01_SH01` aerea al tramonto (`@loc_lp_persia_sky_sunset_v1`), `SC01_SH02` giardino all'ora blu (`@loc_lp_palace_garden_bluehour_v1`), `SC01_SH03` vicolo del bazar (`@loc_lp_bazar_alley_sunset_v1`), `SC01_SH04` terrazza (`@loc_lp_bazar_rooftop_sunset_v1`).
Ogni shot ha la sua **Location di questo shot** (tab *Shot*): vuota = usa quella del progetto. Il campo JSON `onlyPieces` dice quali pezzi sono davvero visibili nello shot, così il prompt non cita ciò che è coperto dai muri.
Principessa, Lova persiano, Djinn, tappeto volante e lampada magica sono già sulla terrazza con il loro `@tag`, **nascosti**: tocca l'occhio nella lista *Scena* per usarli.
I pezzi sono nel menu *Aggiungi → Persia*. Per rigenerare il progetto: `node tools/make-persia.mjs`; le misure sono in `src/persia-map.js`.

## Videoclip Persia (9 shot)

*Progetto → Carica videoclip Persia* apre una sequenza di 68 s nella città low-poly. Lova è il protagonista e la Principessa lo guida; i personaggi e gli oggetti sono gli Element di Higgsfield.

1. La porta: crane dal deserto alla porta sud.
2. La via: frontale basso su Lova.
3. La piazza: lei lo chiama dalla vasca.
4. Il bazar: lei lo tira per mano tra i raggi di sole.
5. La terrazza: lei gli dà la lampada.
6. Il genio: inquadratura dal basso, il genio cresce dal fumo dietro Lova.
7. Il tappeto: decollo verso la moschea.
8. Il volo sulla città al tramonto, con le piramidi sullo sfondo.
9. Il giardino all'ora blu: atterraggio alla fontana davanti al palazzo.

Per rigenerarlo: `node tools/make-persia-clip.mjs`.

## Lova City (città del videoclip, scala reale)

*Progetto → Carica Lova City (scala reale)* apre la città low-poly al neon del videoclip L.O.V.A., ricostruita dalla galleria Higgsfield in metri veri (1 unità = 1 m). È larga circa 720 × 720 m, più il downtown, che arriva a 1,4 km.
- **Ocean Boulevard:** 4 corsie da 3,5 m con la doppia linea gialla, marciapiedi da 6 m, palme reali di 11-15 m, lampioni, strisce pedonali e semafori a ogni incrocio. -Z va verso il downtown e il sole che tramonta in fondo al viale.
- **Negozi bassi** in mattoni e stucco, di 2-3 piani, con strisce al neon rosa e ciano, tende e insegne verticali.
- **Monorotaia sopraelevata:** impalcato a 9 m, portali sui marciapiedi, treno bianco a 3 carrozze e ponte che scavalca il boulevard.
- **Neon Street:** la via sotto la monorotaia, con asfalto bagnato, facciate scure con contorni al neon, ologrammi e grate del vapore.
- **Torre LOVA Studio** in vetro:
  - all'attico, a 50,4 m, lo **studio di registrazione**: mixer davanti alla vetrata sullo skyline, cabina vocale con fonoassorbente e microfono, divano rosso, cassa gigante, lounge con divano beige, soffitto al neon rosso e magenta, corridoio con l'ascensore rosso;
  - sul tetto la **terrazza** con parapetto in vetro;
  - al piano terra l'ingresso illuminato di rosso con il pulsante.
- **Residenza bianca** ad angoli arrotondati. Al sesto piano (16 m) c'è la **camera rosa**: letto queen, onda al neon sopra la testiera, vetrata a tutta altezza sulle torri.
- **Torri bianche rotonde** con i balconi ad anello, torri ritorte, grattacieli in vetro e il **downtown** in fondo al viale.

Per ora il progetto contiene **solo l'ambientazione**: niente personaggi, niente auto, niente scritte.
Gli 8 shot sono inquadrature vuote dei luoghi:
1. il boulevard al tramonto;
2. la vista aerea;
3. Neon Street di notte;
4. lo studio;
5. la terrazza;
6. la camera rosa;
7. il boulevard dal marciapiede;
8. l'ingresso dello studio.

Gli shot notturni accendono il cielo stellato con `showKinds` e `hideKinds`: un campo dello shot che mostra o nasconde pezzi solo in quello shot.
Le palme reali (tronco con anelli e chioma di fronde seghettate) e la coupé rossa sono **scolpite** (vedi *Scultura da codice*). La coupé resta disponibile in *Aggiungi → Lova City* (4,8 × 1,9 × 1,35 m, interni rossi), ma non è nel progetto.
Per rigenerare il progetto: `node tools/make-lova.mjs`. Le misure sono in `src/lova-map.js`, la geometria in `src/lova.js`.

## Torino (centro a scala reale)

*Progetto → Carica Torino (centro reale)* apre il centro storico di Torino in metri veri, circa 3 × 2 km, dalla Crocetta e da Porta Susa fino alla Gran Madre:
- **Edifici:** ogni edificio sta sulla sua **sagoma reale di OpenStreetMap**, con cortili interni, altezza dai piani reali dove è indicata e tetti a padiglione in coppi. Le facciate hanno finestre e persiane e il piano terra ha i negozi.
- **Portici percorribili** sui fronti stradali di via Roma, via Po, via Cernaia, via Pietro Micca, corso Vittorio a Porta Nuova e delle piazze porticate.
- **Strade, piazze e verde:** strade, marciapiedi, piazze pedonali e giardini sono quelli reali di OpenStreetMap, come i binari del tram, che seguono il tracciato GTT. Lampioni e auto parcheggiate stanno lungo i cordoli veri.
- **Alberi:** 6.511, nelle posizioni del censimento comunale, con altezza e specie reali.
- **Monumenti** nella posizione reale:
  - Mole Antonelliana (167,5 m), Palazzo Madama, Palazzo Reale con la cancellata e i Dioscuri, San Lorenzo
  - Duomo con campanile e Sindone, Palazzo Carignano, Teatro Regio, Torre Littoria
  - piazza San Carlo con le chiese gemelle e il Caval 'd Brons, Porta Nuova, Gran Madre, Monte dei Cappuccini, Consolata, Porta Palatina
  - mercato di Porta Palazzo, Mastio della Cittadella, colonna di Vittorio Emanuele II e monumento del Frejus
- **Intorno:**
  - il Po con i Murazzi e i ponti Vittorio Emanuele I, Umberto I e Regina Margherita
  - la collina con i boschi e Superga, il Valentino, il resto della città in versione semplificata
  - i grattacieli Intesa Sanpaolo e Regione con il Lingotto, le **Alpi** innevate all'orizzonte

La mappa segue il reticolo delle strade e non il nord geografico. -Z va verso Porta Palazzo lungo via Roma, cioè a 26,5° rispetto al nord vero; +X va verso il Po lungo via Garibaldi. L'origine è piazza Castello.
I pezzi sono nel menu *Aggiungi → Torino*. Auto, lampioni e alberi sono pezzi separati: puoi nasconderli con l'occhio nella lista *Scena*.

**Dati:** © contributori di OpenStreetMap (licenza ODbL) per edifici, strade, piazze e verde; censimento delle alberate del Comune di Torino; linee GTT; misure da Wikipedia.
**Per rigenerare:** `python3 tools/torino/osm.py` legge `tools/torino/data/torino_osm.json.gz`, cioè i dati dell'API OSM scaricati a riquadri. Lo script rigenera prima la base del reticolo (`export.py` + `streets.py`) e poi scrive `src/torino-data.js`. Dopo, `node tools/make-torino.mjs` scrive il progetto. Serve `pip install shapely`.

## Cosa fa

| Area | Funzioni |
|---|---|
| Scena | Manichini articolati (17 articolazioni, 15 pose preset, altezza fissa, colore = identità), forme (cubo, sfera, cilindro, cono), set (muri, porta, finestra, scale, colonne, tavolo, sedia, divano, letto, albero, lampada pratica), oggetti (auto, telefono, bottiglia, valigetta) |
| Regia | Gizmo sposta/ruota/scala, modalità **Posa** (clic su un arto e lo ruoti), vista libera o **Camera shot** con formato 16:9 / 9:16 / 21:9 / 1:1, griglia dei terzi, lente in mm, 10 rig camera |
| Tempo | Timeline per shot con key per oggetti e camera (trascinabili), play/loop, beat d'azione in secondi interi |
| Luce | Preset del Director's Panel (Window, Contre-jour, Silhouette, Overhead fall, Soft cross, Practicals) orientati rispetto alla camera, più regolazione manuale |
| Prompt | Prompt video a sezioni (References, Style, Scene, Characters, Location, First frame, Action, Camera, Physics, Lighting, Audio, Locks), keyframe start/end, sheet Element, prompt location, impostazioni + costo indicativo, rischi |
| Export | Start/end frame PNG senza griglia né gizmo, depth map, **video di blocking** (MP4/WebM) da usare come `@Video 1`, location pack vuoto (3 viste), shot list Markdown, pacchetto JSON per shot |

## Come si lavora (flusso consigliato)

1. **Progetto**: look, style lock, `@tag` della location, descrizione e ora del giorno.
2. **Blocca il set** con muri e arredi. **Aggiungi i manichini**, uno per personaggio, ognuno con un colore diverso, il suo `@tag` Element, la descrizione fissa e l'altezza.
3. **Camera shot** (`V`): inquadra col mouse e scegli lente e rig nel tab *Shot*. Premi `C` per i key camera.
4. **Anima**: seleziona un personaggio, porta la timeline al secondo giusto, muovilo o mettilo in posa e premi `K`. Ogni modifica successiva crea o aggiorna il key.
5. **Azione**: il tab *Azione* genera i beat dai keyframe. Puoi riscriverli in inglese, una sola azione per intervallo.
6. **Prompt Higgsfield**:
   - tab *Elements* → crea gli Element;
   - tab *Location* → con *Esporta → Location pack* crei l'Element location;
   - tab *Keyframe* → con *Esporta → Start frame* crei il keyframe realistico;
   - tab *Video* → bozza a 480p con start frame + `@Video 1` + prompt, poi la versione finale.

Il prompt sa da solo **chi è in campo** e conta solo quello. È la regola della skill: ciò che è fuori campo non esiste. Mappa il colore di ogni manichino sul suo `@tag`, così il video di blocking guida camera e blocking senza che il modello ne copi forme o materiali.

## Collegamento al connettore Higgsfield

Il browser non può chiamare Higgsfield direttamente: fa da ponte Claude, in una sessione collegata al connettore.

- **Libreria Elements**: `higgsfield/elements.json` (sincronizzato dal connettore, escluso da git) oppure *Progetto → Importa libreria Elements*. Il campo @tag suggerisce i tuoi Element, segnala con ✓/⚠ se esistono e compila descrizione e altezza dall'Element.
- **Prompt Higgsfield → tab Connettore**: parametri pronti per `generate_image` (keyframe GPT Image 2.6, Element come `<<<id>>>`) e `generate_video` (Seedance 2.5 / Cinema Studio 4.0, `omni_reference`, start frame, Element come `@Image N`, blocking come `@Video 1`, bozza a 480p).
- **Esportatore**: `node tools/handoff.cjs [progetto.json] [--shots SC01_SH02]` crea `handoff/<SHOT>/` con blockout PNG, video di blocking e `request.json`.
- Poi chiedi a Claude, ad esempio, *"genera keyframe SC01_SH02"* o *"genera bozza SC01_SH02"*. Claude carica i file, risolve gli Element, ti mostra il costo e **chiede conferma prima di spendere crediti**. La procedura è in `CLAUDE.md`.

## Scorciatoie

`W` `E` `R` sposta/ruota/scala · `P` posa · `K` key oggetto · `C` key camera · `V` vista libera/camera · `F` centra · `Spazio` play · `←` `→` scorri (Shift = 1 s) · `Ctrl+Z` / `Ctrl+Shift+Z` · `Ctrl+D` duplica · `Canc` elimina

## Scultura da codice

`src/sculpt.js` è un piccolo motore di scultura: ogni oggetto è una **ricetta** JSON, cioè una forma base più una lista di operazioni, come in uno strumento di sculpt.

- Forme base: `box`, `sphere`, `cylinder`, `lathe` (profilo ruotato), `loft` (sezioni morbide lungo un asse, ad esempio una carrozzeria), `tube` (percorso curvo con raggio variabile, ad esempio un tronco), `ribbon` (foglia o tessuto con piega e bordo seghettato), `plane`.
- Pennelli `brush`: `draw`, `inflate`, `grab`, `flatten`, `pinch`, `smooth`, `crease`. Hanno caduta morbida o netta e possono essere specchiati.
- Operazioni sulla mesh: `smooth`, `subdivide`, `noise`, `taper`, `twist`, `bend`, `scale`, `translate`, `rotate`, `clamp`.
- `paint` colora i vertici in una zona.

Un **modello** è fatto di parti. Ogni parte ha posizione, rotazione, materiale, specchio e copie. I modelli pronti sono in `src/sculpt-library.js` (`coupe`, `palm`). Per vederli in anteprima: `node tools/sculpt-view.cjs palm --out palma.png` genera 4 viste, con una griglia di 1 m e una persona di 1,8 m, e stampa le misure reali.

## Struttura

```
index.html          interfaccia
css/style.css       stile
src/main.js         viewport, selezione, gizmo, timeline, inspector, modale
src/mannequin.js    manichino articolato e pose
src/objects.js      forme, set e oggetti
src/anim.js         keyframe, interpolazione, lente/campo visivo
src/prompt.js       analisi della scena e scrittura dei prompt Higgsfield
src/arena*.js       kit Arena (piantina + pezzi)
src/persia*.js      kit Persia low-poly (piantina + pezzi)
src/lova*.js        kit Lova City, città al neon a scala reale (piantina + pezzi)
src/sculpt.js       motore di scultura (ricette: forme base + pennelli)
src/sculpt-library.js modelli scolpiti (coupé, palma reale)
src/export.js       frame puliti, depth, video di blocking, location pack
vendor/three/       Three.js r160 (MIT)
```

Note: costi e limiti dei modelli sono indicativi (Higgsfield cambia spesso). Fa fede il pulsante *Generate*. Se Higgsfield rifiuta un video WebM, convertilo in MP4.
