# p66b.py <js folder> (after p66a): what the training that gets shorter found by the way for the goal (Ancient Ring of Skills) gets a step of its own, with the action that finds it fastest
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* More experience of skill s at the end of plan p than the goal asks for:""","""  /* step x with other tablets, all else (potion, gloves, consumables) as it is: the variant whose own list tabs() takes. The step itself when there is none */
  likewise(x, tabs) { const same = (y, z) => JSON.stringify(y) === JSON.stringify(z), a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (!c) return x; const n = a.combos.findIndex(y => tabs(y) && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons) && (y.bf || 0) === (c.bf || 0)); return n >= 0 ? { ...x, c: n, e: undefined } : x }
  /* The quickest way to n pieces of item i from block k of plan p on, as it plays (its mastery grows, and the chance with it), with the tablets of step x where the action has them: [seconds, block, state after it], null: no way */
  quarry(p, k, i, n, x) {
    const own = (this.act(x.a).combos?.[x.c || 0]?.tabs || []).map(t => t[0]).join(), S = p.snap; this.glance(p, k); let m = null; for (const z of (this.src(S[k][1], 'item', i) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 8)) {
      const y = this.likewise(this.do(z, ['have', i, n]), c => c.tabs.length && c.tabs.map(t => t[0]).join() === own), q = this.clone(p); q.genes = [...p.genes.slice(0, k), { ...y, e: 1 }]; try { this.simulate(q, k, Infinity) } catch (e) { if (!e.kind) throw e } const t = q.snap[k + 1] ? q.snap[k + 1][0] - q.snap[k][0] : Infinity; if (t < (m ? m[0] : Infinity)) m = [t, y, q.snap[k + 1][1]] } return m
  }
  /* More experience of skill s at the end of plan p than the goal asks for:""")
r("""const same = (y, z) => JSON.stringify(y) === JSON.stringify(z), twin = (x, tabs) => { const a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (!c) return x; const n = a.combos.findIndex(y => tabs(y) && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons) && (y.bf || 0) === (c.bf || 0)); return n >= 0 ? { ...x, c: n, e: undefined } : x }
    const w = ""","""const w = """)
r("R = [], end = Date.now() + 1000 * secs, own = this.act(w.a).combos?.[w.c || 0]?.tabs || []\n","R = [], end = Date.now() + 1000 * secs\n")
r("""if (k === undefined) continue; this.glance(p, k); let m = null
      for (const z of (this.src(S[k][1], 'item', i) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 8)) { const x = twin(this.do(z, ['have', i, n]), y => y.tabs.length && same(y.tabs.map(t => t[0]), own.map(t => t[0]))), q = this.clone(p); q.genes = [...p.genes.slice(0, k), { ...x, e: 1 }]; try { this.simulate(q, k, Infinity) } catch (e) { if (!e.kind) throw e } const t = q.snap[k + 1] ? q.snap[k + 1][0] - q.snap[k][0] : Infinity; if (t < (m ? m[0] : Infinity)) m = [t, x] } if (m) {""","""if (k === undefined) continue; const m = this.quarry(p, k, i, n, w); if (m) {""")
r("twin(x, y => y.tabs.length === 1 && y.tabs[0][0] === b[3])","this.likewise(x, y => y.tabs.length === 1 && y.tabs[0][0] === b[3])")
r("const f = 1 - d / made; n -= d; k0 = k; if (f < 0.01) g.splice(k, 1); else g[k] =","let f = 1 - d / made; n -= d; k0 = k; const D = p.snap[k + 1][0] - p.snap[k][0], a0 = p.snap[k][1].items, b0 = p.snap[k + 1][1].items, found = []; for (const [i, q] of this.goal.items) { const got = b0[i] - a0[i]; if (!(got > 1e-6) || a0[i] > q - 1e-6 || p.snap[N][1].items[i] - q >= d / made * got - 1e-9) continue; const m = this.quarry(p, k, i, q, x); if (!m || !(m[0] < 0.9 * D * (q - a0[i]) / got)) continue; found.push(m[1]); f = Math.max(0, f - Math.max(0, m[2].xp[s] - A) / made) }\n      if (found.length) g.splice(k, 1, ...found, ...f < 0.01 ? [] : [{ ...x, u: x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * f, ...x.u.slice(3)] : [...x.u.slice(0, 2), B - d, ...x.u.slice(3)] }]); else if (f < 0.01) g.splice(k, 1); else g[k] =")
open(f,'w').write(s); print('ok')
