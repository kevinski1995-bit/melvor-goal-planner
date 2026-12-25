# js27c = js27b + a block that works for money sells only such a share of its time that what later blocks need of its goods stays (vends, tap): plain Swordfish cannot be cooked any more once every dish is perfect
import sys; D = sys.argv[1]; f = D + '/planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s; c = s.count(a); assert c == n, (c, a[:80]); s = s.replace(a, b)
rep("""const T = this.T, rest = new Float64Array(N), all = new Float64Array(N)
    for (let i = 0; i < this.nI; i++) {""", """const T = this.T, rest = new Float64Array(N), all = new Float64Array(N), part = new Float64Array(N).fill(1)      // part: the share of its time that it can work for money without taking goods from later blocks (a few pieces that are made again quickly do not count)
    for (let i = 0; i < this.nI; i++) {""")
rep("for (let k = N; k > 0; k--) { const a = S[k - 1][1].items[i], b = S[k][1].items[i]; if (b > a) all[k - 1] += (b - a) * this.sell[i]; if (low > 0) { low = Math.min(low, b); if (a < low) { rest[k - 1] += (low - a) * this.sell[i]; low = a } } }",
    "const u = this.unit(i); for (let k = N; k > 0; k--) { const a = S[k - 1][1].items[i], b = S[k][1].items[i]; if (b > a) { all[k - 1] += (b - a) * this.sell[i]; const n = Math.max(0, Math.min(low, b) - a); if ((b - a - n) * u > 30 + 0.01 * (S[k][0] - S[k - 1][0])) part[k - 1] = Math.min(part[k - 1], n / (b - a)) } if (low > 0) { low = Math.min(low, b); if (a < low) { rest[k - 1] += (low - a) * this.sell[i]; low = a } } }")
rep("} const l = [rest, all]; p.goods_ = { end: e, n: N, l }; return l", "} const l = [rest, all, part]; p.goods_ = { end: e, n: N, l }; return l")
rep("const [rest, all] = this.goods(B), at = B.at ||=", "const [rest, all, part] = this.goods(B), at = B.at ||=")
rep("if (j !== undefined && rest[j] > 0 && this.toils(g[k])) c.push([Math.min(rest[j], all[j]), k, j])", "if (j !== undefined && rest[j] > 0 && part[j] > 0.02 && this.toils(g[k])) c.push([Math.min(rest[j], all[j] * part[j]), k, j])")
open(f, 'w').write(s)
f = D + '/search.js'; s = open(f).read()
rep("L = [], len = k => S[k + 1][0] - S[k][0], [rest, all] = this.goods(p), sure = p.T * 2e-5 + 5", "L = [], len = k => S[k + 1][0] - S[k][0], [rest, all, part] = this.goods(p), sure = p.T * 2e-5 + 5, safe = rest.map((x, k) => Math.min(x, part[k] * all[k]))")
rep("const forSale = (h, k, most = Infinity) => h.splice(k, 1, ...this.forsale(h[k], len(k), Math.min(1, rest[k] / all[k], most / all[k])))",
    "const forSale = (h, k, most = rest[k]) => h.splice(k, 1, ...this.forsale(h[k], len(k), Math.min(1, most / all[k])))")
rep("for (let k = 0; k < N; k++) if (open(k) && len(k) > 10) { let q = rest[k], t = 0; const cut = [];", "for (let k = 0; k < N; k++) if (open(k) && len(k) > 10) for (const pay of safe[k] < 0.98 * rest[k] ? [rest[k], safe[k]] : [rest[k]]) { let q = pay, t = 0; const cut = [];")
rep("if (t > sure) L.push([t, 'h' + k + g[k].a + rest[k].toPrecision(3), h => {", "if (t > sure) L.push([t, 'h' + k + g[k].a + pay.toPrecision(3), h => {")
rep("else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k); return k }]) }", "else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k, pay); return k }]) }")
rep("for (let k = N - 1; k >= 0; k--) if (k !== j && open(k)) { pot += rest[k]; if (k < j) from.push(k) }", "for (let k = N - 1; k >= 0; k--) if (k !== j && open(k) && safe[k] > 0.02 * all[k]) { pot += safe[k]; if (k < j) from.push(k) }")
rep("for (const k of from) { if (owe <= 0) break; forSale(h, k, owe * 1.02); owe -= rest[k]; low = Math.min(low, k) } return low", "for (const k of from) { if (owe <= 0) break; forSale(h, k, Math.min(safe[k], owe * 1.02)); owe -= safe[k]; low = Math.min(low, k) } return low")
open(f, 'w').write(s)
