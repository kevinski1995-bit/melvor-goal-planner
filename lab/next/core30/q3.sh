#!/bin/bash
# after q2: w4 and s2 with js74m (label sam), four seeds each, s2 with js74l (label gem) as well
cd /tmp/m17; while pgrep -f "bash q2.sh" > /dev/null; do sleep 1; done
bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" sam dist_277 js74m > ev/run_q3.log 2>&1
bash s2runc.sh ev/sumcases.json 2 60 "301 302 303 304" sam dist_277 js74m gem dist_276 js74l >> ev/run_q3.log 2>&1
