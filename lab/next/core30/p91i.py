# 163: what lies there to the end is material for another recipe of the same mastery, too (tablets: every familiar takes one of many things). leavings looked at experience and things only
import sys
J=sys.argv[1]; p=J+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90]); s=s.replace(a,b)
r("const [w, s] = this.aim(x.u), th = w === 'have'; if (w !== 'xp' && !(th && x.u[0] === 'have')) return null;",
  "const [w, s] = this.aim(x.u), th = w === 'have', mx = w === 'mxp'; if (w !== 'xp' && !mx && !(th && x.u[0] === 'have')) return null;")
r("(th ? !(a.inp && a.inp.length) || !a.out.length || a.out[0][0] !== s : a.skill !== s)) return null; const dx = th ? B.items[s] - A.items[s] : B.xp[s] - A.xp[s];",
  "(th ? !(a.inp && a.inp.length) || !a.out.length || a.out[0][0] !== s : mx ? a.m !== s || a.two || a.turns : a.skill !== s)) return null; const dx = th ? B.items[s] - A.items[s] : mx ? B.mxp[s] - A.mxp[s] : B.xp[s] - A.xp[s], same = th ? s : mx && a.out && a.out.length ? a.out[0][0] : -1;")
r("if (r0.iq[n] > 0 && !(th && r0.it[n] === s)) { const i = r0.it[n], h = B.items[i] - A.items[i];",
  "if (r0.iq[n] > 0 && r0.it[n] !== same) { const i = r0.it[n], h = B.items[i] - A.items[i];")
r("for (const z of (th ? this.src_.item : this.src_.xp).get(s) || []) {\n        const b = z[0], c = z[3] || 0, id = b.key + '|' + c;",
  "for (const z of mx ? this.T.acts.filter(b => b.m === s && !b.two && !b.turns && b.reqs).map(b => [b, 0, b.reqs, 0]) : (th ? this.src_.item : this.src_.xp).get(s) || []) {\n        const b = z[0], c = mx ? x.c || 0 : z[3] || 0, id = b.key + '|' + c;")
r("v = th ? this.item(r, s) : this.xpr(b, r, s); if (!(v > 0)) continue; let t = most * dx / v, paid = 0;",
  "v = !r || typeof r === 'string' ? 0 : th ? this.item(r, s) : mx ? r.mxp : this.xpr(b, r, s); if (!(v > 0)) continue; let t = most * dx / v, paid = 0;")
r("o = { s, dx, th, x0: th ? A.items[s] : A.xp[s], own,", "o = { s, dx, th, w, x0: th ? A.items[s] : mx ? A.mxp[s] : A.xp[s], own,")
r("u: x.u[0] === 'xp' || o.th ? [x.u[0], o.s, F > 0.97 ? x.u[2] : o.x0 + F * o.dx] : ['sec', 0, Math.max(1, t * g), 'xp', o.s] }; m.set(x,",
  "u: x.u[0] === 'xp' || x.u[0] === 'mxp' || o.th ? [x.u[0], o.s, F > 0.97 ? x.u[2] : o.x0 + F * o.dx] : ['sec', 0, Math.max(1, t * g), o.w, o.s] }; m.set(x,")
open(p,'w').write(s); print('ok')
# the same for medley (several recipes instead of the search for one thing): also for the mastery of the recipe, and for long plans in the background search
s=open(p).read()
r("dur = b => p.snap[b + 1][0] - p.snap[b][0], uses = (st, b, c, i) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }      // uses: what one piece takes",
  "dur = b => p.snap[b + 1][0] - p.snap[b][0], uses = (st, b, c, i, mx) => { const r = this.at(this.ctx(st, b, c, []), st), q = r ? mx ? r.mxp : this.item(r, i) : 0; return q > 0 ? r.neg.map(n => [r.it[n], -r.iq[n] / q]) : null }      // uses: what one piece takes (or one point of mastery, when that is what the step is for)")
r("const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'have' || Math.abs(vain.get(x) / p.T - 1) < 0.03) continue; const a = this.act(x.a), i = u[1]; if (a.kind !== 'artisan' || !a.out.length || a.out[0][0] !== i) continue",
  "const x = p.genes[k], u = x.u, mx = x.k === 'do' && u[0] === 'mxp'; if (x.k !== 'do' || x.a === 'AGI' || u[0] !== 'have' && !mx || Math.abs(vain.get(x) / p.T - 1) < 0.03) continue; const a = this.act(x.a); if (a.kind !== 'artisan' || !a.out.length || mx && a.m !== u[1]) continue; const i = mx ? a.out[0][0] : u[1]; if (a.out[0][0] !== i) continue")
r("const st = p.snap[k][1], N = p.snap[k + 1][1].items[i] - st.items[i], own = N > 1 ? uses(st, this.tier(st, x.a), x.c || 0, i) : null; if (!own) continue",
  "const st = p.snap[k][1], N = mx ? p.snap[k + 1][1].mxp[u[1]] - st.mxp[u[1]] : p.snap[k + 1][1].items[i] - st.items[i], own = N > 1 ? uses(st, this.tier(st, x.a), x.c || 0, i, mx) : null; if (!own) continue")
r("top = { t: dur(b), k, g: b, m: j, per: w, own, N };", "top = { t: dur(b), k, g: b, m: j, per: w, own, N, i, mx };")
r("const { k, g, m, per, own, N } = top, x = p.genes[k], a = this.act(x.a), i = x.u[1], st = p.snap[k][1]; vain.set(x, p.T)",
  "const { k, g, m, per, own, N, i, mx } = top, x = p.genes[k], a = this.act(x.a), st = p.snap[k][1], w0 = x.u[1], S0 = mx ? st.mxp[w0] : st.items[i]; vain.set(x, p.T)")
r("for (const b of K.get(i)) { if (b.key === x.a || !b.reqs.every(q => this.has(st, q))) continue;", "for (const b of K.get(i)) { if (b.key === x.a || mx && b.m !== w0 || !b.reqs.every(q => this.has(st, q))) continue;")
r("w = uses(st, b, c, i); if (!w) continue; const z = w.filter(", "w = uses(st, b, c, i, mx); if (!w) continue; const z = w.filter(")
r("const l = []; let n = st.items[i]; for (const z of L) { const y = Math.min(st.items[i] + N - n, Math.max(0, z.left - (1 - hi) * z.by) / z.v); if (y > 0.01 * N) l.push({ k: 'do', a: z.b.key, c: z.c, p: 1, u: ['have', i, n += y] }) } if (!l.length) continue",
  "const l = []; let n = S0; for (const z of L) { const y = Math.min(S0 + N - n, Math.max(0, z.left - (1 - hi) * z.by) / z.v); if (y > 0.01 * N) l.push({ k: 'do', a: z.b.key, c: z.c, p: 1, u: [x.u[0], w0, n += y] }) } if (!l.length) continue")
r("...n < st.items[i] + N - 1e-6 ? [x] : []);", "...n < S0 + N - 1e-6 ? [x] : []);")
r("...this.merged || this.beyond ? { cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())], left: [3, (p, s) => this.leavings(p, s)],",
  "...this.merged || this.beyond || this.mg.length ? { left: [3, (p, s) => this.leavings(p, s)], mixed: [4, (p, s) => this.medley(p, Date.now() + 1000 * s)] } : {}, ...this.merged || this.beyond ? { cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())],")
r("...this.merged || this.beyond ? ['left', 'tools', 'press', 'excess'] : [], 'defer',", "...this.merged || this.beyond ? ['left', 'mixed', 'tools', 'press', 'excess'] : this.mg.length ? ['mixed', 'left'] : [], 'defer',")
open(p,'w').write(s); print('ok 2')
