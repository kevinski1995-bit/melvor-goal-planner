#!/bin/bash
# one.sh <dist> <case> <n> <secs> <seed> <out>: the worker from scratch with the log of premix.js, saved as /tmp/hp28/<out>.json/.log
cd /tmp/m17; PRE=/tmp/m17/premix.js SAVE=/tmp/hp28/$6.json timeout 600 node -r ./cpuclock.js --max-old-space-size=3600 firstly.js $1/ ev/$2.json $3 - $4 $5 > /tmp/hp28/$6.log 2>&1 < /dev/null
