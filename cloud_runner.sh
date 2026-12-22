#!/bin/bash
# Cloud runner: works through runs/queue.txt (one goal per line: "goal seconds"), skips goals in runs/done.txt,
# writes runs/<goal>.out, blocks_*, plan_* and pushes results to branch cloud-runs after every goal.
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONUNBUFFERED=1 ROLL_S=${ROLL_S:-900}
W=$(python3 -c "import os;print(len(os.sched_getaffinity(0)))")
[ -f engine/libfastcore.so ] || python3 engine/build_native.py
touch runs/done.txt
push(){ git add -f -A runs >/dev/null 2>&1; git commit -qm "cloud run: $1" >/dev/null 2>&1; for i in 1 2 3 4; do git push -q -u origin cloud-runs 2>/dev/null && break; sleep $((i*5)); done; }
while read -r goal secs; do
  [ -z "$goal" ] && continue; case "$goal" in \#*) continue;; esac
  grep -qx "$goal" runs/done.txt && continue
  # pick up new code from the main development branch before every goal
  git fetch -q origin native-engine 2>/dev/null && git merge -q --no-edit -X ours origin/native-engine >/dev/null 2>&1 || git merge --abort 2>/dev/null
  [ engine/fast.c -nt engine/libfastcore.so ] && python3 engine/build_native.py >/dev/null 2>&1
  echo "$goal $(date -u +%FT%TZ)" > runs/current.txt
  timeout $((secs*2+2400)) nice -n 0 python3 engine/t_psearch.py "$goal" "$secs" "$W" --eps 0.05 > "runs/$goal.out" 2>&1
  echo "exit $?" >> "runs/$goal.out"
  echo "$goal" >> runs/done.txt; rm -f runs/current.txt
  push "$goal"
done < runs/queue.txt
echo "queue empty $(date -u +%FT%TZ)" > runs/current.txt; push "queue empty"
