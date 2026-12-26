# p40k: what was made for a step for money (h: 1) that does something else by now goes, too: five shrimps for a theft, but the money comes from a shark since then. These were the very first steps of a plan ("it starts with shrimp again")
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="    } return { cut, set, odd }\n  }"
b="""    }
    for (let k = G.length - 1; k >= 0; k--) {      // made for a step for money that no longer uses it (it got another action): the first one after it is the one it was made for
      const x = G[k]; if (!S[k + 1] || S[k][0] >= 3600 * hours || !mine(x) || x.h !== 1 || x.u[0] !== 'have' || cut.has(k) || !(S[k + 1][0] - S[k][0] < 5 * small)) continue; const i = x.u[1]; if (this.isgear(i) || this.gItem[i]) continue; let used = false
      for (let m = k + 1; m < G.length && S[m + 1]; m++) { const y = G[m]; if (!this.apart(y) || cut.has(m)) continue; if (S[m + 1][1].items[i] < S[m][1].items[i] - 1e-6) { used = true; break } if (y.k === 'do' && this.earns(y.u)) break } if (!used) cut.add(k)
    } return { cut, set, odd }
  }"""
assert s.count(a)==1, s.count(a); s=s.replace(a,b)
a="small steps for money that eat or use something up and have none before them */"
assert s.count(a)==1; s=s.replace(a,"small steps for money that eat or use something up and have none before them. What was made for a step for money that has another action by now falls away, too */")
open(f,'w').write(s); print('ok')
