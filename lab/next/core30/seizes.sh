#!/bin/bash
cd /tmp/m17; for f in "$@"; do echo $f; done | xargs -P 4 -I{} sh -c 'XP=/tmp/m17/x_seize.js timeout 55 node -r /tmp/m17/cpuclock.js --max-old-space-size=2000 xp2.js /tmp/m17/dist_243/ /tmp/m17/js70a/ {} 2>&1 | grep -v FIND | cut -c1-200 | tail -2 | tr "\n" " " | sed "s|^|$(basename {}) |"; echo'
