#!/bin/bash
# seeds.sh <dist name> <goal> <secs> <seeds..>: qual4.sh for several seeds one after another; logs ev/S_<dist>_<goal>_<seed>.log
D=$1; G=$2; S=$3; shift 3; for s in "$@"; do bash /tmp/m17/ev/qual4.sh /tmp/m17/$D/ $G $S /tmp/m17/ev/S_${D}_${G}_$s $s; done; echo end > /tmp/m17/ev/S_${D}_${G}.done
