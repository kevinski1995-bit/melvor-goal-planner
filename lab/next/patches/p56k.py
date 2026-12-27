import sys
d=sys.argv[1]
def patch(f,l):
    s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
patch(d+'/search.js',[
("return this.inarow(this.orderly(this.lastly(p), 0.4 * secs), 0.3 * secs)\n","return this.starry(this.inarow(this.orderly(this.lastly(p), 0.4 * secs), 0.3 * secs))\n"),
("  /* The same action several times in a row with nothing but purchases in between","""  /* Stardust falls at the same rate in every constellation. So a step for it works where the most experience comes from, a long one changes over as soon as a better constellation is open, and with the skill at its highest level it works
     where the mastery is not at 99 yet (kko 27.12. 11:20 and 11:25 CET). A step that is there for the mastery of its constellation (a star needs it) stays. Never longer than before */
  starry(p, long = 900) {
    const T = this.T, A = T.skills.indexOf('melvorD:Astrology'), top = this.X(99) - 1e-6, L = this.stars_ ||= T.acts.filter(a => a.skill === A && a.m >= 0 && T.tiers[a.key] && a.combos), no = this.starred_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || A < 0) return p
    const tried = (k, l) => { const q = this.clone(p); q.genes.splice(k, 1, ...l); try { this.simulate(q, k, p.T + 6); return q.T <= p.T + 5 ? q : null } catch (e) { if (!(e instanceof Short)) throw e; return null } }
    for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k]; if (x.k !== 'do' || x.a === 'AGI' || x.h || x.u[0] === 'mxp' || no.has(x)) continue; const a = this.act(x.a); if (a.skill !== A || !L.includes(a)) continue; no.add(x); const st = p.snap[k][1], name = a.combos[x.c || 0].name, open = L.filter(b => b.reqs.every(q => this.has(st, q)))
      const l = st.xp[A] >= top ? open.filter(b => st.mxp[b.m] < top).sort((b, c) => st.mxp[c.m] - st.mxp[b.m]) : open.sort((b, c) => c.xp - b.xp), b = l[0], as = (b, x) => { const c = b.combos.findIndex(z => z.name === name); return c < 0 ? null : { ...x, a: b.key, c } }; if (b && b.key !== x.a) { const y = as(b, x), q = y && tried(k, [y]); if (q) { no.add(y); p = q } }
      const y = p.genes[k], t0 = p.snap[k][0], t1 = p.snap[k + 1][0], end = p.snap[k + 1][1].xp[A], n = L.filter(b => b.level > this.level(st.xp[A]) && this.X(b.level) < end).sort((b, c) => b.level - c.level)[0]; if (st.xp[A] >= top || !n || y.u[0] === 'xp' || y.u[0] === 'goal' || !(t1 - t0 > long)) continue
      const X = this.X(n.level) + 1e-3, s = (t1 - t0) * (X - st.xp[A]) / (end - st.xp[A]); if (t1 - t0 - s < long) continue; const e = { ...y, u: ['xp', A, X] }, z = as(n, y.u[0] === 'sec' ? { ...y, u: ['sec', y.u[1], y.u[2] - s, ...y.u.slice(3)] } : y), q = z && tried(k, [e, z]); if (q) { no.add(e); p = q }      // (the second part is looked at next)
    } return p
  }
  /* The same action several times in a row with nothing but purchases in between"""),
])
