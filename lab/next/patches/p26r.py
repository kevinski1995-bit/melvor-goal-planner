# p26r.py <js dir with p26q>: grind: a first piece of work waits when there is not enough time left for it; the moves of vend stay with their plan
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
a="while (!m && S.first.length) { const x = S.first.shift();"; assert s.count(a)==1
s=s.replace(a,"while (!m && S.first.length) { if (S.first[0] !== 'outset' && J[S.first[0]] && left < 0.6 * J[S.first[0]][0] && secs > J[S.first[0]][0]) break; const x = S.first.shift();")
a=".sort((a, b) => b[0] - a[0]); let L = all(p)\n"; assert s.count(a)==1
s=s.replace(a,".sort((a, b) => b[0] - a[0]); let L = p.moves_ ||= all(p)\n")
a="p = b; stat.ok++; L = all(p) }"; assert s.count(a)==1
s=s.replace(a,"p = b; stat.ok++; L = p.moves_ = all(p) }")
open(D+'/search.js','w').write(s)
