#!/bin/bash
# nbq.sh <tag> [min]: summary of nb2.sh; cases above min hours
cd /tmp/m17; cat nb_$1s?_?.log | grep "^[012] " | awk -v n=$1 '{ if ($0 ~ /fails/) f++; else { x=$4; s+=x; c++; if (x<=0.05) a++; if (x<=0.5) b++; if (x<=2) d++; if (x<=5) e++; l[c]=x } for (i=1;i<=NF;i++) if ($i=="ms") t+=$(i-1) } END { printf "%s: %d cases, <=0.05 h %d, <=0.5 %d, <=2 %d, <=5 %d, failed %d, mean %.2f, %d ms each\n", n, c+f, a, b, d, e, f, s/c, t/(c+f) }'
for s in 1 2; do cat nb_$1s${s}_?.log 2>/dev/null | grep "^[012] " | awk -v m=${2:-2} -v s=$s '$4 > m || $4 == "no" || /fails/ { print "  seed " s " " $0 }' | cut -c1-130; done
