@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Installazione traduttore

echo ============================================
echo   Installazione del traduttore (una volta sola)
echo ============================================
echo.

set "PY="
where py >nul 2>nul && set "PY=py -3"
if not defined PY (
    where python >nul 2>nul && set "PY=python"
)
if not defined PY (
    echo Python non trovato.
    echo Scaricalo da https://www.python.org/downloads/ e durante l'installazione
    echo spunta la casella "Add python.exe to PATH". Poi riavvia questo file.
    pause
    exit /b 1
)
%PY% --version

echo.
echo [1/3] Creo l'ambiente del programma...
if not exist ".venv\Scripts\python.exe" (
    %PY% -m venv .venv || goto errore
)

echo.
echo [2/3] Installo le librerie (puo' richiedere qualche minuto)...
".venv\Scripts\python.exe" -m pip install --upgrade pip >nul
".venv\Scripts\python.exe" -m pip install -r requisiti.txt || goto errore

echo.
echo [3/3] Scarico il modello di traduzione (circa 90 MB)...
".venv\Scripts\python.exe" scarica_modello.py || goto errore

echo.
echo ============================================
echo   Fatto! Ora usa avvia.bat
echo ============================================
pause
exit /b 0

:errore
echo.
echo Qualcosa e' andato storto: copia il messaggio qui sopra e chiedi aiuto.
pause
exit /b 1
