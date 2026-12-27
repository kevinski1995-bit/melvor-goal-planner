#!/bin/bash
# ed3.sh <goal> <out name> <edit> [secs] [list]: like ed.sh with the newest core (js57a), FIXLOG from the environment
cd /tmp/m17; EDIT="$3" SECS=${4:-0} LIST=$5 FIXES=3000 XP=/tmp/m17/x_edit.js timeout 900 node --max-old-space-size=3000 xp2.js ${DD:-/tmp/m17/dist_132/} ${JJ:-/tmp/m17/js57b/} ${PLANS:-ev/P59}/$1.json > ev/$2.txt 2>&1
