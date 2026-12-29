#!/bin/bash
# checks4.sh <folder of plans> <js> <processes> <tag>: det_check and stock_check of all plans in the folder with a core, in parts side by side; logs /tmp/m17/ck_<tag>_<n>.log, each ends with "end"
cd $2; export PLANS=$1; for ((n = 0; n < $3; n++)); do (node --max-old-space-size=2600 det_check.js $n/$3; node --max-old-space-size=2600 stock_check.js $n/$3; echo end) > /tmp/m17/ck_$4_$n.log 2>&1 & done; wait
