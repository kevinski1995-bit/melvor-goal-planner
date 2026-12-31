#!/bin/bash
# runv.sh <dist> <secs> case case ..: cut states (hp15/<case>_*) in the real worker
D=$1 S=$2; shift 2; cd /tmp/m17; for c in "$@"; do timeout 200 node -r ./cpuclock.js --max-old-space-size=2800 firstly.js $D/ /tmp/hp15/${c}_case.json 0 /tmp/hp15/${c}_run.json $S 7 > /tmp/hp15/r_${D}_$c.txt 2>&1 < /dev/null; done
