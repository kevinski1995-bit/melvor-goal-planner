#!/usr/bin/env python3
"""p89g.py <js folder>: test: the rough list of monsters (rival, campaign) is made with the prayers and the clothes of the step for every skill, not without any"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
sub("chant = sk === this.PRAY ? c : 0, nk","chant = c, pious = sk === this.PRAY, nk")
sub("for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m","for (const y of pious ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m")
sub("if (++seen > (chant ? 24 : 12)) break; let best = null\n            for (const n of chant ? [c] : c ? [c, 0] : [0])","if (++seen > (pious ? 24 : 12)) break; let best = null\n            for (const n of pious ? [c] : c ? [c, 0] : [0])")
sub("chant = o.sk === this.PRAY ? o.own[1] : 0, nk","chant = o.own[1], pious = o.sk === this.PRAY, nk")
sub("for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2)","for (const y of pious ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2)")
sub("if (y !== o.x.a) seen++; for (const c of chant ? [chant] : o.x.c ? [o.x.c, 0] : [0])","if (y !== o.x.a) seen++; for (const c of pious ? [chant] : o.x.c ? [o.x.c, 0] : [0])")
open(p,'w').write(s); print('p89g ok')
