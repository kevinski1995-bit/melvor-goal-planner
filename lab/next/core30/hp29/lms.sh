#!/bin/bash
for l in few2_30 farmkko_0 few2_18 few2_12; do for d in dist_654 dist_698; do echo "$l $d 300 270"; done; done | xargs -P 3 -L 1 bash /tmp/hp29/lm.sh
