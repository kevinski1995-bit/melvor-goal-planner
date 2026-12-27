#!/bin/bash
# upd.sh: plans of the version without the seeds rule (dist_153), then taken over by new ones
cd /tmp/m17; ls ev/upcases.json > /dev/null || exit 1
one() { g=$1; SAVE1=/tmp/m17/ev/upd/u$g.json CHECK=0 CASES=ev/upcases.json ONLY=$g node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/dist_153/ /tmp/m17/js58t/ 0/1 2000 40 3 1 1 > ev/upd/mk$g.txt 2>&1; for d in $DS; do echo "g$g $d $(node --max-old-space-size=2800 upd.js /tmp/m17/$d/ ev/upd/u${g}_1.json 40 1 2>&1 | tail -1 | cut -c1-700)" >> ev/upd/res.txt; done; }
export -f one; export DS="$*"; : > ev/upd/res.txt; printf '%s\n' 0 1 2 3 4 5 | xargs -P 3 -I{} bash -c 'one {}'; echo done >> ev/upd/res.txt
