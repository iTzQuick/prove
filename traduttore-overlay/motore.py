"""Motore del traduttore: lettura del testo (OCR) e traduzione inglese -> italiano.

Tutto gira sul PC, senza internet. Questo file non dipende da Windows,
così si può provare anche da solo:  python motore.py immagine.png
"""

import json
import os
import re
import sys
import threading
from difflib import SequenceMatcher

import numpy as np

CARTELLA = os.path.dirname(os.path.abspath(__file__))
CARTELLA_MODELLO = os.path.join(CARTELLA, "modello")
FILE_NOMI = os.path.join(CARTELLA, "nomi.txt")
FILE_CACHE = os.path.join(CARTELLA, "cache_traduzioni.json")

# Etichette che precedono i due punti ma vanno tradotte (non sono nomi di personaggi).
ETICHETTE = {
    "objective": "Obiettivo",
    "new objective": "Nuovo obiettivo",
    "objective updated": "Obiettivo aggiornato",
    "objective complete": "Obiettivo completato",
    "mission": "Missione",
    "hint": "Suggerimento",
    "tip": "Suggerimento",
    "warning": "Attenzione",
    "note": "Nota",
    "location": "Luogo",
    "intel": "Informazioni",
    "radio": "Radio",
    "unknown": "Sconosciuto",
}

# Segnaposto usati per proteggere i nomi durante la traduzione.
# Nomi inventati che il traduttore lascia invariati (con "XQA" aggiungeva articoli: "l'Makarov").
SEGNAPOSTO = ["Zed", "Kip", "Nolo", "Tavi", "Brom", "Vesk", "Dov", "Ulm"]

_PREFISSO = re.compile(r"^\s*([A-Z][A-Za-z0-9'.\- ]{0,28}?)\s*:\s+(.+)$", re.S)
_FINE_FRASE = re.compile(r"(?<=[.!?])\s+(?=[\"'(\[]?[A-Z0-9])")


def simili(a, b, soglia=0.9):
    """True se due testi letti dall'OCR sono praticamente uguali."""
    if a == b:
        return True
    if not a or not b:
        return False
    return SequenceMatcher(None, a, b).ratio() >= soglia


class Lettore:
    """OCR: trasforma un'immagine in righe di testo."""

    def __init__(self, punteggio_minimo=0.6):
        from rapidocr import RapidOCR

        self.ocr = RapidOCR(params={"Global.use_cls": False, "Global.log_level": "error"})
        self.punteggio_minimo = punteggio_minimo
        self._lock = threading.Lock()

    def righe(self, immagine):
        """Restituisce una lista di (testo, x, y, larghezza, altezza) in ordine di lettura."""
        img = np.ascontiguousarray(immagine[:, :, :3])
        with self._lock:
            r = self.ocr(img, use_cls=False)
        if r is None or r.txts is None or len(r.txts) == 0:
            return []
        trovate = []
        for box, testo, punteggio in zip(r.boxes, r.txts, r.scores):
            testo = testo.strip()
            if not testo or float(punteggio) < self.punteggio_minimo:
                continue
            xs, ys = box[:, 0], box[:, 1]
            x, y = int(xs.min()), int(ys.min())
            trovate.append((testo, x, y, int(xs.max()) - x, int(ys.max()) - y))
        # Raggruppa per riga (stessa altezza) e poi da sinistra a destra.
        trovate.sort(key=lambda t: (t[2], t[1]))
        righe, corrente = [], []
        for t in trovate:
            if corrente and abs(t[2] - corrente[0][2]) > max(8, corrente[0][4] * 0.5):
                righe.append(corrente)
                corrente = []
            corrente.append(t)
        if corrente:
            righe.append(corrente)
        risultato = []
        for riga in righe:
            riga.sort(key=lambda t: t[1])
            testo = " ".join(t[0] for t in riga)
            x = min(t[1] for t in riga)
            y = min(t[2] for t in riga)
            x2 = max(t[1] + t[3] for t in riga)
            y2 = max(t[2] + t[4] for t in riga)
            risultato.append((testo, x, y, x2 - x, y2 - y))
        return risultato

    def testo_unico(self, immagine):
        """Tutto il testo dell'immagine come un'unica frase (per i sottotitoli)."""
        testo = ""
        for riga, *_ in self.righe(immagine):
            if testo.endswith("-") and not testo.endswith(" -"):
                testo = testo[:-1] + riga
            else:
                testo = (testo + " " + riga).strip()
        return re.sub(r"\s+", " ", testo)


class Traduttore:
    """Traduzione inglese -> italiano con modello locale (CTranslate2 + SentencePiece)."""

    def __init__(self, cartella_modello=CARTELLA_MODELLO):
        import ctranslate2
        import sentencepiece as spm

        if not os.path.exists(os.path.join(cartella_modello, "model.bin")):
            raise FileNotFoundError(
                "Modello di traduzione non trovato. Avvia prima installa.bat "
                "(oppure: python scarica_modello.py)."
            )
        thread = max(1, min(4, (os.cpu_count() or 2) // 2))
        self.modello = ctranslate2.Translator(
            cartella_modello, device="cpu", compute_type="int8", inter_threads=1, intra_threads=thread
        )
        self.sp_in = spm.SentencePieceProcessor(model_file=os.path.join(cartella_modello, "source.spm"))
        self.sp_out = spm.SentencePieceProcessor(model_file=os.path.join(cartella_modello, "target.spm"))
        self.nomi = self._carica_nomi()
        self.cache = self._carica_cache()
        self._modificata = False
        self._lock = threading.Lock()

    # --- file di supporto ---------------------------------------------------

    @staticmethod
    def _carica_nomi():
        nomi = []
        if os.path.exists(FILE_NOMI):
            with open(FILE_NOMI, encoding="utf-8") as f:
                for riga in f:
                    riga = riga.split("#", 1)[0].strip()
                    if riga:
                        nomi.append(riga)
        # I nomi più lunghi prima ("Captain Price" prima di "Price").
        nomi.sort(key=len, reverse=True)
        return nomi

    @staticmethod
    def _carica_cache():
        try:
            with open(FILE_CACHE, encoding="utf-8") as f:
                dati = json.load(f)
            return dati if isinstance(dati, dict) else {}
        except (OSError, ValueError):
            return {}

    def salva_cache(self):
        if not self._modificata:
            return
        try:
            with open(FILE_CACHE, "w", encoding="utf-8") as f:
                json.dump(self.cache, f, ensure_ascii=False, indent=0)
            self._modificata = False
        except OSError:
            pass

    # --- traduzione ---------------------------------------------------------

    def _proteggi_nomi(self, frase):
        sostituzioni = {}
        i = 0
        for nome in self.nomi:
            if i >= len(SEGNAPOSTO):
                break
            schema = re.compile(r"(?<![A-Za-z])" + re.escape(nome) + r"(?![A-Za-z])")
            if schema.search(frase):
                segnaposto = SEGNAPOSTO[i]
                frase = schema.sub(segnaposto, frase)
                sostituzioni[segnaposto] = nome
                i += 1
        return frase, sostituzioni

    def _minuscolo_con_nomi(self, testo):
        """'SECURE THE HANGAR, PRICE' -> 'Secure the hangar, Price'."""
        testo = testo.lower()
        for nome in self.nomi:
            testo = re.sub(r"(?<![a-z])" + re.escape(nome.lower()) + r"(?![a-z])", nome, testo)
        return re.sub(r"(^|[.!?]\s+)([a-z])", lambda m: m.group(1) + m.group(2).upper(), testo)

    def _traduci_frasi(self, frasi):
        preparate, sostituzioni = [], []
        for frase in frasi:
            p, s = self._proteggi_nomi(frase)
            preparate.append(self.sp_in.encode(p, out_type=str) + ["</s>"])
            sostituzioni.append(s)
        with self._lock:
            risultati = self.modello.translate_batch(
                preparate, beam_size=2, max_decoding_length=256, repetition_penalty=1.1
            )
        tradotte = []
        for r, s in zip(risultati, sostituzioni):
            testo = self.sp_out.decode(r.hypotheses[0])
            for segnaposto, nome in s.items():
                testo = testo.replace(segnaposto, nome)
            tradotte.append(testo)
        return tradotte

    def traduci(self, testo):
        """Traduce un blocco di testo (anche più frasi), mantenendo i nomi dei personaggi."""
        testo = re.sub(r"\s+", " ", testo).strip()
        if not testo:
            return ""
        if testo in self.cache:
            return self.cache[testo]

        prefisso, corpo = "", testo
        m = _PREFISSO.match(testo)
        if m:
            etichetta, corpo = m.group(1).strip(), m.group(2)
            prefisso = ETICHETTE.get(etichetta.lower(), etichetta) + ": "

        # Testo tutto in MAIUSCOLO (menu, titoli): il traduttore rende meglio in minuscolo.
        lettere = [c for c in corpo if c.isalpha()]
        maiuscolo = len(lettere) > 3 and sum(c.isupper() for c in lettere) / len(lettere) > 0.8
        if maiuscolo:
            corpo = self._minuscolo_con_nomi(corpo)

        frasi = [f for f in _FINE_FRASE.split(corpo) if f.strip()]
        da_tradurre = [f for f in frasi if re.search(r"[A-Za-z]{2,}", f)]
        tradotte = iter(self._traduci_frasi(da_tradurre)) if da_tradurre else iter(())
        uscita = [next(tradotte) if f in da_tradurre else f for f in frasi]

        risultato = " ".join(uscita)
        # Il traduttore aggiunge a volte un punto finale che nell'originale non c'era.
        if risultato.endswith(".") and not corpo.rstrip().endswith((".", "!", "?", "...")):
            risultato = risultato[:-1]
        if maiuscolo:
            risultato = risultato.upper()
            prefisso = prefisso.upper()
        risultato = prefisso + risultato
        self.cache[testo] = risultato
        self._modificata = True
        return risultato


if __name__ == "__main__":
    # Prova veloce: python motore.py immagine.png   oppure   python motore.py "English text"
    from PIL import Image

    tr = Traduttore()
    for arg in sys.argv[1:]:
        if os.path.exists(arg):
            lettore = Lettore()
            img = np.array(Image.open(arg).convert("RGB"))
            letto = lettore.testo_unico(img)
            print("LETTO:    ", letto)
            print("TRADOTTO: ", tr.traduci(letto))
        else:
            print(tr.traduci(arg))
