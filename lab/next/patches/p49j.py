# p49j: things that a recipe only gives with little mastery are made without the pool: with a full pool the flag p lifted the mastery out of the tier before the first one was made
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="? [{ ...y0, c: 0, u: ['mxp', a0.m, X + 1e-3], p: 1 }] : []), { ...y0, c: 0, u: ['have', i, S[h][1].items[i] + 1.01 * n + 5], p: 1 }); return h"; assert s.count(a)==1
s=s.replace(a,a.replace('p: 1','p: 0'))
a="{ ...x, c: 0, u: ['have', i, S[j][1].items[i] + 1.01 * n + 5], p: 1 }); return j"; assert s.count(a)==1
s=s.replace(a,a.replace('p: 1','p: 0'))
open(p,'w',encoding='utf8').write(s); print('ok')
