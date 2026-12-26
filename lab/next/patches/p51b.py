import sys
d=sys.argv[1]
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[
 ("acc = R.of([0, 0, -1, 1, 2, 3, 4, 5].filter(z => z !== acc))","acc = R.of([0, 0, -1, 1, 2, 3, 4, 5, -12, -15, -15, -20].filter(z => z !== acc))"),
 ("W = [['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]\n","W = [['menus', 3], ['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]\n"),
 ("campaign: [10, (p, s) => this.campaign(p, s)] } : {}","campaign: [10, (p, s) => this.campaign(p, s)], menus: [6, (p, s) => this.menus(p, s)] } : {}"),
 ("campaign: [3, (p, s) => this.campaign(p, s)],","campaign: [3, (p, s) => this.campaign(p, s)], menus: [2, (p, s) => this.menus(p, s)],"),
 ("['armour', 0.02], ['campaign', 0.02]] : []","['armour', 0.02], ['campaign', 0.02], ...best.genes.some(x => x.k === 'do' && x.a.startsWith('tasks:')) ? [['menus', 0.02]] : []] : []"),
 ("...few ? [...this.stylish(best) ? ['style'] : [], 'campaign', 'rival'","...few ? ['menus', ...this.stylish(best) ? ['style'] : [], 'campaign', 'rival'"),
 ("...few ? [] : ['campaign', 'rival', 'zeal', 'armour'], 'ration'","...few ? [] : ['menus', 'campaign', 'rival', 'zeal', 'armour'], 'ration'"),
 ("  /* The passes for the fights in turn:","""  /* Slayer tasks of a whole tier: which monsters are kept, and in what clothes, for all long steps of this kind at once and then for each alone. The monsters with the most experience are not the best choice when a good part of
     the time goes into their food. What was tried is remembered as long as the plan is about as long */
  menus(p, secs = 3, stat = null) {
    const end = Date.now() + 1000 * secs, { slims } = this, long = p => { const l = []; p.genes.forEach((x, k) => { if (x.k === 'do' && x.a.startsWith('tasks:') && p.snap[k + 1][0] - p.snap[k][0] > 0.003 * p.T) l.push(k) }); return l }; if (!long(p).length) return p
    let M = this.menus_; if (!M || !(Math.abs(p.T / M.T - 1) < 0.01)) M = this.menus_ = { T: p.T, seen: new Set() }
    this.slims = false; try { for (let more = true; more;) { more = false; const b = this.bouts(p, 0.002), L = long(b), g = b.genes, all = L.filter(k => this.vars[g[k].c || 0].acc !== -1)      // (tasks for their coins stay as they are)
      for (const K of [...all.length > 1 ? [all] : [], ...L.map(k => [k])]) { for (const lam of [1, 2, 0]) for (const acc of [-15, -12, -20, 0]) {
        if (Date.now() > end) { this.vied = false; return p } const h = g.slice(); let n = 0, id = lam + ' ' + acc; for (const k of K) { const x = g[k], c = this.vary(this.vars[x.c || 0], { acc, lam }); id += '|' + Math.round(100 * b.snap[k][0] / b.T) + x.a; if (c !== (x.c || 0)) { h[k] = { ...x, c }; n++ } } if (!n || M.seen.has(id)) continue; M.seen.add(id)
        const q = this.clone(b); q.genes = h; if (stat) stat.tried++; if (!this.repair(q, 1.02 * p.T, K[0], 100)) continue; const y = this.excess(q, Math.min(1, 0.1 + g.length / 1000)); if (this.score(y) < this.score(p) - 1) { if (stat) { stat.ok++; if (stat.log) stat.log(id, (p.T / 3600).toFixed(2), '->', (y.T / 3600).toFixed(2)) } p = y; more = true }
      } if (more) break }
    } } finally { this.slims = slims } return p
  }
  /* The passes for the fights in turn:"""),
])
patch('planner.js',[
 (": kind === 'coins' ? [this.vary(this.vars[c0], { acc: -1 })] : [c0]) {",": kind === 'coins' ? [this.vary(this.vars[c0], { acc: -1 })] : a.tasks !== undefined && this.cf >= 0.1 ? [c0, this.vary(this.vars[c0], { acc: this.cf > 0.7 ? -20 : this.cf > 0.3 ? -15 : -12 })] : [c0]) {"),
])
