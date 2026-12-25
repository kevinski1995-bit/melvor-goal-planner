s = open('/tmp/m17/quest_block.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
rep("what the training from block k on still takes for each of them: { X: experience, D: seconds } */", "what the training from block k on still takes for each of them: { X: experience, D: seconds }, low(k, i): so much of item i is there at block k and nobody needs it later */")
rep("D[n][k] += p.snap[k + 1][0] - p.snap[k][0] } } return { X, D }", "D[n][k] += p.snap[k + 1][0] - p.snap[k][0] } } const m = new Map(), low = (k, i) => { let l = m.get(i); if (!l) { m.set(i, l = new Float64Array(N + 1)); let v = Infinity; for (let j = N; j >= 0; j--) l[j] = v = Math.min(v, p.snap[j][1].items[i]) } return l[k] }; return { X, D, low }")
rep("const miss = x * m - st.items[j], u = this.unit(j);", "const miss = x * m - W.low(k, j), u = this.unit(j);")
rep("cost += Math.max(0, n - st.items[i]) * (this.mat[i] ? this.mat[i] * gpc : this.unit(i));", "cost += Math.max(0, n - W.low(k, i)) * (this.mat[i] ? this.mat[i] * gpc : this.unit(i));")
open('/tmp/m17/quest_block2.js', 'w').write(s)
