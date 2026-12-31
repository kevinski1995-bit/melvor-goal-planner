#!/bin/bash
cd /tmp/m17; SAVE1=/tmp/hp15/s14c.json SAVEALL=/tmp/hp15/s14 CHECK=1 STAGES=1 CASES=/tmp/m17/ev/few2.json ONLY=14 timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_479/ /tmp/m17/js85w/ 0/1 2000 30 12 4 81 2>&1 < /dev/null | grep -v "^LONE\|FIND\|KEPT\|NOTE" | cut -c1-600 > /tmp/hp15/s14.txt
