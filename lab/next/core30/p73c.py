#!/usr/bin/env python3
"""p73c.py <core folder>: (after p73b) steps that only run for a time: the longest first and within a time budget (all99m took 21 s), masteries the goal wants as an aim of their own (the step ends once its mastery is there: 1 h and more too long in all99m), and where nothing asks for what
they bring right away, they end with the experience of their own skill: 84 h of Defence training before a hard boss."""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  avow(p, least = 300) {
    if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.avowed_ ||= new WeakSet(); let low = this.HP; for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'sec' || u[1] || u.length > 3 || no.has(x) || !(p.snap[k + 1][0] - p.snap[k][0] > least)) continue; no.add(x)
      const A = p.snap[k][1], B = p.snap[k + 1][1], own = this.act(x.a).skill, set = v => { const y = { ...x, u: v }, q = this.clone(p); q.genes[k] = y; try { this.simulate(q, k, p.T + 6) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 5)) return false; no.add(y); p = q; return true }
""","""  avow(p, least = 300, secs = 0.6) {
    if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.avowed_ ||= new WeakSet(), low = this.HP, end = Date.now() + 1000 * secs, L = []; p.genes.forEach((x, k) => { const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'sec' && !x.u[1] && x.u.length < 4 && !no.has(x) && d > least) L.push([d, x]) })
    if (L.length > 1) L.sort((a, b) => b[0] - a[0]); const M = L.length && this.goal.mxp.length ? new Map(this.goal.mxp) : null; for (const [, x] of L) {
      if (Date.now() > end) break; const k = p.genes.indexOf(x); no.add(x); if (k < 0) continue      // (mended plans have other places)
      const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), own = a.skill, slack = Math.max(5, 0.004 * (p.snap[k + 1][0] - p.snap[k][0])), set = (v, fixes = 0) => { const y = { ...x, u: v }, q = this.clone(p); q.genes[k] = y; if (fixes) { if (!this.repair(q, p.T + slack, k, fixes)) return false } else { try { this.simulate(q, k, p.T + 6) } catch (e) { if (!(e instanceof Short)) throw e; return false } if (!(q.T <= p.T + 5)) return false } no.add(y); p = q; return true }
      if (M && a.m >= 0 && M.has(a.m) && B.mxp[a.m] > A.mxp[a.m] + 1 && set(['mxp', a.m, Math.min(B.mxp[a.m], M.get(a.m))], 12)) continue
""")
r("if (F.some(q => pool(q[0]))) continue\n      const q = this.clone(p); q.genes.splice(k, 1); let w = null; try { this.simulate(q, k) } catch (e) { if (!(e instanceof Short)) throw e; w = e } if (!w) continue; const i = w.what\n",
"if (F.some(q => pool(q[0]))) continue\n      const q = this.clone(p); q.genes.splice(k, 1); let w = null, ok = false; try { this.simulate(q, k) } catch (e) { if (!(e instanceof Short)) throw e; w = e } const i = w ? w.what : -1; if (!w) w = {}\n")
r("if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) set(['xp', i, B.xp[i]]); else if (w.kind === 'mxp' && B.mxp[i] > A.mxp[i] + 1) set(['mxp', i, B.mxp[i]]); else if (w.kind === 'item' && B.items[i] > A.items[i] + 1e-3) set(['have', i, B.items[i]]); else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) set(['marks', i, B.marks[i]])\n",
"if (w.kind === 'xp' && B.xp[i] > A.xp[i] + 1) ok = set(['xp', i, B.xp[i]]); else if (w.kind === 'mxp' && B.mxp[i] > A.mxp[i] + 1) ok = set(['mxp', i, B.mxp[i]]); else if (w.kind === 'item' && B.items[i] > A.items[i] + 1e-3) ok = set(['have', i, B.items[i]]); else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) ok = set(['marks', i, B.marks[i]])\n      if (!ok && own >= 0 && B.xp[own] > A.xp[own] + 1) set(['xp', own, B.xp[own]])\n")
r("if (z >= 0 && set(['xp', z, B.xp[z]])) continue","if (z >= 0 && set(['xp', z, B.xp[z]], 12)) continue")
open(f,'w').write(s); print('p73c',f)
