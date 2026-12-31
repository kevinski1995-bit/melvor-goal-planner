#!/bin/bash
# p70b.sh <dist> <js> <out prefix> <tool>: like p70.sh with SHED=2
export SHED=${SHED:-2}; exec bash /tmp/m17/p70.sh "$@"
