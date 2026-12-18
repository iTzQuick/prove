# Regole di ripresa e luce (set di ripresa e prompt Higgsfield)

Regole pratiche che il set (`src/film.js`, `src/film-scenes.js`) applica, e che vanno usate per ogni scena del
cartone. Ogni scelta di camera o di luce deve avere un motivo narrativo: chi guardiamo, cosa prova, cosa deve capire
lo spettatore.

## 1. Perché un'inquadratura sembra "da videogioco"
- Camera inchiodata al soggetto (si muove insieme a lui senza ritardo né peso): è la camera di un gioco di guida.
- Grandangoli vicinissimi ai volti e alle cose: deformano e appiattiscono la recitazione.
- Movimenti senza motivo, sempre uguali, nessuna inquadratura ferma.
- Luce uguale ovunque (solo sole + cielo), nessun contrasto sui volti, nessuna fonte giustificata in scena.
- Nessun dettaglio (insert): solo campi medi e larghi.

## 2. Grammatica delle inquadrature
- **Campi** (dal largo allo stretto): campo lunghissimo (dove siamo) → campo lungo (chi, dove) → figura intera →
  piano americano → piano medio (dialogo) → primo piano (emozione) → primissimo piano / dettaglio (l'oggetto che conta).
  Una sequenza tipica apre larga e si stringe man mano che sale l'emozione; si riapre per respirare o cambiare luogo.
- **Insert**: l'oggetto della storia in dettaglio (il ciondolo, la rivista SWAG, la chiave, il telefono). Mostrano
  allo spettatore cosa deve notare.
- **Altezza della camera**: all'altezza degli occhi = neutra; dal basso = potere, sicurezza (Lova che arriva allo
  studio); dall'alto = fragilità, solitudine (la ragazza delusa, Lova in crisi alla scrivania).
- **Regola dei 180°**: tra due personaggi c'è una linea; tutte le camere della scena restano dallo stesso lato, così
  chi guarda a destra continua a guardare a destra. In macchina la linea passa tra Lova e Kringe: si gira dal lato
  del passeggero e dal cofano, senza scavalcare.
- **Sguardi (eyeline)**: nel controcampo gli sguardi si incontrano (uno guarda a destra, l'altro a sinistra). Nello
  split screen della chiamata: all'inizio si "guardano" (Lova a sinistra guarda verso destra, lei a destra verso
  sinistra); quando lui la liquida l'intesa si rompe: lei abbassa lo sguardo e si gira, le inquadrature smettono di
  combaciare.
- **Spazio di sguardo e di movimento**: lasciare aria davanti al volto e davanti alla macchina che corre.
- **Terzi**: occhi sulla linea del terzo superiore; il soggetto non al centro se non per scelta (simmetria = tensione).

## 3. Obiettivi (sensore full frame)
- 18-24 mm: ambienti, stanze piccole, camera dentro l'auto per mostrare lo spazio; mai attaccati ai volti.
- 28-35 mm: campo medio "naturale", steadicam che accompagna.
- 50 mm: piano medio onesto, come l'occhio.
- 85-135 mm: primi piani, dettagli da lontano, macchina in corsa compressa sullo sfondo (teleobiettivo da bordo strada).
- Diaframma: f/1.4-2.0 per isolare il volto (sfondo sfocato), f/2.8-4 per i due personaggi, f/5.6+ per i campi larghi.
- **Rack focus** (spostare il fuoco) per passare l'attenzione da un oggetto a un volto (dal ciondolo agli occhi di Lova).

## 4. Movimenti di macchina (sempre motivati)
- **Fissa** (cavalletto): per ascoltare, per i momenti sospesi; con panoramica lenta che segue il soggetto.
- **Carrello avanti (push-in)**: avvicinarsi = entrare nella testa del personaggio, sottolineare una presa di coscienza.
- **Carrello indietro (pull-out)**: rivelare, lasciare solo il personaggio.
- **Carrello laterale**: accompagnare chi cammina; con un primo piano di oggetti davanti (parallasse) dà profondità.
- **Gru / jib**: aprire su un luogo, salire per chiudere.
- **Steadicam**: seguire un personaggio con fluidità; **a mano**: tensione, urgenza, intimità (piccolo, lento).
- **Camera car**: un veicolo da ripresa affianca o precede l'auto; ha il suo peso e il suo ritardo, non è inchiodato.
  Varianti: affiancata al finestrino, davanti al cofano in carrello indietro, teleobiettivo da bordo strada con
  panoramica, bassa all'altezza della ruota per la partenza.
- I tagli cadono sul tempo (battere della battuta, 136 BPM = 1,765 s a battuta) e/o su un'azione (taglio sul movimento).

## 5. Luce
- **Luce motivata**: ogni luce ha una fonte credibile in scena (sole basso, lampione, insegna al neon, cruscotto,
  schermo del telefono, lampada della scrivania, il ciondolo che pulsa).
- **Chiave dal lato corto (short side)**: la luce principale illumina il lato del volto lontano dalla camera; il lato
  vicino resta in ombra. Modella il volto e dà profondità. Il set la mette da solo con `key: 'short'`.
- **Rapporto chiave/riempimento**: 2:1 (1 stop) commedia, luce morbida; 4:1 (2 stop) drammatico; 8:1 (3 stop) e oltre
  noir, crisi, notte. Prologo (crisi) 8:1; viaggio al tramonto 2:1-4:1; notte al neon 4:1 con colore.
- **Controluce / rim**: separa il personaggio dallo sfondo (sole basso dietro, neon dietro).
- **Colore**: contrasto caldo/freddo (sole arancio + ombre viola/blu; lampada calda + finestra fredda nel mondo reale).
- **Auto**: di giorno l'abitacolo è più scuro dell'esterno (fuori sovraesposto, dentro riempimento da pannello
  riflettente); di notte chiave dal cruscotto o dal telefono, luci della strada che scorrono sul volto. Niente luce di
  cortesia accesa (trasforma i vetri in specchi).
- **Practical**: lampade, schermi e insegne visibili nell'inquadratura che fanno davvero luce.

## 6. Applicazione a UNDRESSED (episodio 1)
- Prologo (mondo reale, realistico, solo ambiente): notte, stanza buia, unica lampada calda sulla scrivania (chiave
  dal lato corto, 8:1), finestra fredda blu dietro (controluce). Camera ferma e lenta; un push-in quando prende SWAG;
  insert della rivista e del ciondolo; rack focus dal ciondolo agli occhi. Quando il ciondolo pulsa, la sua luce rossa
  diventa la chiave.
- Smaterializzazione: Lova si scompone in frammenti nella stanza (luce rossa del ciondolo che esplode), taglio sul
  battere, si ricompone sul sedile della Camaro chiusa (frammenti che arrivano e si assemblano), luce del tramonto.
- Viaggio al tramonto: sole basso in controluce (rim arancio), riempimento viola dal cielo, rapporto 2:1-4:1.
- Chiamata: split screen con sguardi che si incontrano, poi si rompono; luce dello schermo del telefono sul volto di lei;
  lei ripresa sempre più dall'alto e più larga quando si sente sola.
- Arrivo allo studio: camera bassa, grandangolo moderato, Lova dominante.

Fonti consultate: StudioBinder (car scene, lighting ratios, key light), No Film School (car scenes, split screen
in The Social Network), Videomaker (lighting car interiors), Wolfcrow (scene in auto), Canon (side lighting).
