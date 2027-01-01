#!/bin/bash
# fin5.sh <dist> <out folder> "<case i seed>" ...: the hard lists with premix12 (fl.sh), NP processes; without lists: the usual ones
D=$1 O=$2; shift 2; mkdir -p $O; export D O
if [ $# -gt 0 ]; then printf '%s\n' "$@"; else for s in 270 271; do for x in "few2 12" "hard7 0" "s99 14" "few2 18" "hard7 4" "few 14" "few2 30" "few 8"; do echo "$x $s"; done; done; fi | xargs -P ${NP:-4} -L 1 bash -c 'bash /tmp/hp29/fl.sh $D $O $0 $1 $2'
