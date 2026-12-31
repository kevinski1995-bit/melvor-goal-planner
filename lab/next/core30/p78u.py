#!/usr/bin/env python3
"""p78t: while a long plan still trains Summoning on purpose for more than a tenth of its time, tablets for its long steps come before all other jobs of strive.
kko's 28 goals: that job takes the plan from 510 to 400 h, and it came last in the list, after 15 to 20 s of small gains; every third run of 100 s ended at 450 to 550 h"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read(); n=0
def r(a,b,c=1):
    global s,n; assert s.count(a)==c,(s.count(a),a[:80]); s=s.replace(a,b); n+=1
A="      const drill = S.tabbed !== best && S.count.forgo && left > 0.3 && this.SUM >= 0 ? this.drilled(best) : -1, few = drill <= 0.1 && this.lengthy(best)"
i=s.index(A); j=s.index("      if (this.T.step && S.swept !== best && left > 0.2) {",i); block=s[i:j]; s=s[:i]+"      if (clothe(false, left)) continue\n"+s[j:]
assert block.count('continue }')==1 and block.count('now()')>1
b=block.replace("few = drill <= 0.1 && this.lengthy(best)","few = drill <= 0.1 && this.lengthy(best); if (first && !(drill > 0.1)) return false; const",1).replace("few = drill <= 0.1 && this.lengthy(best); if (first && !(drill > 0.1)) return false; const, ","few = drill <= 0.1 && this.lengthy(best); if (first && !(drill > 0.1)) return false; const ",1)
assert "return false; const wish" in b, b[:400]
b=b.replace("thrives('tabs', full ? 0.08 : much ? 0.12 : 0.04, much ? 0.4 : 0.2)","thrives('tabs', first ? 0.45 : full ? 0.08 : much ? 0.12 : 0.04, first ? 0.7 : much ? 0.4 : 0.2)",1).replace('continue }','return true }',1)
assert "first ? 0.45" in b
b="    const clothe = (first, left) => {      // first: before everything else, as long as more than a tenth of a long plan trains Summoning on purpose\n      const t = now(), was = this.score(best); "+b.strip()+"\n      return false\n    }\n"
k=s.index("    S.all = (S.all || 0) + secs; for (let left = secs; left > 0.05; left = (end - now()) / 1000) {"); s=s[:k]+b+s[k:]
r("      if (S.sold !== best && left > 0.2 && (!S.calm && (S.count.vend","      if (this.lengthy(best) && S.count.forgo && left > 3 && clothe(true, left)) continue\n      if (S.sold !== best && left > 0.2 && (!S.calm && (S.count.vend")
open(f,'w').write(s); print('p78t',f,n)
