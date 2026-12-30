# p67b.py <js folder> (after p67a): the same variant without gloves is found by its parts, also when something stands behind the gloves (+Thieving_Gloves+Thiefs_Moneysack_II): packpays and gloveless took such steps for ones that need them
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('planner.js',[
("  packpays(st, x, i) {\n    const a = this.tier(st, x.a), c = a.combos && a.combos[x.c || 0]; if (!c || !c.gl) return true; const n = c.name.replace(/\\+[A-Za-z]+_Gloves$/, ''), j = a.combos.findIndex(y => !y.gl && y.name === n); if (j < 0) return true",
 "  packpays(st, x, i) {\n    const a = this.tier(st, x.a), c = a.combos && a.combos[x.c || 0]; if (!c || !c.gl) return true; const j = this.ungloved(a, x.c || 0); if (j < 0) return true"),
("  /* does variant c of action a in a step for money (u) wear gloves","  /* variant c of action a without its gloves, -1: there is none */\n  ungloved(a, c) { const m = a.bare_ ||= new Map(); if (!m.has(c)) { const n = a.combos[c].name.split('+').filter(z => !/_Gloves$/.test(z)).join('+'); m.set(c, a.combos.findIndex(y => !y.gl && y.name === n)) } return m.get(c) }\n  /* does variant c of action a in a step for money (u) wear gloves"),
])
patch('search.js',[
("const z = a.combos[x.c], i = z.use.find(j => this.glove.has(j)), n = z.name.replace(/\\+[A-Za-z]+_Gloves$/, ''), c = a.combos.findIndex(y => !y.gl && y.name === n); return c >= 0","const z = a.combos[x.c], i = z.use.find(j => this.glove.has(j)), c = this.ungloved(a, x.c); return c >= 0"),
("const x = g[k]; M.set(x, { ...x, c, e: undefined }); from = Math.min(from, k); let packs","const x = g[k]; M.set(x, { ...x, c, e: c ? x.e : undefined }); from = Math.min(from, k); let packs"),
])
print('ok')
