#!/bin/bash
# waits for the four parts of the replay, then mends the plans that do not play (mend1.js, 2 processes)
while [ "$(grep -l "do not$" /tmp/hp28/rp78_0.txt /tmp/hp28/rp78_1.txt /tmp/hp28/rp78_2.txt /tmp/hp28/rp78_3.txt 2>/dev/null | wc -l)" -lt 4 ]; do sleep 2; done
grep -h "first [a-z]* at" /tmp/hp28/rp78_[0-3].txt | cut -d' ' -f1 > /tmp/hp28/no78.lst
mkdir -p /tmp/m17/np78k; cd /tmp/hp28
for i in 0 1; do node --max-old-space-size=2000 /tmp/hp28/mend1.js /tmp/m17/js89i/ /tmp/m17/pl78 /tmp/hp28/no78.lst $i/2 600 /tmp/m17/np78k > /tmp/hp28/mend78_$i.txt 2>&1 & done; wait; echo done > /tmp/hp28/mend78.ok
