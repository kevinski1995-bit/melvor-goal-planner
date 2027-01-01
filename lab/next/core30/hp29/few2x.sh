cd /tmp/m17
for s in 270 271; do timeout 200 node -r ./cpuclock.js --max-old-space-size=2600 firstly.js dist_639/ ev/few.json 2 - 40 $s > /tmp/hp29/few_2_639_$s.txt 2>&1 < /dev/null; done
