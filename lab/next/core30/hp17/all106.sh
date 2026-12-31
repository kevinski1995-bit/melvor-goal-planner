#!/bin/bash
# all106.sh <tag> <procs> [VAR=..]: playx106 for every plan of multi.txt, results in /tmp/hp17/<tag>_<plan>.txt
t=$1 n=$2; shift 2; export t; export V="$*"; one() { b=$(basename $1 .json); env NOSORT=1 $V LIM=170 /tmp/hp17/x106.sh $1 ${t}_$b; }; export -f one; xargs -P $n -I{} bash -c 'one {}' < /tmp/hp17/multi.txt; echo done > /tmp/hp17/$t.done
