# p39g: after a comparison of several beginnings (derby) the losers rarely win any more: lines of their own get half the time
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
a = "const X = this.mix || MIX"; assert s.count(a) == 1
s = s.replace(a, "const X = this.mix || (S.calm ? [0.04, 0.3, 0.02, 1] : MIX)"); open(f, 'w').write(s)
