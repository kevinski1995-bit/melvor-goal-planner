# p40j: the next steps are what the player sees: in the search for shorter goals the first 3 hours, then the first 12, are gone through step by step (sift), as soon as the best plan has not changed for two rounds. (Two shrimps' worth of steps at the very
# start stayed there because tidy never came as far as the single steps: "it starts with shrimp again")
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="      if (S.open.length && left > 0.5 && S.count.forgo && (S.calm ? S.dry > 6"
b="""      if (this.T.step && S.combed !== best && S.dry > 1 && left > 1 && thrives('sift', 0.03, 0.1)) {      // the next hours, step by step: what is not needed (any more) goes. First those the player sees first
        S.hrs = S.hrs === 3 ? 12 : 3; const p = this.sift(best, Math.min(left, 2), S.hrs, this.T.step), s = this.score(p); if (s < was - 1e-6) best = p; if (!this.sifts && S.hrs === 12) S.combed = best; note('sift', was, this.score(best), t); if (log) console.log('   sift', S.hrs, (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2), this.sifted.tried, this.sifted.ok); continue
      }
"""
assert s.count(a)==1; s=s.replace(a,b+a); open(f,'w').write(s); print('ok')
