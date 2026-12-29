#!/bin/bash
# qual4.sh <dist/> <goal of goalsq.json> <secs> <log> <seed>: like qual2.sh with a seed (no dump); ends after <secs>
cd /tmp/m17/ev; G=$(python3 -c "import json,sys;print(json.dumps(json.load(open('goalsq.json'))[sys.argv[1]]))" $2) ON=1 SEED=$5 DD=$1 KINDS=66 OCC=66 BANK=48 GP=781 N=2 OUT=/tmp/m17/ev/o_$(basename $4).json timeout $(($3 + 100)) node --max-old-space-size=2400 kkoq2.js $3 > $4.log 2>&1
