#!/bin/bash
# mseeds.sh <dist> <tag> <secs> <goal> <seeds..>: one goal of goalsq with several seeds, one after the other
D=$1; T=$2; S=$3; G=$4; shift 4; cd /tmp/m17; for s in "$@"; do [ -s ev/o_D_${T}_${G}_$s.json ] || bash ev/dseeds5.sh $D $G $S ${T}_${G}_ $s; done
