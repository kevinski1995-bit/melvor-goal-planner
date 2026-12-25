# p25z.py <js dir with p25y>: vends: money blocks that run for a time get shorter by what the goods bring; a new way to the money of such a block runs as long as it takes for the same money; gloves: plain part, part with gloves by time, a small plain rest until the end
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("{ let q = rest[k], t = 0; for (const [m, v, , c] of M) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * Math.max(0, c); q -= y } if (t > sure) L.push([t, 'h' + k + g[k].a + rest[k].toPrecision(3), h => { forSale(h, k); return k }]) }",
    "{ let q = rest[k], t = 0; const cut = []; for (const [m, v, d, c] of M) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * Math.max(0, c); q -= y; if (g[m].u[0] === 'sec') cut.push([g[m], y / v, d]) } if (t > sure) L.push([t, 'h' + k + g[k].a + rest[k].toPrecision(3), h => { for (const [x, f, d] of cut) { const n = h.indexOf(x); if (n < 0) continue; if (f > 0.995) h.splice(n, 1); else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k); return k }]) }      // (a block with an amount as its end gets shorter by itself, one that runs for a time does not)\n")
sub("h => { h[m] = this.do(z, x.u, x); return m }", "h => { h[m] = this.do(z, x.u[0] === 'sec' ? ['sec', 1, z[1] * v] : x.u, x); return m }")
sub("[this.bit(x, d * (1 - share)), ...packs, x.u[0] === 'sec' ? this.bit(on, d * share / w) : on]", "[this.bit(x, 0.99 * d * (1 - share)), ...packs, this.bit(on, 0.995 * d * share / w), ...(x.u[0] === 'sec' ? [] : [x])]")
open(D+'/search.js','w').write(s)
