# pol81.sh <plan> <name> <secs>: polishes a stored plan with the newest core: other recipes, obstacles, selling, leftovers, then the whole search for <secs>; result /tmp/hp29/p81/<name>.json, log .txt
mkdir -p /tmp/hp29/p81; cd /tmp/m17; n=$(python3 -c "import json,sys;print(len(json.load(open('$1'))['plan']['genes']))"); r=1.4; [ $n -ge 300 ] && r=1
m="P.strive(p, $3)"; [ $n -gt 450 ] && m="P.grind(p, $3)"
RES=$r MOVE="P.reforge(p, 15, new WeakMap()) ;; P.ascend(p, 5) ;; P.excess(p, 4) ;; P.vend(p, 10) ;; P.forgo(p, 10) ;; $m ;; P.reforge(p, 10, new WeakMap()) ;; P.excess(p, 4)" SECS=5 SAVE=/tmp/hp29/p81/$2.json W=200 TO=$(($3 * 2 + 150)) bash /tmp/hp29/mv.sh $1 ${D:-dist_747} ${J:-js91u} > /tmp/hp29/p81/$2.txt.part 2>&1; mv /tmp/hp29/p81/$2.txt.part /tmp/hp29/p81/$2.txt
