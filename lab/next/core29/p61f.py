#!/usr/bin/env python3
"""p61f.py <js folder> (js61e -> js61f): a step for money may brew potions only as long as the goal needs what brewing them trains (herbal, p61d), and not only at its beginning: at the moment when nothing needs it any more the simulator stops it (Short 'brew'), and the repair
splits it: up to there it stays as it is, the rest of the money comes from the best way of that moment. (Found in new plans: Secret Stardust Potion IV sold Fletching Potions for 10.5 h, of which the goal needed 25 min)"""
import sys
J=sys.argv[1]
def edit(f,l):
    p=f'{J}/{f}'; s=open(p).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('planner.js',[
 ("if (give >= 0) this.need(st, [0, a.skill, this.mneed()[give]], k)      // gone:",
  "if (give >= 0) this.need(st, [0, a.skill, this.mneed()[give]], k); const pot = !combat && !course && a.skill === this.brewer && (this.earns(g.u) || g.h === 1 && LEARNS.test(g.u[0]))      // gone:"),
 ("      if (a !== lastA) { for (const q of combat ?",
  "      if (pot && !this.herbal(st, a)) { const e = new Short(k, 'brew', a.m); e.at = st; e.sec = sec; throw e }      // nothing needs what brewing trains any more\n      if (a !== lastA) { for (const q of combat ?"),
 ("if (u[0] === 'sec') { dt = Math.min(dt, u[2] - sec); if (dt <= 1e-6) break }\n",
  "if (u[0] === 'sec') { dt = Math.min(dt, u[2] - sec); if (dt <= 1e-6) break } if (pot) dt = Math.min(dt, this.brewn(st, a, r))\n"),
 ("(B[1].get(a.m) || 0) > st.mxp[a.m] + 1\n  }", "(B[1].get(a.m) || 0) > st.mxp[a.m] + 1 || this.poolpays(st)\n  }\n  /* the pool of Herblore is full enough to pay for masteries that the goal asks for: every brewing pays then, whatever its own mastery */\n  poolpays(st) { const H = this.brewer; return this.herbal_[1].size > 0 && st.pool[H] >= 0.9499 * this.cap[H] && this.unmastered(st, H) > 1 }"),
 ("  /* money with what is there at st: the best variants (potion, tablets, gear) of the skill actions.",
  """  /* seconds until nothing needs any more what brewing a trains */
  brewn(st, a, r) { if (this.poolpays(st)) return BIG; const [x, M, p] = this.herbal_, H = this.brewer, m = M.get(a.m) || 0; let t = 0; if (st.xp[H] < x - 1) t = (x - st.xp[H]) / Math.max(1e-9, r.xp); if (m > st.mxp[a.m] + 1) t = Math.max(t, (m - st.mxp[a.m]) / Math.max(1e-9, r.mxp)); if (p > 0 && st.pool[H] < p) t = Math.max(t, (p - st.pool[H]) / Math.max(1e-9, r.pool)); return t + 1e-3 }
  /* money with what is there at st: the best variants (potion, tablets, gear) of the skill actions."""),
 ("      case 'xp': return ins(this.trainer(st, what, amt + 1e-3, pl)); case 'mxp':",
  """      case 'brew': {      // potions for money that nothing needs any more: up to that moment the block stays (with an end of its own), then the best way to money of that moment. What was a training that also brings money stays the training alone
        const x = g[k], s2 = z.at || st, H = this.brewer, [B, M, F] = this.herbal_, u = x.u, l = [], put = (t, i, a, b, c) => { if (b > a + 1) l.push([(b - a) / Math.max(1, c - a), [t, i, b]]) }; if (z.sec > 0.5) { put('xp', H, st.xp[H], B, s2.xp[H]); put('mxp', what, st.mxp[what], M.get(what) || 0, s2.mxp[what]); if (F > 0) put('fill', H, st.pool[H], F, s2.pool[H]) } l.sort((a, b) => b[0] - a[0])
        const on = l.length ? [{ ...x, h: 1, u: l[0][1] }] : []; let rest = []; const y = g[k + 1]; if (u[0] === 'sec' && (u[3] ? u[3] !== 'gp' : y && y.k === 'do' && y.a === x.a && !this.apart(y)) || !this.earns(u)) { const { h, s, ...y } = x; rest = [u[0] === 'sec' ? { ...y, u: ['sec', 0, Math.max(1, u[2] - (z.sec || 0)), ...u.slice(3)] } : y] } else if (u[0] !== 'sec') { const b = this.choose(s2, this.src(s2, 'gp'), Math.max(1, (u[0] === 'gp' ? u[2] : G.gp) - this.funds(s2))); if (!b) return null; rest = [this.do(b, u)] }      // (a piece of so many seconds just goes: what needs its money asks for it; the first part of a training of the same action is that training)
        g.splice(k, 1, ...on, ...rest); return k
      }
      case 'xp': return ins(this.trainer(st, what, amt + 1e-3, pl)); case 'mxp':"""),
])
print('p61f ok')
