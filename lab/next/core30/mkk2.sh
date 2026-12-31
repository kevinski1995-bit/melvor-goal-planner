#!/bin/bash
# mkk2.sh: mkk.sh, and then every name in the new search code and in the worker has to be declared somewhere (a move that breaks off with "long is not defined" went through all other checks, 31.12.)
cd /tmp/m17; bash mkk.sh "$@" || exit 1; timeout 55 eslint -c eslint.undef.mjs "$3/core.js" "$3/planner.js" "$3/search.js" "$4/worker.js" 2>&1 | grep "error" | grep -v "setInterval\|problem" | cut -c1-200 | head -8
