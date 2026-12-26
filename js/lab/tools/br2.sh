#!/bin/bash
# br2.sh <n> <seed> <secs> <core>: n random goals of the bench, one process per goal; a restart goes on where it stopped (/tmp/br2_<core>_<seed>.log)
n=$1; s=$2; t=$3; c=$4; L=/tmp/br2_${c}_$s; mkdir -p $L; cd /home/user/gpd
for ((k = 0; k < n; k++)); do [ -s $L/$k ] && continue; JS=/tmp/m17/$c/ node --max-old-space-size=2300 js/lab/bench.js $k/$n sm6 $s $t rand$n 2>&1 | grep sm6 | cut -c1-330 > $L/$k.t; mv $L/$k.t $L/$k; done
cat $(ls $L/* | sort -V) > $L.log; echo end > $L.done
