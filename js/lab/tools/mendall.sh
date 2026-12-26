#!/bin/bash
# mendall.sh <js name> <folder> <processes> <tag> <secs per 1000 h>: mendall.js in parts; logs ma_<tag>_<n>.log, done file ma_<tag>.done
J=$1; D=$2; N=$3; T=$4; cd /tmp/m17; rm -f ma_$T.done; for ((n = 0; n < N; n++)); do node --max-old-space-size=2600 mendall.js /tmp/m17/$J/ /tmp/m17/$D $n/$N $5 > ma_${T}_$n.log 2>&1 & done; wait; echo end > ma_$T.done
