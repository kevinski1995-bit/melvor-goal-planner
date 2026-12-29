#!/bin/bash
# stg.sh <out files...>: only the stages and the end of each run, short
for f in "$@"; do echo "$(basename $f .txt): $(grep -h '^STAGES' $f | tail -1 | sed 's/ s better / /g; s/STAGES //; s/ s first / first /' | cut -c1-${W:-420}) || $(grep -h '^g[0-9]' $f | sed 's/.*first slots/slots/' | cut -c1-110)"; done
