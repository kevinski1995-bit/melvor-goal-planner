# p29r.py <js folder>: recast: the experience that another ACTION brings was read as if it were that of the block's own skill (fishing instead of woodcutting cost nothing)
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="  /* [[item, pieces], ..]: what l seconds of a with r bring on the side and f times as many with r2 do not; -1 - skill: experience */\n  forgone(a, r, r2, l, f) {"; assert s.count(a)==1
s=s.replace(a,"  /* [[item, pieces], ..]: what l seconds of a with r bring on the side and f times as many of b with r2 do not; -1 - skill: experience */\n  forgone(a, r, r2, l, f, b = a) {")
a="const q = l * (this.xpr(a, r, s) - f * this.xpr(a, r2, s)); if (q > 1) o.push([-1 - s, q])"; assert s.count(a)==1
s=s.replace(a,"const q = l * (this.xpr(a, r, s) - f * this.xpr(b, r2, s)); if (q > 1) o.push([-1 - s, q])")
a="this.forgone(own, r0, r, T0, t / T0)"; assert s.count(a)==1
s=s.replace(a,"this.forgone(own, r0, r, T0, t / T0, a)"); open(f,'w').write(s)
