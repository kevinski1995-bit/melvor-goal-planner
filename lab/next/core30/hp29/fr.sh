# fr.sh <dist> <case> <secs> <out folder> "<index>:<seed> .." : runs with premix8 (what each part of fray brings)
cd /tmp/m17; D=$1 C=$2 S=$3 O=$4; mkdir -p $O; export D C S O
for x in $5; do echo "${x%:*} ${x#*:}"; done | xargs -P ${NP:-4} -L 1 bash -c 'f=$O/${C}_$0_$1; [ -s $f.txt ] || { PRE=${PM:-/tmp/m17/premix8.js} SAVE=$f.json timeout 900 node -r ./cpuclock.js --max-old-space-size=2600 firstly.js $D/ ev/$C.json $0 - $S $1 > $f.part 2>&1 < /dev/null; mv $f.part $f.txt; }'
