#!/bin/bash
# pxall53.sh <js> <folder> <processes> <tag>: playx.js over all plans of a folder in parts; logs px_<tag>_<n>.log
cd /tmp/m17; for ((n = 0; n < $3; n++)); do node --max-old-space-size=2000 playx.js /tmp/m17/$1/ /tmp/m17/$2 $n/$3 > px_$4_$n.log 2>&1 & done; wait; echo end > px_$4.done
