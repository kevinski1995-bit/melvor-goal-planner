#!/usr/bin/env python3
"""p86j.py <js folder>: plans with Impending Darkness take minutes: the rounds of the event are worked out again at every step of time and after every change of the plan, and what was known of its monsters had been thrown out by the thousands of other
fights in between. They get a store of their own"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('core.js',[
("fights ||= {}; return R[k] ||= { one: new Store(n), ","fights ||= {}; return R[k] ||= { one: new Store(n), event: new Store(n), "),
("const Q = this.fights ||= this.shared(); let r = Q.one.get(k); if (r) return this.current(st, a, r, eq0)","const Q = this.fights ||= this.shared(), S = a.ofevent ? Q.event : Q.one; let r = S.get(k); if (r) return this.current(st, a, r, eq0)"),
("finally { this.rough = false } Q.one.set(k, r); return","finally { this.rough = false } S.set(k, r); return"),
("||= { ...b, by: undefined, dung: undefined, mon: m, key: `${b.key}/${m}:${s}`,","||= { ...b, by: undefined, dung: undefined, ofevent: true, mon: m, key: `${b.key}/${m}:${s}`,"),
])
print('p86j ok')
