# p57j: training waits for better goods (riper, ripen): Smithing with iron at hour 150 although adamant and mithril come nearly for nothing at hour 300. Place, product and material at once
import sys
D = sys.argv[1]
def sub(f, l):
    p = D + '/' + f; s = open(p, encoding='utf8').read()
    for a, b, *n in l:
        c = s.count(a); want = n[0] if n else 1
        if c != want: sys.exit(f'{f}: {c} times instead of {want}: {a[:90]}')
        s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
new = open(sys.path[0] + '/ripen.txt', encoding='utf8').read()
sub('search.js', [
  ("  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that.", new + "  /* A cape, or a tool with a level, helps only once its level is reached, and no other kind of work looks at it before that."),
  # a long plan: right after the look at every long step where it is
  ("...this.T.step ? ['clearing'] : [], 'assay', 'strip',", "...this.T.step ? ['clearing'] : [], 'assay', 'ripen', 'tarry', 'strip',"),
  ("assay: [8, (p, s) => this.assay(this.lengthy(p) ? this.serves(p) : p, s, S.assayed ||= new WeakMap())],", "assay: [8, (p, s) => this.assay(this.lengthy(p) ? this.serves(p) : p, s, S.assayed ||= new WeakMap())], ripen: [Math.min(60, Math.max(12, 2e-5 * best.T)), (p, s) => this.ripen(p, s, S.ripe ||= { at: new WeakMap(), n: new Map(), p: null, l: null })], tarry: [8, (p, s) => this.tarry(p, s)],"),
  # shorter plans
  ("remade: [1.5, (p, s) => this.remade(p, s)] }\n    if (!S.jobs.size)", "remade: [1.5, (p, s) => this.remade(p, s)], ripen: [2, (p, s) => this.ripen(p, s, S.ripe ||= { at: new WeakMap(), n: new Map(), p: null, l: null })], tarry: [1.5, (p, s) => this.tarry(p, s)] }\n    if (!S.jobs.size)"),
  ("...best.T > 7.2e4 ? [['quest', 0.015], ['vista', 0.015]] : []]) S.jobs.set(m, [g * 2, 2])", "...best.T > 1.8e4 && best.genes.length > 25 ? [['ripen', 0.02], ['tarry', 0.015]] : [], ...best.T > 7.2e4 ? [['quest', 0.015], ['vista', 0.015]] : []]) S.jobs.set(m, [g * 2, 2])"),
])
# tarry (training with material that is only there later anyway) was written with p56m and never called. What failed is not tried again before the plan has changed by a fiftieth
sub('search.js', [
  ("if (was && Math.abs(was.get(b.key + c) - p.T) < 60) continue", "if (was && p.T > 0.98 * was.get(b.key + c)) continue"),
])
