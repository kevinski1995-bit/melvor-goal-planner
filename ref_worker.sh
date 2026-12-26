#!/bin/bash
# solves reference goals on this machine:  BRANCH=<own branch> ./ref_worker.sh [until, UTC hh:mm]      safe to call again: starts nothing if it already runs.   log /tmp/ref_worker.log
cd "$(dirname "$0")"; exec 9> /tmp/ref_worker.lock; flock -n 9 || { echo "runs already"; tail -n 4 /tmp/ref_worker.log; tail -qn 2 /tmp/ref_[0-9]*.log; exit 0; }
git config user.name > /dev/null || git config user.name "Claude"; git config user.email > /dev/null || git config user.email "noreply@anthropic.com"
export BRANCH=${BRANCH:-$(git rev-parse --abbrev-ref HEAD)}; setsid nohup node js/ref_worker.js "$(nproc)" "$1" >> /tmp/ref_worker.log 2>&1 < /dev/null & sleep 20; tail -n 4 /tmp/ref_worker.log
