@echo off
rem messreihe.cmd [seconds per run]: both goals with 5, 2 and 1 percent tolerance, results in runs\messreihe
cd /d %~dp0
set MAXT=%1
if "%MAXT%"=="" set MAXT=1800
if not exist runs\messreihe mkdir runs\messreihe
for %%e in (0.05 0.02 0.01) do for %%g in (wc40 fish60) do (
  call suche.cmd %%g %MAXT% %%e
  copy /y runs\%%g.out runs\messreihe\%%g_%%e.out >nul
)
echo fertig > runs\messreihe\fertig.txt
