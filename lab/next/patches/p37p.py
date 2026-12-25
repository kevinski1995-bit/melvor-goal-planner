# p37p: restyle tries the swaps first that pay: strength before attack before defence (what is hit harder with trains faster), the other way round last
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h) }) } }","if (h > 120) l.push({ k, a, b, j, y, h: Math.min(d, h), v: Math.min(d, h) * (a === 18 && b === 17 ? 4 : b === 18 && a !== 18 ? 0.25 : a === 17 && b === 16 ? 1 : 2) }) } }      // (hitting harder makes all fights after it shorter, defence only saves food)")
rep("if (!l.length) break; l.sort((x, y) => y.h - x.h); const z = l[0]","if (!l.length) break; l.sort((x, y) => y.v - x.v); const z = l[0]")
open(f,'w').write(s); print('p37p ok')
