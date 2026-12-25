# p36m: how far the agility course is built for a training: chance ended it after three obstacles on average, and Agility 90 was then trained on three of them for 370 h. Now by time: what an obstacle costs against what the way to the goal takes with and without it
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("""let L = st.xp[A]; const lv = g => Math.max(0,""", """let L = st.xp[A], X = 0, I = 0, spent = 0, over = 0; const run = g => T.acts[T.obs[g]], ends = [], lv = g => Math.max(0,""")
rep("""    for (let n = 0; T.obst[n]; n++) { if (have.has(n)) continue; const c = T.obst[n]""", """    T.boosts.forEach((b, g) => { if (st.bt[g] & 128 && b.kind === 'agility' && b.group.startsWith('agi/')) { X += run(g).xp; I += run(g).ms / 1000 } }); if (X > 0) ends.push([(x - L) * I / X, 0])
    for (let n = 0; T.obst[n]; n++) { if (have.has(n)) continue; const c = T.obst[n]""")
rep("""if (!c.length || n && this.rng.next() < 0.3) break; if (Math.min(...c.map(z => z[0])) > 1e16) break; const g = this.pick(c)[1], r = lv(g); if (r > L && (out.length || have.size)) {""", """if (!c.length || Math.min(...c.map(z => z[0])) > 1e16) break
      const w = c.map(([p, g]) => [p + Math.max(0, x - Math.max(L, lv(g))) * (I + run(g).ms / 1000) / (X + run(g).xp), g, p]), [, g, p] = this.pickLong(w), r = lv(g); if (r > L && X > 0) spent += (r - L) * I / X; spent += p; X += run(g).xp; I += run(g).ms / 1000; if (r > L && (out.length || have.size)) {""")
rep("""L = r } out.push({ k: 'buy', g }) }
    return out.length || have.size ?""", """L = r } out.push({ k: 'buy', g }); ends.push([spent + Math.max(0, x - L) * I / X, out.length]) }
    if (ends.length) out.length = this.pickLong(ends)[1]
    return out.length || have.size ?""")
s = s.replace("I = 0, spent = 0, over = 0; const run", "I = 0, spent = 0; const run")
open(f'{d}/planner.js', 'w').write(s); print('ok')
