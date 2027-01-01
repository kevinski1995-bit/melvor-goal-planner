#!/usr/bin/env python3
"""p88c (Denkfehler 98): whether the equipment of a fight is chosen for speed or for little food was decided by the price of food at the beginning of the plan. Later the bank is full of it, and sparing it only costs time. Move `attune`: every long fight at once with what suits it best."""
import sys
J = sys.argv[1]; p = J + '/search.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("  /* The long fights with other prayers, potions or tablets, most promising first:", """  /* What the equipment of every long fight would best be chosen for (see WISH) if a hitpoint of food took cf seconds: [{ x: block, c: variant, g: seconds saved }], most saved first */
  wishes(p, cf, end = Infinity) {
    const o = [], A = { xp: [0, 5, 1, 10], loot: [0, 4, 7, 6], kills: [0, 3, 9, 8] }; for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(t > Math.max(300, 2e-4 * p.T))) continue; const a = this.act(x.a); if (a.kind !== 'combat' || a.event) continue
      const u = this.aim(x.u), c0 = x.c || 0, v = this.vars[c0], st = p.snap[k][1], f = c => { const r = this.fight(this.copy(st), a, undefined, undefined, undefined, undefined, c); return typeof r === 'string' ? 0 : this.worth(a, r, u) / (1 + (r.need || 0) * cf + (r.pp || 0) * Math.min(0.05, this.cb)) }, w0 = f(c0); if (!(w0 > 0)) continue
      let b = 1.002 * w0, m = -1; for (const lam of A[u[0] === 'xp' ? 'xp' : a.tasks === undefined && (u[0] === 'have' || u[0] === 'gp') ? 'loot' : 'kills']) if (lam !== v.lam) { const c = this.vary(v, { lam }), w = f(c); if (w > b) { b = w; m = c } } if (m >= 0) o.push({ x, c: m, g: t * (1 - w0 / b), at: Math.round(p.snap[k][0] / 600) })
    } return o.sort((a, b) => b.g - a.g)
  }
  /* Whether a fight is dressed for speed or for little food was decided by the price of food when it was made, and that is one price for the whole plan. Later the bank may be full of food, and sparing it only costs time. All long fights at once with what suits them best,
     where that does not help in halves: first with food at its price, then as if it cost next to nothing (what is missing then is asked for by the repair) */
  attune(p, secs = 4, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.attuned_ ||= new Set(); this.slims = false
    try {
      for (const cf of [this.cf, 0.05]) {
        if (Date.now() > end) { this.vied = false; break } const e = Math.round(100 * Math.log(p.T))
        const go = (l, n) => {
          if (!l.length || n > 5) return; if (Date.now() > end) { this.vied = false; return } const id = e + l.map(z => z.x.a + '|' + z.c + '|' + z.at).join(), at = new Map(p.genes.map((x, k) => [x, k])); let k0 = -1
          if (!old.has(id)) { const q = this.clone(p); for (const z of l) { const k = at.get(z.x); if (k !== undefined) { q.genes[k] = { ...z.x, c: z.c }; if (k0 < 0 || k < k0) k0 = k } } if (k0 < 0) return; old.add(id); if (stat) stat.tried = (stat.tried || 0) + 1
            this.due = Math.min(due || Infinity, end + 500, Date.now() + Math.max(2000, 4 * p.genes.length)); const ok = this.repair(q, p.T + 3600, k0, 200); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(l, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; return } }
          if (l.length > 1) { const h = l.length >> 1; go(l.slice(0, h), n + 1); go(l.slice(h), n + 1) }
        }; go(this.wishes(p, cf, end).filter(z => z.g > 30), 0)
      }
    } finally { this.slims = slims; this.due = due } return p
  }
  /* The long fights with other prayers, potions or tablets, most promising first:""")
sub("posture: [1.5, (p, s) => this.posture(p, s)],", "posture: [1.5, (p, s) => this.posture(p, s)], attune: [1.5, (p, s) => this.attune(p, s)],")
sub("['posture', 0.02],", "['posture', 0.02], ['attune', 0.02],")
sub("posture: [6, (p, s) => this.posture(p, s)],", "posture: [6, (p, s) => this.posture(p, s)], attune: [5, (p, s) => this.attune(p, s)],")
open(p, 'w').write(s); print('p88c ok')
