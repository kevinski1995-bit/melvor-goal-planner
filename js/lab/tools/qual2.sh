#!/bin/bash
# qual.sh <dist/> <goal of goalsq.json> <secs in all> <log>: the worker as the mod uses it: 120 s, then on and on in the background. How much is left to gain after the first two minutes?
cd /tmp/m17/ev; G=$(python3 -c "import json,sys;print(json.dumps(json.load(open('goalsq.json'))[sys.argv[1]]))" $2) ON=1 SEED=5 DD=$1 KINDS=66 OCC=66 BANK=48 GP=781 N=2 timeout $(($3 + 100)) node --max-old-space-size=2400 kkoq2.js $3 > $4.log 2>&1
