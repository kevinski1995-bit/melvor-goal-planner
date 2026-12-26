# p52o.py <js dir>: planner.js `really`: a block that has sold its own material for what else it buys does lack all of what is missing (before: only 5 % of it, so the repair went 2 % at a time)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="const used = BIGQ + st.items[i] - s.items[i]; let need = 1.01 * (used - Math.max(0, st.items[i])); if (!(used > 0)) return amt\n"
assert s.count(a)==1
s=s.replace(a,"const used = BIGQ + st.items[i] - s.items[i]; let need = 1.01 * (used - Math.max(0, st.items[i])); if (!(used > 0) || need <= 0 && st.free[i] > 0 && this.sell[i] > 0) return amt      // (there would be enough of it: the block has sold it for what else it buys)\n"); open(p,'w').write(s); print('ok')
