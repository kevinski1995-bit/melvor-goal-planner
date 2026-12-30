#!/usr/bin/env python3
"""p74j.py <core folder>: (after p74i) Denkfehler 9 for all moves: what they remember as tried and of no use holds for the plan as it was then. Once nothing has helped for a while (DRY= moves in a row, at most every SEC= seconds) everything is
open again"""
import sys,os
P=sys.argv[1]; f=P+'/search.js'; s=open(f).read(); D=os.environ.get('DRY','8'); SEC=os.environ.get('SEC','12')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""      const t = now(), was = this.score(best)
      if (S.lean !== best && left > 0.2) {""","""      const t = now(), was = this.score(best); if (!S.forgot) S.forgot = t; if (S.dry > %s && t - S.forgot > %s000) { S.forgot = t; this.forget(S) }
      if (S.lean !== best && left > 0.2) {"""%(D,SEC))
r("""  /* The search goes on for secs seconds from plan p. Two kinds of work:""","""  /* What the moves remember as tried and of no use holds for the plan as it was then. Nothing has helped for a while: everything is open again */
  forget(S) {
    for (const k of ['soles', 'cuts', 'pressed', 'assayed', 'dressed', 'omits', 'razed', 'paved', 'duds', 'coursed', 'saved', 'purse', 'barred', 'solo_', 'spent', 'bars', 'lean', 'sold', 'mixed', 'dust', 'morsel', 'tabbed']) S[k] = undefined
    this.zeal_ = this.worn_out = this.weighed = this.wasted_ = this.unfunded = this.twins_ = this.trod = this.tarry_ = this.swift_ = this.stays_ = this.starred_ = this.seized_ = this.rival_ = this.quickly_ = this.purposed_ = this.prompted_ = this.parts_ = this.lazes = this.inarow_ = this.geared = this.fought = this.capeoff = this.banked_ = this.armed = this.unworn = this.mixed_ = undefined
  }
  /* The search goes on for secs seconds from plan p. Two kinds of work:""")
open(f,'w').write(s); print('p74j',P,D,SEC)
