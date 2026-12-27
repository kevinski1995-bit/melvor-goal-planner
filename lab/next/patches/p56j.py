import sys
d=sys.argv[1]
def patch(f,l):
    s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
patch(d+'/search.js',[
# costs: also the skill that is trained on the side (Summoning by the tablets in a long Fishing step)
("if (this.pr_?.p !== p) { const gp = [], l = new Map(); let b = 0; p.genes.forEach((x, n) => { if (x.k === 'do' && x.a !== 'AGI') { const st = p.snap[n][1], a = this.act(x.a), d = p.snap[n + 1][0] - p.snap[n][0]; if (a.kind !== 'combat' && d > 0) { b = Math.max(b, (this.funds(p.snap[n + 1][1]) - this.funds(st)) / d); if (this.gXp[a.skill] > 0 && (x.u[0] === 'xp' || x.u[0] === 'goal' || x.u[0] === 'mxp') && (!l.has(a.skill) || l.get(a.skill)[0] < d)) l.set(a.skill, [d, n]) } } gp.push(b) }); this.pr_ = { p, gp, l, m: new Map() } }",
 "if (this.pr_?.p !== p) { const gp = [], l = new Map(), own = []; let b = 0; p.genes.forEach((x, n) => { if (x.k === 'do' && x.a !== 'AGI') { const st = p.snap[n][1], a = this.act(x.a), d = p.snap[n + 1][0] - p.snap[n][0], s = x.u[0] === 'xp' ? x.u[1] : a.skill; if (x.u[0] === 'xp' && d > 0) own.push([n, s, p.snap[n + 1][1].xp[s] - st.xp[s]]); if (a.kind !== 'combat' && d > 0) { b = Math.max(b, (this.funds(p.snap[n + 1][1]) - this.funds(st)) / d); if ((this.gXp[s] > 0 || s !== a.skill) && (x.u[0] === 'xp' || x.u[0] === 'goal' || x.u[0] === 'mxp') && (!l.has(s) || l.get(s)[0] < d)) l.set(s, [d, n]) } } gp.push(b) }); this.pr_ = { p, gp, l, own, m: new Map() } }"),
("st = p.snap[k][1], o = { gp: g, xp: new Map(),","st = p.snap[k][1], room = new Map(), o = { gp: g, room, xp: new Map(),"),
("[i, this.glovePrice(st, i) / n * g])), st }; c.m.set(k, o)\n","[i, this.glovePrice(st, i) / n * g])), st }; c.m.set(k, o); for (const [n, s, x] of c.own) if (n > k) room.set(s, (room.get(s) || 0) + x)\n"),
("for (const [s, [, n]] of c.l) { const x = p.genes[n],","for (const [s, [d, n]] of c.l) { const x = p.genes[n], y = p.snap[n + 1][1].xp[s] - p.snap[n][1].xp[s]; if (x.a !== 'AGI' && this.act(x.a).skill !== s) { if (y > 0) o.xp.set(s, 1.25 * d / y); continue } const"),
("  /* seconds a piece of item i costs when n are needed;","""  /* Experience on the side (Summoning by tablets that are used up in another skill): what record r brings of it in t seconds, without skill own, and what that is worth in seconds. It counts as far as later steps train for it on purpose (cost.room),
     beyond what the block brings of it now (had) */
  sides(r, t, own) { const m = new Map(); for (const [q, y] of r.xp2) if (q !== own) m.set(q, (m.get(q) || 0) + y * t); return m }
  gainBy(cost, price, m, had) { let w = 0; for (const [q, y] of m) w += (price.get(q) || 0) * (this.worth_ ? y : Math.min(y, (had.get(q) || 0) + (cost.room.get(q) || 0))); return w }
  /* seconds a piece of item i costs when n are needed;"""),
("gr = this.gearFor(s, a, 0, x.u); let v0 = 0\n    a.combos.forEach((c, n) => { const r = this.rec(s, a, n, gr), v = this.worth(a, r, x.u); if (!n) v0 = v; if (!(v > 0) || !(v0 > 0)) return; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) w += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * D); for (const [q, y] of r.xp2) w -= y * (price.get(q) || 0); const lv = Math.max(0, ...c.tabs.map(z => this.X(z[2]))) - s.xp[this.SUM], t = D * v0 / v * w + this.ulock(s, c.reqs) + (lv > 0 ? 0.5 * lv * (price.get(this.SUM) || 0) : 0); if (t < 1e16) l.push([t, n]) }); return l",
 "gr = this.gearFor(s, a, 0, x.u), own = x.u[0] === 'xp' ? x.u[1] : -1, r0 = this.rec(s, a, x.c || 0, gr), had = this.sides(r0, D, own), room = cost.room.get(this.SUM) || 0; let v0 = this.worth(a, r0, x.u), v1 = 0\n    a.combos.forEach((c, n) => { const r = this.rec(s, a, n, gr), v = this.worth(a, r, x.u); if (!n) { v1 = v; if (!(v0 > 0)) v0 = v } if (!(v > 0) || !(v1 > 0)) return; const D1 = D * v0 / v; let w = 1 + (r.need > 0 ? r.need * this.cf : 0); for (const z of r.neg) if (z !== r.fd) w += -r.iq[z] * this.price_(p, cost, r.it[z], -r.iq[z] * D1); const lv = Math.max(0, ...c.tabs.map(z => this.X(z[2]))) - s.xp[this.SUM] - room, t = D1 * w - this.gainBy(cost, price, this.sides(r, D1, own), had) + this.ulock(s, c.reqs) + (lv > 0 ? 0.5 * lv * (price.get(this.SUM) || 0) : 0); if (t < 1e16) l.push([t, n]) }); return l"),
("extras_(p, j, all = false) {\n","extras_(p, j, all = false) {      // all: every choice; 'fam': only the familiars\n"),
("cost = this.costs(p, j), eq = this.worn(s), ek = eq.join(','), l = [], c = []\n    const w0 = this.rng.next();","cost = this.costs(p, j), eq = this.worn(s), ek = eq.join(','), l = [], c = [], own = x.u[0] === 'xp' ? x.u[1] : -1, only = all === 'fam', room = cost.room.get(this.SUM) || 0; if (only) all = false\n    const w0 = only ? 0.4 : this.rng.next();"),
("let v0 = 0; const now = this.fight(s, a, lv, eq, ek, OPEN, x.c || 0); if (typeof now !== 'string') v0 = this.worth(a, now, x.u); if (!(v0 > 0)) return l\n","let v0 = 0, had; const now = this.fight(s, a, lv, eq, ek, OPEN, x.c || 0); if (typeof now !== 'string') { v0 = this.worth(a, now, x.u); had = this.sides(now, D, own) } if (!(v0 > 0)) return l\n"),
("for (const q of r.neg) if (q !== r.fd) w += -r.iq[q] * this.price_(p, cost, r.it[q], -r.iq[q] * D); for (const [q, e] of r.xp2) if (!(x.u[0] === 'xp' && x.u[1] === q)) w -= e * (cost.xp.get(q) || 0)\n      const t = D * v0 / y * w + this.ulock(s, [...this.vars[n].reqs, ...(z.fam || []).flatMap(f => [[0, this.SUM, this.X(T.cfam[f].level)], [3, T.cfam[f].mark, 1]])]); if (t < 1e16) l.push([t, z])",
 "const D1 = D * v0 / y; for (const q of r.neg) if (q !== r.fd) w += -r.iq[q] * this.price_(p, cost, r.it[q], -r.iq[q] * D1)\n      const t = D1 * w - this.gainBy(cost, cost.xp, this.sides(r, D1, own), had) + this.ulock(s, [...this.vars[n].reqs, ...(z.fam || []).flatMap(f => [[0, this.SUM, this.X(T.cfam[f].level) - room], [3, T.cfam[f].mark, 1]])]); if (t < 1e16) l.push([t, z])"),
("h[i] = { ...y, c }; if (f < 0) f = i }); return ok(f)\n        }\n        if (!isDo || !a.combos","h[i] = { ...y, c, e: undefined }; if (f < 0) f = i }); return ok(f)\n        }\n        if (!isDo || !a.combos"),
("if (c === x.c) return null; h[k] = { ...x, c }; return ok(k) }\n      case 'tabs'","if (c === x.c) return null; h[k] = { ...x, c, e: undefined }; return ok(k) }\n      case 'tabs'"),
("h[i] = { ...z, c }; f = Math.min(f, i) } }); return ok(f)","h[i] = { ...z, c, e: undefined }; f = Math.min(f, i) } }); return ok(f)"),
("      if (this.T.step && S.swept !== best && left > 0.2) {","""      if (S.tabbed !== best && S.count.forgo && S.rest === false && left > 0.3 && this.SUM >= 0 && thrives('tabs', 0.04, 0.2)) {      // tablets for the long steps, as long as the plan trains Summoning on purpose
        S.tabbed = best; const p = this.harness(best, Date.now() + 1000 * Math.min(1.2, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('tabs', was, this.score(best), t); if (log && s < was - 1) console.log('   tabs', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (this.T.step && S.swept !== best && left > 0.2) {"""),
# the move
("  /* the skill that makes most of the GP of a plan */\n","""  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well. As long as a plan trains it on purpose (ten hours of Fishing only for its tablets), tablets go into the long steps that have to be done
     anyway, the ones with the most to gain first. What is needed for them (the level, marks, tablets) is made up for before, and the step for Summoning, at the end, has less to do. No single change finds this: until then the plan is far behind */
  harness(p, end, tries = 40) {
    const SM = this.SUM, no = this.unworn ||= new WeakMap(), leash = this.leash, dur = (q, k) => q.snap[k + 1][0] - q.snap[k][0], mine = x => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === SM, spent = q => q.genes.reduce((t, x, k) => mine(x) ? t + dur(q, k) : t, 0); if (SM < 0 || !(spent(p) > Math.max(600, 0.004 * p.T))) return p
    this.leash = 0; try {
      const top = this.gXp[SM], k = top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1).some((x, n) => x.k === 'do' && dur(p, k + 1 + n) > 600)) { const q = this.clone(p); q.genes.push(...q.genes.splice(k, 1)); if (this.repair(q, p.T * 1.002, k, 40) && this.score(q) < 1.001 * this.score(p)) p = q }
      for (let n = 0; n < tries && Date.now() < end && spent(p) > Math.max(600, 0.004 * p.T); n++) {
        let b = null; p.genes.forEach((x, k) => {
          if (x.k !== 'do' || x.a === 'AGI' || mine(x) || dur(p, k) < Math.max(900, 0.01 * p.T)) return; const a = this.act(x.a), M = no.get(x) || new Set(); no.set(x, M); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return
          const l = a.kind === 'combat' ? this.extras_(p, k, 'fam').map(([t, z]) => [t, this.vary(this.vars[x.c || 0], z)]) : this.combos_(p, k), now = l.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : dur(p, k); for (const [t, c] of l) if (c !== (x.c || 0) && t0 - t > Math.max(60, b ? b[0] : 0) && !M.has(c)) b = [t0 - t, k, c]
        })
        if (!b) break; const [, k, c] = b, x = p.genes[k], q = this.clone(p); no.get(x).add(c); q.genes[k] = { ...x, c, e: undefined }; no.set(q.genes[k], no.get(x)); if (this.repair(q, p.T, k, 60) && this.score(q) < this.score(p) - 1e-6) p = q
      }
    } finally { this.leash = leash } return p
  }
  /* the skill that makes most of the GP of a plan */
"""),
])
patch(d+'/planner.js',[
("const { Core, Short, NUM, BIG, dbls } = require('./core.js')","const { Core, Short, NUM, BIG, dbls, SUMXP } = require('./core.js')"),
("t2 - R.snap[j + 1][0] > far) throw new Short(k, 'late') }","t2 - R.snap[j + 1][0] > far && t2 - R.snap[j + 1][0] > far + this.aheadBy(R, j, st)) throw new Short(k, 'late') }"),
("  /* what is used from block k on */\n","""  /* Behind plan R after its block j, but ahead in Summoning (or with tablets that give experience when they are used): the time the later steps of R take only to train it, as far as that is done by then */
  aheadBy(R, j, st) {
    const S = this.SUM; if (S < 0) return 0; const s = R.snap[j + 1][1]; let y = 0, t = 0; for (let n = j + 1; n < R.genes.length; n++) { const x = R.genes[n]; if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === S) { y += R.snap[n + 1][1].xp[S] - R.snap[n][1].xp[S]; t += R.snap[n + 1][0] - R.snap[n][0] } } if (!(y > 0)) return 0
    let d = st.xp[S] - s.xp[S]; for (const [i, x] of this.tabsXp ||= this.T.acts.filter(a => a.skill === S && a.out.length).map(a => [a.out[0][0], 3 * SUMXP(a.level)])) d += x * (st.items[i] - s.items[i]); return Math.max(0, Math.min(1, d / y)) * t
  }
  /* what is used from block k on */
"""),
])
