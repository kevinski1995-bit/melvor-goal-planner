#!/bin/bash
# trio.sh <dist name> <goal> <secs of CPU> <tag> <seed> [mates]: three searches side by side as in the mod (mate 0, 1, 2, each with a clock of its CPU time); with mates = 3 they share the beginnings out. Logs ev/T_<tag>_<goal>_<seed>_<mate>.log
D=$1; G=$2; S=$3; T=$4; s=$5; M=$6; cd /tmp/m17/ev
for k in 0 1 2; do MATE=$k MATES=$M bash /tmp/m17/ev/qualc6.sh /tmp/m17/$D/ $G $S /tmp/m17/ev/T_${T}_${G}_${s}_$k $((s + k)) > /dev/null 2>&1 & done; wait
