#!/bin/bash
# the notes for the single plans first
cd /tmp/m17; mkdir -p mxn; python3 -I -c "
import json
for i,f in json.load(open('/tmp/hp29/mixfiles.json')):
    if '/sj/' in f: print(i,f)" | while read i f; do [ -s mxn/$i.json ] && continue; OUT=/tmp/m17/mxn/$i.json PLAYX=/tmp/m17/playx239.js PLAYB=$f timeout 200 node -r ./cpuclock.js --max-old-space-size=2000 logic_pb.js /tmp/m17/dist_663/ /tmp/m17/js90t/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^N " | cut -c1-300 >> /tmp/hp29/mxn_9.txt; done; echo done >> /tmp/hp29/mxn_9.txt
