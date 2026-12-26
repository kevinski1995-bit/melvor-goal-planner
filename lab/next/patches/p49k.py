# p49k: a set of equipment ordered to make room, for a block that earns the money for it and needs a place itself, was ordered again and again before that block (2'000 blocks more, then the repair gave up): after two times slots are bought instead
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="} else if (set >= 0) g.splice(j, 0, { k: 'buy', g: set }); else {"; assert s.count(a)==1
s=s.replace(a,"} else if (set >= 0) { const id = 'set' + set; seen.set(id, (seen.get(id) || 0) + 1); g.splice(j, 0, { k: 'buy', g: set }) } else {")
a="if (st.own[q] || !(x.gp > 0) || p[n] - p[n - 1] < x.gp / 20"; assert s.count(a)==1
s=s.replace(a,"if (st.own[q] || !(x.gp > 0) || this.stuck_ && this.stuck_.get('set' + q) > 2 || p[n] - p[n - 1] < x.gp / 20")
open(p,'w',encoding='utf8').write(s)
# p49l: obstacles of the agility course and pillars that share a place: as goals together they can never stand at the same time, there it counts that each was built once
p=sys.argv[1]+'/core.js'; s=open(p,encoding='utf8').read()
a="if (g.own) for (const b of g.own) if (!st.own[b]) return false"; assert s.count(a)==1
s=s.replace(a,"if (g.own) for (const b of g.own) if (!this.gained(st, b)) return false")
a="  done(st) {\n"; assert s.count(a)==1
s=s.replace(a,"""  /* the upgrade b of the goal is there. Two obstacles for the same place of the course (or two pillars) cannot stand at the same time: as goals together each has to be built once */
  gained(st, b) {
    if (st.own[b]) return true; let l = this.vying; if (!l) { const B = this.T.boosts, o = this.goal.own || []; l = this.vying = o.filter(x => B[x].kind === 'agility' && o.some(y => y !== x && B[y].group === B[x].group)) }
    return l.length > 0 && l.includes(b) && (st.bt[b] & 127) > 0
  }
"""+a)
a="this.fought = this.guides = "; assert s.count(a)==1
s=s.replace(a,"this.fought = this.vying = this.guides = ")
open(p,'w',encoding='utf8').write(s)
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="G.own.find(b => !st.own[b])"; assert s.count(a)==1
s=s.replace(a,"G.own.find(b => !this.gained(st, b))"); open(p,'w',encoding='utf8').write(s)
p=sys.argv[1]+'/search.js'; s=open(p,encoding='utf8').read()
a="(a.own || []).every(g => st.own[g])"; assert s.count(a)==1
s=s.replace(a,"(a.own || []).every(g => this.gained(st, g))"); open(p,'w',encoding='utf8').write(s); print('ok')
