#!/bin/bash
# mk43.sh: js43a = js42a + p43a.py, and its dist (plans and first plans of the release)
cd /tmp/m17; rm -rf js43a; cp -r js42a js43a; python3 p43a.py js43a && node --check js43a/search.js && FIRSTS=/tmp/m17/lab/firsts41a.json PATCH=/tmp/m17/pmc56.py PLANS=pl41s bash /tmp/m17/mkdisth.sh /tmp/m17/js43a /tmp/m17/dist_43a > /tmp/mk43.log 2>&1; ls dist_43a | wc -l
