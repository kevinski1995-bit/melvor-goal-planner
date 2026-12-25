# p35g: restyle as a job of strive and grind for goals with two or more of Attack, Strength, Defence; skill numbers from the tables
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("const end = Date.now() + secs * 1000, M = { 16: 'Stab', 17: 'Slash', 18: 'Block' }, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const i = x.a.lastIndexOf(':'), s = x.a.slice(i + 1); return s === M[16] ? 16 : s === M[17] ? 17 : s === M[18] ? 18 : -1 },",
    "const end = Date.now() + secs * 1000, M = this.stances(), K = Object.keys(M).map(Number), of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const s = x.a.slice(x.a.lastIndexOf(':') + 1), b = K.find(b => M[b] === s); return b === undefined ? -1 : b },")
rep("for (const b of [16, 17, 18]) {", "for (const b of K) {")
a = "  restyle(p, secs = 8,"
rep(a, """  /* skill -> attack style that trains it */
  stances() { return this.stances_ ||= Object.fromEntries([['Attack', 'Stab'], ['Strength', 'Slash'], ['Defence', 'Block']].map(([s, a]) => [this.T.skills.indexOf('melvorD:' + s), a])) }
  /* is it worth looking at the order? Goals with two or more of these skills */
  stylish() { const M = this.stances(), l = this.goal.xp; return l.filter(z => M[z[0]]).length > 1 }
""" + a)
# strive
rep("todo: ['forgo', 'cut', 'tidy', 'press', 'hoist', 'relay', 'omit', 'sooner']", "todo: [...this.stylish() ? ['style'] : [], 'forgo', 'cut', 'tidy', 'press', 'hoist', 'relay', 'omit', 'sooner']")
rep("vend: [1.2, (p, s) => this.vend(p, s)] }\n    if (!S.jobs.size) for (const [m, g] of [", "vend: [1.2, (p, s) => this.vend(p, s)], style: [3, (p, s) => this.restyle(p, s)] }\n    if (!S.jobs.size) for (const [m, g] of [...this.stylish() ? [['style', 0.03]] : [], ")
# grind
rep("...few ? ['omit', 'forgo', ...more.strive ? ['strive'] : []] : [],", "...few ? [...this.stylish() ? ['style'] : [], 'omit', 'forgo', ...more.strive ? ['strive'] : []] : [],")
rep("...this.mg.length ? ['byhand'] : [], 'ration',", "...this.mg.length ? ['byhand'] : [], ...!few && this.stylish() ? ['style'] : [], 'ration',")
rep("...this.mg.length ? { byhand: [12, (p, s) => this.byhand(p, s)] } : {},", "...this.mg.length ? { byhand: [12, (p, s) => this.byhand(p, s)] } : {}, ...this.stylish() ? { style: [8, (p, s) => this.restyle(p, s)] } : {},")
open(f'{d}/search.js', 'w').write(s); print('ok')
