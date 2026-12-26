#!/bin/bash
# fl13.sh <js dir> <tag> <variants> <prefix a|b>
cd /tmp/m17; (for g in "20 60 120 200" "300 400 500 650" "800 950 1100 1250 1400"; do echo "$g"; done) | xargs -P 3 -I{} sh -c "F=''; for h in {}; do F=\"\$F rb/$4_\$h.json\"; done; n=\$(echo {} | cut -d' ' -f1); timeout 300 node --max-old-space-size=2600 fitl.js $1 all99 /tmp/m17/dist_26p/worker.js $3 \$F > fla_$2_\$n.txt 2>&1"; echo done > fla_$2.done
