#!/bin/bash
# rollo3.sh <dist folder> <core folder> <last hop> <secs> <new name> <plan .json> <raw state .json> <first hop> <hours so far>: goes on with a rolling test (rollo2.sh) that was cut off
D=$1/; C=$2; N=$5; cd /tmp/m17/ev; export POOLS=10
I0=$8 AT0=$9 TAB=${D}tables.json CORE=$C MIDJS=/tmp/m17/mid21.js KKO=kko18.js GM=all_99m GT=all99m ./roll7.sh $D $6 $7 0 $3 $4 $N
