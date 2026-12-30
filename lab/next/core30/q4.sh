#!/bin/bash
# after q3: js74n (forget) with u4, s2 and w4, seeds 301 to 304
cd /tmp/m17; while pgrep -f "bash q3.sh" > /dev/null; do sleep 1; done
bash s2runc.sh ev/k29sub.json 4 60 "301 302 303 304" sam dist_277 js74m fgt dist_278 js74n > ev/run_q4.log 2>&1
bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" fgt dist_278 js74n >> ev/run_q4.log 2>&1
bash s2runc.sh ev/sumcases.json 2 60 "301 302 303 304" fgt dist_278 js74n >> ev/run_q4.log 2>&1
