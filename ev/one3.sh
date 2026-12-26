#!/bin/bash
# one3.sh (clock of the CPU) <dist/> <goal> <secs> <log> [seed]
cd /tmp/m17/ev; G=$(python3 -c "import json,sys;print(json.dumps(json.load(open('goals2.json'))[sys.argv[1]]))" $2) SEED=${5:-5} DD=$1 KINDS=66 OCC=66 BANK=48 GP=781 N=2 OUT=/tmp/m17/ev/$4.json timeout --foreground $(($3 * 3 + 300)) node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 ${K:-kko10.js} $3 > $4.log 2>&1
