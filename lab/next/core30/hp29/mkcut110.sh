# cuts with the new core: every <n>th line of cmp99.q (221 lines: plans from scratch, 30 s, 16 cuts each)
cd /tmp/m17; n=$1 D=$2 J=$3 T=$4; sed -n "1~${n}p" /tmp/lab/cmp99.q | sed "s/dist_631 js90b/dist_$D $J/; s/CUTG99/$T/; s/ 631;/ $D;/" > $5; wc -l $5; head -n 2 $5 | cut -c1-200
