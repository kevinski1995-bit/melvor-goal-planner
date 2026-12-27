#!/usr/bin/env python3
"""p57c.py <js dir>: less memory. The tables hold the same small lists a hundred times over (intern: 83 MB -> 12 MB of them), and of the rates of actions only what was asked for lately is kept (two halves instead of all or nothing)"""
import sys
f=sys.argv[1]+'/core.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("this.ctxs = new Map(); this.fights = null;","this.ctxs = new Store(+process.env.CX || 9000); this.fights = null;")
r("if (!z) { if (this.ctxs.size > 25000) this.ctxs.clear(); z = { a, ci,","if (!z) { z = { a, ci,"); r("gear, own: st.own, tab: new Map() }; this.ctxs.set(k, z)","gear, tab: new Map() }; this.ctxs.set(k, z)")
r("module.exports = { link, SUMXP, MODEL, modelOf, Core, Short, NUM, BIG, dbls, twin }","""/* What boosts and gear do for an action stands in the tables as small lists, nearly all of them many times over (868'000 lists, 8'500 different ones). One of each is enough: T takes 12 MB instead of 83, and a browser lets the heap of a thread grow to about four times what is in use.
   Lists only (never changed in place), not the records, which some things are kept by */
function intern(T, seal = false) {
  const M = new Map(), ids = new Map(); let n = 0; const id = x => { let i = ids.get(x); if (!i) ids.set(x, i = ++n); return i }, key = x => x === null || typeof x !== 'object' ? typeof x === 'string' ? '"' + x : String(x) : '#' + id(x)
  const one = x => { if (x === null || typeof x !== 'object') return x; if (!Array.isArray(x)) { for (const p of Object.keys(x)) x[p] = one(x[p]); return x } let k = ''; for (let i = 0; i < x.length; i++) k += key(x[i] = one(x[i])) + ','; const o = M.get(k); if (o) return o; if (seal) Object.freeze(x); M.set(k, x); return x }
  for (const a of T.acts) for (const p of Object.keys(a)) a[p] = one(a[p]); return T
}
module.exports = { link, SUMXP, MODEL, modelOf, Core, Short, NUM, BIG, dbls, twin, intern }""")
r("if (Array.isArray(o)) { if (o.length) { const z = o[0]; o[0] = null; o[0] = z }","if (Array.isArray(o)) { if (Object.isFrozen(o)) { /* a test that nothing writes to them */ } else if (o.length) { const z = o[0]; o[0] = null; o[0] = z }")
open(f,'w').write(s); print('ok')
