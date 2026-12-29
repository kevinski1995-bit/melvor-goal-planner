#!/bin/bash
# nrs.sh <js name> <plan json> <case> <seed of the bench> <tag> <rs..>: one case of the noise bench with several rows of random numbers
J=$1; P=$2; C=$3; S=$4; T=$5; shift 5; cd /tmp/m17; for r in "$@"; do RS=$r LOG=60 timeout 100 node --max-old-space-size=2000 noisecr.js /tmp/m17/$J/ $P $C 48 $S 60 > nr_${T}_$r.txt 2>&1; done
