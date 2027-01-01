#!/bin/bash
# waits for the comparison, then the new bad places with the newest core
while pgrep -f "cocmp.sh 4 16" > /dev/null; do sleep 2; done
bash /tmp/hp28/badrun.sh dist_595 js89b 4 /tmp/hp28/bad33b near2_13_131:585 allfarm_14_131:140 allfarm_14_131:200 allfarm_14_131:240 allfarm_15_131:147 allfarm_15_131:189 few2_33_131:102 few_7_131:7 pairs_12_131:102 dark3_26_131:690 dark3_16_131:104 hard7_0_131:72 pairs_14_131:64 near2_11_131:144
