# p33a.py <js dir>: a fight leaves part of the stock for later (gene field b = [[item, n], ..], outside at index 7, where cooking has its side dishes): bones that a recipe needs
import sys
d=sys.argv[1].rstrip('/')+'/'
def patch(f,l):
    s=open(d+f).read()
    for a,b in l:
        assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+f,'w').write(s)
patch('core.js',[
("let b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; food = i } } if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal",
 "const L = this.lent; let b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; food = i } } if (this.meal >= 0 && st.items[this.meal] >= 0.5) food = this.meal"),
("b = 0; for (const [i, h] of T.bonepts) { const q = st.items[i]; if (q > 1e-9 && q * h > b) { b = q * h; bone = i } } if (bone < 0) return 'bones' }",
 "b = 0; for (const [i, h] of T.bonepts) { const m = L ? L[i] : 0, q = st.items[i] - m; if (q > (m ? 1e-4 : 1e-9) && q * h > b) { b = q * h; bone = i } } if (bone < 0) return 'bones' }      // (lent: what this fight leaves for a recipe)"),
])
patch('planner.js',[
("this.lent = new Uint8Array(this.nI);","this.lent = new Float64Array(this.nI); this.less = null;"),
("    if (g.d >= 0 && this.ward !== g.d && this.act(g.a).hit) { this.ward = g.d;",
 "    if (g.b && this.less !== g.b) { this.less = g.b; for (const [i, n] of g.b) this.lent[i] = n; try { return this.play(st, t, g, k, limit, out) } finally { this.less = null; for (const [i] of g.b) this.lent[i] = 0 } }      // bones that this fight leaves for recipes: [[item, n], ..]\n    if (g.d >= 0 && this.ward !== g.d && this.act(g.a).hit) { this.ward = g.d;"),
])
patch('convert.js',[
("...(g[7] ? { sd: g[7].map(k => this.T.tiers[k][0]) } : {}) }","...(g[7] ? sides(g[7], k => this.T.tiers[k][0], ([i, n]) => [this.I.get(i), n]) : {}) }"),
("g.sd ? g.sd.map(n => T.acts[n].key) : 0]; while","g.sd || g.b ? [...(g.sd || []).map(n => T.acts[n].key), ...(g.b || []).map(([i, n]) => [T.items[i], n])] : 0]; while"),
("class Conv {","/* index 7 of a block: side dishes (keys) and what it leaves of the stock ([item, n]) */\nconst sides = (l, dish, rest) => { const sd = l.filter(x => !Array.isArray(x)).map(dish), b = l.filter(Array.isArray).map(rest); return { ...(sd.length && { sd }), ...(b.length && { b }) } }\nclass Conv {"),
])
patch('search.js',[("g.q, g.d, g.sd, g.w])","g.q, g.d, g.sd, g.w, g.b])")])
