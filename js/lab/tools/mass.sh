#!/bin/bash
# mass.sh <js name> <folder> <list file> <parts> <methods> <out folder> <tag>: lv3.js on all parts at once; logs ev/ms_<tag>_<part>.log
cd /tmp/m17; for ((i=0;i<$4;i++)); do nice -n 8 node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 lv3.js /tmp/m17/$1/ $2 $i/$4 $5 @$3 $6 > ev/ms_$7_$i.log 2>&1 & done; wait; echo end > ev/ms_$7.done
