#!/bin/bash
# mkrb.sh <goal> <hours,..>: running games after some hours of the stored plan, with luck, from a new character
cd /tmp/m17; for g in $1; do FULL=1 LUCK=${3:-7} TAB=/tmp/m17/js26x/tables.json timeout 300 node --max-old-space-size=2600 mid20.js /tmp/m17/js26x chkp8/$g.json rb/fresh.json $2 rb/${g}_ $g > rb/mk_$g.log 2>&1; done
