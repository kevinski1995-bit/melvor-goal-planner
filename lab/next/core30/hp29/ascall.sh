#!/bin/bash
# ascall.sh <dist> <js> <out folder> <secs> <processes> <plan files…>: P.ascend on every plan, then a short strive when it helped (STR=)
D=$1; J=$2; O=$3; S=$4; N=$5; shift 5; mkdir -p $O; printf '%s\n' "$@" > $O/list.lst
one() { f=$1; b=$(basename $f .json); n=$(python3 -c "import json,sys; print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); R=1.4; [ "$n" -gt 300 ] && R=1; RES=$R MOVE=${MOVE:-'P.ascend(p, s)'} SECS=$S SAVE=$O/$b.json W=200 TO=${TO:-100} bash /tmp/hp29/mv.sh $f $D $J > $O/$b.txt.part 2>&1 < /dev/null; mv $O/$b.txt.part $O/$b.txt; }
export -f one; export D J O S MOVE TO; xargs -a $O/list.lst -P $N -I{} bash -c 'one {}'
