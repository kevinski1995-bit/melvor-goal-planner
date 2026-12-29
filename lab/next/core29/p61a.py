#!/usr/bin/env python3
"""p61a.py <js folder> (js60z -> js61a): potions are no way to money. Herbs count as without end (rule of kko: Farming runs in the background and brings them), which is meant for the training of Herblore. As a way to money it made up to
956'000 GP per hour out of nothing: 93 stored plans sold Herblore Potions, 166 Fletching Potions, 25 others; a player has 10 to 700 herbs of a kind. What the training of Herblore brings on the side may still be sold"""
import sys
J=sys.argv[1]
def edit(f,l):
    p=f'{J}/{f}'; s=open(p).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('core.js',[
 ("this.THIEV = this.ATT =","this.brewer = this.THIEV = this.ATT ="),
 ("    this.SUM = T.skills.indexOf('melvorD:Summoning');","    this.brewer = T.skills.indexOf('melvorD:Herblore'); this.SUM = T.skills.indexOf('melvorD:Summoning');"),
])
edit('planner.js',[
 ("if (z.f > 0 && w / z.f < cg && (this.barred === undefined || z.a.skill !== this.barred)) {","if (z.f > 0 && w / z.f < cg && z.a.skill !== this.brewer && (this.barred === undefined || z.a.skill !== this.barred)) {"),
 ("if (f > 0) S.gp.push([a, w / f, rq])","if (f > 0 && a.skill !== this.brewer) S.gp.push([a, w / f, rq])      // (potions are no way to money: the herbs for them are only without end for training)\n     "),
 ("if (a.kind === 'combat' || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length","if (a.kind === 'combat' || a.skill === this.brewer || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length"),
])
print('p61a ok')
