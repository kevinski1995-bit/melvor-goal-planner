# p43c.py <js dir>: `campaign` (p43a.py) in fray, strive and grind of a core without `armour` (js41a), to compare
import sys
D = sys.argv[1]; f = D + '/search.js'; s = open(f, encoding='utf8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("W = [['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1]]","W = [['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1]]")
r("for (S.still ??= 0; S.still < 4;)","for (S.still ??= 0; S.still < W.length;)")
r("S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % 4]","S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % W.length]")
r("((S.still ?? 0) < 4 ? (S.","((S.still ?? 0) < 5 ? (S.")
r("if ((S.still ?? 0) >= 4) S.still = 0;","if ((S.still ?? 0) >= 5) S.still = 0;")
r("rival: [8, (p, s) => this.rival(p, s)] } : {}","rival: [8, (p, s) => this.rival(p, s)], campaign: [10, (p, s) => this.campaign(p, s)] } : {}")
r("rival: [2, (p, s) => this.rival(p, s)] }","rival: [2, (p, s) => this.rival(p, s)], campaign: [3, (p, s) => this.campaign(p, s)] }")
r("[['zeal', 0.02], ['ration', 0.02], ['rival', 0.02]] : []","[['zeal', 0.02], ['ration', 0.02], ['rival', 0.02], ['campaign', 0.02]] : []")
r("...few ? [...this.stylish(best) ? ['style'] : [], 'rival', 'zeal', 'omit', 'forgo',","...few ? [...this.stylish(best) ? ['style'] : [], 'campaign', 'rival', 'zeal', 'omit', 'forgo',")
r("...few ? [] : ['rival', 'zeal'], 'ration',","...few ? [] : ['campaign', 'rival', 'zeal'], 'ration',")
open(f, 'w', encoding='utf8').write(s); print('ok')
