# p34a.py <js folder>: purchases of slots that come from the plan that is already running (P.sure, set by the worker) are big enough as long as they hold what is needed. The rest of a plan counts a kind or two less than the whole plan did (gear that was worn earlier, old stock that is nearly used up), so another block may be the first to ask, and the purchase would have to be bigger: 3.5 h longer for nothing
import sys
f = sys.argv[1] + '/planner.js'; s = open(f).read()
a = "if (j >= 0 && (ok.has(j) || b >= n || b >= ask && spent(k))) { ok.add(j); j = -1; continue }"
assert s.count(a) == 1
s = s.replace(a, "if (j >= 0 && (ok.has(j) || b >= n || b >= ask && (this.sure && this.sure.has(g[j]) || spent(k)))) { ok.add(j); j = -1; continue }      // sure: purchases of the plan that is running already. The rest of it counts a kind or two less than the whole plan did (gear worn earlier, old stock that is nearly used up): then another block is the first to ask")
open(f, 'w').write(s)
