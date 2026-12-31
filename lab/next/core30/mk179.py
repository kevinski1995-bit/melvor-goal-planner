#!/usr/bin/env python3
"""pmc179.py = pmc178 + `knitted`: two searches at once put together what each has found since the plan they last had in common"""
s=open('/tmp/m17/pmc178.py').read(); a="open(p,'w').write(s); print('ok')"; assert s.count(a)==1
n=r'''# pmc179: two searches at once: what each of them has changed since the plan they last had in common goes together (`knitted`: base, own and other plan as lines, compared like three versions of a text). Before, the thread with the longer plan lost what it had found
i = s.index("    /* plans that another thread has found for the same request (setup.mjs)"); j = s.index("    const join = () => {", i); j = s.index("\n", j)
s = s[:i] + r"""    /* plans that another thread has found for the same request (setup.mjs): the bound of the loot rule belongs to the plan and comes with it. In a plan of over 60 steps, what both threads have changed since the plan they last had in common goes together:
       the steps of that plan, of the own one and of the other one as lines, compared like three versions of a text (knitted). pasts: the plans this thread has sent and taken, the own one comes from each of them */
    const pair = (a, b) => { const n = a.length, w = b.length + 1, L = new Uint16Array((n + 1) * w), r = new Array(n).fill(-1); for (let i = n - 1; i >= 0; i--) for (let j = w - 2; j >= 0; j--) L[i * w + j] = a[i] === b[j] ? 1 + L[(i + 1) * w + j + 1] : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]); for (let i = 0, j = 0; i < n && j < w - 1;) if (a[i] === b[j]) r[i++] = j++; else if (L[(i + 1) * w + j] >= L[i * w + j + 1]) i++; else j++; r.n = L[0]; return r }      // for each line of a its place in b, or -1
    const knitted = (own, other) => {      // the changes of `own` put into `other`: [lines, how many, how many where both changed the same place]
      const id = new Map(), num = l => [0, ...l.map(x => { let n = id.get(x); if (n === undefined) id.set(x, n = id.size + 1); return n }), -1], b = num(own), c = num(other); let best_ = null; for (const x of pasts) { const a = num(x), U = pair(a, b), V = pair(a, c), d = b.length + c.length + 2 * a.length - 2 * U.n - 2 * V.n; if (!best_ || d <= best_[0]) best_ = [d, a, U, V] } if (self.KNIT) knitted.d = best_ && [best_[0], best_[1].length]; if (!best_ || best_[0] > 0.8 * best_[1].length) return null      // (plans that have nothing in common any more)
      const [, a, U, V] = best_, out = other.slice(); let n = 0, both = 0; for (let hi = a.length - 1; hi > 0;) { let lo = hi - 1; while (U[lo] < 0) lo--; if (hi - lo > 1 || U[hi] - U[lo] > 1) { let same = V[lo] >= 0; for (let k = lo + 1; same && k <= hi; k++) same = V[k] === V[lo] + k - lo; if (same) { out.splice(V[lo], hi - lo - 1, ...own.slice(U[lo], U[hi] - 1)); n++ } else both++ } hi = lo }
      return n ? [out, n, both] : null
    }
    const join = () => {
      const l = mates.filter(z => z.id === m.id); mates = []; const all = p => p.T + (long && P.loot < Infinity ? P.regain(p) : 0)
      for (const z of l) {
        const behind = !!best && !(z.seconds < best.T * 0.9995), knit = !!best && best.genes.length > 60 && pasts.length > 0 && z.seconds < 1.03 * best.T; if (behind && !knit) continue; const own = P.loot, now = best ? all(best) : Infinity, other = knit ? text(z.genes) : null; let p = null, w = null; if (z.loot !== undefined && !behind) P.loot = z.loot
        if (knit) try { const mine = text(sorted(P, best)), t = Date.now(); w = behind ? knitted(other, mine) : knitted(mine, other); if (w) { const q = P.plan(from(w[0].map(x => JSON.parse(x)))); if (P.repair(q, Math.min(best.T, z.seconds) * 0.9999, 0, 300)) p = q } if (self.KNIT) self.KNIT([Math.round(best.T), Math.round(z.seconds), w ? w[1] : 0, w ? w[2] : 0, p ? Math.round(p.T) : 0, Date.now() - t, ...knitted.d || []]) } catch (e) { if (!(e instanceof Short)) console.warn('[Goal Planner] knit', e && e.stack || e) }
        if (!p && !behind) p = fit(z.genes, z.seconds); if (knit && (p || !behind)) { pasts.push(other); if (pasts.length > 6) pasts.shift() }
        if (p && (!best || P.score(p) < P.score(best) && (!long || all(p) < now))) { if (best && P.lines) P.lines.side.push({ p: best, n: 'was', t: 8, s: P.score(best) }); best = p; limit = P.loot } else P.loot = own
      }
    }""" + s[j:]
a = "  let brisk = false, long = false, bare = false"; assert s.count(a) == 1; s = s.replace(a, "  const pasts = [], text = g => g.map(x => { if (x[0] === 'do') { x = x.slice(0, 8); while (x.length > 4 && !x[x.length - 1]) x.pop() } return JSON.stringify(x) }), kept = g => { if (m.mates > 1) { pasts.push(text(g)); if (pasts.length > 6) pasts.shift() } return g }\n" + a)
a = "genes: sorted(P, best), masteries"; assert s.count(a) == 1; s = s.replace(a, "genes: kept(sorted(P, best)), masteries")
'''
open('/tmp/m17/pmc179.py','w').write(s.replace(a,n+a)); print('written')
