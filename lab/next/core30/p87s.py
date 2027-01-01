#!/usr/bin/env python3
"""p87s.py <js/>: what a monster is immune to counts for the choice of the weapon: the Glacia Godsword looked best against the Mysterious Figure because of its stuns, which that boss ignores: 295 instead of 112 s per fight. `flair` and the effects of single hits leave out what the monster is immune to (7 kinds of immunity in the game)."""
import sys
J=sys.argv[1]
def rep(f,a,b,n=1):
    s=open(J+'/'+f).read(); assert s.count(a)==n,(f,s.count(a),a[:90]); open(J+'/'+f,'w').write(s.replace(a,b))
rep('arms.js',"k = ((w * 4096 + r) * 16 + m) * 4 + (K.at === 'melee' ? 0 : K.at === 'ranged' ? 1 : 2); let z = C.get(k); if (z === undefined) C.set(k, z = this.flair_(w, r, K.at, m * 600)); if (!z) return 1",
"k = (((w * 4096 + r) * 16 + m) * 16 + K.imm) * 4 + (K.at === 'melee' ? 0 : K.at === 'ranged' ? 1 : 2); let z = C.get(k); if (z === undefined) C.set(k, z = this.flair_(w, r, K.at, m * 600, K.m.imm)); if (!z) return 1")
rep('arms.js',"  flair_(w, r, at, miv) {","  flair_(w, r, at, miv, imm = null) {")
rep('arms.js',"ws = this.specials([W, r ? of(r) : null].filter(Boolean), at); if (!ws) return null;","w0 = this.specials([W, r ? of(r) : null].filter(Boolean), at); if (!w0) return null; const ws = imm ? w0.map(x => ({ ...x, fx: x.fx.filter(y => !imm.includes(y[0])) })) : w0;")
rep('arms.js',"const z = this.flair_(ring ? 0 : e.i + 1, ring ? e.i + 1 : 0, at, 3000); SPAN.set(k, s = z && [Math.min(...z.f), Math.max(...z.f), Math.min(...z.n), Math.max(...z.n), z.life]);",
"const z = this.flair_(ring ? 0 : e.i + 1, ring ? e.i + 1 : 0, at, 3000), y = z && this.flair_(ring ? 0 : e.i + 1, ring ? e.i + 1 : 0, at, 3000, EVERY), f = z && [...z.f, ...y.f], n = z && [...z.n, ...y.n]; SPAN.set(k, s = z && [Math.min(...f), Math.max(...f), Math.min(...n), Math.max(...n), Math.min(z.life, y.life)]);      // (with and without the effects, for the monsters that are immune)\n     ")
rep('arms.js',"for (const [st, w, x] of e.hit || []) if (st.includes(at)) f[SX] +=","for (const [st, w, x] of e.hit || []) if (st.includes(at) && !(K.imm && K.m.imm.includes(x[0]))) f[SX] +=")
rep('arms.js',"lam: LAM[lam],","lam: LAM[lam], imm: m.imm && m.imm.length ? this.immune(m.imm.join()) : 0,")
rep('arms.js',"  flair(w, r, K, hc, lo, mh, iv, top) {","  immune(k) { const l = this.imms ||= ['']; let n = l.indexOf(k); if (n < 0) n = l.push(k) - 1; return n },\n  flair(w, r, K, hc, lo, mh, iv, top) {")
rep('arms.js',"${K.fixed ? 1 : 0}|${sp ? sp.id : ''}|${K.gain.has(this.SLAY) ? 1 : 0}","${K.fixed ? 1 : 0}${K.imm ? 'i' + K.imm : ''}|${sp ? sp.id : ''}|${K.gain.has(this.SLAY) ? 1 : 0}")
s=open(J+'/arms.js').read(); i=s.index('\nconst '); s=s[:i]+"\nconst EVERY = { includes: () => true }      // immune to everything"+s[i:]; open(J+'/arms.js','w').write(s)
print('p87s ok')
