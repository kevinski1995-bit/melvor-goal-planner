@echo off
rem messreihe.cmd [seconds per run] ["goals"] ["tolerances"]   e.g.  messreihe.cmd 1800 "wc40 fish60" "0.05 0.02 0.01"
rem results in runs\messreihe
cd /d %~dp0
set MAXT=%1
if "%MAXT%"=="" set MAXT=1800
set GOALS=%~2
if "%GOALS%"=="" set GOALS=wc40 fish60
set TOLS=%~3
if "%TOLS%"=="" set TOLS=0.05 0.02 0.01
if not exist runs\messreihe mkdir runs\messreihe
if exist runs\messreihe\fertig.txt del runs\messreihe\fertig.txt
for %%e in (%TOLS%) do for %%g in (%GOALS%) do (
  call suche.cmd %%g %MAXT% %%e
  copy /y runs\%%g.out runs\messreihe\%%g_%%e.out >nul
)
echo fertig > runs\messreihe\fertig.txt
