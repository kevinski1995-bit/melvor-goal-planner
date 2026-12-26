# p43e.py <js dir>: `campaign`: gear that the present foe drops and later fights wear is missing there when another foe takes its place (before: its whole price), after p43d.py
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
# what the fight o itself drops first and later fights wear: o.mine = piece -> how many of them
r("o.lost = new Map(); const i0 = st.items,", "o.lost = new Map(); o.mine = new Map(); const i0 = st.items,")
r("const e = gear.get(i), n = e !== undefined && !(i0[i] >= 1) && F.some(y => y.k > k && this.worn(S[y.k][1]).includes(e)) ? 1 : Math.min(d, d - o.rest[i]), c = n > 0 ? this.unit(i) : 0",
  "const e = gear.get(i); if (e !== undefined && !(i0[i] >= 1) && i1[i] >= 1 && F.some(y => y.k > k && this.worn(S[y.k][1]).includes(e))) { o.mine.set(e, d); continue } const n = Math.min(d, d - o.rest[i]), c = n > 0 ? this.unit(i) : 0")
# one foe with the pieces G more and the pieces M less
r("      // one foe in fight o with the pieces G (sorted) on top of the gear of that time:", "      // one foe in fight o with the pieces G (sorted) on top of the gear of that time and without the pieces M:")
r("const look = (o, y, c, G) => {", "const look = (o, y, c, G, M = NONE) => {")
r("const id = y + '|' + c + '|' + G.join(), h = o.memo.get(id);", "const id = y + '|' + c + '|' + G.join() + (M.length ? '|' + M.join() : ''), has = e => o.has.has(e) && !M.includes(e), h = o.memo.get(id);")
r("l = G.filter(n => !o.has.has(n) && T.eq[n].reqs", "l = G.filter(n => !has(n) && T.eq[n].reqs")
r("eq = l.length ? [...o.eq, ...l] : o.eq, r = this.bouted(", "eq = l.length || M.length ? [...M.length ? o.eq.filter(has) : o.eq, ...l] : o.eq, r = this.bouted(")
r("if (e !== undefined && !o.has.has(e) && !(o.st.items[i] >= 1) && !G.includes(e)) drop.push([1 / v, e]) }", "if (e !== undefined && !has(e) && (!(o.st.items[i] >= 1) || M.includes(e)) && !G.includes(e)) drop.push([1 / v, e]) }")
r("const good = new Map(), helps =", "const good = new Map(F.flatMap(o => [...o.mine.keys()].map(e => [e, true]))), helps =")
r("const fight = (o, y, c, G, x) => {\n        let z = look(o, y, c, G),", "const fight = (o, y, c, G, x, M = NONE) => {\n        let z = look(o, y, c, G, M),")
r("const w = look(o, y, c, H); if (w) z = w }", "const w = look(o, y, c, H, M); if (w) z = w }")
r("let B = [{ t: 0, s: f0, m: coin[W[0].o.k], b: 0, G: [], l: [], n: 0 }], base = 0;", "let B = [{ t: 0, s: f0, m: coin[W[0].o.k], b: 0, G: NONE, M: NONE, own: 0, gs: [], l: [], n: 0 }], base = 0;")
r("let z = fight(o, ...o.l[n], b.G, w.x); if (!z) continue;", "let z = fight(o, ...o.l[n], b.G, w.x, b.M); if (!z) continue;")
r("const y = fight(o, o.l[n][0], 0, b.G, w.x), h =", "const y = fight(o, o.l[n][0], 0, b.G, w.x, b.M), h =")
r("if (v > 0) c += v * u } if (s < 0)", """if (v > 0) c += v * u }
          let M = b.M; const own = (w.i ? b.own : 0) + (n ? 0 : 1); if (w.i === w.n - 1 && own < w.n) for (const [e, d] of o.mine) if (d * own / w.n < 1 && !z.G.includes(e)) M = [...M, e].sort((a, b) => a - b)      // (the pieces that nobody drops now)
          if (s < 0)""")
r("Q.push({ t: b.t + z.u + c, s, m, b: h, G: z.G, l: [...b.l, n], n: b.n + (n > 0) }) }", "Q.push({ t: b.t + z.u + c, s, m, b: h, G: z.G, M: M.length ? M.filter(e => !z.G.includes(e)) : M, own, gs: [...b.gs, b], l: [...b.l, n], n: b.n + (n > 0) }) }")
r("const id = z.G.join() + '|' + Math.round(Math.min(z.s, w.later) / 1e4),", "const id = z.G.join() + '|' + z.M.join() + '|' + z.own + '|' + Math.round(Math.min(z.s, w.later) / 1e4),")
r("let G = [], s = f0; stat.show(W.map((w, i) => { const { o } = w, z = fight(o, ...o.l[B[0].l[i]], G, w.x), f =", "let s = f0; stat.show(W.map((w, i) => { const { o } = w, { G: G0, M } = B[0].gs[i], z = fight(o, ...o.l[B[0].l[i]], G0, w.x, M), G = z.G, f =")
r("G = z.G; s = Math.max(0, s + w.old.f - z.f);", "s = Math.max(0, s + w.old.f - z.f);")
r("G.map(n => T.items[T.eq[n].i]).join()].join(' ') }))", "G.map(n => T.items[T.eq[n].i]).join(), M.length ? 'without ' + M.map(n => T.items[T.eq[n].i]).join() : ''].join(' ') }))")
r("const q = this.clone(p), left = new Map(), put = new Map(); let G = []; for (let i = 0;", "const q = this.clone(p), left = new Map(), put = new Map(); for (let i = 0;")
r("w = fight(o, ...o.l[y], G, W[i].x); G = w.G; if (e && e.y === y)", "w = fight(o, ...o.l[y], z.gs[i].G, W[i].x, z.gs[i].M); if (e && e.y === y)")
r("const HERE = () => true ", "const NONE = []      // (nobody changes it)\nconst HERE = () => true ")
open(f, 'w', encoding='utf8').write(s); print('ok')
