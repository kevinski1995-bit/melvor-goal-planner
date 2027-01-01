#!/bin/bash
# two at a time
cd /tmp/hp25; ls /tmp/hp24/cg/few_11_129.json /tmp/hp24/cg/allfarm_9_129.json /tmp/hp24/cg/dark3_1_129.json /tmp/hp24/cg/near2_9_129.json /tmp/hp24/cg/allfarm_12_129.json /tmp/hp24/cg/few_15_129.json /tmp/hp23/plans/allfarm_10_128.json /tmp/hp23/plans/allfarm_11_128.json /tmp/hp23/plans/pairs_3_128.json /tmp/hp24/plans/few2_4_av.json /tmp/hp24/cg/allfarm_1_129.json /tmp/hp24/cg/herbfarm3_5_129.json | xargs -P ${P:-2} -I{} bash /tmp/hp25/pair.sh {} 14 dist_542 js87a ${2:-dist_543} ${3:-js87b}
