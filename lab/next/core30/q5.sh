#!/bin/bash
# after q4: w4 with js74o (label own) and four more seeds for the cores with and without avow
cd /tmp/m17; while pgrep -f "bash q4.sh" > /dev/null; do sleep 1; done
bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" sm2 dist_279 js74o > ev/run_q5.log 2>&1
bash s2runc.sh ev/wcases.json 4 60 "305 306 307 308" aim dist_257 js73d sm2 dist_279 js74o mak dist_274 js74j >> ev/run_q5.log 2>&1
