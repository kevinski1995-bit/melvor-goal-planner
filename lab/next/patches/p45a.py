# p45a: a step for experience whose material costs GP works for money as well, and then needs no money before it
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('planner.js',[
("this.act(x.a).kind !== 'combat' && !(this.act(x.a).inp || []).length && !(x.b && x.b.length) }","this.act(x.a).kind !== 'combat' && (this.act(x.a).inp || []).every(y => this.mat[y[0]] > 0) && !(x.b && x.b.length) }      // (material that is bought for GP as it goes, like bowstrings, is no stock)"),
])
patch('search.js',[
("    const forSale = (h, k, most = Infinity) =>","""    const F = S.map(z => this.funds(z[1])), before = (k, q) => {      // blocks for money before block k that earn q GP less without leaving a purchase in between short: [seconds saved, GP, blocks]
      const l = [], F1 = F.slice(0, k + 1); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && z[3] > 0).sort((a, b) => b[3] / b[1] - a[3] / a[1])) { let y = Math.min(q - sum, v); for (let j = m + 1; j <= k; j++) y = Math.min(y, F1[j]); if (!(y > 0.02 * v)) continue; for (let j = m + 1; j <= k; j++) F1[j] -= y; sum += y; t += y / v * c; l.push([g[m], y, v, d]); if (l.length > 3) break } return [t, sum, l]
    }
    const forSale = (h, k, most = Infinity) =>"""),
("if (open(k) && len(k) > 10) { let q = rest[k], t = 0; const cut = []; for (const [m, v, d, c] of paid)","if (open(k) && len(k) > 10) { let q = rest[k], t = 0; const cut = [], use = Math.min(q, F[k] - F[k + 1]), pre = use > 2000 ? before(k, use - Math.min(0.02 * use, 3000)) : [0, 0, []]; t = pre[0]; q -= pre[1]; for (const [m, v, d, c] of paid)"),
("else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k); return k }]) }      // (a block with an amount as its end gets shorter by itself, one that runs for a time does not)",
 "else h[n] = this.bit(x, d * (1 - f)) } forSale(h, k); if (!pre[2].length) return k; const at = new Map(pre[2].map(z => [z[0], z])); let a = k, less = 0; const o = []; for (let n = 0; n < h.length; n++) { const x = h[n], z = n < k && at.get(x); if (z) { a = Math.min(a, n); less += z[1]; if (z[1] > 0.98 * z[2]) continue; o.push(x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : this.bit(x, z[3] * (1 - z[1] / z[2]))) } else o.push(n < k && less > 0 && x.k === 'do' && x.u[0] === 'gp' ? { ...x, u: ['gp', x.u[1], Math.max(1, x.u[2] - less)] } : x) } h.length = 0; for (const x of o) h.push(x); return a }]) }      // (a block with an amount as its end gets shorter by itself, one that runs for a time does not. pre: it pays for its own material, no block before it has to)"),
])
