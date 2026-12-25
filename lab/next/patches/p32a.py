# p32a.py <js folder>: moves of vend: names without the place in the plan (after a gain the same moves were tried again under another name), and every other time one drawn by its hoped seconds instead of the first one (every run began with the same few that fail, and in long plans it never got to the others)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("L.push([t, 'h' + k + g[k].a + rest[k].toPrecision(3), h =>","L.push([t, 'h' + g[k].a + rest[k].toPrecision(3), h =>")
r("L.push([t, 'm' + m + key + v.toPrecision(3), h =>","L.push([t, 'm' + x.a + '>' + key + v.toPrecision(3), h =>")
r("L.push([t, 'g' + j + '|' + n + '|' + b + '|' + d.toFixed(0), h =>","L.push([t, 'g' + x.a + '|' + n + '|' + b + '|' + (d / 60).toFixed(0), h =>")
r("L.push([t, 'p' + k + '|' + m + '|' + c.toPrecision(3), h =>","L.push([t, 'p' + x.i + '|' + m + '|' + c.toPrecision(3), h =>")
r("'l' + k + '|' + z + '|' + c.toPrecision(3), h =>","'l' + (x.k === 'buy' ? 'g' + x.g : x.i) + '|' + (g[z].a || g[z].k) + Math.round(S[z][0] / 36000) + '|' + c.toPrecision(3), h =>")
r("L.push([gain, 'd' + k + x.a + y.toFixed(0), h =>","L.push([gain, 'd' + x.a + y.toFixed(0), h =>")
r("while (L.length && Date.now() < end) { const z = L.shift(); if (vain.has(z[1])) continue; vain.add(z[1]);","const pick = () => { if (L.length < 3 || this.rng.next() < 0.5) return 0; let r = this.rng.next() * L.reduce((s, z) => s + z[0], 0), n = 0; while (n < L.length - 1 && (r -= L[n][0]) > 0) n++; return n }\n    while (L.length && Date.now() < end) { const z = L.splice(pick(), 1)[0]; if (vain.has(z[1])) continue; vain.add(z[1]);")
r("/* tries them for up to secs seconds, the most promising first */","/* tries them for up to secs seconds, half of the time the most promising one, else one drawn by the seconds it promises: a try takes seconds in a long plan, and the first ones of the list may all fail */")
open(f,'w').write(s)
