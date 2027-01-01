#!/bin/bash
# cush.sh <out> <plan files ...>: playx247 for plans, one after the other
o=$1; shift; cd /tmp/m17; for f in "$@"; do r=1; [ "$(python3 -I -c "import json,sys; print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f)" -lt 300 ] && r=1.4; echo "== $(basename $f) $(RES=$r PLAYX=/tmp/m17/playx247.js PLAYB=$f timeout 100 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_663/ /tmp/m17/js90t/ 0/1 2000 5 5 1 1 2>&1 | grep "^C \|rash" | cut -c1-600 | tr '\n' ' ')" >> $o; done; echo done >> $o
