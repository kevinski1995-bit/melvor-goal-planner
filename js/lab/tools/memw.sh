#!/bin/bash
# memw.sh <pattern> <log>: resident memory of the biggest process that fits, every 5 s, until it ends
sleep 3; while p=$(pgrep -f "$1" | head -20); [ -n "$p" ]; do m=0; for x in $p; do r=$(awk '/VmRSS/{print int($2/1024)}' /proc/$x/status 2>/dev/null); [ -n "$r" ] && [ "$r" -gt "$m" ] && m=$r; done; echo "$(date -u +%H:%M:%S) $m MB" >> $2; sleep 5; done; echo end >> $2
