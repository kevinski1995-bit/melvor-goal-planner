#!/bin/bash
# mid.sh <dist/> <goal> <secs> <mid state .json> <log> [seed]: a running plan (${KKO:-kko13.js})
cd /tmp/m17/ev; G=$(python3 -c "import json,sys;print(json.dumps(json.load(open('goals2.json'))[sys.argv[1]]))" $2) SEED=${6:-5} DD=$1 MID=$4 KINDS=66 OCC=66 BANK=48 GP=781 N=14 OUT=/tmp/m17/ev/$5.json timeout $(($3 + 200)) node --max-old-space-size=2400 ${KKO:-kko13.js} $3 > $5.log 2>&1
