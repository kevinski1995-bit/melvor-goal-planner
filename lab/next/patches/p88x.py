#!/usr/bin/env python3
"""p88x.py <js folder>: Denkfehler 118: the plan of a running game is compared with the same list with all that is missing on loan (loan). A step that goes on without the tablets that ran out (e) never asked for a loan: Octopus and Pig cook the Sharks that are fished, a fight before had eaten 257 more of them, the tablets ended 5 Sharks too early, and the step went on for 237 h. Since the loan had those hours, too, the real plan did not see that anything was wrong (115 compares with it). Now a step that takes more than three times as long as with its tablets (and half an hour more) borrows them"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("gone = g.e && !combat ? new Set() : null;","gone = this.without_ = g.e && !combat ? new Set() : null;")
rep("if (this.close && g[k].e && t2 - t > 1800 && this.slackened(pl, k))","if (g[k].e && t2 - t > 1800 && (this.close || this.lends && this.without_ !== null && this.without_.size > 0) && this.slackened(pl, k))")
rep("if (!x.c || x.a === 'AGI' || !(q > 0) || !this.waived_) return false","if (!x.c || x.a === 'AGI' || !(q > 0) || !this.lends && !this.waived_) return false")
rep("lost = d - q / w; if (!(lost > 1800 + 1.5 * (this.waived_.get(x) || 0)) ||","lost = d - q / w; if (this.lends ? !(d > 3 * q / w + 1800) : !(lost > 1800 + 1.5 * (this.waived_.get(x) || 0)) ||")
rep("  /* Step k went on without what it had used up (e), as it may where only its last seconds are missing.","  /* (In the list with everything on loan: takes more than three times as long as with what ran out. It borrows that.)\n     Step k went on without what it had used up (e), as it may where only its last seconds are missing.")
open(p,'w').write(s); print('p88x ok')
