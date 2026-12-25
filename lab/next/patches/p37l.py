# p37l: what restyle and zeal tried in vain is tried again when the plan has become 1 % shorter
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("restyle(p, secs = 8, stat = this.restyle_ = { from: p.T, tried: 0, ok: 0 }, vain = this.styled_ ||= new WeakMap()) {\n","restyle(p, secs = 8, stat = this.restyle_ = { from: p.T, tried: 0, ok: 0 }) {\n    let w = this.styled_; if (!w || !(Math.abs(p.T / w.T - 1) < 0.01)) w = this.styled_ = { T: p.T, vain: new WeakMap() }; const vain = w.vain      // (another plan by now: everything once more)\n")
rep("const l = [], e = Math.round(40 * Math.log(p.T)); p.genes.forEach","const l = [], e = Math.round(100 * Math.log(p.T)); p.genes.forEach")
open(f,'w').write(s)
