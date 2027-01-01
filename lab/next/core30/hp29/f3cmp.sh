#!/bin/bash
# f3cmp.sh <folder> [<folder> ...]: the PLAN hours of every list in the first folder, side by side with the others (in /tmp/hp29)
cd /tmp/hp29; A=$1; for f in $A/*.txt; do [ -f "$f" ] || continue; b=$(basename $f .txt); printf "%-14s" "$b"; for d in "$@"; do c=$(grep "PLAN" $d/$b.txt 2>/dev/null | tail -n 1 | grep -o "[0-9.]* h" | head -n 1); printf " %s: %-10s" "$d" "$c"; done; echo; done
