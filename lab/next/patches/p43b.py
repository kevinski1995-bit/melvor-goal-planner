# p43b.py <js dir>: where `campaign` (p43a.py) runs: first in fray, in the jobs of strive and grind
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("W = [['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]", "W = [['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]")
r("  /* The passes for the fights in turn: another monster,", "  /* The passes for the fights in turn: other monsters for all of them together, another monster for one,")
r("((S.still ?? 0) < 5 ? (S.", "((S.still ?? 0) < 6 ? (S.")
r("if ((S.still ?? 0) >= 5) S.still = 0;", "if ((S.still ?? 0) >= 6) S.still = 0;")
r("armour: [8, (p, s) => this.armour(p, s)] } : {}", "armour: [8, (p, s) => this.armour(p, s)], campaign: [10, (p, s) => this.campaign(p, s)] } : {}")
r("armour: [2.5, (p, s) => this.armour(p, s)] }", "armour: [2.5, (p, s) => this.armour(p, s)], campaign: [3, (p, s) => this.campaign(p, s)] }")
r("['rival', 0.02], ['armour', 0.02]] : []", "['rival', 0.02], ['armour', 0.02], ['campaign', 0.02]] : []")
r("...few ? [...this.stylish(best) ? ['style'] : [], 'rival', 'zeal', 'armour', 'omit', 'forgo',", "...few ? [...this.stylish(best) ? ['style'] : [], 'campaign', 'rival', 'zeal', 'armour', 'omit', 'forgo',")
r("...few ? [] : ['rival', 'zeal', 'armour'], 'ration',", "...few ? [] : ['campaign', 'rival', 'zeal', 'armour'], 'ration',")
open(f, 'w', encoding='utf8').write(s); print('ok')
