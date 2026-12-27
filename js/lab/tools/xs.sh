#!/bin/bash
# xs.sh <tag> ..: result lines of v79.sh runs side by side
cd /tmp/m17/ev; for t in "$@"; do for f in $(ls v_${t}_*.log | sort -V); do i=${f##*_}; i=${i%.log}; grep -a "first slots\|^BAD" $f | head -2 | sed -E 's/^.*first slots [0-9>]* /first /; s/\(of the first.*//' | cut -c1-90 | sed "s/^/$t $i /"; grep -a LONE $f | sed -E 's/.*"why":"([^"]*)".*"left":([0-9]*).*"what":"([^"]*)"(.*"new":([0-9]*))?.*/     lone \1 left \2 \3 new \5/' | cut -c1-120; done; done
