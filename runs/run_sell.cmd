@echo off
cd /d C:\dev\melvor-goal-planner-native
set OPENBLAS_NUM_THREADS=1
set OMP_NUM_THREADS=1
set PYTHONUNBUFFERED=1
.venv\Scripts\python.exe engine\t_psearch.py wc20 1800 20 > runs\sell_wc20.out 2>&1
echo exit %ERRORLEVEL% >> runs\sell_wc20.out
.venv\Scripts\python.exe engine\t_psearch.py wc40 3600 20 > runs\sell_wc40.out 2>&1
echo exit %ERRORLEVEL% >> runs\sell_wc40.out
