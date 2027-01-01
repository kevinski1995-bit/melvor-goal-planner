#!/bin/bash
# trims.sh <out file> <plan files..>: playx193 on many plans, four at a time
o=$1; shift; cd /tmp/m17; f() { timeout 100 env PLAYX=/tmp/m17/playx193.js PLAYB=$1 node --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "TRIM\|DOES" | cut -c1-500; }; export -f f
printf '%s\n' "$@" | xargs -P 4 -L 1 bash -c 'f "$0"' > $o; echo done >> $o
