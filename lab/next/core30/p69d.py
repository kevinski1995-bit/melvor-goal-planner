#!/usr/bin/env python3
"""p69d.py <core folder>: Leather that lies in the bank (cows drop it) is used first when hides are bought by the way. Up to now the price of every Dragonhide had its Leather in it, so that plans with fights against cows paid for Leather that they had (all skills and masteries 99: 5'779 h instead of 5'632 h)"""
import sys
D=sys.argv[1]
def patch(f,l):
    p=D+'/'+f; s=open(p).read()
    for a,b in l:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
("this.byway = new Set(T.chained.filter(i => !(goal?.items || []).some(q => q[0] === i)))","this.byway = new Set(T.chained.filter(i => !(goal?.items || []).some(q => q[0] === i))); this.skins = new Map(); for (const z of T.shop) if (T.chained.includes(z[0]) && z[4].length === 1 && !(goal?.items || []).some(q => q[0] === z[4][0][0])) this.skins.set(z[0], [z[4][0][0], z[4][0][1] / z[2], z[4][0][1] / z[2] * new Map(T.mat).get(z[4][0][0])])"),
("a step that only buys them (older plans) does nothing any more, unless they are the goal","a step that only buys them (older plans) does nothing any more, unless they are the goal. skins: the Leather for one of them and its price, for what lies in the bank is used first"),
])
patch('planner.js',[
("let gpr = r.gp, empty = -1; const buyq = [], neg = r.neg;","let gpr = r.gp, empty = -1, skin = null; const buyq = [], neg = r.neg;"),
("if (this.mat[i] && h <= 1e-9) { gpr += q * this.mat[i]; buyq.push(neg[z]); continue }","if (this.mat[i] && h <= 1e-9) { gpr += q * this.mat[i]; buyq.push(neg[z]); const s = this.skins.get(i); if (s) { const w = st.items[s[0]] - this.lent[s[0]]; if (w > 1e-6) { skin = [s[0], -q * s[1]]; gpr -= q * s[2]; dt = Math.min(dt, w / skin[1] + 1e-9) } } continue }"),
("  use(st, i, x) { this.note(i);","  /* GP for n of a material that is bought where it is used. The Leather for hides comes out of the bank as far as it goes: noted in out */\n  skinned(st, i, n, out) { const s = this.skins.get(i); let gp = this.mat[i] * n; if (s && n > 0) { const w = Math.min(n, (st.items[s[0]] - this.lent[s[0]]) / s[1]); if (w > 1e-6) { gp -= w * s[2]; out.push([s[0], w * s[1]]) } } return gp }\n  use(st, i, x) { this.note(i);"),
("if (times <= 0) return; for (const [j, x] of cost) if (this.mat[j]) gp += this.mat[j] * Math.max(0, x * times - st.items[j]) / times;","if (times <= 0) return; const out = []; for (const [j, x] of cost) if (this.mat[j]) gp += this.skinned(st, j, Math.max(0, x * times - st.items[j]), out) / times;"),
("for (const [j, x] of all) this.use(st, j, x * times); st.items[i] += q * times;","for (const [j, x] of all) this.use(st, j, x * times); for (const [j, x] of out) this.use(st, j, x); st.items[i] += q * times;"),
("for (const z of b.reqs) need(z); let { gp, cost } = this.bill(st, h); for (const [i, q] of cost) if (st.items[i] < q - 1e-9) { if (this.mat[i]) gp += this.mat[i] * (q - st.items[i]);","for (const z of b.reqs) need(z); let { gp, cost } = this.bill(st, h); const out = []; for (const [i, q] of cost) if (st.items[i] < q - 1e-9) { if (this.mat[i]) gp += this.skinned(st, i, q - st.items[i], out);"),
("for (const [i, q] of cost) this.use(st, i, q); st.log.push(['buy', h])","for (const [i, q] of cost) this.use(st, i, q); for (const [i, q] of out) this.use(st, i, q); st.log.push(['buy', h])"),
("    this.usesOf.set(key, z); return z","    for (const i of z.slice()) { const s = this.skins.get(i); if (s && !z.includes(s[0])) z.push(s[0]) } this.usesOf.set(key, z); return z"),
("const shut = this.boxed !== null ? this.unopened(st, r) : null; st.gp += gpr * dt;","const shut = this.boxed !== null ? this.unopened(st, r) : null; st.gp += gpr * dt; if (skin !== null) this.use(st, skin[0], skin[1] * dt);"),
])
print('p69d',D)
