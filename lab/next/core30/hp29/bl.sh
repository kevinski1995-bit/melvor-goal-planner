#!/bin/bash
# bl.sh <case> <i> <seed> <secs> <dist>: [B] lines
cd /tmp/m17; PRE=/tmp/m17/premix11.js timeout 200 node -r ./cpuclock.js --max-old-space-size=2400 firstly.js $5/ ev/$1.json $2 - $4 $3 > /tmp/hp29/bl/$1_$2_$3.raw 2>&1; grep "^\[B\]\|^PLAN" /tmp/hp29/bl/$1_$2_$3.raw | cut -c1-190 > /tmp/hp29/bl/$1_$2_$3.txt; rm -f /tmp/hp29/bl/$1_$2_$3.raw
