#!/bin/bash
# x101.sh <out> <files comma separated>; D= J=
cd /tmp/m17; f=${2%%,*}
FILES=$2 PLAYX=/tmp/m17/playx101.js PLAYB=$f timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-420 > /tmp/hp15/$1.txt
