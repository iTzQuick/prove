@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Traduttore - lascia aperta questa finestra
if not exist ".venv\Scripts\python.exe" (
    echo Prima devi avviare installa.bat
    pause
    exit /b 1
)
".venv\Scripts\python.exe" traduttore.py
if errorlevel 1 pause
