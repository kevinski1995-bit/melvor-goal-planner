#!/usr/bin/env python3
"""p89c.py <js folder>: Denkfehler 124: a plan that is made over in the middle of the game lacks one or two places in the bank for a while. Old things were sold and collected again in up to 13 rounds, and then slots were bought with a cushion of ten all the same: 17 h more for two kinds of things. this.scant_ (set by the worker for the rest of a running plan): after two rounds of making room only the slots that are missing, up to 6, right before they are needed. What the running plan buys later keeps its own cushion. this.cramped_ counts how often places were missing: then the worker tries the old way, too, and keeps the shorter plan."""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("        if (top - from <= 4 || i >= N && top < n && this.wider(","        if (this.close && this.scant_ && top - from <= 6) { n = top; fine = true } else if (top - from <= 4 || i >= N && top < n && this.wider(")
sub("  /* are the slots of this list ([[block, slots, ..], ..], see fits) only the few that a plan made over lacks, and cheap? */\n  petty(pl, l) { const S = pl.snap, p = this.slotp, end = S[S.length - 1][0]; return this.close && l.length > 0 && l.every(e => e[5] && p[e[1]]","  /* are the slots of this list ([[block, slots, ..], ..], see fits) only the few that a plan made over lacks, and cheap? scant_: the rest of a running plan buys them at any price once room was made twice. Before, old things were sold and\n     collected again 13 times, and then ten slots too many were bought all the same: 17 hours for two kinds of things */\n  petty(pl, l) { const S = pl.snap, p = this.slotp, end = S[S.length - 1][0]; if (this.scant_ && !(this.cleared_ >= 2)) return false; return this.close && l.length > 0 && l.every(e => e[5] && this.scant_ || e[5] && p[e[1]]")
sub("case 'bank': { const few = this.petty(pl, z.list);","case 'bank': { this.cramped_ = (this.cramped_ || 0) + 1; const few = this.petty(pl, z.list);")
open(p,'w').write(s); print('p89c ok')
