# mv293.sh <plan> <out folder> [dist] [js]: what each move brings right now (playx293)
cd /tmp/m17; o=$2/$(basename $1 .json).txt; [ -s $o ] && exit; n=$(python3 -c "import json,sys;print(len(json.load(open('$1'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1; RES=$r X=playx293.js W=200 TO=240 bash /tmp/hp29/mv.sh $1 ${3:-dist_749} ${4:-js91w} > $o.part 2>&1 < /dev/null; mv $o.part $o
