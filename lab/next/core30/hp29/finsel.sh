#!/bin/bash
# finsel.sh: takes the newest plans of lists 86, 87, 88 and makes their `at` tables (147); step 1 of the final table
cd /tmp/m17; for c in 86 87 88; do python3 /tmp/hp29/unpl2.py /tmp/lg34 $c /tmp/hp29/b$c > /dev/null 2>&1; done; python3 /tmp/hp29/newcand.py /tmp/hp29/cand_n2.list; xargs -a /tmp/hp29/cand_n2.list -P ${NP:-4} -L 1 bash /tmp/hp29/at.sh > /dev/null 2>&1; cat /tmp/hp29/cand.list /tmp/hp29/cand_n2.list | sort -u > /tmp/hp29/cand_all.list; wc -l < /tmp/hp29/cand_all.list; echo finished
