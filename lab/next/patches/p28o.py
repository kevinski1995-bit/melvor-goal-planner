import sys
f = sys.argv[1] + '/core.js'; t = open(f).read()
a = "{ it[C[1]] -= 1; it[C[2]] -= 1; it[C[0]] = 1; st.log.push(['item', C[0]]); ch = true }"
b = "{ it[C[1]] -= 1; it[C[2]] -= 1; it[C[0]] = 1; if (st.free) for (const j of [C[1], C[2]]) this.mine(st, j, Math.min(st.free[j], it[j])); st.log.push(['item', C[0]]); ch = true }"
assert t.count(a) == 1
open(f, 'w').write(t.replace(a, b))
