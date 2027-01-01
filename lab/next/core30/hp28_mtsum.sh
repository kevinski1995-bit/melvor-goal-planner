#!/bin/bash
# mtsum.sh <out folder>: one line per list of mixtest.sh
cd $1; for f in *.txt; do echo "$f | $(grep "MIX\]" $f | cut -c6-60 | tr '\n' '|') $(grep "PLAN" $f | head -n 1 | cut -c1-34) $(grep "PLAN" $f | tail -n 1 | awk '{print "last",$5}')"; done | cut -c1-240
