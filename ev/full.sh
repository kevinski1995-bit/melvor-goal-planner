#!/bin/bash
# full.sh <dist/> <goal> <secs> <log> <kinds> <occ> <bank> <gp>: a goal with a bank that is (nearly) full
cd /tmp/m17/ev; G=$(python3 -c "import json,sys;print(json.dumps({**json.load(open('goals.json')),**json.load(open('goals2.json'))}[sys.argv[1]]))" $2) SEED=5 DD=$1 KINDS=$5 OCC=$6 BANK=$7 GP=$8 N=4 OUT=/tmp/m17/ev/$4.json timeout $(($3 + 200)) node --max-old-space-size=2400 kko10.js $3 > $4.log 2>&1
