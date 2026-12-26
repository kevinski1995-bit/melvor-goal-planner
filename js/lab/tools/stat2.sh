#!/bin/bash
# stat2.sh <tag> <out dir>: the status files of a shared job from the three branches (after a fetch in gpd), each branch in one go
mkdir -p $2; cd /home/user/gpd; n=0; for b in origin/cloud-w0 origin/claude/project-thread-l3877d origin/claude/project-thread-u9xjep; do n=$((n+1)); (mkdir -p $2/.b$n; git ls-tree -r --name-only $b runs/status/ | grep "check-$1-" > $2/.l$n; [ -s $2/.l$n ] && git archive $b $(cat $2/.l$n) | tar x -C $2/.b$n) & done; wait
for n in 3 2 1; do for f in $2/.b$n/runs/status/*; do [ -s "$f" ] && mv -f $f $2/; done; done; rm -rf $2/.b1 $2/.b2 $2/.b3 $2/.l1 $2/.l2 $2/.l3; ls $2 | wc -l
