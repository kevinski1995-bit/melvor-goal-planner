import sys
d=sys.argv[1]
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[
 # pieces whose levels are missing count too: what the training up to them costs is added to the way
 ("if (has.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at || e.reqs.some(([z, q]) => !(q <= (lv[this.cs.indexOf(z)] ?? 1)))) continue; const z = val([...eq, n].sort((x, y) => x - y)); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)) } return",
  "if (has.has(n) || st.items[e.i] >= 1 - 1e-9 || e.atype && e.atype !== at) continue; let up = null; for (const [z, q] of e.reqs) { const c = this.cs.indexOf(z); if (c < 0 ? q > 1 : !(q <= lv[c])) { up = c < 0 || q - lv[c] > 25 ? NONE : up || lv.slice(); if (up === NONE) break; up[c] = q } } if (up === NONE) continue; const z = val([...eq, n].sort((x, y) => x - y), up || lv); if (z > v * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - v / z)) } return"),
 ("val = l => { const r = this.fight(st, a, lv, l, undefined, this.finite, x.c);","val = (l, lv_ = lv) => { const r = this.fight(st, a, lv_, l, undefined, this.finite, x.c);"),
 ("const w = o.o === undefined ? this.route(p, W, k, gpc, o.i, 1, memo) : this.uproute(p, W, k, gpc, o.o, memo);",
  "const w = o.o === undefined ? this.fitted_(p, W, k, gpc, o.i, memo) : this.uproute(p, W, k, gpc, o.o, memo);"),
 ("  /* the same for upgrade o */\n",
  """  /* the way to a piece of gear, and the levels that wearing it asks for: a fight in the style that trains them comes first */
  fitted_(p, W, k, gpc, i, memo) {
    const w = this.route(p, W, k, gpc, i, 1, memo), gear = this.worns_ ||= new Map(this.T.eq.map((e, n) => [e.i, n])), n = gear.get(i); if (!w || n === undefined) return w; const st = p.snap[k][1], l = []; let cost = w.cost
    for (const [s, q] of this.T.eq[n].reqs) if (this.level(st.xp[s]) < q) { const b = this.choose(st, this.src(st, 'xp', s), this.X(q) - st.xp[s]); if (!b) return null; const t = this.train_t(st, s, this.X(q)); if (!(t < 1e15)) return null; cost += 0.3 * t; l.push({ gene: this.do(b, ['xp', s, this.X(q)]) }) }
    return l.length ? { cost, steps: [...l, ...w.steps] } : w
  }
  /* the same for upgrade o */
"""),
])
