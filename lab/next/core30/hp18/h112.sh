#!/bin/bash
# h112.sh <dist> <js> <LIM> <plans...>: playx112 for plans of cuts/, summary lines to /tmp/hp18/h112s.txt
D=$1 J=$2 L=$3; shift 3; cd /tmp/m17
for p in "$@"; do f=/tmp/m17/cuts/$p.json; [ -f $f ] || f=$p; echo "$(basename $p .json) $(LIM=$L PLAYX=/tmp/m17/${X:-playx112.js} PLAYB=$f timeout 100 node -r ./cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^PLAN\|^HERD\|BAD" | cut -c1-200 | tr '\n' ' ')" >> /tmp/hp18/${O:-h112s}.txt; done; echo done >> /tmp/hp18/${O:-h112s}.txt
