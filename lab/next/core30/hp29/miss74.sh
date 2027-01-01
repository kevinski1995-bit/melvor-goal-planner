#!/bin/bash
# miss74.sh <part> <of>: the lines of list 74 that machine 2 has not done yet, as a part file of its own
awk -v n=$2 -v p=$1 'NR%n==p' /tmp/hp29/miss74.txt > /tmp/hp29/miss74_$1.q; bash /tmp/hp29/miss74_$1.q > /tmp/hp29/miss74_$1.out 2>&1; echo done >> /tmp/hp29/miss74_$1.out
