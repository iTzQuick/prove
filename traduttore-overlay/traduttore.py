"""Traduttore a schermo per videogiochi (inglese -> italiano), offline.

Non tocca il gioco: legge lo schermo, traduce sul PC e mostra il testo
italiano in una barra trasparente sopra il gioco.

Tasti (modificabili in config.json):
  F9        scegli la zona dei sottotitoli (trascina il mouse)
  F7        traduci una volta un'area a scelta (menu, obiettivi, lettere...)
  F8        pausa / riprendi
  Ctrl+F10  esci
"""

import ctypes
import json
import os
import queue
import sys
import threading
import time
import tkinter as tk

import numpy as np

CARTELLA = os.path.dirname(os.path.abspath(__file__))
FILE_CONFIG = os.path.join(CARTELLA, "config.json")

CONFIG_PREDEFINITA = {
    "zona_sottotitoli": None,  # [x, y, larghezza, altezza], si imposta con F9
    "intervallo_ms": 250,  # ogni quanto controllare lo schermo
    "posizione_barra": "copri",  # "copri" = sopra il testo inglese, "sopra" = appena sopra, "sotto"
    "dimensione_testo": 24,
    "carattere": "Segoe UI",
    "colore_testo": "#FFFFFF",
    "colore_sfondo": "#101010",
    "opacita": 0.88,
    "secondi_dopo_sparizione": 1.0,  # quanto resta la traduzione dopo che il sottotitolo sparisce
    "secondi_traduzione_area": 12,  # quanto resta visibile la traduzione di F7
    "tasti": {"zona": "f9", "area": "f7", "pausa": "f8", "esci": "ctrl+f10"},
}

# --- Windows ---------------------------------------------------------------

SU_WINDOWS = sys.platform == "win32"
if SU_WINDOWS:
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)  # coordinate in pixel reali
    except Exception:
        try:
            ctypes.windll.user32.SetProcessDPIAware()
        except Exception:
            pass

GWL_EXSTYLE = -20
WS_EX_LAYERED = 0x00080000
WS_EX_TRANSPARENT = 0x00000020
WS_EX_TOOLWINDOW = 0x00000080
WS_EX_NOACTIVATE = 0x08000000
WDA_EXCLUDEFROMCAPTURE = 0x11


def rendi_finestra_fantasma(finestra):
    """Click passanti, niente icona nella barra, e invisibile alle catture dello schermo.

    Restituisce True se la finestra è esclusa dalle catture (Windows 10 2004 o successivo).
    """
    if not SU_WINDOWS:
        return False
    finestra.update_idletasks()
    hwnd = ctypes.windll.user32.GetParent(finestra.winfo_id()) or finestra.winfo_id()
    user32 = ctypes.windll.user32
    stile = user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
    user32.SetWindowLongW(
        hwnd, GWL_EXSTYLE, stile | WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE
    )
    return bool(user32.SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE))


def apri_cattura():
    import mss

    return mss.MSS() if hasattr(mss, "MSS") else mss.mss()


# --- configurazione --------------------------------------------------------


def carica_config():
    config = json.loads(json.dumps(CONFIG_PREDEFINITA))
    if os.path.exists(FILE_CONFIG):
        try:
            with open(FILE_CONFIG, encoding="utf-8") as f:
                salvata = json.load(f)
            tasti = {**config["tasti"], **salvata.get("tasti", {})}
            config.update(salvata)
            config["tasti"] = tasti
        except (OSError, ValueError) as e:
            print(f"Attenzione: config.json non valido ({e}), uso le impostazioni predefinite.")
    return config


def salva_config(config):
    with open(FILE_CONFIG, "w", encoding="utf-8") as f:
        json.dump(config, f, ensure_ascii=False, indent=2)


# --- finestre --------------------------------------------------------------


class SelettoreArea:
    """Schermata scura su cui trascinare il mouse per scegliere un rettangolo."""

    def __init__(self, radice, messaggio, quando_scelto):
        self.quando_scelto = quando_scelto
        self.inizio = None
        self.rett = None
        w = radice.winfo_screenwidth()
        h = radice.winfo_screenheight()
        self.fin = tk.Toplevel(radice)
        self.fin.overrideredirect(True)
        self.fin.geometry(f"{w}x{h}+0+0")
        self.fin.attributes("-topmost", True)
        self.fin.attributes("-alpha", 0.35)
        self.fin.configure(bg="black", cursor="crosshair")
        self.tela = tk.Canvas(self.fin, bg="black", highlightthickness=0)
        self.tela.pack(fill="both", expand=True)
        self.tela.create_text(
            w // 2, 60, text=messaggio + "\n(Esc o tasto destro per annullare)", fill="white",
            font=("Segoe UI", 20, "bold"), justify="center",
        )
        self.tela.bind("<ButtonPress-1>", self._premi)
        self.tela.bind("<B1-Motion>", self._trascina)
        self.tela.bind("<ButtonRelease-1>", self._rilascia)
        self.fin.bind("<Escape>", lambda e: self._chiudi(None))
        self.tela.bind("<ButtonPress-3>", lambda e: self._chiudi(None))
        self.fin.focus_force()
        self.fin.after(50, self.fin.focus_force)

    def _premi(self, e):
        self.inizio = (e.x_root, e.y_root, e.x, e.y)
        self.rett = self.tela.create_rectangle(e.x, e.y, e.x, e.y, outline="#00FF66", width=3)

    def _trascina(self, e):
        if self.inizio:
            self.tela.coords(self.rett, self.inizio[2], self.inizio[3], e.x, e.y)

    def _rilascia(self, e):
        if not self.inizio:
            return
        x1, y1 = self.inizio[0], self.inizio[1]
        x, y = min(x1, e.x_root), min(y1, e.y_root)
        w, h = abs(e.x_root - x1), abs(e.y_root - y1)
        self._chiudi([x, y, w, h] if w > 20 and h > 10 else None)

    def _chiudi(self, area):
        self.fin.destroy()
        self.quando_scelto(area)


class BarraSottotitoli:
    """Barra trasparente con la traduzione dei sottotitoli."""

    def __init__(self, radice, config):
        self.config = config
        self.fin = tk.Toplevel(radice)
        self.fin.overrideredirect(True)
        self.fin.attributes("-topmost", True)
        self.fin.configure(bg=config["colore_sfondo"])
        self.etichetta = tk.Label(
            self.fin, text="", fg=config["colore_testo"], bg=config["colore_sfondo"],
            font=(config["carattere"], config["dimensione_testo"], "bold"),
            justify="center", padx=14, pady=6,
        )
        self.etichetta.pack()
        self.esclusa_da_cattura = rendi_finestra_fantasma(self.fin)
        self.fin.attributes("-alpha", config["opacita"])
        self.fin.withdraw()
        self.visibile = False

    def mostra(self, testo, zona):
        x, y, w, h = zona
        self.etichetta.configure(text=testo, wraplength=max(300, int(w * 1.05)))
        self.fin.update_idletasks()
        bw, bh = self.etichetta.winfo_reqwidth(), self.etichetta.winfo_reqheight()
        bx = x + (w - bw) // 2
        posizione = self.config["posizione_barra"]
        if posizione == "sopra":
            by = y - bh - 4
        elif posizione == "sotto":
            by = y + h + 4
        else:
            by = y + (h - bh) // 2
        self.fin.geometry(f"{bw}x{bh}+{max(0, bx)}+{max(0, by)}")
        if not self.visibile:
            self.fin.deiconify()
            self.visibile = True
        self.fin.lift()
        self.fin.attributes("-topmost", True)

    def nascondi(self):
        if self.visibile:
            self.fin.withdraw()
            self.visibile = False


class PannelloArea:
    """Traduzione di un'area (menu, obiettivi...): ogni riga al suo posto."""

    def __init__(self, radice, config, area, righe_tradotte):
        x, y, w, h = area
        self.fin = tk.Toplevel(radice)
        self.fin.overrideredirect(True)
        self.fin.attributes("-topmost", True)
        self.fin.geometry(f"{w}x{h}+{x}+{y}")
        self.fin.configure(bg=config["colore_sfondo"])
        tela = tk.Canvas(self.fin, bg=config["colore_sfondo"], highlightthickness=0, width=w, height=h)
        tela.pack(fill="both", expand=True)
        import tkinter.font as tkfont

        for testo, rx, ry, rw, rh in righe_tradotte:
            # Dimensione in pixel (numero negativo) uguale alla riga originale,
            # poi si rimpicciolisce finché il testo italiano non entra nello spazio.
            spazio = max(60, w - rx - 6)
            pixel = max(10, int(rh * 0.85))
            carattere = tkfont.Font(family=config["carattere"], size=-pixel, weight="bold")
            while pixel > 10 and carattere.measure(testo) > spazio:
                pixel -= 1
                carattere.configure(size=-pixel)
            tela.create_rectangle(rx - 3, ry - 1, rx + carattere.measure(testo) + 3, ry + rh + 1,
                                  fill=config["colore_sfondo"], outline="")
            tela.create_text(rx, ry + rh // 2, text=testo, anchor="w", fill=config["colore_testo"],
                             font=carattere)
        rendi_finestra_fantasma(self.fin)
        self.fin.attributes("-alpha", min(0.95, config["opacita"] + 0.05))
        self.fin.after(int(config["secondi_traduzione_area"] * 1000), self.chiudi)

    def chiudi(self):
        try:
            self.fin.destroy()
        except tk.TclError:
            pass


# --- applicazione ----------------------------------------------------------


class App:
    def __init__(self):
        self.config = carica_config()
        self.eventi = queue.Queue()  # da tasti e lavoratore verso l'interfaccia
        self.in_pausa = False
        self.selezione_in_corso = False
        self.pannello = None
        self.chiudendo = False

        print("Caricamento dei modelli (qualche secondo)...")
        from motore import Lettore, Traduttore

        self.lettore = Lettore()
        self.traduttore = Traduttore()

        self.radice = tk.Tk()
        self.radice.withdraw()
        self.barra = BarraSottotitoli(self.radice, self.config)
        if not self.barra.esclusa_da_cattura and self.config["posizione_barra"] == "copri":
            print("Attenzione: questo Windows non permette di nascondere la barra alle catture.")
            print("La barra verrà mostrata SOPRA i sottotitoli invece che al loro posto.")
            self.config["posizione_barra"] = "sopra"

        self._registra_tasti()
        threading.Thread(target=self._lavoratore, daemon=True).start()
        self.radice.after(50, self._gestisci_eventi)
        self.radice.after(2000, self._tieni_in_primo_piano)

        t = self.config["tasti"]
        print()
        print("=== Traduttore pronto ===")
        print(f"  {t['zona'].upper():9} scegli la zona dei sottotitoli")
        print(f"  {t['area'].upper():9} traduci una volta un'area (menu, obiettivi...)")
        print(f"  {t['pausa'].upper():9} pausa / riprendi")
        print(f"  {t['esci'].upper():9} esci")
        if not self.config["zona_sottotitoli"]:
            print(f"\nPrima cosa: premi {t['zona'].upper()} e trascina il mouse sulla zona dei sottotitoli.")

    # tasti globali (funzionano anche mentre giochi)
    def _registra_tasti(self):
        import keyboard

        t = self.config["tasti"]
        keyboard.add_hotkey(t["zona"], lambda: self.eventi.put(("zona",)))
        keyboard.add_hotkey(t["area"], lambda: self.eventi.put(("area",)))
        keyboard.add_hotkey(t["pausa"], lambda: self.eventi.put(("pausa",)))
        keyboard.add_hotkey(t["esci"], lambda: self.eventi.put(("esci",)))

    def _gestisci_eventi(self):
        try:
            while True:
                evento = self.eventi.get_nowait()
                tipo = evento[0]
                if tipo == "mostra":
                    zona = self.config["zona_sottotitoli"]
                    if zona and not self.in_pausa and not self.selezione_in_corso:
                        self.barra.mostra(evento[1], zona)
                elif tipo == "nascondi":
                    self.barra.nascondi()
                elif tipo == "zona":
                    self._scegli_zona()
                elif tipo == "area":
                    self._scegli_area()
                elif tipo == "pannello":
                    if self.pannello:
                        self.pannello.chiudi()
                    self.pannello = PannelloArea(self.radice, self.config, evento[1], evento[2])
                elif tipo == "pausa":
                    self.in_pausa = not self.in_pausa
                    if self.in_pausa:
                        self.barra.nascondi()
                    print("In pausa." if self.in_pausa else "Ripreso.")
                elif tipo == "esci":
                    self._esci()
                    return
        except queue.Empty:
            pass
        self.radice.after(50, self._gestisci_eventi)

    def _tieni_in_primo_piano(self):
        # Alcuni giochi in "finestra senza bordi" si rimettono davanti: riportiamo su la barra.
        if self.barra.visibile:
            self.barra.fin.attributes("-topmost", True)
            self.barra.fin.lift()
        self.radice.after(2000, self._tieni_in_primo_piano)

    def _scegli_zona(self):
        if self.selezione_in_corso:
            return
        self.selezione_in_corso = True
        self.barra.nascondi()

        def scelta(area):
            self.selezione_in_corso = False
            if area:
                self.config["zona_sottotitoli"] = area
                salva_config(self.config)
                print(f"Zona sottotitoli salvata: {area}")

        SelettoreArea(self.radice, "Trascina il mouse sulla zona dove compaiono i SOTTOTITOLI", scelta)

    def _scegli_area(self):
        if self.selezione_in_corso:
            return
        if self.pannello:
            self.pannello.chiudi()
            self.pannello = None
        self.selezione_in_corso = True

        def scelta(area):
            self.selezione_in_corso = False
            if area:
                # piccola attesa: la schermata scura deve sparire prima della cattura
                self.radice.after(150, lambda: threading.Thread(
                    target=self._traduci_area, args=(area,), daemon=True).start())

        SelettoreArea(self.radice, "Trascina il mouse sull'area da tradurre", scelta)

    def _traduci_area(self, area):
        x, y, w, h = area
        with apri_cattura() as schermo:
            img = np.array(schermo.grab({"left": x, "top": y, "width": w, "height": h}))[:, :, :3][:, :, ::-1]
        righe = self.lettore.righe(img)
        if not righe:
            print("Nessun testo trovato nell'area scelta.")
            return
        tradotte = [(self.traduttore.traduci(t), rx, ry, rw, rh) for t, rx, ry, rw, rh in righe]
        self.eventi.put(("pannello", area, tradotte))

    # ciclo che legge i sottotitoli
    def _lavoratore(self):
        from motore import simili

        schermo = apri_cattura()
        miniatura_prec = None
        testo_prec = ""
        ultimo_testo_visto = 0.0
        mostrato = False
        while not self.chiudendo:
            time.sleep(self.config["intervallo_ms"] / 1000)
            zona = self.config["zona_sottotitoli"]
            if not zona or self.in_pausa or self.selezione_in_corso:
                miniatura_prec = None
                continue
            x, y, w, h = zona
            try:
                img = np.array(schermo.grab({"left": x, "top": y, "width": w, "height": h}))
            except Exception as e:
                print(f"Errore cattura schermo: {e}")
                time.sleep(1)
                continue
            img = img[:, :, :3][:, :, ::-1]  # BGRA -> RGB

            # Se l'immagine non è cambiata, inutile rileggerla.
            miniatura = img[::4, ::4].mean(axis=2)
            if miniatura_prec is not None and np.abs(miniatura - miniatura_prec).mean() < 1.5:
                continue
            miniatura_prec = miniatura

            try:
                testo = self.lettore.testo_unico(img)
            except Exception as e:
                print(f"Errore OCR: {e}")
                continue

            if len(testo) < 2:
                if mostrato and time.time() - ultimo_testo_visto > self.config["secondi_dopo_sparizione"]:
                    self.eventi.put(("nascondi",))
                    mostrato = False
                    testo_prec = ""
                continue
            ultimo_testo_visto = time.time()
            if simili(testo, testo_prec):
                continue
            testo_prec = testo
            try:
                tradotto = self.traduttore.traduci(testo)
            except Exception as e:
                print(f"Errore traduzione: {e}")
                continue
            print(f"EN: {testo}\nIT: {tradotto}\n")
            self.eventi.put(("mostra", tradotto))
            mostrato = True

    def _esci(self):
        self.chiudendo = True
        print("Chiusura...")
        self.traduttore.salva_cache()
        try:
            import keyboard

            keyboard.unhook_all()
        except Exception:
            pass
        self.radice.destroy()

    def avvia(self):
        try:
            self.radice.mainloop()
        finally:
            self.traduttore.salva_cache()


if __name__ == "__main__":
    if not SU_WINDOWS:
        print("Questo programma è pensato per Windows. Per provare solo il motore: python motore.py")
    App().avvia()
