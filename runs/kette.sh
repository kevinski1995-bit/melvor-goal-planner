#!/bin/sh
# Linux version of runs/kette.cmd: all 15 goals, 300 s each after the first plan, tolerance 5 %
cd "$(dirname "$0")/.." || exit 1
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONUNBUFFERED=1
PY=${PY:-python}
mkdir -p runs/messreihe
for g in ${GOALS:-att30 herb20 gp100k mine40 fire30 cook30 smith30 fletch30 craft20 rune30 agi30 astro30 summ20 magic30 thiev50}; do
  $PY engine/t_psearch.py $g ${LIMIT:-300} $(nproc) --eps ${EPS:-0.05} > runs/$g.out 2>&1
  echo "exit $?" >> runs/$g.out
  cp runs/$g.out runs/messreihe/${g}_${EPS:-0.05}.out
done
echo fertig > runs/messreihe/fertig.txt
