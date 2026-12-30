#!/bin/bash
# comps.sh <file>..: one line of composition per saved plan (x_comp.js), 3 at a time
cd /tmp/m17; for f in "$@"; do echo $f; done | xargs -P 3 -I{} sh -c 'XP=/tmp/m17/x_comp.js timeout 50 node --max-old-space-size=2000 xp2.js /tmp/m17/dist_243/ /tmp/m17/js70a/ {} 2>&1 | grep -v FIND | cut -c1-400 | head -1 | sed "s|^|$(basename {}) |"' | sort -k2n
