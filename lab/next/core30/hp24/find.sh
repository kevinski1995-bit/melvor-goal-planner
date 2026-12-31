#!/bin/bash
# find.sh <dist no> <js no> "<case only seed>" <out>: one game of cmp90h.q with the lines FIND (checks.js)
cd /tmp/m17; l=$(grep "$3 535;" /tmp/m17/cmp90h.q | head -n 1); l=${l//dist_535/dist_$1}; l=${l//js86U/js$2}; l=${l// 535;/ $1;}; l=${l//\\|FIND/}; bash -c "$l" 2>&1 < /dev/null | grep -v "^DUMP" | cut -c1-900 > /tmp/hp24/$4.txt
