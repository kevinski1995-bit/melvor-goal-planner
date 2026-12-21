@echo off
title Melvor-Suchen
cd /d "%~dp0"
.venv\Scripts\python.exe engine\watch.py %*
