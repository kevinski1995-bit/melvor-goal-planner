# p36n: the first version of every beginning is made to fit twice: with the prices of the start (quick), and with those of the time where something is missing. The shorter one counts
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("  /* a plan made for something else is made to fit, for secs seconds at a time", """  /* A list of blocks made to fit: with the prices of the start, which is quick, and for plans of hours again with those of the time where something is missing. (Runite costs the whole way to Mining 80 at the start and next to nothing later, so everything
     was made of iron.) The shorter plan, null: neither works (this.why) */
  fitted(g, limit = Infinity, fixes = 400) {
    const make = () => this.plan(g.map(x => ({ ...x }))), a = make(), ok = this.repair(a, limit, 0, fixes); if (!ok) this.why = a.why; if (ok && a.T < 18000 || this.due && Date.now() > this.due || !ok && a.why.kind === 'late' && limit < Infinity) return ok ? a : null
    const b = make(), l = this.priced(); try { return this.repair(b, ok ? a.T : limit, 0, fixes, { kept: [], far: 0.3, least: 7200 }) ? b : ok ? a : null } finally { this.priced(l) }
  }
  /* a plan made for something else is made to fit, for secs seconds at a time""")
rep("if (this.repair(z.p, limit, z.k, 800, z.fresh || false)) return true;", "if (this.repair(z.p, limit, z.k, 800, z.fresh || false)) { if (!z.fresh && z.p.T > 18000 && Date.now() < this.due) { const p = this.plan(z.g.map(x => ({ ...x }))), l = this.priced(); if (this.repair(p, z.p.T, 0, 800, { kept: [], far: 0.3, least: 7200 })) z.p = p; this.priced(l) } return true }")
# derby
rep("p: this.plan(this.stale(g, this.start_).map(x => ({ ...x }))), t: 0 }; this.due = t + 1000 * Math.max(3, 2 * each); let ok = false; try { ok = this.repair(z.p, l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 0, 400) } finally { this.due = 0 } if (!ok) continue", "p: null, t: 0 }; this.due = t + 1000 * Math.max(3, 2 * each); try { z.p = this.fitted(this.stale(g, this.start_), l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity) } finally { this.due = 0 } if (!z.p) continue")
# starts of its own (launch, race, branch)
rep("const p = this.plan(); S.begun++; this.temp = [4, 2, 8][n++ % 3]; this.due = l.length ? t0 + 1000 * secs : 0; const ok = this.repair(p, l.length ? 3 * least() : Infinity, 0, tries); this.due = 0; if (ok) add(p, null, t);", "S.begun++; this.temp = [4, 2, 8][n++ % 3]; this.due = l.length ? t0 + 1000 * secs : 0; const p = this.fitted([], l.length ? 3 * least() : Infinity, tries); this.due = 0; if (p) add(p, null, t);")
rep("else { this.why = p.why; if (!l.length) tries = Math.min(3000, tries * 1.5) } this.temp = 4\n", "else if (!l.length) tries = Math.min(3000, tries * 1.5); this.temp = 4\n")
rep("const p = this.plan(); this.temp = [4, 2, 8][L.length % 3]; if (this.repair(p, L.length > 3 ? 4 * Math.min(...L.map(q => q.T)) : Infinity, 0, tries)) L.push(this.cutback(p, secs * 0.04, 0.03)); else { this.why = p.why; if (!L.length) tries = Math.min(3000, tries * 1.5) } }", "this.temp = [4, 2, 8][L.length % 3]; const p = this.fitted([], L.length > 3 ? 4 * Math.min(...L.map(q => q.T)) : Infinity, tries); if (p) L.push(this.cutback(p, secs * 0.04, 0.03)); else if (!L.length) tries = Math.min(3000, tries * 1.5) }")
rep("let p = this.plan(), t = Date.now(); const due = this.due; S.begun++; this.temp = R.of([4, 2, 8]); this.due = Math.min(due || Infinity, Date.now() + 2500); const ok = this.repair(p, 6 * best.T, 0, 400); this.due = due;", "let t = Date.now(); const due = this.due; S.begun++; this.temp = R.of([4, 2, 8]); this.due = Math.min(due || Infinity, Date.now() + 2500); let p = this.fitted([], 6 * best.T); const ok = !!p; this.due = due;")
# derby (drb6): no starts and side lines of their own while the beginnings are compared
rep("const was = this.lines, l = [];", "const was = this.lines, mix = this.mix, l = [];")
rep("this.lines = z.S; if (d > 0.1)", "this.lines = z.S; z.S.begun = 9; this.mix = [0, 0, 0, 1]; if (d > 0.1)")
rep("z.t += (Date.now() - t) / 1000; tell(z.p) }", "z.t += (Date.now() - t) / 1000; this.mix = mix; tell(z.p) }")
rep("const S = this.lines = l[0].S;", "const S = this.lines = l[0].S; S.begun = 0;")
open(f'{d}/search.js', 'w').write(s); print('ok')
