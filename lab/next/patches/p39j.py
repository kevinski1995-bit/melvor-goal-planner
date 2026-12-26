# p39j: `vend` (work that pays on the side, gloves for long steps) gets 4 s in any case before its share depends on what it found: smith80 lost its gloves to the limit (46.6 -> 51.7 h after 25 s)
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
a = "if (S.sold !== best && left > 0.2 && thrives('vend', 0.06, 0.2))"; assert s.count(a) == 1
s = s.replace(a, "if (S.sold !== best && left > 0.2 && (!S.calm && (S.count.vend ? S.count.vend[1] : 0) < 4 || thrives('vend', 0.06, 0.2)))"); open(f, 'w').write(s)
