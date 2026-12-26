#!/bin/bash
# one more cloud machine:  ./cloud_worker.sh <number from 0> <of how many>      safe to call again: starts nothing if it already runs.   log /tmp/worker.log
cd "$(dirname "$0")"; exec 9> /tmp/worker.lock; flock -n 9 || { echo "runs already"; tail -n 3 /tmp/worker.log; exit 0; }
git config user.name > /dev/null || git config user.name "Claude"; git config user.email > /dev/null || git config user.email "noreply@anthropic.com"
python3 -c 'import scipy' 2> /dev/null || pip install -q -r requirements.txt 2>&1 | tail -n 1
B=${BRANCH:-cloud-w$1}; export BRANCH=$B; git fetch -q origin; if git rev-parse -q --verify "origin/$B" > /dev/null; then git checkout -q -B "$B" "origin/$B"; else git checkout -q -B "$B" origin/cloud-runs; fi
setsid nohup node js/cloud_worker.js "$1" "$2" >> /tmp/worker.log 2>&1 < /dev/null & sleep 5; tail -n 3 /tmp/worker.log
