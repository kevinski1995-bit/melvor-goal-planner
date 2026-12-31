# p83z: memory of the search. (1) every price list that is kept held on to everything estimate() had worked with, 4 of its 6 MB: the three small functions made there share its scope. (2) smaller stores for rates and fights: a third of the entries, and still nearly as many of them are found again. (3) what the moves remember as "tried already" is the list of steps and no longer the whole plan with all its states
import re, sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
p = rd('planner.js')
a = "this.finite = i => this.ci[i] < 1e15; this.finiteOpen = Object.assign(i => this.ci[i] < 1e15, { open: true }); this.finiteTrue = Object.assign(i => this.ci[i] < 1e15, { exact: true })"
assert p.count(a) == 1
p = p.replace(a, "this.openings()")
b = "  /* the prices of estimate(), to keep them; or back to those that were kept */\n"
assert p.count(b) == 1
p = p.replace(b, "  /* whether an item can be had at all. Not made inside estimate(): a function that is made there keeps everything alive that it worked with, 4 MB for every price list */\n  openings() { " + a + " }\n" + b)
wr('planner.js', p)
c = rd('core.js')
a = "new Store(+process.env.CX || 9000)"; assert c.count(a) == 1
c = c.replace(a, "new Store(+process.env.CX || 3000)")
a = "shared() { const n = +process.env.FC || 30000,"; assert c.count(a) == 1
c = c.replace(a, "shared() { const n = Math.min(4000, +process.env.FC || 4000),"); wr('core.js', c)
s = rd('search.js'); n = 0
for x in 'swept lean dust tabbed spent sown solo_ sold quaffed pray paid morsel mixed grip bider bars bare'.split():
    for q in ('best', 'p'):
        # S.x = p | best = S.x = p
        s, k = re.subn(r'(?<![\w.])best = S\.%s = %s(?![\w.(\[])' % (x, q), 'S.%s = (best = %s).genes' % (x, q), s); n += k
        s, k = re.subn(r'(?<![\w.])S\.%s = %s(?![\w.(\[])' % (x, q), 'S.%s = %s.genes' % (x, q), s); n += k
        s, k = re.subn(r'(?<![\w.])S\.%s !== %s(?![\w.(\[])' % (x, q), 'S.%s !== %s.genes' % (x, q), s); n += k
        s, k = re.subn(r'(?<![\w.])S\.%s === %s(?![\w.(\[])' % (x, q), 'S.%s === %s.genes' % (x, q), s); n += k
    print(x, re.findall(r'.{12}(?<![\w.])S\.%s\b.{0,26}' % x, s))
def one(x, y, m=1):
    global s
    assert s.count(x) == m, (x, s.count(x)); s = s.replace(x, y)
one("S.seen !== best", "S.seen !== best.genes"); one("S.seen = p;", "S.seen = p.genes;")
one("this.pr_?.p !== p)", "this.pr_?.p !== p.genes)", 4); one("this.pr_ = { p, gp, l, own,", "this.pr_ = { p: p.genes, gp, l, own,")
print('changed', n); wr('search.js', s)
