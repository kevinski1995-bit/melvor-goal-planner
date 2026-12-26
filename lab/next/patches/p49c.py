# p49c: a chest that is itself a goal (1 Undead Enhancement Scroll) stayed closed for good, all others of its kind too, so nothing of what lies in it could be had any more (with several goals: no plan at all). Now only as many as the goal asks for stay closed, those that come after them are opened
import sys
d=sys.argv[1]
def go(f, l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:100]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
go('core.js', [
 ("this.sellL = this.open = this.chests = ", "this.sellL = this.open = this.boxed = this.chests = ", 1),
 ("this.open = new Map(T.open); for (const [i] of goal?.items || []) this.open.delete(i); this.chests = T.open.map(z => z[0]).filter(i => !this.open.has(i)).join();      // chests are opened at once, but not those that are the goal",
  "this.open = new Map(T.open); this.boxed = null; for (const [i] of goal?.items || []) if (this.open.has(i)) { (this.boxed ||= new Map()).set(i, this.open.get(i)); this.open.delete(i) } this.chests = T.open.map(z => z[0]).filter(i => !this.open.has(i)).join();      // chests are opened at once, but not those that are the goal: of these as many as it asks for stay closed (boxed: what lies in them; `unopened`)", 1),
 ("  unpack(items) { let any = false; for (const i of items.keys()) if (this.open.has(i)) { any = true; break } if (any) for (const [i, q] of [...items]) if (q > 0 && this.open.has(i)) { items.delete(i); for (const [o, x] of this.open.get(i)) items.set(o, (items.get(o) || 0) + q * x) } }",
  "  unpack(items) { let any = false; for (const i of items.keys()) if (this.open.has(i) || this.boxed !== null && this.boxed.has(i)) { any = true; break } if (any) for (const [i, q] of [...items]) { const l = q > 0 ? this.open.get(i) || (this.boxed !== null ? this.boxed.get(i) : undefined) : undefined; if (!l) continue; if (this.open.has(i)) items.delete(i); for (const [o, x] of l) items.set(o, (items.get(o) || 0) + q * x) } }      // (chests of the goal: both count, the chest and what lies in it)\n  /* chests that are the goal: as long as there are not enough of them they stay closed. What the rates of r count too much per second at the state st (item -> amount), null: nothing */\n  unopened(st, r) { let m = null; for (const [i, l] of this.boxed) if (st.items[i] < this.gItem[i] - 1e-6) { const q = this.item(r, i); if (q > 0) for (const [o, x] of l) { if (m === null) m = new Map(); m.set(o, (m.get(o) || 0) + q * x) } } return m }", 1)])
go('planner.js', [
 ("st.gp += gpr * dt; for (let z = 0; z < r.n; z++) if (!buyq.includes(z)) { const i = r.it[z]; const q = r.iq[z] * dt; let h = st.items[i] + q;",
  "const shut = this.boxed !== null ? this.unopened(st, r) : null; st.gp += gpr * dt; for (let z = 0; z < r.n; z++) if (!buyq.includes(z)) { const i = r.it[z]; const q = (shut !== null && r.iq[z] > 0 && shut.has(i) ? Math.max(0, r.iq[z] - shut.get(i)) : r.iq[z]) * dt; let h = st.items[i] + q;", 1)])
print('ok')
