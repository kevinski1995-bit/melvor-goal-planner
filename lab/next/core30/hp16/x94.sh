#!/bin/bash
# x94.sh <plan file> <out> [VAR=..]; D= J=: what is on loan when a running plan's list is played on its state
f=$1 O=$2; shift 2; cd /tmp/m17
env "$@" PLAYX=/tmp/m17/playx94.js PLAYB=$f timeout 120 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-500 > /tmp/hp16/$O.txt
