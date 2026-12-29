#!/bin/bash
# the results of the long test with the new build only: finished in st16b, not in st16, no polish results
mkdir -p /tmp/m17/st16n; for f in /tmp/m17/st16b/check-pol16-1-*.txt; do b=$(basename $f); if [ -f /tmp/m17/st16/$b ] && grep -q "^games\|^end\|shorter" /tmp/m17/st16/$b; then continue; fi; grep -q "^games" $f && cp $f /tmp/m17/st16n/$b; done; ls /tmp/m17/st16n | wc -l
