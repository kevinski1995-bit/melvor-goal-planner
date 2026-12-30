#!/bin/bash
# after the first batch: a quick look at js74j (u4 and s2, two seeds each), then w4 with four cores
cd /tmp/m17; while pgrep -f "s2runb.sh ev/k29sub.json" > /dev/null; do sleep 1; done
(bash s2runb.sh ev/k29sub.json 4 60 "301 302" mak dist_274 js74j & bash s2runb.sh ev/sumcases.json 2 60 "301 302" mak dist_274 js74j; wait) > ev/run_mak1.log 2>&1
bash s2runb.sh ev/wcases.json 4 60 "301 302 303 304" tid dist_253 js72c aim dist_257 js73d avo dist_261 js73h mak dist_274 js74j > ev/run_w4a.log 2>&1
