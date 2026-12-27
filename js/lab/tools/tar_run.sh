#!/bin/bash
# tar_run.sh <dist no> <js> <secs> <files..>: tarry over many plans, one line each
D=$1; J=$2; S=$3; shift 3; for f in "$@"; do SECS=$S XP=/tmp/m17/x_tar.js timeout 60 node xp1.js /tmp/m17/dist_$D/ /tmp/m17/$J/ $f 2>&1 | cut -c1-240; done
