# p37e: strive: the long fights of every new best plan are looked at once more (zeal), at most a tenth of the time
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
a="      if (this.T.step && S.swept !== best && left > 0.2) {      // small steps that gather something for much later go to where it is used (defer)\n"
assert s.count(a)==1
s=s.replace(a,"      if (S.jobs.has('zeal') && S.pray !== best && left > 0.3 && !S.todo.includes('zeal') && (S.count.zeal || [0, 0])[1] < 0.1 * S.all) {      // the long fights of a new best plan\n        S.pray = best; const p = this.zeal(best, Math.min(1, left)), s = this.score(p); if (s < was - 1e-6) best = S.pray = p; note('zeal', was, this.score(best), t); if (log && s < was - 1) console.log('   zeal', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (s < was - 1e-6) continue\n      }\n"+a)
open(f,'w').write(s)
