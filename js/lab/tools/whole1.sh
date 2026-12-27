#!/bin/bash
# whole1.sh <js> <plans> <goals ..>: x_whole.js for some goals
J=$1; P=$2; shift 2; D=/tmp/whole1_$$; mkdir -p $D; for g in "$@"; do cp /tmp/m17/$P/$g.json $D/; done; cd /tmp/m17; node --max-old-space-size=2200 x_whole.js /tmp/m17/$J/ $D 0/1; rm -r $D
