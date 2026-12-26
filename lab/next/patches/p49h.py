# p49h: a potion of a lower tier whose recipe ran through the whole tier inside ONE block (a block for money, 1 -> 54) can be had nowhere between the blocks: that block is cut where the tier begins, and the potions are made there.
# And a goal that is such a potion is asked for as the potion itself (made earlier), not as an upgrade of one still lower that cannot be made any more
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="""if (j < 0) return -1
    g.splice(k, 1); g.splice(j, 0, { ...x, c: 0, u: ['have', i, S[j][1].items[i] + 1.01 * n + 5], p: 1 }); return j
"""
assert s.count(a)==1, s.count(a)
b="""if (j < 0) {      // no moment between two blocks where the recipe gives i: one of them ran through the whole tier, it is cut where the tier begins
      const b0 = this.makers(i).find(b => b.m === a0.m && b.out && b.out.some(o => o[0] === i)), q0 = b0 && b0.reqs.find(q => q[0] === 1 && q[1] === a0.m), X = q0 ? q0[2] : 0; let c = 0; for (h = k - 1; h >= lo; h--) if (S[h] && S[h + 1] && S[h][1].mxp[a0.m] <= X && S[h + 1][1].mxp[a0.m] > X) { c = 1; break }
      if (!c || !b0.reqs.every(q => q === q0 || this.has(S[h][1], q))) return -1; const { h: _, b: __, ...y0 } = x; g.splice(k, 1); g.splice(h, 0, ...(S[h][1].mxp[a0.m] < X ? [{ ...y0, c: 0, u: ['mxp', a0.m, X + 1e-3], p: 1 }] : []), { ...y0, c: 0, u: ['have', i, S[h][1].items[i] + 1.01 * n + 5], p: 1 }); return h
    }
    g.splice(k, 1); g.splice(j, 0, { ...x, c: 0, u: ['have', i, S[j][1].items[i] + 1.01 * n + 5], p: 1 }); return j
"""
s=s.replace(a,b); open(p,'w',encoding='utf8').write(s); print('ok')
