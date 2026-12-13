"""Scarica una sola volta il modello di traduzione inglese -> italiano (~90 MB).

Dopo questo passaggio il traduttore funziona senza internet.
Modello: OPUS-MT en-it (Helsinki-NLP), convertito per CTranslate2.
"""

import os
import sys
import urllib.request

REPO = "manancode/opus-mt-en-it-ctranslate2-android"
REVISIONE = "50d67d1ceac4d3a35746c053a546f07f6eff9976"  # versione fissata e verificata
FILE = {
    "config.json": 223,
    "model.bin": 87385315,
    "shared_vocabulary.json": 1962501,
    "source.spm": 789468,
    "target.spm": 813725,
}

CARTELLA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "modello")


def scarica():
    os.makedirs(CARTELLA, exist_ok=True)
    for nome, dimensione in FILE.items():
        destinazione = os.path.join(CARTELLA, nome)
        if os.path.exists(destinazione) and os.path.getsize(destinazione) == dimensione:
            print(f"  {nome}: già presente")
            continue
        url = f"https://huggingface.co/{REPO}/resolve/{REVISIONE}/{nome}"
        print(f"  Scarico {nome} ({dimensione / 1e6:.1f} MB)...")
        temporaneo = destinazione + ".parziale"
        with urllib.request.urlopen(url, timeout=60) as risposta, open(temporaneo, "wb") as f:
            while True:
                blocco = risposta.read(1 << 20)
                if not blocco:
                    break
                f.write(blocco)
        if os.path.getsize(temporaneo) != dimensione:
            os.remove(temporaneo)
            sys.exit(f"ERRORE: {nome} scaricato in modo incompleto. Riprova.")
        os.replace(temporaneo, destinazione)
    print("Modello di traduzione pronto.")


if __name__ == "__main__":
    scarica()
