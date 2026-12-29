#!/bin/bash
# nb2.sh <js name> <plan json> <tag> [seeds]: noise bench, 48 cases per seed, 3 processes; logs nb_<tag>s<seed>_<part>.log, "end" in nb_<tag>.done
export SHORT=1; J=$1; P=$2; T=$3; shift 3; cd /tmp/m17; rm -f nb_$T.done; for i in 0 1 2; do (for s in ${@:-1 2}; do timeout 400 node --max-old-space-size=2000 noiseb4.js /tmp/m17/$J/ $P 48 $s 60 $i/3 > nb_${T}s${s}_$i.log 2>&1; done) & done; wait; echo end > nb_$T.done
