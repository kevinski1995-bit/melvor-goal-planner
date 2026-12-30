#!/usr/bin/env python3
"""p70c.py <core folder>, after p70a: long plans that train Summoning on purpose for less than a tenth of their time only had looks of 1.2 s that try one step after the other. After two looks that found nothing the next turn is a full one (6 s, with the changes of the
order and the second line). Seen with kko's 28 goals, seed 307: 34 hours of training left, 405 -> 400 h from 116 to 250 s; four full turns afterwards: 388 h in 24 s. A plan with less than half an hour of training costs nothing (harness returns at once)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("look = few && !wish && S.seen !== best, much = drill > 0.1 || wish; if (drill >= 0 && !(wish && left < 5 && secs > 6)","full = few && !wish && (S.looks || 0) > 1, look = few && !wish && !full && S.seen !== best, much = drill > 0.1 || wish || full; if (drill >= 0 && !((wish || full) && left < 5 && secs > 6)")
r("thrives('tabs', much ? 0.12 : 0.04, much ? 0.4 : 0.2)","thrives('tabs', full ? 0.08 : much ? 0.12 : 0.04, much ? 0.4 : 0.2)")
r("if (look) S.seen = p; else if","if (few && !wish) S.looks = full ? s < 0.999 * was ? 2 : 0 : s < was - 1e-6 || this.wish_ > 0 ? 0 : (S.looks || 0) + 1; if (look) S.seen = p; else if")
open(f,'w').write(s); print('p70c',f)
