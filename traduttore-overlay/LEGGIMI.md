# Traduttore a schermo (inglese → italiano)

Traduce in italiano i sottotitoli e i menu di un gioco, in tempo reale e **senza internet**.
**Non modifica il gioco e non entra nei suoi file**: legge lo schermo, come farebbe OBS,
e mostra la traduzione in una barra sopra il gioco.

## Cosa serve
- Windows 10 (versione 2004 o successiva) oppure Windows 11
- Python 3.11 o più recente: <https://www.python.org/downloads/>
  ⚠️ durante l'installazione spunta **"Add python.exe to PATH"**
- Internet **solo per l'installazione** (circa 300 MB tra librerie e modello)

## Installazione (una volta sola)
1. Scarica e scompatta questa cartella dove vuoi, per esempio sul Desktop.
   **Non** metterla nella cartella del gioco: non serve.
2. Fai doppio clic su **`installa.bat`** e aspetta il messaggio "Fatto!".

## Come si usa
1. Nelle impostazioni video del gioco scegli **"Finestra senza bordi"** (Borderless / Fullscreen Borderless).
   Con lo schermo intero esclusivo la barra non resta visibile sopra il gioco.
2. Fai doppio clic su **`avvia.bat`** e lascia aperta la finestra nera: lì vedi cosa legge e come lo traduce.
3. Avvia il gioco e, quando compare il primo sottotitolo, premi **F9** e trascina il mouse
   sulla zona dei sottotitoli. Prendi un rettangolo largo, che contenga anche due righe di testo.
   La zona viene ricordata per le volte successive.

| Tasto | Cosa fa |
|---|---|
| **F9** | scegli la zona dei sottotitoli |
| **F7** | traduci una volta un'area a scelta (menu, obiettivi, documenti...) |
| **F8** | pausa / riprendi |
| **Ctrl+F10** | esci |

## Personalizzazione
- **`nomi.txt`**: nomi da non tradurre. Senza questa lista "Price" diventerebbe "Prezzo".
  Se vedi un nome tradotto male, aggiungilo qui e riavvia il traduttore.
- **`config.json`** (si crea dopo il primo F9), si modifica con il Blocco note:
  - `"posizione_barra"`: `"copri"` (sopra il testo inglese, è l'impostazione predefinita), `"sopra"` o `"sotto"`
  - `"dimensione_testo"`: grandezza delle lettere (predefinita 24)
  - `"opacita"`: da 0.3 (trasparente) a 1.0 (piena)
  - `"tasti"`: per cambiare i tasti, per esempio `"pausa": "f6"`

## Se qualcosa non va
- **I tasti non rispondono mentre gioco** → chiudi il traduttore e avvia `avvia.bat` con
  tasto destro → *Esegui come amministratore*.
- **La barra non si vede** → controlla di aver messo il gioco in "finestra senza bordi".
- **Legge male o non legge** → rifai F9 prendendo una zona un po' più grande.
  Se i sottotitoli del gioco hanno lo sfondo, attivalo: l'OCR legge meglio.
- **Il testo tradotto compare sopra i sottotitoli invece che al loro posto** → il tuo Windows
  è più vecchio della versione 2004. Funziona comunque, ma il testo inglese resta visibile.

## Note
- La traduzione è automatica: è comprensibile e quasi sempre corretta, ma non è perfetta come una
  traduzione professionale. Le frasi già tradotte vengono salvate in `cache_traduzioni.json`, così
  la seconda volta compaiono subito.
- Modello di traduzione: OPUS-MT en→it (Helsinki-NLP, licenza CC-BY 4.0). OCR: RapidOCR (Apache 2.0).
