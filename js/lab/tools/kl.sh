#!/bin/bash
# kl.sh <dist> <goal of ev/goals2.json> <secs> <seed> [pools]: a long search from the rebuilt state in the real worker; the best plan after 10 s, 1, 2, 5, 10, 20, .. minutes
cd /tmp/m17; N=KL_$2_$4_${5:-0}; POOLS=$5 K=kko19.js bash ev/one3.sh /tmp/m17/$1/ $2 $3 $N $4; f=ev/$N.log
awk -v g="$2" -v s="$4" -v p="${5:-0}" '/^[0-9]+ (first|better)/{n++; t[n]=$1+0; h[n]=$3; k[n]=$4} END{split("10 30 60 120 300 600 1200 1800 2400 3000 3600",m," "); o="KL " g " seed " s " pools " p " |"; for(i=1;i<=11;i++){b=0; for(j=1;j<=n;j++) if(t[j]<=m[i]+1) b=j; o=o " " m[i] ":" (b?h[b]:"-")} print o " | steps " k[n] " last at " t[n] " s"}' $f; grep -a "^grind since" $f | cut -c1-600; grep -a "rror" $f | head -3 | cut -c1-300
