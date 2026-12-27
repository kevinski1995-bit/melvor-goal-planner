#!/bin/bash
# ed.sh <goal> <out name> <edit> [secs] [list]: x_edit.js on ev/P59/<goal>.json
cd /tmp/m17; EDIT="$3" SECS=${4:-0} LIST=$5 FIXES=3000 XP=/tmp/m17/x_edit.js timeout 900 node --max-old-space-size=3000 xp2.js /tmp/m17/dist_128/ /tmp/m17/js56j/ ev/P59/$1.json > ev/$2.txt 2>&1
