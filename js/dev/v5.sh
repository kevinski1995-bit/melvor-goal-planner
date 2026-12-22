cd /tmp; for g in $1; do timeout 700 bash w3.sh $g 1.6 2>&1 | grep "LP\|build\|rror\|bort" ; rm -f /tmp/w3_$g.json*; done; echo done
