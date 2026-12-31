#!/usr/bin/env python3
"""p74l.py <core folder>: (after p74h, instead of p74i and p74k) steps that only run for a time get their end only while a long plan is worked on, and in harness: there it is kept when tablets make the plan shorter. In short plans (Summoning 80,
52 h) it stood in the way: with better tablets such a step got shorter, and its fish and money were missing (54.3 against 51.8 h, 4 and 8 runs). avowed_: step -> what it is there for, or null, so that harness asks only once"""
import sys
P=sys.argv[1]; f=P+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("no = this.avowed_ ||= new WeakSet(), low = this.HP,","known = this.avowed_ ||= new WeakMap(), low = this.HP,")
r("x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 && !no.has(x) && d > least) L.push([d, x]) })","x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 && known.get(x) !== null && d > least) L.push([d, x]) })")
r("if (Date.now() > end) break; const k = p.genes.indexOf(x); no.add(x); if (k < 0) continue","if (Date.now() > end) break; const k = p.genes.indexOf(x), was = known.get(x); known.set(x, null); if (k < 0) continue")
r("return false } if (!(q.T <= p.T + 5)) return false } no.add(y); p = q; return true }","return false } if (!(q.T <= p.T + 5)) return false } known.set(x, [v[0], v[1]]); p = q; return true }\n      if (was) { const [w, i] = was, v = w === 'xp' ? B.xp[i] : w === 'mxp' ? B.mxp[i] : w === 'fill' ? B.pool[i] : w === 'marks' ? B.marks[i] : B.items[i]; if (!set([w, i, v], 12)) known.set(x, was); continue }")
i=s.index("  strive(best, secs, log = 0) {"); j=s.index("best = this.avow(best)",i); s=s[:j]+"if (this.lengthy(best)) best = this.avow(best)"+s[j+len("best = this.avow(best)"):]
r("    best = this.avow(best); const end =","    if (this.lengthy(best)) best = this.avow(best); const end =")
open(f,'w').write(s); print('p74l',P)
