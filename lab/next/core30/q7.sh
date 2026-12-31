#!/bin/bash
# after q6: w4 with js74j: which ends of avow are in the way: experience or items
cd /tmp/m17; while pgrep -f "bash q6.sh" > /dev/null; do sleep 1; done
bash s2runh.sh /tmp/m17/hk_noav.js ev/wcases.json 4 60 "301 302 303 304" dist_274 js74j nox=MODE=noxp noh=MODE=nohave > ev/run_q7.log 2>&1
