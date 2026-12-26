#!/bin/bash
# stat3.sh <tag> <out dir>: the status files of a shared job from all branches that were pushed today (after a fetch in gpd)
mkdir -p $2; cd /home/user/gpn; for b in $(git for-each-ref --format='%(refname:short) %(committerdate:unix)' refs/remotes/origin | awk -v t=$(($(date +%s) - ${AGE:-14400})) '$2 > t {print $1}' | grep "project-thread\|cloud-w"); do n=$(echo $b | tr '/' '_'); git ls-tree -r --name-only $b runs/status/ | grep "check-$1-" > $2/.l$n; if [ -s $2/.l$n ]; then mkdir -p $2/.b$n; git archive $b $(cat $2/.l$n) | tar x -C $2/.b$n; fi; done
for d in $2/.b*; do for f in $d/runs/status/*; do [ -s "$f" ] && mv -f $f $2/; done; done 2>/dev/null; rm -rf $2/.b* $2/.l*; ls $2 | awk -F- '{c[$3]++} END{for (i in c) printf "cmd%s:%d ", i, c[i]; print ""}'
