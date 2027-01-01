import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("      case 'marks': { const y = this.spurn(pl, k, st, what, amt); if (y) { g[k] = y; return k }",
  "      case 'marks': { const w = this.bides(pl, k, st, what, amt); if (w !== null) return w; const y = this.spurn(pl, k, st, what, amt); if (y) { g[k] = y; return k }")
r("  spurn(pl, k, st, f, n) {\n",
"""  spurn(pl, k, st, f, n) {
""")
a="  /* A block whose two tablets only work together with more marks of familiar f than there are"
r(a,"""  /* Tablets of familiar f lack its first mark, which the plan has expected by now (it comes by chance), and blocks behind them bring it anyway, because they train its skill: the tablets wait for it, and the blocks before them go on without
     this familiar. Another action that looks for the mark first took hours of a training nobody had planned. Returns the block from which on the plan is played again, or null */
  bides(pl, k, st, f, n) {
    const g = pl.genes, y = g[k], B = pl.from; if (!y || y.k !== 'do' || y.a === 'AGI' || y.u[0] !== 'have' || !B || !(B.snap.length > B.genes.length)) return null; const tab = this.act(y.a), once = B.bided_ ||= new Set(); if (tab.out[0]?.[0] !== y.u[1] || !(tab.reqs || NONE_).some(q => q[0] === 3 && q[1] === f) || once.has(f)) return null
    const at = B.at ||= new Map(B.genes.map((z, n) => [z, n])), asks = (a, c) => ((a.kind === 'combat' ? this.vars[c] : a.combos[c]) || a).reqs.some(q => q[0] === 3 && q[1] === f && q[2] > st.marks[f]), pass = []; let need = n - st.marks[f], late = 0
    for (let j = k + 1; j < g.length && late < 7200; j++) {
      const z = g[j], b = at.get(z); if (z.k !== 'do') { pass.push(z); continue } if (b === undefined || z.a === 'AGI') return null; const a = this.act(z.a), s = B.snap[b][1], dur = B.snap[b + 1][0] - B.snap[b][0]; let c = z.c || 0
      if (asks(a, c)) { if (a.kind === 'combat') return null; const own = a.combos[c].name.split('+'); let most = -1, v = -1; a.combos.forEach((o, i) => { if (i === c || asks(a, i)) return; const l = o.name.split('+'); if (l.length > most && l.every(q => own.includes(q))) { most = l.length; v = i } }); if (v < 0) { if (asks(a, 0)) return null; v = 0 } c = v }
      const r = a.kind === 'combat' ? null : this.rec(s, a, c, this.gearFor(s, a, c, z.u)), m = r ? this.mark(r, f) * dur : 0; if (!(m >= need)) { need -= Math.max(0, m); late += dur; pass.push(c === (z.c || 0) ? z : { ...z, c }); continue }
      const q = need / m; late += q * dur; if (late > 7200) return null; const l = [{ ...z, c, u: ['marks', f, n] }, y]; if (z.u[0] !== 'sec') l.push(z); else if ((1 - q) * z.u[2] > 30) l.push({ ...z, u: ['sec', z.u[1], (1 - q) * z.u[2], ...z.u.slice(3)] }); once.add(f); this.stat.bides = (this.stat.bides || 0) + 1; g.splice(k, j - k + 1, ...pass, ...l); return k
    } return null
  }
"""+a)
open(p,'w').write(s)
