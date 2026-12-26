# p54a: plans put together from several stored ones (merged, beyond) are over 300 blocks long and never saw three jobs of `strive`: what lies there to the end (leavings), tools and bonuses for the long steps (outfitting), the directed moves on the longest blocks (press). 10 skills to 99: 1136.5 -> 1096 h in 15 s
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  outfitting(p, secs = 2, most = 5) {\n    const end = Date.now() + 1000 * secs, vain = new Map(); for (let n = 0; n < 16 && Date.now() < end; n++) {\n      let j = -1, d = 0.03 * p.T;",
  "  outfitting(p, secs = 2, most = 5, least = 0.03) {\n    const end = Date.now() + 1000 * secs, vain = new Map(); for (let n = 0; n < 0.48 / least && Date.now() < end; n++) {\n      let j = -1, d = least * p.T;")
r("  press(p, secs) {\n","  press(p, secs, few = 3, least = 0.03, known = null) {\n")
r(".filter(z => z[1].k === 'do' && z[1].a !== 'AGI').sort((x, y) => y[0] - x[0]).slice(0, 3)\n      for (const [d, x] of top) if (d > 0.03 * p.T) for (const m of this.act(x.a).kind === 'combat' ? F : O) {",
  ".filter(z => z[1].k === 'do' && z[1].a !== 'AGI' && z[0] > least * p.T && !(known && known.has(z[1]))).sort((x, y) => y[0] - x[0]).slice(0, few); if (!top.length) break\n      for (const [d, x] of top) { for (const m of this.act(x.a).kind === 'combat' ? F : O) {")
r("if (this.score(r) < this.score(p) - 1e-6) p = r\n      } idle = this.score(p) < was * 0.99 ? 0 : idle + 1","if (this.score(r) < this.score(p) - 1e-6) p = r\n      } if (known && Date.now() < end) known.add(x) } idle = known || this.score(p) < was * 0.99 ? 0 : idle + 1")
r("{ cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())] } : {}","{ cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())], left: [3, (p, s) => this.leavings(p, s)], tools: [4, (p, s) => this.outfitting(p, s, 5, S.n % 2 ? 0.01 : 0.03)], press: [8, (p, s) => this.press(p, s, 1, 0.002, S.pressed ||= new Set())] } : {}")
r("first: [...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [], 'defer',","first: [...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [], ...this.merged || this.beyond ? ['left', 'tools', 'press', 'excess'] : [], 'defer',")
r("['style'] : [], 'excess', 'cutback', 'outset', 'armour', 'ration', 'rival', 'zeal', 'excess', 'quest', 'forgo', 'early'] : [],","['style'] : [], 'capes', 'cutback', 'left', 'tools', 'outset', 'armour', 'ration', 'rival', 'zeal', 'press', 'excess', 'quest', 'forgo', 'early'] : [],")
open(p,'w').write(s); print('ok')
