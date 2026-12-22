@echo off
cd /d C:\dev\melvor-goal-planner-native
set OPENBLAS_NUM_THREADS=1
set OMP_NUM_THREADS=1
set PYTHONUNBUFFERED=1
.venv\Scripts\python.exe engine\t_psearch.py wc20 2700 20 s 60 both > runs\fix_wc20.out 2>&1
echo exit %ERRORLEVEL% >> runs\fix_wc20.out
