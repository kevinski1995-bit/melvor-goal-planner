#!/bin/bash
# x96.sh <dist> <js> <playb> <out> VAR=..
D=$1 J=$2 f=$3 O=$4; shift 4; cd /tmp/m17; env HERB=${HERB:-Poraxx_Herb} RES=1 "$@" PLAYX=/tmp/m17/playx96.js PLAYB=$f timeout 60 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-500 > /tmp/hp15/$O.txt
