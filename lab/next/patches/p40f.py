# p40f: the clean-up of tiny steps comes again when new ones have come (grind), and short goals fold them, too (strive)
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# strive
r("S.crumbs = this.litter(best); note('defer', was, this.score(best), t); if (log) console.log('   defer', n, '->', S.crumbs, (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue } S.crumbs = n\n      }\n",
  "S.crumbs = this.litter(best); note('defer', was, this.score(best), t); if (log) console.log('   defer', n, '->', S.crumbs, (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue } S.crumbs = n\n      }\n"
  "      if (this.T.step && S.dust !== best && S.dry > 1 && left > 0.3 && thrives('clearing', 0.02, 0.1)) {      // tiny steps for training or money go into the step of the same kind before them\n"
  "        S.dust = best; if (this.folded(best).cut.size) { const p = this.clearing(best, this.T.step, false), s = this.score(p); if (s < was - 1e-6) best = S.dust = p; note('clearing', was, this.score(best), t); if (log) console.log('   clearing', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue }\n"
  "      }\n")
r("  clearing(p, most = 0.5 * this.mess(p)) {","  clearing(p, most = 0.5 * this.mess(p), gather = true) {")
r("const w = this.specks(p); stat.steps = w.length; if (w.length > 3) p = sweep(","const w = gather ? this.specks(p) : []; stat.steps = w.length; if (w.length > 3) p = sweep(")
r("  /* The tiny steps of the first hours that another one can do as well:","  /* how many small steps there are in the first hours that clearing could take out */\n  grit(p) { return this.folded(p).cut.size + this.specks(p).length }\n  /* The tiny steps of the first hours that another one can do as well:")
# grind
r("if (n > (S.crumbs || 0)) m = 'defer'; else S.crumbs = n }      // new small steps for much later go to where they are used\n",
  "if (n > (S.crumbs || 0)) m = 'defer'; else S.crumbs = n }      // new small steps for much later go to where they are used\n"
  "      if (m !== 'afresh' && this.T.step && S.tiny !== undefined && S.dust !== best) { S.dust = best; if (this.grit(best) > S.tiny + 2) m = 'clearing' }      // and new tiny ones into others (outset brings the beginning of another plan)\n")
r("else if (m === 'clearing') { if (p !== best) { best = p; base = here(p); S.debt = 0; this.led = true } }",
  "else if (m === 'clearing') { if (p !== best) { best = p; base = here(p); S.debt = 0; this.led = true } S.tiny = this.grit(best); S.dust = best }")
open(p,'w').write(s); print('p40f ok')
