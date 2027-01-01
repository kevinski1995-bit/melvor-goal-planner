import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 81: an event that stops for want of food asked for the runes of its best spell first, although it had gone on without them all the time (6 hours of Water Shards for packs of Ancient Runes, 18 hours of Runecrafting)
r("""const r = this.fight(st, a, lv, this.worn(st), undefined, () => true, vi); if (typeof r !== 'string') for (let z = 0; z < r.n; z++) { const i = r.it[z]; if (r.iq[z] < 0 && !(st.items[i] > 1e-9)) throw new Short(k, 'item', i, Math.max(10, -r.iq[z] * this.left(st, a, r, u, sec) * 1.02)) } const f = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, vi); if (typeof f !== 'string') this.hungry(st, a, f, k, u, sec) }""",
"""const f = this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, vi); if (typeof f !== 'string') this.hungry(st, a, f, k, u, sec); const r = this.fight(st, a, lv, this.worn(st), undefined, () => true, vi); if (typeof r !== 'string') for (let z = 0; z < r.n; z++) { const i = r.it[z]; if (r.iq[z] < 0 && !(st.items[i] > 1e-9)) throw new Short(k, 'item', i, Math.max(10, -r.iq[z] * this.left(st, a, r, u, sec) * 1.02)) } }""")
open(p,'w').write(s)
