#!/bin/bash
# dseeds.sh <dist name> <goal> <secs of CPU> <tag> <seeds..>: qualc2.sh with all plans written to ev/dmp/<tag><seed>_<sec>.json, the last one to ev/o_D_<tag><seed>.json
D=$1; G=$2; S=$3; T=$4; shift 4; for s in "$@"; do DUMP=/tmp/m17/ev/dmp/$T$s bash /tmp/m17/ev/qualc2.sh /tmp/m17/$D/ $G $S /tmp/m17/ev/D_$T$s $s > /dev/null 2>&1; done
