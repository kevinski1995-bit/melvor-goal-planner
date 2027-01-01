#!/bin/bash
# f3.sh "<indices>" <out folder> <variants>: playx263 on late states
for i in $1; do ONLY=$3 bash /tmp/hp29/ahe.sh /tmp/hp29/fb/lb/m_${i}_0.json $2 dist_698 js91b playx263.js; done
