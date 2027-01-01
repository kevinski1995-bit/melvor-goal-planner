#!/bin/bash
# out34.sh: the worst cuts of cmd 34 with older cores and the newest
export EVEN=1; B=/tmp/hp28/bad34; O=/tmp/hp28/o34
bash /tmp/hp17/ks.sh dist_586 js88s $B/few_5_132.json 616 $O/few5_586.txt & bash /tmp/hp17/ks.sh dist_602 js89i $B/few_5_132.json 616 $O/few5_602.txt & bash /tmp/hp17/ks.sh dist_586 js88s $B/s99_1_132.json 187 $O/s1_586.txt & bash /tmp/hp17/ks.sh dist_602 js89i $B/s99_1_132.json 187 $O/s1_602.txt; wait
