cd /tmp/m17
while pgrep -f "hp29/chain3.sh" > /dev/null; do sleep 3; done
NP=4 bash /tmp/hp29/ab.sh few2 40 "24" "270 271" dist_654 dist_639
echo done
