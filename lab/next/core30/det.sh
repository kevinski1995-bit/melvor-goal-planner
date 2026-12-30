#!/bin/bash
# det.sh <js> <plans> <out> <parts> <at the same time>: det_check in parts
cd /tmp/m17; export J=$1 PLANS=/tmp/m17/$2 O=$3 N=$4; mkdir -p $O; seq 0 $((N-1)) | xargs -P $5 -I{} bash -c 'node --max-old-space-size=2000 $J/det_check.js {}/$N > $O/{}.txt 2>&1'; echo done > $O/done
