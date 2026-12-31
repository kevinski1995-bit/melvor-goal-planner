# p84v: what an event still lacks (siege) takes up to 30 s of fights: kept for the same gear, levels and boosts (all planners of the same tables: a repair that gives up is tried again in other ways, each one worked it out anew: no plan within 3 minutes after a quarter of the items was gone),
# pieces that are not missed go in halves instead of one by one, and the levels of now are tried first
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
a = s.index("  siege(st, a) {"); b = s.index("\n  /* chances looks for the best that can be worn.", a); t = s[a:b]
x = "let get = [], f = won(lv, own); const set = l => [...own, ...l.map(i => at.get(i))]"
assert t.count(x) == 1
t = t.replace(x, "let get = [], f = null; const set = l => [...own, ...l.map(i => at.get(i))], M = SIEGES.get(T) || new Map(), id = a.key + '|' + own.join() + '|' + lv0.join() + '|' + st.own.join(), had = M.get(id); SIEGES.set(T, M); if (had) { if (!had.lv) return []; get = had.get.slice(); f = true; had.lv.forEach((x, n) => { lv[n] = x }) } else f = won(lv, own); const keep = lv => { if (M.size > 300) M.clear(); M.set(id, { get: get.slice(), lv: lv && lv.slice() }) }")
x = "if (!f) return []\n"
assert t.count(x) == 1
t = t.replace(x, "if (!f) { keep(null); return [] }\n")
x = "if (!won(lv, set(get))) return []; for (const i of get.slice()) { const l = get.filter(j => j !== i); if (won(lv, set(l))) get = l } get.sort((x, y) => c.get(x) - c.get(y))"
assert t.count(x) == 1
t = t.replace(x, "if (!won(lv, set(get))) { keep(null); return [] } const drop = l => { const m = new Set(l), r = get.filter(j => !m.has(j)); if (r.length && won(lv, set(r))) get = r; else if (l.length > 1) { const h = l.length >> 1; drop(l.slice(0, h)); drop(l.slice(h)) } }; drop(get.slice()); get.sort((x, y) => c.get(x) - c.get(y))")
x = "for (const n of lv.map((_, n) => n).filter(n => lv0[n] < 99)"
assert t.count(x) == 1
t = t.replace(x, "if (had) { } else if (won(lv0, l)) lv0.forEach((x, n) => { lv[n] = x }); else for (const n of lv.map((_, n) => n).filter(n => lv0[n] < 99)")
x = "    const train = this.cs.flatMap((s, n) => lv[n] > lv0[n]"
assert t.count(x) == 1
t = t.replace(x, "    if (!had) keep(lv)\n" + x)
s = s[:a] + t + s[b:]
x = "const PRICES = ["
assert s.count(x) == 1
s = s.replace(x, "const SIEGES = new WeakMap()      // tables -> what an event still lacks for some gear and levels (siege)\n" + x)
wr('planner.js', s)
