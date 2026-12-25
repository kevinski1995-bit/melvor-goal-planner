# p29s.py <js folder>: a block that runs for a fixed time ends silently when its material is gone. In the close mode it asks for what it had in plan B, where that is cheaper than what the experience it no longer brings takes later on
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="const e = this.dragged(pl, k) || this.undressed(pl, k); if (e) throw e"; assert s.count(a)==1
s=s.replace(a,"const e = this.dragged(pl, k) || this.undressed(pl, k) || this.starved(pl, k); if (e) throw e")
a="  /* Block k is a fight in which plan B wore gear from a level on that is missed by little here:"; assert s.count(a)==1
s=s.replace(a,"""  /* Block k runs for a fixed time and ends as soon as its material is used up, and nothing would tell. In the plan this one is made from there was enough, here a block before it took or sold it: it asks for the rest where that takes less than making up for what it does not bring. null: all is well */
  starved(pl, k) {
    const x = pl.genes[k], B = pl.from; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'sec' || x.u[1] === 1 || !B || !(B.snap.length > B.genes.length)) return null; const j = (B.at ||= new Map(B.genes.map((x, n) => [x, n]))).get(x); if (j === undefined || this.pulled_.has('starved' + j)) return null
    const [t0, a] = B.snap[j], [t1, b] = B.snap[j + 1], d = t1 - t0, st = pl.snap[k][1], act = this.act(x.a); if (!(d > 600) || act.kind === 'combat' || act.kind === 'course') return null; let part = 1; const less = []
    for (const [i] of act.inp || []) { const q = a.items[i] - b.items[i]; if (this.mat[i] || !(q > 1e-6)) continue; const s = st.items[i] / q; if (s < 0.97) { less.push([i, q]); part = Math.min(part, s) } } if (!less.length || (1 - part) * d < 300) return null; const f = 1 - part, side = []
    for (let s = 0; s < this.nS; s++) { const y = b.xp[s] - a.xp[s]; if (y > 1) side.push([-1 - s, f * y]) } for (const i of new Set([...(act.out || []).map(z => z[0]), act.perfect ?? -1])) if (i >= 0 && b.items[i] - a.items[i] > 1e-6) side.push([i, f * (b.items[i] - a.items[i])])
    const m = act.m >= 0 && (this.masteries(act.skill) || NONE_).find(z => z.m === act.m), open = m && a.mxp[act.m] < m.x - 1 ? f * d : 0, loss = Math.max(open, this.sideloss(pl, { k, side }, st)) - f * d; let cost = 60; for (const [i, q] of less) cost += this.fairly(pl, st, i, q - st.items[i]); if (!(cost < 0.8 * loss)) return null
    this.pulled_.add('starved' + j); if (process.env.WAYS) console.log('   starved', x.a, 'has', (part * 100).toFixed(0) + ' %', 'cost', cost.toFixed(0), 'loss', loss.toFixed(0)); const [i, q] = less[0]; return new Short(k, 'item', i, (q - st.items[i]) * 1.001)
  }
"""+a); open(f,'w').write(s)
