#!/bin/bash
# after q4 (js74n was built on js74m): js74p (label tem: aims only while they help) with w4, s2 and u4; then js74j without avow in w4 as a check
cd /tmp/m17; while pgrep -f "bash q4.sh" > /dev/null; do sleep 1; done
bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" tem dist_280 js74p > ev/run_q6.log 2>&1
bash s2runc.sh ev/sumcases.json 2 60 "301 302 303 304" tem dist_280 js74p >> ev/run_q6.log 2>&1
bash s2runc.sh ev/k29sub.json 4 60 "301 302 303 304" tem dist_280 js74p >> ev/run_q6.log 2>&1
bash s2runc.sh ev/wcases.json 4 60 "305 306 307 308" tem dist_280 js74p >> ev/run_q6.log 2>&1
