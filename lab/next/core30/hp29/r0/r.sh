# r.sh <playx number> <plan> <out>   (other variables from outside)
cd /tmp/m17; n=$(python3 -c "import json,sys;print(len(json.load(open('$2'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1; RES=$r X=playx$1.js W=${W:-220} TO=100 bash /tmp/hp29/mv.sh $2 ${D:-dist_741} ${J:-js91o} > $3 2>&1
