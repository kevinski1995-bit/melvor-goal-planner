# p37n: fray = the passes for the fights in turn until none of them finds anything; in strive right after the first pass of forgo and at new best plans
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("todo: ['rival', 'style', 'zeal', 'ration', 'left', 'tools',","todo: ['left', 'tools',")
# a pass that ran out of time says so (this.vied)
i=s.index("\n  zeal(p, secs"); j=s.index("\n  }\n",i); z=s[i:j]; a="if (Date.now() > end) break; if (old.has(z.n)) continue;"; assert z.count(a)==1; z=z.replace(a,"if (Date.now() > end) { this.vied = false; break } if (old.has(z.n)) continue;"); s=s[:i]+z+s[j:]
rep("for (let n = 0; n < 200 && Date.now() < end; n++) {\n      const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur","for (let n = 0; n < 200 && (Date.now() < end || (this.vied = false)); n++) {\n      const g = p.genes, N = g.length, last = p.snap[N][1].xp, dur")
# the passes in turn
a="\n  foes(style) {"
rep(a,"""
  /* The passes for the fights in turn: another monster, another style, other prayers and potions, sharing out bones and potions. Each opens something for the others, so on until four of them in a row found nothing (S.still) or the time is over */
  fray(p, secs) {
    const S = this.offer(), end = Date.now() + 1000 * secs, W = [['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1]]
    for (S.still ??= 0; S.still < 4;) {
      const t = Date.now(), left = (end - t) / 1000; if (!(left > 0.2)) break; const [m, d] = W[S.vie = ((S.vie ?? -1) + 1) % 4], was = this.score(p); this.vied = true; const q = this[m](p, Math.min(d, left)), s = this.score(q)
      if (s < was * 0.9999) S.still = 0; else S.still += this.vied ? 1 : 0.5; if (s < was - 1e-6) p = q
    } return p
  }"""+a)
a=s[s.index("      if (S.jobs.has('zeal') && S.pray !== best"):]; a=a[:a.index("continue\n      }\n")+len("continue\n      }\n")]; assert "S.vie = ((S.vie || 0) + 1) % 3" in a, a[:300]
s=s.replace(a,"""      if (S.jobs.has('zeal') && S.rest === false && left > 0.3 && ((S.still ?? 0) < 4 ? (S.frays || 0) < Math.max(25, 0.3 * S.all) : S.pray !== best && fights() < S.all)) {      // the fights: until nothing is found any more, and again for new best plans
        if ((S.still ?? 0) >= 4) S.still = 0; const p = this.fray(best, Math.min((S.frays || 0) < 25 ? 6 : 2, left)), s = this.score(p); S.frays = (S.frays || 0) + (now() - t) / 1000; if (s < was - 1e-6) best = p; S.pray = best; note('zeal', was, this.score(best), t); if (log && s < was - 1) console.log('   fray', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); if (s < was - 1e-6) continue
      }
""")
open(f,'w').write(s); print('p37n ok')
