# p57i: tools and other purchases "as soon as there is money for them": the money that lies in the bank as goods (Stardust that was collected for it) counts too. The Iron Fishing Rod of a new game stood behind half an hour of fishing, although 12 s of Stardust had been collected for it
import sys
D = sys.argv[1]
def sub(f, l):
    p = D + '/' + f; s = open(p, encoding='utf8').read()
    for a, b, *n in l:
        c = s.count(a); want = n[0] if n else 1
        if c != want: sys.exit(f'{f}: {c} times instead of {want}: {a[:90]}')
        s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
sub('search.js', [
  ("const may = st => st.gp >= cost && b.cost.every(([i, q]) => st.items[i] >= q)", "const may = st => (st.gp >= cost || this.funds(st) >= cost) && b.cost.every(([i, q]) => st.items[i] >= q)"),
  ("if (y.u[0] === 'gp') { const u = Math.max(1.0002 * cost, a.gp + 1.02 * f * (c.gp - a.gp)); if (u < 0.97 * y.u[2] && u > a.gp) split = ", "if (y.u[0] === 'gp') { const fa = this.funds(a), u = Math.max(1.0002 * cost, fa + 1.02 * f * (this.funds(c) - fa)); if (u < 0.97 * y.u[2] && u > fa) split = "),
  ("else if (lev && f < 0.97 && a.gp >= cost) split = ", "else if (lev && f < 0.97 && this.funds(a) >= cost) split = "),
  ("if (t > 60 && own < 0.1 * t && S[i][1].gp >= cost) {", "if (t > 60 && own < 0.1 * t && this.funds(S[i][1]) >= cost) {"),
])
# whole stretches of GP steps: in a plan of thousands of hours only those of a day and more were looked at (0.4 % of the plan). When none of these can go, shorter ones: 16 h of Fisherman in the plan for all skills and masteries were for nothing. A long plan needs more time for a try
sub('search.js', [
  ("const end = Date.now() + 1000 * secs, leash = this.leash, due = this.due, shop = x => x.k === 'glove'", "let part = vain.part ?? 0.004; const end = Date.now() + 1000 * secs, leash = this.leash, due = this.due, shop = x => x.k === 'glove'"),
  ("more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, 0.004 * p.T), done = []", "more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, part * p.T), done = []"),
  ("this.due = Math.min(due || Infinity, Date.now() + 1500); const ok = this.repair(q, p.T - 1, a, 80); this.due = due; if (ok && this.score(q) < this.score(p) - 1) { p = q; more = true; break }\n      }\n", "this.due = Math.min(due || Infinity, Date.now() + Math.max(1500, 2 * n)); const ok = this.repair(q, p.T - 1, a, 80); this.due = due; if (ok && this.score(q) < this.score(p) - 1) { p = q; more = true; break }\n      }\n      if (!more && Date.now() < end && least > 300) { part = vain.part = part / 4; more = true }      // (nothing of that length: shorter ones)\n"),
])
# a tool that nothing was there to pay for earlier: in front of the first long step that it helps (or a later one), the repair puts the money for it in. Only when the plan gets shorter
sub('search.js', [
  ("        for (const [l, from] of tries) { const q = this.clone(p), T0 = p.T; q.genes = l; stat.tried++; if (this.repair(q, p.T + 0.5, from, 3)) {",
   "        if (s >= 0) { const O = []; let t = 0; for (let i = k - 1; i >= 0; i--) if (works(p.genes[i]) && long(i) > 60) { if (!R.every(q => this.has(S[i][1], q)) || !b.anc.every(a => this.has(S[i][1], [4, a]))) break; O.push([i, t += long(i)]) } if (t > 300) for (const f of [1, 0.6, 0.3]) { const z = O.find(o => o[1] >= f * t - 1); if (z && z[0] < m && !tries.some(y => y[2] && y[1] === z[0])) { const l = less(rest.slice(), z[0]); l.splice(z[0], 0, x); tries.push([l, z[0], 15]) } } }\n"
   "        for (const [l, from, fixes] of tries) { const q = this.clone(p), T0 = p.T; if (fixes && Date.now() > end) break; q.genes = l; stat.tried++; if (this.repair(q, fixes ? p.T - 1 : p.T + 0.5, from, fixes || 3)) {"),
])
# obstacles in front of long steps: only the twelve longest steps were ever looked at (0.4 % of the plan and more, a day in a plan of thousands of hours). A step that has nothing left to try makes room for the next one
sub('search.js', [
  ("return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.004 * p.T) }).sort((a, b) => dur(b) - dur(a)).slice(0, 12), L = []\n      for (const k of O) { if (Date.now() > end) break; const s = p.snap[k][1]; for",
   "return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.0005 * p.T) && !(p.T > 0.98 * done.get(x)) }).sort((a, b) => dur(b) - dur(a)).slice(0, 12), L = []\n      for (const k of O) { if (Date.now() > end) break; const s = p.snap[k][1]; done.set(p.genes[k], p.T); for"),
  ("near = 0.004; this.leash = 0\n    try { const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.0005", "near = 0.004, done = tried.done ||= new WeakMap(); this.leash = 0\n    try { const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && dur(k) > Math.max(3600, 0.0005"),
  ("if (w > 0.5 * c) L.push([w - c, p.genes[k], g]) } } }\n      for (const [, x, g] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) { if (Date.now() > end) break; const M = tried.get(x) || new Set(); if (M.has(g)) continue; M.add(g); tried.set(x, M);", "if (w > 0.5 * c) { L.push([w - c, p.genes[k], g]); done.delete(p.genes[k]) } } } }      // (done: a step for which nothing is left to try)\n      for (const [, x, g] of L.sort((a, b) => b[0] - a[0]).slice(0, 12)) { if (Date.now() > end) break; const M = tried.get(x) || new Set(); if (M.has(g)) continue; M.add(g); tried.set(x, M);"),
])
