#!/bin/bash
cd /tmp/m17; for p in "$@"; do OUT=/tmp/m17/cutsQ/$p.json RES=1 PLAYX=/tmp/hp15/topiece.js PLAYB=/tmp/m17/cuts/$p.json timeout 60 node --max-old-space-size=2000 logic_pb.js /tmp/m17/dist_479/ /tmp/m17/js85w/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "PIECED\|Error" | cut -c1-500 | sed "s/^/$p /"; done
