# p48b: a plan that was made for more than is asked for now (the plan for ALL skills when only some of them are wanted): what only pays for the others goes first (forgo: a purchase or a bonus with all that is made for it; omit: long steps). 12 skills to 99, begun with the plan for all 22: 1'460 -> 1'416 h within 18 s of computing time instead of 1'460 after 60 s
import sys
p=sys.argv[1]+'/search.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("first: ['defer', ...this.T.step ? ['clearing'] : [],", "first: [...this.beyond ? ['excess', 'forgo', 'omit', 'forgo', 'omit'] : [], 'defer', ...this.T.step ? ['clearing'] : [],")
open(p,'w',encoding='utf8').write(s); print('ok')
