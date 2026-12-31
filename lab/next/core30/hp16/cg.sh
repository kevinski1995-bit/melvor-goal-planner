#!/bin/bash
# cg.sh <dist> <js> <case> <only> <seed> <secs> <cuts>: cutg.sh with its own folder for the plans, output in /tmp/hp16/cg_<case>_<only>.txt
O=/tmp/hp16/plans /tmp/m17/cutg.sh "$@" > /tmp/hp16/cg_$3_$4.txt 2>&1
