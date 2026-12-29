#!/bin/bash
# mkdistg.sh <core folder> <out dir>: like mkdist.sh with a core folder of choice; PATCH = the template
cd /tmp/m17/me || exit 1; for f in core planner search skills arms convert own scopes; do cp $1/$f.js js/; done; gzip -c $1/tables.json > js/tables.json.gz; mkdir -p runs; ln -sfn /tmp/m17/${PLANS:-pl3} runs/plans; cp ${FIRSTS:-/tmp/m17/lab/firsts.json} mod/firsts.json; cp /tmp/m17/worker_0513.js mod/src/worker.js; python3 $PATCH mod/src/worker.js || exit 1; node --check mod/src/worker.js || exit 1; node mod/build.js | cut -c1-300; rm -rf $2; cp -r mod/dist $2; date -u
