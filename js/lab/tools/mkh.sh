#!/bin/bash
# mkh.sh <dist>: copy <dist>h whose harness reports every attempt (HLOG)
rm -rf ${1}h; cp -r $1 ${1}h; python3 - $1 <<'P'
import sys
f='/tmp/m17/%sh/worker.js'%sys.argv[1]; s=open(f).read(); a="try { ok = this.repair(q, (won || p).T, k, 60) } finally { this.bold = false } if (ok"
assert s.count(a)==1; open(f,'w').write(s.replace(a,"try { ok = this.repair(q, (won || p).T, k, 60) } finally { this.bold = false } if (globalThis.HLOG) globalThis.HLOG(p, k, x, c, l, ok, q); if (ok",1))
P
