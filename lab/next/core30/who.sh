#!/bin/bash
cd /tmp/m17; for p in "$@"; do RES=1 PLAYX=/tmp/hp15/who.js PLAYB=/tmp/m17/cuts/$p.json timeout 60 node --max-old-space-size=2000 logic_pb.js /tmp/m17/dist_478/ /tmp/m17/js85v/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "WHO\|Error" | cut -c1-420 | sed "s/^/$p /"; done
