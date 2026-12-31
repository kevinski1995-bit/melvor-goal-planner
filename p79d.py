#!/usr/bin/env python3
"""p79d (after p79c): cleft takes such steps along: with the skill that has only the late tablet (burning logs) the long steps of others that the same tablet would shorten go behind the training, right after it"""
import sys
d=sys.argv[1]; F=d+'/search.js'; s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("if (!W.length) return null; const b = this.premature(p, S[W[0]][1].xp[SM]), F = [];","if (!W.length) return null; const b = this.premature(p, S[W[0]][1].xp[SM]), F = [], E = new Map(); let extra = 0; if (b) { for (const [w, x, c] of this.behindhand(p, b[3], b[0])) if (!b[1].has(x) && !W.includes(p.genes.indexOf(x))) { E.set(x, c); extra += w } if (extra < 0.015 * p.T) { E.clear(); extra = 0 } else extra *= 0.5; this.look(p) } this.cleft_ = [extra, E.size, b ? b[3] : -1];")
r("p.genes.forEach((x, k) => { if (W.includes(k)) return; if (b && (b[1].has(x) || k > b[5] && asks(x))) F.push(x); else L.push(x) })","p.genes.forEach((x, k) => { if (W.includes(k) || E.has(x)) return; if (b && (b[1].has(x) || k > b[5] && asks(x))) F.push(x); else L.push(x) })")
r("    let gain = b ? b[2] : 0; if (b) for (const k of W)","    let gain = (b ? b[2] : 0) + extra; if (b) for (const k of W)")
r("...b ? [as(b[0])] : [], ...F.map(x => {","...b ? [as(b[0])] : [], ...[...E].map(([x, c]) => ({ ...x, c, e: undefined })), ...F.map(x => {")
open(F,'w').write(s); print('ok')
