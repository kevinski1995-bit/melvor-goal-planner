# p26t.py <js dir with p26s>: the plan of a running game is repaired like a changed plan: what its blocks count on is learnt from the same list played with everything missing on loan
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="if (g.k !== 'do') { this.buy(st, g, k); return t }"; assert s.count(a)==1
s=s.replace(a,"if (g.k === 'loan') { const i = g.i, n = g.n; switch (g.t) { case 'item': st.items[i] += n; break; case 'xp': st.xp[i] = Math.max(st.xp[i], n); break; case 'mxp': st.mxp[i] = Math.max(st.mxp[i], n); break; case 'marks': st.marks[i] = Math.max(st.marks[i], n); break; case 'gp': st.gp += n; break; case 'boost': st.own[i] = 1; st.cm = undefined; st.ok = 0 } this.sync(st); this.did = 1; return t } "+a)
a="if (this.done(s0)) { g.length = k; break }\n"; assert s.count(a)==1
b="const [t, st] = pl.snap[g.length]; if (!this.done(st)) throw new Short(g.length, 'goal');"; assert s.count(b)==1
s=s.replace(b,"const [t, st] = pl.snap[g.length]; if (this.lends) { pl.T = t; return t } if (!this.done(st)) throw new Short(g.length, 'goal');")
a="  /* what every block of plan p makes that is left over at its end, in GP:"; assert s.count(a)==1
s=s.replace(a,"""  /* The plan of a running game never meets the state that it was made for: some things came sooner, others are missing. This is the same list with all that is missing on loan, right where it is needed (blocks of the kind loan, of no use to a player). A repair of the real list with this one as the plan it comes
     from (pl.from) knows what its blocks count on, and what things cost there. Returns the plan to be repaired, null: that does not work */
  loan(genes, most = 1500) {
    const B = this.plan(genes), close = this.close, due = this.due; let k = 0, ok = false; this.close = false; this.lends = true
    try { for (let n = 0; n < most && !(due && Date.now() > due); n++) { try { this.simulate(B, k); ok = true; break } catch (e) {
      if (!(e instanceof Short)) throw e; k = Math.min(e.k, B.genes.length); if (/^(item|xp|mxp|marks|gp|boost)$/.test(e.kind)) B.genes.splice(k, 0, { k: 'loan', t: e.kind, i: e.what, n: (e.amt || 1) * (e.kind === 'item' || e.kind === 'gp' ? 1.02 : 1) + 1e-6 }); else if (k < B.genes.length) B.genes.splice(k, 1); else break } } } finally { this.close = close; this.lends = false }
    if (!ok || !(B.snap.length > B.genes.length)) return null; const p = this.plan(genes); p.from = B; return p
  }
"""+a)
open(D+'/planner.js','w').write(s)
s=open(D+'/planner.js').read()
a="  play(st, t, g, k, limit, out) {\n"; assert s.count(a)==1
s=s.replace(a,a+"    if (g.k === 'loan' && g.own) return this.perform(st, t, g, k, limit, out)      // for a block that uses only what was made for it: not part of the stock\n")
a="n: (e.amt || 1) * (e.kind === 'item' || e.kind === 'gp' ? 1.02 : 1) + 1e-6 })"; assert s.count(a)==1
s=s.replace(a,"n: (e.amt || 1) * (e.kind === 'item' || e.kind === 'gp' ? 1.02 : 1) + 1e-6, own: e.kind === 'item' && k < B.genes.length && this.apart(B.genes[k]) })")
open(D+'/planner.js','w').write(s)

s=open(D+'/planner.js').read()
a="const dear = (t, o) => { if (this.close) return;"; assert s.count(a)==1
s=s.replace(a,"const dear = (t, o) => { if (this.close || this.lends) return;")
a="if (/^(item|xp|mxp|marks|gp|boost)$/.test(e.kind))"; assert s.count(a)==1
s=s.replace(a,"if (e.kind === 'glove') B.genes.splice(k, 0, { k: 'loan', t: 'item', i: e.what, n: this.glove.get(e.what)[2], own: this.apart(B.genes[k]) }); else "+a)
open(D+'/planner.js','w').write(s)
