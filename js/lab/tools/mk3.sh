#!/bin/bash
# mk3.sh: builds one after the other: <core> <plans> <firsts> then pairs <template> <dist>
cd /tmp/m17; C=$1; P=$2; F=$3; shift 3; while [ $# -gt 1 ]; do FIRSTS=/tmp/m17/lab/$F PATCH=/tmp/m17/$1.py PLANS=$P bash /tmp/m17/mkdisth.sh /tmp/m17/$C /tmp/m17/$2 > /tmp/m17/mk_$2.log 2>&1 < /dev/null; shift 2; done; echo done > /tmp/m17/mk3.done
