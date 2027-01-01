#!/bin/bash
# note81.sh <plan> <name>: the plan with its notes -> mxn5/<name>.json, then its table of levels -> at2/<name>.json
cd /tmp/m17; mkdir -p mxn5; n=$(python3 -c "import json,sys;print(len(json.load(open('$1'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1
RES=$r OUT=/tmp/m17/mxn5/$2.json X=playx239.js W=300 TO=200 bash /tmp/hp29/mv.sh $1 ${D:-dist_747} ${J:-js91u} > /tmp/hp29/note_$2.txt 2>&1; [ -s mxn5/$2.json ] && bash /tmp/hp29/at2.sh $2 /tmp/m17/mxn5/$2.json $n
