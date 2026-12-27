#!/usr/bin/env python3
"""p59c.py <js folder>: the move `schooling` (train first, then the better source of an item) takes part in the search: strive, fray, grind"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("campaign: [3, (p, s) => this.campaign(p, s)], menus: [2, (p, s) => this.menus(p, s)],","campaign: [3, (p, s) => this.campaign(p, s)], schooling: [2.5, (p, s) => this.schooling(p, s)], menus: [2, (p, s) => this.menus(p, s)],")
r("['anneal', 0.02], ['heat', 0.015], ['press', 0.03],","['schooling', 0.02], ['anneal', 0.02], ['heat', 0.015], ['press', 0.03],")
r("['ration', 1], ['armour', 3]]","['ration', 1], ['armour', 3], ['schooling', 3]]")
r("'defer', ...this.T.step ? ['clearing'] : [], 'assay', 'ripen',","'defer', ...this.T.step ? ['clearing'] : [], 'assay', ...few ? ['schooling'] : [], 'ripen',")
r("quest: [this.T.step ? 12 :","...few ? { schooling: [6, (p, s) => this.schooling(p, s)] } : {}, quest: [this.T.step ? 12 :")
open(p,'w').write(s); print('p59c ok')
