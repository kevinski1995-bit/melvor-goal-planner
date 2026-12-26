# p43f.py <js dir>: `campaign` faster: prices of a few moments only, every fight looks only at the pieces that matter for it, the first list is always tried; after p43e.py
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
r("const was = this.priced(); this.quote(st, 20, 0.35); o.cf = this.cf;", "o.aid = new Map(); const was = this.priced(); this.quote(st, Infinity, 0.5); o.cf = this.cf;")
r("bn = -(r.pp || 0); const drop = [], meals = [], gets = [];", "bn = -(r.pp || 0); const drop = [], meals = [], gets = [], on = new Set((r.worn || []).map(i => gear.get(i)));")
r("p: r.pp || 0, drop, gets } }", "p: r.pp || 0, drop, gets, on } }")
r("helps = e => { let h = good.get(e); if (h === undefined) { h = F.some(o => { const a = look(o, ...o.own, []), b = a && !o.has.has(e) && look(o, ...o.own, [e]); return b && (1 + Math.max(0, b.f) * o.cf) / b.q < 0.995 * (1 + Math.max(0, a.f) * o.cf) / a.q }); good.set(e, h) } return h }",
  "aids = (o, e) => { let h = o.aid.get(e); if (h === undefined) { const a = look(o, ...o.own, NONE), b = a && !o.has.has(e) && look(o, ...o.own, [e]); h = !!b && (1 + Math.max(0, b.f) * o.cf) / b.q < 0.995 * (1 + Math.max(0, a.f) * o.cf) / a.q; o.aid.set(e, h) } return h }, helps = e => { let h = good.get(e); if (h === undefined) { h = long.some(o => aids(o, e)); good.set(e, h) } return h }")
r("      // a piece counts when one of the fights is clearly better with it\n", "      // a piece counts when one of the fights is clearly better with it (the longest first), and only in those\n      const long = F.slice().sort((a, b) => b.t - a.t).slice(0, 8)\n")
r("let z = look(o, y, c, G, M), u = 0,", "const w0 = M.length ? look(o, y, c, NONE) : null, m = w0 ? M.filter(e => w0.on.has(e)) : M, mine = G => { const l = G.filter(e => aids(o, e) || m.includes(e)); return l.length ? l : NONE }; let z = look(o, y, c, mine(G), m), u = 0,")
r("const w = look(o, y, c, H, M); if (w) z = w }", "const w = look(o, y, c, mine(H), m); if (w) z = w }")
r("if (tries >= 5) break; if (Date.now() > end) { this.vied = false; break }", "if (tries >= 5) break; if (tries && Date.now() > end) { this.vied = false; break }")
r("const stop = Date.now() + 0.6 * (end - Date.now()), coin =", "const stop = Date.now() + 0.8 * (end - Date.now()), coin =") if s.count("const stop = Date.now() + 0.6 * (end - Date.now()), coin =") else r("F = [], stop = Date.now() + 0.6 * (end - Date.now()), coin =", "F = [], stop = Date.now() + 0.8 * (end - Date.now()), coin =")
open(f, 'w', encoding='utf8').write(s); print('ok')
