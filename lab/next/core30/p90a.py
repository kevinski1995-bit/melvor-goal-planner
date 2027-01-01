import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# what a fight lacks carries its rates, the state that it stopped in, the seconds since its start and those that it still takes
r("e = spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)); e.pts = r.pp * rest * 1.02; throw e }","e = spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)); e.pts = r.pp * rest * 1.02; e.amid = [r, st, sec, long]; throw e }")
r("if (a.kind === 'combat' && x < 1e17) { e.diet = x;","if (a.kind === 'combat' && x < 1e17) { e.diet = x; e.amid = [r, st, sec, x];")
r("e.got = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : sec; e.amt = e.hp / Math.min(this.foodHeal[g.f] || 1, e.cap); throw e","e.got = u[0] === 'have' ? st.items[u[1]] : u[0] === 'xp' ? st.xp[u[1]] : sec; e.amt = e.hp / Math.min(this.foodHeal[g.f] || 1, e.cap); e.amid = [r, st, sec, l]; throw e")
# the repair
r("        if (e.pts && this.told_(pl)) this.marrow(pl, e); if (e.hp && this.larder(pl, e))","        if (e.amid && this.sustain(pl, e)) { k = e.k; continue } if (e.pts && this.told_(pl)) this.marrow(pl, e); if (e.hp && this.larder(pl, e))")
r("  /* prayer points are missing (e.pts): the kind of bones","""  /* the packs that are paid with Slayer Coins alone: [pack, coins, what has to be had for it, [item, pieces], ..] */
  vouchers() {
    const T = this.T; return this.vouchers_ ||= [...this.packs.keys()].map(p => [p, this.shop.get(p)]).filter(([, z]) => z && !(z[1] > 0) && z[4].length === 1 && z[4][0][0] === T.coins).map(([p, z]) => [p, z[4][0][1], z[3], this.packs.get(p)])
  }
  /* A fight that brings Slayer Coins pays for part of its own food and bones: the packs that they buy hold both. Asked for all of it before the first kill, it seemed to need days of fishing, or another fight for the coins first. e: what it lacks
     (amid: its rates, the state it stopped in, seconds since its start, seconds that it still takes). What the coins at hand buy is bought here and the fight goes on with that; where it would not carry the fight to its end in a few rounds, only so much
     is asked for (e is made smaller) that the coins can do the rest. true: the list was changed */
  sustain(pl, e) {
    const k = e.k, x = pl.genes[k], T = this.T; if (!(e.hp || e.pts || e.diet) || !x || x.k !== 'do' || x.a === 'AGI' || x.h || !/^(xp|have)$/.test(x.u[0]) || x.u[1] === T.coins && x.u[0] === 'have') return false
    const a = this.act(x.a), u = x.u, [r, s, sec, X] = e.amid, q = this.item(r, T.coins); if (a.kind !== 'combat' || a.dung !== undefined || a.event || !(q > 0) || !(X > 3600 && X < 1e9)) return false
    const ch = r.stats ? r.stats.ch : r.ch, heal = i => Math.min(this.foodHeal[i] || 0, ch), N = r.need, P = r.pp, C = s.items[T.coins] - this.lent[T.coins]; let B = 0, best = null; if (!e.pts) for (const [i, h] of T.bonepts) B += Math.max(0, s.items[i] - this.lent[i]) * h
    for (const [p, c, rq, l] of this.vouchers()) {
      if (!rq.every(y => this.has(s, y))) continue; const meal = (l.find(y => this.foodHeal[y[0]] > 0) || [-1])[0]; for (const f of x.fed ? e.pts && x.f !== meal ? [x.f, meal] : [meal] : [-1]) {
        let H = 0, hp = 0, pts = 0; for (const [i, n] of l) { if (f < 0 || i === f) hp += n * heal(i); pts += n * (this.bonePt[i] || 0) } if (e.pts || f >= 0 && f !== x.f) for (const [i] of T.food) if (f < 0 || i === f) H += Math.max(0, s.items[i] - this.lent[i]) * heal(i); if (!(e.pts ? pts > 0 : hp > 0)) continue
        const each = Math.min(N > 0 ? hp / N : Infinity, P > 0 ? pts / P : Infinity), all = Math.ceil(Math.max(N > 0 && hp > 0 ? (1.02 * N * X - H) / hp : 0, P > 0 ? (1.02 * P * X - B) / pts : 0, 1)), n = Math.min(all, Math.floor(C / c + 1e-6)); let w = 1, g = 1; const o = Math.min(1.5, q / c * each); for (let i = 0; i < 6; i++) w += g *= o
        const t = n > 0 ? Math.min(X, N > 0 ? (H + n * hp) / N : Infinity, P > 0 ? (B + n * pts) / P : Infinity) : 0, far = n === all && t >= X * 0.999 ? X : Math.min(X, t * w); if (!best || far > best[0] * 1.001 || far > best[0] * 0.999 && (far >= X ? n * c < best[1] * best[2] : w > best[6])) best = [far, n, c, p, t, f, w, o, each]
      }
    }
    if (!best) return false; const [far, n, , p, t, f, w, o, each] = best
    if (n > 0 && t >= Math.min(X, Math.max(1800, 0.05 * X)) * 0.999 && far >= 0.85 * X) {
      const s0 = pl.snap[k][1], from = u[0] === 'xp' ? s0.xp[u[1]] : s0.items[u[1]], to = u[0] === 'xp' ? s.xp[u[1]] : s.items[u[1]], y = { k: 'item', i: p, n: Math.round(s.items[p]) + n }; this.asked_.add(y)
      const part = sec > 60 && to > from + 1e-6 && to < u[2], z = x.fed && f >= 0 && f !== x.f ? { ...x, f, fed: 1 } : part ? { ...x } : x; pl.genes.splice(k, 1, ...(part ? [{ ...x, u: [u[0], u[1], to] }] : []), y, z); return true
    }
    if (!(o > 0.2)) return false; const y = Math.max(1.05 * (X - far) / w, 3600) / X; if (!(y < 0.85)) return false; e.amt = Math.max(1, e.amt * y); if (e.hp) e.hp *= y; if (e.pts) e.pts *= y
    if (e.diet) { const st = pl.snap[k][1], m = Math.ceil(y * X / each); if (this.asprice(st, p, m, pl) < this.fairly(pl, st, e.what, e.amt)) { e.what = p; e.amt = m; e.diet = undefined } } return false      // (the same packs, paid with another fight, are mostly nearer than a meal)
  }
  /* prayer points are missing (e.pts): the kind of bones""")
open(p,'w').write(s); print('ok')
