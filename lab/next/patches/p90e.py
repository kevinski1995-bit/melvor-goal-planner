import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# tonics: Agility has a potion too (Performance Enhancing Potion: 4 to 12 % quicker), and its steps are among the longest ones
r("if (x.k !== 'do' || x.a === 'AGI' || x.u[0] === 'marks' || !(dur(k) > 120)) continue; const s = W[k][1], a = this.tier(s, x.a); if (", "if (x.k !== 'do' || x.u[0] === 'marks' || !(dur(k) > 120)) continue; const s = W[k][1], a = x.a === 'AGI' ? this.course : this.tier(s, x.a); if (x.a === 'AGI' && !this.lap(s)) continue; if (")
r("o = { id: a.combos.map(y => JSON.stringify([y.tabs, y.gl, y.cons])), by: new Map() }", "o = { id: a.combos.map(y => JSON.stringify([y.tabs, y.gl || 0, y.cons])), by: new Map() }")      # (the course has no gloves at all in its plain variant)
open(p,'w').write(s); print('ok')
