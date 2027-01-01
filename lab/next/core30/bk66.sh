#!/bin/bash
# bk66.sh "<message>": what is new since bk64.sh (20:54 UTC, 1.1.2027): 165, 166, the static checks, tools of the random lists; the older things stay as bk64.sh left them
D=/home/user/gpd/lab/next/core30; mkdir -p $D/hp29; cd /tmp/m17
for f in p91*.py pmc23[0-9].py playx2[6-9][0-9].js premix1[2-9].js cmp14*.q flags_p9*.json ev/shb.json ev/rnd1J.json ev/rnd1S.json ev/rnd1.names.json ev/rnd2*.json ev/pot1*.json ev/xh.json ev/frs*.json ev/new0.json bk65.sh bk66.sh doc_0549.md rel49*.sh rel4*49*.sh NOTES30.md; do [ -f $f ] && cp $f $D/; done
for f in /tmp/hp29/*.js /tmp/hp29/*.py /tmp/hp29/*.sh; do [ -f $f ] && cp $f $D/hp29/; done; mkdir -p $D/hp29/r0; cp /tmp/hp29/r0/*.sh $D/hp29/r0/ 2>/dev/null
for f in lab/firsts80v.json lab/firsts80w.json lab/firsts81.json; do [ -f $f ] && gzip -9 -c $f > $D/$(basename $f).gz; done
cp /tmp/hp29/r0/nb_out.json $D/hp29/r0/ 2>/dev/null; cp /tmp/hp29/*.lst $D/hp29/ 2>/dev/null; tar czf $D/mxn5.tgz -C /tmp/m17 mxn5; for x in np105f np105g asc p81 at2 g749 g751; do [ -d /tmp/hp29/$x ] && tar czf $D/hp29/$x.tgz -C /tmp/hp29 $x 2>/dev/null; done
bash /tmp/bk/backup.sh "$1"; git -C /home/user/gpd checkout -q -- js/flags.json; git -C /home/user/gpd status --short | head -5
