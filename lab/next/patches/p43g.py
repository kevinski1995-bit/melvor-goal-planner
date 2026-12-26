# p43g.py <js dir>: `campaign`: own parts tell states apart only where the fight drops something that later fights wear; more states; after p43f.py
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
r("const id = z.G.join() + '|' + z.M.join() + '|' + z.own + '|' + Math.round(", "const id = z.G.join() + '|' + z.M.join() + '|' + (o.mine.size && w.i < w.n - 1 ? z.own : '') + '|' + Math.round(")
r("if (B.length >= 200) break }", "if (B.length >= 400) break }")
open(f, 'w', encoding='utf8').write(s); print('ok')
