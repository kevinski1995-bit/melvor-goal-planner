#!/usr/bin/env python3
"""p60c.py <js folder>: chapter: one of several goals (a mastery pool, a level, a mastery) planned on its own from the end of the plan for all the others.
kko's 28 goals: 185 of 524 hours went into Normal Logs for the pool of Firemaking (the repair takes what fills it fastest at that moment); alone, from the same state and with its stored plan (Yew Logs to Firemaking 99, where the pool
gets twice as much), it takes 154 h after half a minute of search. The search in a plan of 30 steps is also many times faster than in one of 230"""
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit('p60c: %d times: %s'%(s.count(a),a[:90]))
    s=s.replace(a,b)
r("""  /* A plan in parts: what follows one another for fights, or for one skill.""","""  /* One of several goals on its own: a mastery pool, a level, a mastery. The repair serves it with what is quickest at the moment (Normal Logs for 185 hours fill the pool of Firemaking), a plan that was made for it alone knows better ways (Yew Logs to Firemaking 99
     first, where the pool gets twice as much). The steps that are only there for it are taken out, the rest is made lean, and the goal is planned from there like in a running game: that plan is short, so the search in it is many times faster as well. What takes the
     most time first, each goal again when the plan has changed or another round begins. seeds: (kind, what, amount) => lists of blocks to begin with; without any, a goal is left alone */
  chapter(p, secs = 8, seeds = null, kinds = ['fill', 'mxp', 'xp']) {
    const G = this.goal, S = p.snap, g = p.genes, N = g.length, stat = this.chapter_ ||= { round: 0, done: new Map(), best: new Map(), log: [] }; if (!seeds || !(S.length > N) || G.gp > 0) return p
    const parts = []; for (const kind of kinds) for (const z of G[kind] || []) {
      const mine = x => { if (x.k !== 'do' || x.a === 'AGI') return false; const [k, w] = x.u[0] === 'sec' ? [x.u[3], x.u[4]] : x.u, a = kind === 'fill' && this.act(x.a); return k === kind && w === z[0] || !!a && a.kind !== 'combat' && a.skill === z[0] && (k === 'fill' || k === 'xp' && w === z[0]) }
      let t = 0; g.forEach((x, k) => { if (mine(x)) t += S[k + 1][0] - S[k][0] }); const id = kind + z[0]; if (t > Math.max(3600, 0.04 * p.T)) parts.push({ kind, z, id, t, mine, n: stat.done.get(id) || 0 })
    }
    const rest = q => G.items.length + G.xp.length + G.mxp.length + (G.fill || []).length + (G.own || []).length + (G.buy || []).length > 1, c = parts.filter(rest).sort((a, b) => a.n - b.n || (b.kind === 'fill') - (a.kind === 'fill') || b.t - a.t)[0]; if (!c) return p
    const l = [...(stat.best.has(c.id) ? [stat.best.get(c.id)] : []), ...seeds(c.kind, c.z[0], c.z[1])].filter(x => x && x.length); stat.done.set(c.id, c.n + 1); const say = w => { stat.log.push([c.id, +(p.T / 3600).toFixed(2), +(c.t / 3600).toFixed(1), ...w]); return p }; if (!l.length) return say(['no plan'])
    const t0 = Date.now(), left = () => secs - (Date.now() - t0) / 1000, due = this.due, make = (goal, st) => { const Q = new this.constructor(this.T, { ...goal, label: 'chapter' }, this.rng.int(1e9), this.copy(st)); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.occ = this.occ; Q.slims = false; Q.estimate(); return Q }
    const none = { xp: [], items: [], mxp: [], fill: [], own: [], buy: [] }, less = { ...G, [c.kind]: G[c.kind].filter(z => z !== c.z) }, Q = make(less, this.start_); if (this.slotsBy) Q.slotsBy = this.slotsBy; if (this.sure) Q.sure = this.sure
    let a = Q.plan(g.filter(x => !c.mine(x)).map(x => ({ ...x }))); Q.due = Date.now() + 700 * secs; if (!Q.repair(a, p.T, 0, 300)) return say(['rest ' + (a.why && a.why.kind)]); a = Q.excess(a, 0.1 * secs); a = Q.forgo(a, 0.25 * secs, () => { }).p; if (!(a.T < p.T - 1800)) return say(['rest', +(a.T / 3600).toFixed(2)])
    const W = make({ ...G, ...none, [c.kind]: [c.z] }, a.snap[a.genes.length][1]); W.due = Date.now() + 1000 * Math.max(4, 1.5 * left()); let w = W.launch(Math.max(1, 0.45 * left()), 400, l.map(x => x.map(y => ({ ...y })))); if (!w) return say(['alone', 'none'])
    const w0 = w.T; while (left() > 1) { W.due = Date.now() + 1500 * left() + 1000; w = W.strive(w, Math.min(3, left())) } stat.best.set(c.id, w.genes.map(x => ({ ...x })))
    const q = this.plan([...a.genes.map(x => ({ ...x })), ...w.genes.map(x => ({ ...x }))]); if (!this.repair(q, p.T - 1, 0, 300)) return say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together ' + (q.why && q.why.kind)])
    say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together', +(q.T / 3600).toFixed(2)]); this.due = due; return this.score(q) < this.score(p) ? q : p
  }
  /* A plan in parts: what follows one another for fights, or for one skill.""")
open(p,'w').write(s); print('p60c ok')
