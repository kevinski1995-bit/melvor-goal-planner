#!/bin/bash
# the notes of the plans that were not as long as before, once more (loot null = no limit)
cd /tmp/m17; for i in 14 34 76 41 73 75 77 87; do f=$(python3 -I -c "
import json
print(dict(json.load(open('/tmp/hp29/mixfiles.json')))[$i])"); OUT=/tmp/m17/mxn2_$i.json PLAYX=/tmp/m17/playx239.js PLAYB=$f timeout 200 node -r ./cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/dist_663/ /tmp/m17/js90t/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^N " | cut -c1-300 >> /tmp/hp29/mxn_8.txt; done; echo done >> /tmp/hp29/mxn_8.txt
