#!/bin/bash
# mkd60.sh <dist>: a copy <dist>d whose worker tells what roomy tries
cd /tmp/m17; D=$1; rm -rf ${D}d; mkdir ${D}d; for f in $D/*; do ln -s /tmp/m17/$f ${D}d/$(basename $f); done; rm ${D}d/worker.js; python3 - $D <<'P'
import sys,re
D=sys.argv[1]; s=open('/tmp/m17/%s/worker.js'%D).read()
b="if (k === null || !this.repair(q, p.T + more, k, 120)) return null; const "
assert s.count(b)==1
s=s.replace(b,"const say_ = w => console.log('   try', n, 'at', (p.snap[j][0]/3600).toFixed(2), 'may cost h', (more/3600).toFixed(2), w); if (k === null) { say_('mend null'); return null } if (!this.repair(q, p.T + more, k, 120)) { const w = q.why || this.why || {}; say_('no ' + JSON.stringify([w.kind, w.what, w.k, q.genes.length, q.snap.length])); return null } const T1_ = q.T, B1_ = q.snap[q.genes.length][1].bank; const ")
s=s.replace("return s < 0 ? null : [q, q.snap[s][0], n, s, j] }","if (s < 0) say_('lost'); else say_('ok ' + ((T1_ - p.T)/3600).toFixed(2) + ' h ' + B1_ + ' -> ' + ((q.T - p.T)/3600).toFixed(2) + ' h ' + q.snap[q.genes.length][1].bank + ', bought at ' + (q.snap[s][0]/3600).toFixed(2)); return s < 0 ? null : [q, q.snap[s][0], n, s, j] }",1)
open('/tmp/m17/%sd/worker.js'%D,'w').write(s)
P
