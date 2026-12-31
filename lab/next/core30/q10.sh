#!/bin/bash
# js75c (bide) on w4 with 4 seeds, then s2 with 4, then u4 with 4 (least memory first)
cd /tmp/m17; bash s2runc.sh ev/wcases.json 4 60 "301 302 303 304" bid dist_283 js75c > ev/run_q10.log 2>&1
bash s2runc.sh ev/sumcases.json 2 60 "301 302 303 304" bid dist_283 js75c >> ev/run_q10.log 2>&1
bash s2runc.sh ev/k29sub.json 4 60 "301 302 303 304" bid dist_283 js75c >> ev/run_q10.log 2>&1
