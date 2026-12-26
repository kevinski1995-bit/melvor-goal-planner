# p39f: searches side by side (mate 0, 1, 2) begin the round over the fights with another kind of change, so that they do not all find the same
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
a = "S.vie = ((S.vie ?? -1) + 1) % 4"; assert s.count(a) == 1
s = s.replace(a, "S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % 4"); open(f, 'w').write(s)
s = open('/tmp/m17/pmc53.py').read(); k = s.index("open(p,'w').write(s)")
s = s[:k] + '''# pmc54: the core knows which of the searches it is (p39f.py)
r("p.occ = m.state.occ || 0;", "p.occ = m.state.occ || 0; p.mate = m.mate || 0;")
''' + s[k:]
open('/tmp/m17/pmc54.py', 'w').write(s)
