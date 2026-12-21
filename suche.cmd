@echo off
rem suche.cmd goal [seconds]   e.g.  suche.cmd wc40 3600
rem Uses every core (one process per core, above normal priority). Live view: watch.cmd
cd /d %~dp0
set OPENBLAS_NUM_THREADS=1
set OMP_NUM_THREADS=1
set PYTHONUNBUFFERED=1
set LIMIT=%2
if "%LIMIT%"=="" set LIMIT=3600
if not exist runs mkdir runs
.venv\Scripts\python.exe engine\t_psearch.py %1 %LIMIT% %NUMBER_OF_PROCESSORS% > runs\%1.out 2>&1
echo exit %ERRORLEVEL% >> runs\%1.out
