#!/bin/bash
# w16.sh <dist> <js> <cases file> <case no> <seconds> <seed> <label>: one search in the worker of a dist: line  <label> g<no> s<seed> <last length> and the stages
cd /tmp/m17; F=/tmp/w16_$$; L=$7
SAVE1=$F.json CHECK=0 STAGES=1 CASES=$3 ONLY=$4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 2000 $5 15 0 $6 2>&1 | grep "STAGES" | cut -c1-1200 | python3 -c "
import sys,re
for l in sys.stdin:
    s=re.findall(r'([\d.]+) s (?:first|better) ([\d.]+)',l); at=lambda t: next((h for x,h in reversed(s) if float(x)<=t),'-')
    print('$L g$4 s$6 | end',s[-1][1] if s else '-','| 10 s',at(10),'| 20 s',at(20),'| 40 s',at(40),'| 75 s',at(75),'| 150 s',at(150),'| 300 s',at(300))"
[ -n "$8" ] && cp $F.json $8 2>/dev/null; rm -f $F*.json
