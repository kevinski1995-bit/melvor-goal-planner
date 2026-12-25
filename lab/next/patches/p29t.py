# p29t.py <js folder>: recast: a block that goes on without its potion or tablets (e) is not dear because one of them cannot be had any more
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="let s = t - Math.min(0, r.gp) * t * wage; for (const z of r.neg) { const i = r.it[z], m = -r.iq[z] * t - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0) s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return a.key === x.a ? s : s + lost("; assert s.count(a)==1
s=s.replace(a,"const free = x.e && a.key === x.a ? this.supplies(a, c) : NONE_; let s = t - Math.min(0, r.gp) * t * wage; for (const z of r.neg) { const i = r.it[z], m = -r.iq[z] * t - Math.max(0, st.items[i] - (held.get(i) || 0)); if (m > 0 && !free.includes(i)) s += this.mat[i] ? m * this.mat[i] * wage : this.fairly(pl, st, i, m) } return a.key === x.a ? s : s + lost("); open(f,'w').write(s)
