# p25f.py <js dir with p25e>: vend early and often enough: at the end of every brush and whenever the best plan has changed; goods of later training count as well (thanks brings them forward)
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('search.js',[
("let pot = 0; const from = []; for (let k = j - 1; k >= 0; k--) if (open(k)) { pot += rest[k]; from.push(k) }","let pot = 0; const from = []; for (let k = N - 1; k >= 0; k--) if (k !== j && open(k)) { pot += rest[k]; if (k < j) from.push(k) }",1),
("      return this.anneal(this.press(d > 0.5 * p.T ? this.relay(p, secs) : secs > 1 ? this.relay(p, secs * 0.2) : p, secs * 0.25), secs * 0.25, 0.03)","      return this.vend(this.anneal(this.press(d > 0.5 * p.T ? this.relay(p, secs) : secs > 1 ? this.relay(p, secs * 0.2) : p, secs * 0.25), secs * 0.25, 0.03), secs * 0.2)",1),
("      if (this.T.step && S.swept !== best && left > 0.2) {      // small steps","      if (S.sold !== best && left > 0.2 && (S.count.vend || [0, 0])[1] < 0.2 * S.all) {      // what is made anyway pays for something\n        S.sold = best; const p = this.vend(best, Math.min(1.5, left)), s = this.score(p); if (s < was - 1e-6) best = S.sold = p; note('vend', was, this.score(best), t); if (log && s < was - 1) console.log('   vend', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue\n      }\n      if (this.T.step && S.swept !== best && left > 0.2) {      // small steps",1),
])
