#!/bin/bash
# rs.sh <out name> <plan> <K> <ADD json> <secs> [goals json]: playx248 in the background
cd /tmp/m17; export GOALS=${6:-'[{"t":"level","skill":"melvorD:Ranged","level":99},{"t":"level","skill":"melvorD:Slayer","level":99}]'}
RES=1.4 DROP=$DROP STYLE=$STYLE N=$N K=$3 ADD="$4" SECS=$5 SAVE=/tmp/hp29/$1.json PLAYX=/tmp/m17/playx248.js PLAYB=$2 timeout 400 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/${DIST:-dist_673}/ /tmp/m17/${JS:-js90v}/ 0/1 2000 5 5 1 1 > /tmp/hp29/$1.txt 2>&1
