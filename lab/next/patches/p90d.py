import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r('''for (const b of K) { if (b === a || !(last[b] > p.snap[k + 1][1].xp[b] + 1) || vain.get(g[k])?.has(b)) continue; const y = to(g[k], b); if (!this.T.tiers[y] || !this.act(y)) continue
''','''for (const b of K) { if (b === a) continue; const y = to(g[k], b), w = a === 18 && b === 17 ? 4 : b === 18 && a !== 18 ? 0.25 : a === 17 && b === 16 ? 1 : 2; if (!this.T.tiers[y] || !this.act(y)) continue
        /* the steps for that skill stand BEFORE this fight (Attack first, then 100 h of fights for Prayer with Slash): then they get shorter by what the fight brings in the other style */
        if (this.gXp[b] > 0 && !(g[k].u[0] === 'xp' && g[k].u[1] === a) && !vain.get(g[k])?.has(-b)) { let h = 0, past = 0; for (let i = k - 1; i >= 0; i--) { const m = own_(i, b); if (m > 0) { h += dur(i); past += m } } if (h > 120) l.push({ k, a, b, j: -1, y, past, h: Math.min(d, h), v: Math.min(d, h) * w }) }
        if (!(last[b] > p.snap[k + 1][1].xp[b] + 1) || vain.get(g[k])?.has(b)) continue
''')
r('''if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h), v: Math.min(d, h) * (a === 18 && b === 17 ? 4 : b === 18 && a !== 18 ? 0.25 : a === 17 && b === 16 ? 1 : 2) }) } }      // (hitting harder''','''if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h), v: Math.min(d, h) * w }) } }      // (hitting harder''')
r('''const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur = k => p.snap[k + 1][0] - p.snap[k][0], l = [], S = g.map(of)
      for (let k = 0; k < N; k++) { const a = S[k], d = a < 0''','''const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur = k => p.snap[k + 1][0] - p.snap[k][0], l = [], S = g.map(of), own_ = (i, b) => S[i] === b && g[i].u[0] === 'xp' && g[i].u[1] === b ? p.snap[i + 1][1].xp[b] - p.snap[i][1].xp[b] : 0
      for (let k = 0; k < N; k++) { const a = S[k], d = a < 0''')
r('''const z = l[0], { k, a, b, j, y } = z, x = g[k],''','''const z = l[0], { k, a, b, j, y, past } = z, x = g[k],''')
r('''vain.get(x).add(b)
''','''vain.get(x).add(past ? -b : b)
''')
r('''const got = this.xpr(act, r, b) * dur(k), u =''','''const got = this.xpr(act, r, b) * dur(k), want = past || last[b] - s0.xp[b], less = new Map(); let need = past ? Math.min(past, got) : 0, k0 = k; for (let i = k - 1; i >= 0 && need > 1; i--) { const m = own_(i, b), t = Math.min(need, m); if (!(m > 0)) continue; need -= t; k0 = i; less.set(i, m - t > 0.01 * m ? [{ ...g[i], u: ['xp', b, p.snap[i + 1][1].xp[b] - t] }] : []) }
      const u =''')
r('''const more = j < 0 ? [null] : [null, x.a,''','''const more = j < 0 ? [null] : [null, x.a,''') if False else None
r(''': []]; let best = null; this.slims = false
''',''': []]; let best = null; this.slims = false; if (got > 1.05 * want && u[0] !== 'sec' && u[1] !== b && (this.gXp[a] > 0 || last[a] > s1.xp[a] + 1)) more.push('part')      // (more than that skill needs: only the first part of the fight in the other style)
''')
r('''const q = this.clone(p); q.genes = g.flatMap((v, i) => i === k ? [{ ...x, a: y, u }] : i === j && m ?''','''const q = this.clone(p); q.genes = g.flatMap((v, i) => less.has(i) ? less.get(i) : i === k ? m === 'part' ? [{ ...x, a: y, u: ['xp', b, past ? s0.xp[b] : last[b]] }, { ...x }] : [{ ...x, a: y, u }] : i === j && m && m !== 'part' ?''')
r('''const ok = this.repair(q, best ? best.T : stat.far || p.T, k, 80); stat.log''','''const ok = this.repair(q, best ? best.T : stat.far || p.T, k0, 80); stat.log''')
r('if (ok && q.T < (best ? best.T : p.T) - 1) best = q','if (ok && q.T < (best ? best.T : p.T) - Math.max(1, 1e-5 * p.T)) best = q')      # (the same fight went to and fro between two styles for 0.01 h each time)
open(p,'w').write(s); print('ok')
