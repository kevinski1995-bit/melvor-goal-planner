#!/bin/bash
# v79.sh <dist no> <js dir> <cases> <index> <secs> <seed> <tag>
cd /tmp/m17; CASES=/tmp/m17/ev/$3 CHECK=4 SAVEALL=/tmp/m17/ev/LPV/$7 ONLY=$4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/dist_$1/ /tmp/m17/$2/ 0/1 24 $5 15 0 $6 > ev/v_$7_$4.log 2>&1
