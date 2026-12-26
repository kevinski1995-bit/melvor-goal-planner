# p50e: the best gear for a block for mastery or the pool is remembered, too: besides what it depends on in other blocks only the levels of all masteries of the skill together and the level of the skill count
import sys
d=sys.argv[1]; p=d+'/planner.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("/* best gear for a block; remembered by everything the choice depends on (for mastery and pool that is too much) */","/* best gear for a block; remembered by everything the choice depends on: for mastery and pool also the levels of all masteries of the skill (see at), for rotations that would be too much */")
r("if (!a.gear.length) return NOGEAR; u = this.aim(u); if (u[0] === 'mxp' || u[0] === 'pool') return this.gearFor_(st, a, ci, u, chg)\n","if (!a.gear.length) return NOGEAR; u = this.aim(u); let all = ''; if (u[0] === 'mxp' || u[0] === 'pool') { if (a.turns || !(a.m >= 0)) return this.gearFor_(st, a, ci, u, chg); let t = 0; for (const m of this.mOf[a.skill]) { const x = st.mxp[m]; if (x > 0) t += this.level(x) - 1 } all = '|' + t + ',' + this.level(st.xp[a.skill]) }\n")
r("k += b + '|' + this.owned(st, a)\n","k += b + '|' + this.owned(st, a) + all\n")
open(p,'w',encoding='utf8').write(s); print('ok')
