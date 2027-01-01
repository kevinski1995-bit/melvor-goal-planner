# r277.sh <plan> <out>
cd /tmp/m17; n=$(python3 -c "import json,sys;print(len(json.load(open('$1'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1; RES=$r X=playx277.js N=${N:-16} W=200 TO=100 bash /tmp/hp29/mv.sh $1 ${D:-dist_741} ${J:-js91o} > $2 2>&1
