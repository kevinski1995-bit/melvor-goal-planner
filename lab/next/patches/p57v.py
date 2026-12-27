#!/usr/bin/env python3
"""p57v.py <js folder>: a tool whose level is reached in the middle of a long step (Mithril Fishing Rod, level 35, in 3.3 h of fishing from 30 to 44) and that is bought some steps later: the step is split at that level, also when the money has to be made first.
   Found in "all 70" of a thief at 64 (27.12.): the rod came 4.6 h later than it could, because the search only looked at steps that begin with the level reached. A step that lasts a number of seconds ends with the same experience then (the same number of fish), it would do more than before with the better rod"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# the step right before: its rest
r("} else if (lev && f < 0.97 && this.funds(a) >= cost) split = [{ ...y, u: ['xp', s, lev[2] + 0.001] }, x, y]","} else if (lev && f < 0.97 && this.funds(a) >= cost && !(y.u[0] === 'sec' && y.u[1] === 1)) split = [{ ...y, u: ['xp', s, lev[2] + 0.001] }, x, same(y, m - 1)]")
r("        if (s >= 0 && y && works(y) && y.u[0] !== 'goal') {      // in the middle of the step before: at the price, or at the level it asks for","        const same = (y, i) => y.u[0] === 'sec' ? { ...y, u: ['xp', s, S[i + 1][1].xp[s]] } : y      // the rest of a step that lasts a number of seconds: as much experience as before, with the better tool that takes less time\n        if (s >= 0 && y && works(y) && y.u[0] !== 'goal') {      // in the middle of the step before: at the price, or at the level it asks for")
# steps further before
r("if (works(p.genes[i]) && long(i) > 60) { if (!R.every(q => this.has(S[i][1], q)) || !b.anc.every(a => this.has(S[i][1], [4, a]))) break; O.push([i, t += long(i)]) } if (t > 300)","if (works(p.genes[i]) && long(i) > 60) {\n            const a = S[i][1], u = p.genes[i].u, no = R.filter(q => !this.has(a, q)); if (!b.anc.every(z => this.has(a, [4, z]))) break\n            if (no.length) { const q = no[0], f = (q[2] - a.xp[s]) / Math.max(1, S[i + 1][1].xp[s] - a.xp[s]); if (no.length < 2 && q[0] === 0 && q[1] === s && f < 0.95 && u[0] !== 'goal' && !(u[0] === 'sec' && u[1] === 1)) O.push([i, t += (1 - f) * long(i), q[2]]); break }      // its level is reached in the middle of this one\n            O.push([i, t += long(i)]) } if (t > 300)")
r("split = y.u[0] === 'gp' && y.u[2] > 1.05 * cost && this.funds(S[z[0]][1]) < cost; l.splice(z[0], split ? 1 : 0,","split = !z[2] && y.u[0] === 'gp' && y.u[2] > 1.05 * cost && this.funds(S[z[0]][1]) < cost; if (z[2]) l.splice(z[0], 1, { ...y, u: ['xp', s, z[2] + 0.001] }, x, same(y, z[0])); else l.splice(z[0], split ? 1 : 0,")
# the time a tool could have helped
r("if (!b.reqs.every(q => this.has(st, q)) || !b.anc.every(a => this.has(st, [4, a]))) break; if (y.k === 'do' && this.act(y.a).skill === s) t += S[i + 1][0] - S[i][0] } if (t > 60)","if (!b.anc.every(a => this.has(st, [4, a]))) break; const w = y.k === 'do' && this.act(y.a).skill === s ? S[i + 1][0] - S[i][0] : 0, no = b.reqs.filter(q => !this.has(st, q)); if (no.length) { const q = no[0], c = S[i + 1][1].xp[s]; if (w && no.length < 2 && q[0] === 0 && q[1] === s && c > q[2]) t += w * (c - q[2]) / (c - st.xp[s]); break } t += w } if (t > 60)")
open(p,'w').write(s); print('p57v ok')
