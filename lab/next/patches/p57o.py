# p57o: uneaten: food that was collected at great cost for recipes is not eaten in fights before (2'565 Snape Grass in a dungeon, and later forty hours of thieving for the Farming Potion)
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [
 ("  /* What is worn in a step is chosen for the step alone", """  /* A fight eats what lies there, the kind there is most of, also Snape Grass that heals 40 hitpoints a piece and took a minute of thieving. The repair then only sees that a recipe lacks it later on, and collects it once more. So whatever food is collected on purpose after it was eaten stays in the bank (b: what a step leaves),
     as long as other food for it takes less time than collecting it. vain: pairs of step and food that were tried */
  uneaten(p, secs, vain = new WeakMap()) {
    const T = this.T, end = Date.now() + 1000 * secs, leash = this.leash, N = p.genes.length, S = p.snap, L = [], heal = this.foodHeal; this.leash = 0
    try { const G = new Map(); p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const m = this.meant(x.u); if (m[0] !== 'have' || !(heal[m[1]] > 0)) return; const i = m[1], q = S[k + 1][1].items[i] - S[k][1].items[i], t = S[k + 1][0] - S[k][0]; if (q > 1 && t > 60) { if (!G.has(i)) G.set(i, []); G.get(i).push([k, q, t]) } })
      if (!G.size) return p; for (let k = 0; k < N; k++) { const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const a = this.act(x.a); if (a.kind !== 'combat' && !a.hit) continue; const no = vain.get(x)
        for (const [i, l] of G) { if (no && no.has(i) || (a.inp || []).some(z => z[0] === i)) continue; const q = S[k][1].items[i] - S[k + 1][1].items[i]; if (!(q > 1)) continue; let left = q, gain = 0; for (const [n, m, t] of l) { if (n <= k || !(left > 0)) continue; const y = Math.min(left, m); left -= y; gain += y * (t / m - heal[i] * this.cf) } if (gain > 60) L.push([gain, x, i, q - left]) } }
      L.sort((a, b) => b[0] - a[0]); const tries = L.length ? [L] : []
      while (tries.length && Date.now() < end) { const l = tries.shift(), M = new Map(); for (const [, x, i, q] of l) { if (!M.has(x)) M.set(x, []); M.get(x).push([i, q]) } const h = p.genes.slice(); let k0 = -1; h.forEach((x, k) => { const y = M.get(x); if (!y) return; if (k0 < 0) k0 = k; const b = (x.b || []).filter(z => !y.some(w => w[0] === z[0])); for (const [i, q] of y) b.push([i, Math.ceil(p.snap[k + 1][1].items[i] + q)]); const { fed: _, ...w } = x, z = h[k] = { ...w, b }; if (y.some(w => w[0] === z.f)) delete z.f; const no = new Set(vain.get(x)); for (const [i] of y) no.add(i); vain.set(z, no); vain.set(x, no) }); if (k0 < 0) continue
        const q = this.clone(p); q.genes = h; const ok = this.repair(q, p.T * 1.02, k0, 200), n = l.length >> 1; if (this.attlog) this.attlog('uneaten', l.length, 'hope', (l.reduce((t, z) => t + z[0], 0) / 60).toFixed(1), 'got', ok ? ((p.T - q.T) / 60).toFixed(1) : JSON.stringify(this.why).slice(0, 80)); if (ok && this.score(q) < this.score(p) - 1) p = q; else if (n) tries.push(l.slice(0, n), l.slice(n)) }
    } finally { this.leash = leash; this.look(p) } return p
  }
  /* What is worn in a step is chosen for the step alone"""),
 ("attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())],", "attire: [6, (p, s) => this.attire(p, s, S.dressed ||= new WeakMap())], uneaten: [5, (p, s) => this.uneaten(p, s, S.saved ||= new WeakMap())],"),
 ("'assay', 'ripen', 'tarry', 'attire', 'strip',", "'assay', 'ripen', 'tarry', 'attire', 'uneaten', 'strip',"),
])
