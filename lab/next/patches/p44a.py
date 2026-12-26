# p44a: fewer iterators in the places that run most often (same results)
import sys,re
d=sys.argv[1]; p=d+'/core.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const L = this.lent; let b = -1; for (const [i, h] of T.food) { const q = st.items[i]; if (q >= 0.5 && q * h >= b) { b = q * h; food = i } }",
  "const L = this.lent, S = st.items; let b = -1; for (let n = 0, l = T.food; n < l.length; n++) { const z = l[n], q = S[z[0]]; if (q >= 0.5 && q * z[1] >= b) { b = q * z[1]; food = z[0] } }")
r("for (const [i, h] of T.bonepts) { const m = L ? L[i] : 0, q = st.items[i] - m; if (q > (m ? 1e-4 : 1e-9) && q * h > b) { b = q * h; bone = i } }",
  "for (let n = 0, l = T.bonepts; n < l.length; n++) { const i = l[n][0], m = L ? L[i] : 0, q = S[i] - m; if (q > (m ? 1e-4 : 1e-9) && q * l[n][1] > b) { b = q * l[n][1]; bone = i } }")
r("  unpack(items) { for (const [i, q] of [...items])", "  unpack(items) { let any = false; for (const i of items.keys()) if (this.open.has(i)) { any = true; break } if (any) for (const [i, q] of [...items])")
r("const el = ml.filter(o => o.E), E0 = k => { let x = 0; for (const o of el) x += o['E.' + k] || 0; return x }", "const el = ml.filter(o => o.E), E0 = k => { if (!el.length) return 0; k = 'E.' + k; let x = 0; for (let n = 0; n < el.length; n++) x += el[n][k] || 0; return x }")
r("const M0 = k => { let x = 0; for (const o of ml) x += o[k] || 0; return x }", "const M0 = k => { const l = ml; let x = 0; for (let n = 0; n < l.length; n++) x += l[n][k] || 0; return x }")
open(p,'w',encoding='utf8').write(s)
