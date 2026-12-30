# compares going on from two plans: bdrun.sh <out folder> <secs> <seeds> <plan A> <plan B>
O=$1; SE=$2; shift 2; SEEDS=$1; shift
for s in $SEEDS; do for p in "$@"; do echo "$s $p"; done; done | xargs -P 4 -L 1 bash -c 'SEED=$0 SECS='$SE' XP=/tmp/m17/x_cont2.js SAVE2='$O'/$(basename $1)_$0.json node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 xp2.js '$DIST' '$JSD' $1 > '$O'/$(basename $1)_$0.txt 2>&1'
echo done > $O/done
