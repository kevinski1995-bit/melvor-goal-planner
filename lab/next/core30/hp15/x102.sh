#!/bin/bash
# x102.sh <plan file> <out>; D= J=
cd /tmp/m17; f=${1%%,*}; FILES=$1 PLAYX=/tmp/m17/playx102.js PLAYB=$f timeout 200 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-420 > /tmp/hp15/$2.txt
