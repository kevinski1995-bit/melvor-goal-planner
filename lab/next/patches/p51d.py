import sys,re
d=sys.argv[1]; p=f'{d}/search.js'; s=open(p).read()
a=s.index("  /* Slayer tasks of a whole tier: which monsters are kept,"); b=s.index("  /* The passes for the fights in turn:"); assert 0<a<b
new='''  /* Slayer tasks of a whole tier: which monsters are kept, and in what clothes, for all long steps of this kind at once and then for each alone. The monsters with the most experience are not the best choice when a good part of
     the time goes into their food. A list that eats less often makes the plan no shorter by itself: what it saves pays for better prayers and quicker foes elsewhere. So the best few of them are worked over (zeal, forgo) before
     they are judged. What was tried is remembered as long as the plan is about as long; it goes on where it stopped */
  menus(p, secs = 3) {
    const S = this.menus_ ||= { run: null, T: 0, seen: new Set(), any: false, p: null, until: 0, log: null, stat: { rounds: 0, tried: 0, over: 0, ok: 0 } }, end = Date.now() + 1000 * secs, { slims } = this
    if (!p.genes.some(x => x.k === 'do' && x.a.startsWith('tasks:'))) return p; if (S.p !== p && S.p && S.run) S.any = true; S.p = p; S.until = end; this.slims = false
    try { do { if (!(Math.abs(S.p.T / S.T - 1) < 0.01)) { S.T = S.p.T; S.seen.clear() } S.run ||= this.menued(S); if (S.run.next().done) { S.run = null; if (!S.any) break } } while (Date.now() < end) } finally { this.slims = slims } if (S.run) this.vied = false; return S.p
  }
  *menued(S) {
    S.any = false; S.stat.rounds++; const p = S.p, b = this.bouts(p, 0.002), g = b.genes, L = []; g.forEach((x, k) => { if (x.k === 'do' && x.a.startsWith('tasks:') && b.snap[k + 1][0] - b.snap[k][0] > 0.003 * b.T && this.vars[x.c || 0].acc !== -1) L.push(k) })      // (tasks for their coins stay as they are)
    const gone = () => S.p !== p && (S.any = true); for (const K of [...L.length > 1 ? [L] : [], ...L.map(k => [k])]) {
      const rows = []; for (const lam of [1, 2, 0]) for (const acc of [-15, -12, -20, -30, 0]) {
        const h = g.slice(); let n = 0, id = lam + ' ' + acc; for (const k of K) { const x = g[k], c = this.vary(this.vars[x.c || 0], { acc, lam }); id += '|' + Math.round(100 * b.snap[k][0] / b.T) + x.a; if (c !== (x.c || 0)) { h[k] = { ...x, c }; n++ } } if (!n || S.seen.has(id)) continue; S.seen.add(id)
        const q = this.clone(b); q.genes = h; S.stat.tried++; if (this.repair(q, 1.02 * p.T, K[0], 100)) { const y = this.excess(q, Math.min(1, 0.1 + g.length / 1000)); if (this.score(y) < 1.015 * this.score(p)) rows.push([this.score(y), y, id]) } yield; if (gone()) return
      }
      rows.sort((x, y) => x[0] - y[0]); for (const [, q, id] of rows.slice(0, K.length > 1 || L.length < 2 ? 4 : 2)) {
        let y = q; S.stat.over++; for (let n = 0; n < 5; n++) { const t = this.score(y); y = this.zeal(y, 1.5); yield; if (gone()) return; if (!(this.score(y) < 0.999 * t)) break } y = this.forgo(y, Math.min(2, 0.5 + g.length / 400)); y = y.p || y; if (S.log) S.log(id.slice(0, 60), (p.T / 3600).toFixed(2), 'raw', (q.T / 3600).toFixed(2), 'worked over', (y.T / 3600).toFixed(2))
        if (this.score(y) < this.score(p) - 1) { S.p = y; S.any = true; S.stat.ok++; return } yield; if (gone()) return
      }
    }
  }
'''
s=s[:a]+new+s[b:]; open(p,'w').write(s)
