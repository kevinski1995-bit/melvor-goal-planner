# mv2.sh <plan> <moves> <secs> <out> [save]
cd /tmp/m17; n=$(python3 -c "import json,sys;print(len(json.load(open('$1'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1; RES=$r MOVE="$2" SECS=$3 SAVE=$5 W=200 TO=150 bash /tmp/hp29/mv.sh $1 ${D:-dist_741} ${J:-js91o} > $4 2>&1
