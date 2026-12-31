#!/usr/bin/env python3
"""p86y.py <js folder>: goals one after another, second part (kko 31.12. 19:31 CET; notes of the mod thread 22:28 CET): 1. "all skills" is one goal for every skill (this.finalOf[j] = [number of the goal] or [number, skill]); what the player set as a goal of its own comes before the single skills;
2. small preparations go as a group right in front of the step that needs them first; 3. gather: after a repair that dropped steps the end of the group lay behind the plan (crash, caught by the worker)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[
("        if (q) { const l = e - s; take(q); e = c + l } else L[c - 1] = n\n","        if (q) { const l = e - s; take(q); e = Math.min(c + l, p.genes.length - 1); while (e > lo && L[e] > n) e-- } else L[c - 1] = n      // (a repair may have dropped steps)\n"),
("const l = [...left].sort((a, b) => done[a] - done[b] || more.get(a) - more.get(b)), first = l[0]; let next = -1\n        for (const j of l.slice(1).filter(j => more.get(j) < more.get(first)).sort((a, b) => more.get(a) - more.get(b)).slice(0, 4)) {",
 "const l = [...left].sort((a, b) => done[a] - done[b] || more.get(a) - more.get(b)), ease = (a, b) => more.get(a) - more.get(b), own_ = j => !(this.finalOf && this.finalOf[j].length > 1), first = l[0], mine = l.filter(own_); let next = -1      // own_: a goal of its own, not one skill of \"all skills\"\n        const rush = l.slice(1).filter(j => more.get(j) < more.get(first) && (own_(j) || !mine.length || more.get(j) < 1)).sort(ease).slice(0, 4); if (!own_(first)) for (const j of mine.sort(ease).slice(0, 3)) if (!rush.includes(j)) rush.push(j)\n        const nay = this.series_.nay ||= new WeakMap(), mark_ = p.genes[c] && (nay.get(p.genes[c]) || nay.set(p.genes[c], new Set()).get(p.genes[c])), T_ = N + '|' + Math.round(p.T) + '|'      // nay: what did not go at this place in a plan like this one\n        for (const j of rush) { if (mark_ && mark_.has(T_ + j)) continue;"),
("if (q !== p) take(q); else mark(); break } if (Date.now() > end) break }","if (q !== p) take(q); else mark(); break } if (Date.now() > end) break; if (mark_) mark_.add(T_ + j) }"),
("      } stat.open = left.size > 0\n    } finally { [this.temp, this.due, this.slims] = was }","      } stat.open = left.size > 0; if (!stat.open) late()\n    } finally { [this.temp, this.due, this.slims] = was }"),
("    this.temp = 16; this.due = Math.min(was[1] || Infinity, end + 500); this.slims = false; try {\n      const left = new Set(G.keys());",
"""    /* what only prepares something (a little training, material) stands right in front of the step that needs it first, together with what it needs itself: all of it in one go, else one group after another, the farthest first, and by halves */
    const late = () => {
      const X = this.series_, dull = X.dull ||= new WeakMap(); stat.late = 0; for (let turn = 0; turn < 4 && Date.now() < end; turn++) {
        if (X.last !== p.genes) S = this.lineage(p); const g = p.genes, Q = p.snap, N = g.length, to = X.to, at_ = new Int32Array(N), few = k => { const x = g[k]; return k >= lo && (x.k === 'do' ? x.a !== 'AGI' && !x.h && !x.s && ['have', 'xp', 'mxp'].includes(x.u[0]) && Q[k + 1][0] - Q[k][0] < 1800 : x.k === 'buy' && Q[k + 1][1].items !== Q[k][1].items) }, groups = new Map()
        for (let k = N - 1; k >= 0; k--) { let m = N; for (const q of to[k]) if (at_[q] < m) m = at_[q]; at_[k] = k; if (m < N && m > k + 1 && Q[m][0] - Q[k + 1][0] > 900 && dull.get(g[k]) !== g[m] && few(k)) { at_[k] = m; if (!groups.has(m)) groups.set(m, []); groups.get(m).push(k) } }
        for (const [m, l] of groups) { l.reverse(); let w = 0; for (const k of l) if (g[k].k === 'do') w = Math.max(w, Q[m][0] - Q[k][0]); if (!w) groups.delete(m); else l.w = w }      // (a purchase alone stays)
        if (!groups.size) break; const put = sets => { const to_ = new Map(); for (const [m, l] of sets) for (const k of l) to_.set(k, m); const idx = R(0, N).sort((a, b) => (to_.get(a) ?? a) - (to_.get(b) ?? b) || (to_.has(a) ? 0 : 1) - (to_.has(b) ? 0 : 1) || a - b); return play(idx, false) }
        let any = false; const all = [...groups].sort((a, b) => b[1].w - a[1].w), q = all.length > 1 ? put(all) : null; if (q) { stat.late += all.length; take(q); any = true } else for (const [m, l] of all) {
          if (Date.now() > end) break; let z = put([[m, l]]), n = l.length; if (!z && n > 1) { let i = n >> 1; while (i > 0 && !z && Date.now() < end) { z = put([[m, l.slice(n - i)]]); if (z) break; i >>= 1 } if (z) for (const k of l.slice(0, n - i)) dull.set(g[k], g[m]) }      // (the last ones of a group need the others, not the other way round)
          if (z) { stat.late++; take(z); any = true; break } for (const k of l) dull.set(g[k], g[m])
        } if (!any) break
      }
    }
    this.temp = 16; this.due = Math.min(was[1] || Infinity, end + 500); this.slims = false; try {
      const left = new Set(G.keys());"""),
("for (let k = N - 1; k >= 0; k--) { for (const q of to[k]) for (const j of serve[q]) serve[k].add(j); if (!serve[k].size) { if (k + 1 < N) for (const j of serve[k + 1]) serve[k].add(j); else G.forEach((_, j) => serve[k].add(j)) } }\n    return serve",
 """X.to = to; X.last = g      // (as bits: with every skill as a goal of its own the sets of a plan of 3'000 steps took half a second)
    const M = G.length, w = (M + 31) >> 5, bits = new Uint32Array(N * w), seen = new Map(); for (let k = N - 1; k >= 0; k--) {
      const o = k * w; for (const j of serve[k]) bits[o + (j >> 5)] |= 1 << (j & 31); for (const q of to[k]) for (let i = 0; i < w; i++) bits[o + i] |= bits[q * w + i]; let any = 0, id = ''; for (let i = 0; i < w; i++) any |= bits[o + i]; if (!any) for (let i = 0; i < w; i++) bits[o + i] = k + 1 < N ? bits[o + w + i] : 0xffffffff
      for (let i = 0; i < w; i++) id += bits[o + i] + ','; let l = seen.get(id); if (!l) { l = new Set(); for (let j = 0; j < M; j++) if (bits[o + (j >> 5)] >>> (j & 31) & 1) l.add(j); seen.set(id, l) } serve[k] = l
    }
    return serve"""),
])
print('p86y ok')
