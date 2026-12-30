# p63a.py <js folder> <folder with the js of mod 0.5.30>: takes over the changes of 0.5.30 (tasks of the town that are handed in: withTasks in own.js, b.give / b.gain, b.asked)
import sys, shutil
J, A = sys.argv[1], sys.argv[2]
def ed(f, l):
    s = open(J + '/' + f).read()
    for a, b in l:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(J + '/' + f, 'w').write(s)
ed('core.js', [("for (const b of T.boosts) for (const [i, q] of b.cost) n[i] += q", "for (const b of T.boosts) if (!b.give || b.asked) for (const [i, q] of b.cost) n[i] += q")])
ed('planner.js', [("else { st.own[h] = 1; st.cm = undefined; st.ok = 0; this.lapC = null } this.sync(st)", "else { st.own[h] = 1; st.cm = undefined; st.ok = 0; this.lapC = null; if (b.give) { st.gp += b.gain; for (const [i, q] of b.give) { st.items[i] += q; this.note(i) } } } this.sync(st)")])
ed('search.js', [("T.boosts[g].kind === 'shop' && !at.has(g))]", "T.boosts[g].kind === 'shop' && !T.boosts[g].give && !at.has(g))]")])
shutil.copyfile(A + '/own.js', J + '/own.js'); print('ok')
