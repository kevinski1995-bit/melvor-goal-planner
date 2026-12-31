#!/bin/bash
# after the later2 runs: js75b (tablets also for the steps that train Summoning) on w4 with 8 seeds and s2 with 4
cd /tmp/m17; while pgrep -f "x_later2.js|w4tid_301" > /dev/null; do sleep 1; done
bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" bst dist_282 js75b > ev/run_q8.log 2>&1
bash s2runc.sh ev/sumcases.json 2 60 "301 302 303 304" bst dist_282 js75b >> ev/run_q8.log 2>&1
bash s2runc.sh ev/wcases.json 4 60 "305 306 307 308" bst dist_282 js75b >> ev/run_q8.log 2>&1
