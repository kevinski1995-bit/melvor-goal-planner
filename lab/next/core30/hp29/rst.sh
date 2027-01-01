#!/bin/bash
# rst.sh <name> <plan>: restyle (js90z) alone on a stored plan, SECS seconds -> /tmp/hp29/rst/<name>.txt/.json
cd /tmp/m17; [ -s /tmp/hp29/rst/$1.txt ] && exit; RES=1 X=playx253.js W=200 SECS=${SECS:-10} SAVE=/tmp/hp29/rst/$1.json timeout 90 bash /tmp/hp29/p231z.sh $2 > /tmp/hp29/rst/$1.tmp 2>&1; mv /tmp/hp29/rst/$1.tmp /tmp/hp29/rst/$1.txt
