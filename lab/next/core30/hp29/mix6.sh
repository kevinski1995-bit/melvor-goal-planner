cd /tmp/m17
for x in "s99 2" "few 2" "hard7 1" "s99 12" "s99 4" "s99 1" "s99 8"; do set -- $x; PRE=/tmp/m17/premix6.js timeout 200 node -r ./cpuclock.js --max-old-space-size=2600 firstly.js dist_648/ ev/$1.json $2 - 14 270 2>&1 < /dev/null | grep "^PLAN\|^.T. " | cut -c1-100 | sed "s/^/$1 $2 /"; done
echo done
