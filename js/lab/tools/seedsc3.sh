#!/bin/bash
# seedsc.sh <dist name> <secs> <"goals"> <"seeds">: qualc3.sh for all goals and seeds one after another; logs ev/C_<dist>_<goal>_<seed>.log
D=$1; S=$2; for s in $4; do for g in $3; do bash /tmp/m17/ev/qualc3.sh /tmp/m17/$D/ $g $S /tmp/m17/ev/N_${D}_${g}_$s $s; done; done; echo end > /tmp/m17/ev/N_${D}_$(echo $4 | tr ' ' '_').done
