#!/bin/bash
export V=; xargs -P 4 -L 1 bash -c 'RES=$2 bash /tmp/hp29/le.sh $0 $1' < /tmp/hp29/le_list.txt > /tmp/hp29/le_all.txt 2>&1
