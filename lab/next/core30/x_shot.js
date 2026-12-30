'use strict'
/* the first steps of the plan in kko's picture, played by the planner from the rebuilt state: how long do they take? */
module.exports = ({ P, p, T, out, H }) => {
  const st0 = p.snap[0][1], u = v => ['gp', 0, v], act = k => T.acts.find(a => a.id === 'melvorF:' + k).key, show = (g, st, tag) => { const P2 = P; const s0 = P2.start_; P2.start_ = st; const q = P2.plan(g); try { P2.simulate(q) } catch (e) { } P2.start_ = s0; q.snap.slice(1).forEach((s, k) => out(tag, k, g[k].k === 'do' ? g[k].a + ' c' + (g[k].c || 0) : g[k].k + g[k].n, 'takes', ((s[0] - q.snap[k][0]) / 60).toFixed(1), 'min, funds', Math.round(P.funds(q.snap[k][1])), '->', Math.round(P.funds(s[1])), 'coins', Math.round(q.snap[k][1].gp), '->', Math.round(s[1].gp), 'rate', ((P.funds(s[1]) - P.funds(q.snap[k][1])) / (s[0] - q.snap[k][0]) * 3.6).toFixed(0) + 'k/h')) }
  const B = act('BOB_THE_FARMER'), G = act('GOLBIN_CHIEF'), gl = 1; const st = P.copy(st0)
  show([{ k: 'do', a: B, c: 0, u: u(353416) }, { k: 'slots', n: 69 }, { k: 'do', a: G, c: 0, u: u(127993) }], st, 'without gloves'); show([{ k: 'do', a: B, c: 0, u: u(353416) }, { k: 'slots', n: 69 }, { k: 'do', a: G, c: gl, u: u(127993) }], st, 'gloves (c' + gl + ')'); show([{ k: 'do', a: G, c: gl, u: u(58778) }], st, 'first picture')
}
