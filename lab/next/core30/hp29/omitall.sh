#!/bin/bash
# omitall.sh <dist> <js> <out folder> "<moves>;<moves>" <seed> <plan files..>: every list of moves on every plan (4 at once), one line each: name, moves, hours before, after
D=$1; J=$2; O=$3; M=$4; S=$5; shift 5; mkdir -p $O; cd /tmp/m17
for f in "$@"; do IFS=';' read -ra A <<< "$M"; for m in "${A[@]}"; do echo "$f|$m"; done; done | xargs -P 4 -I{} bash -c 'IFS="|" read -r f m <<< "$1"; o='$O'/$(basename $f .json)_$(echo $m | tr ":," "__")_'$S'.txt; [ -s $o ] || { BRIEF=1 RES=1 N=1 SEED0='$S' MOVES="$m" DROP=x PLAYB=$f PLAYX=/tmp/m17/playx198.js timeout 300 node -r ./cpuclock.js --max-old-space-size=2200 logic_pb.js /tmp/m17/'$D'/ /tmp/m17/'$J'/ 0/1 2000 5 5 1 1 2>&1 | grep "^DROP\|rror" | cut -c1-400 > $o.part; mv $o.part $o; }' _ {}
