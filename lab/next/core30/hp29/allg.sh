#!/bin/bash
# allg.sh <commands> <tag number old> <tag number new> [n]: ordtags for every kind of list, only the summary line (n > 0: with the n worst and best)
cd /tmp/m17; for k in new mix m60_ LB nf gr lev pr; do for a in $2 ${5:-}; do r=$(python3 /tmp/hp28/ordtags.py /tmp/lg34 $1 $k$a $k$3 ${4:-0} 2>/dev/null); l=$(echo "$r" | grep -i "lists\|mean\|%.*±" | head -n 1 | cut -c1-170); [ -n "$l" ] && echo "$k$a -> $k$3 | $l"; [ "${4:-0}" -gt 0 ] && echo "$r" | grep '^[+-]' | cut -c1-150; done; done
