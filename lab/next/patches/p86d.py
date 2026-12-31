#!/usr/bin/env python3
"""p86d.py <js folder>: lineage also says which later step each step is there for, with what and how much (links_, only while tell_ is set): the mod shows it as the reason of a step."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[("this.hear_ = this.finals = this.series_ = ","this.hear_ = this.finals = this.series_ = this.tell_ = this.links_ = ")])
sub('search.js',[
("X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, first = Q[0][1].items, stock = new Map()","X = this.series_ ||= { asks: new Map(), firm: new WeakMap() }, first = Q[0][1].items, stock = new Map(), W = this.links_ = this.tell_ ? g.map(() => []) : null      // links: [step, kind as in need() (5: GP), what, how much]\n"),
("if (z[0] >= 0 && z[0] !== k && m > E) to[z[0]].add(k); z[1] -= m;","if (z[0] >= 0 && z[0] !== k && m > E) { to[z[0]].add(k); if (W) W[z[0]].push([k, 2, i, m]) } z[1] -= m;"),
("if (l && l.length && l[0][0] >= 0 && l[0][0] !== k) to[l[0][0]].add(k) }","if (l && l.length && l[0][0] >= 0 && l[0][0] !== k) { to[l[0][0]].add(k); if (W) W[l[0][0]].push([k, 2, i, 0.5]) } }"),
("if (a < x - E && b > a + E) to[k].add(q) } }","if (a < x - E && b > a + E) { to[k].add(q); if (W) W[k].push([q, t, i, x]) } } }"),
("if (Q[k + 1][1].own[i] > 0 && !(Q[k][1].own[i] > 0)) { to[k].add(q); break } }","if (Q[k + 1][1].own[i] > 0 && !(Q[k][1].own[i] > 0)) { to[k].add(q); if (W) W[k].push([q, 4, i, 1]); break } }"),
("if (buys(g[q])) { to[k].add(q); any = true }","if (buys(g[q])) { to[k].add(q); if (W) W[k].push([q, 5, 0, Q[q][1].gp - Q[q + 1][1].gp]); any = true }"),
])
print('p86d ok')
