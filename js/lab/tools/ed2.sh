#!/bin/bash
# ed2.sh <in json> <out name> <edit> [secs]: x_edit.js on any plan in the format of xp2.js, writes ev/ED/<out name>.json
cd /tmp/m17; EDIT="$3" SECS=${4:-0} OUT=/tmp/m17/ev/ED/$2.json FIXES=3000 XP=/tmp/m17/x_edit.js timeout 1500 node --max-old-space-size=3000 xp2.js /tmp/m17/dist_128/ /tmp/m17/js56j/ $1 > ev/$2.txt 2>&1
