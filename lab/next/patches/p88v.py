#!/usr/bin/env python3
"""p88v.py <js folder>: Denkfehler 116: an easy step (e: goes on without what runs out) that trains Summoning with tablets and finds none of them from its first second on had no rate at all, and the whole repair gave the plan up ('no'). Only tablets that ran out within the step counted as missing. A stored plan for several goals was dropped that way (Herblore 78, Prayer 60, Summoning 99, Smithing 80: 294 instead of 265 h)"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="if (!prog && gone !== null && gone.size > 0 && u[0] === 'xp' && u[1] === this.SUM && a.combos[g.c || 0]) { const c = a.combos[g.c || 0], i = (c.tabs || []).map(z => z[0]).find(i => gone.has(i)),"
assert s.count(a)==1, s.count(a)
b="if (!prog && gone !== null && u[0] === 'xp' && u[1] === this.SUM && a.combos[g.c || 0]) { const c = a.combos[g.c || 0], i = (c.tabs || []).map(z => z[0]).find(i => gone.has(i) || !(st.items[i] > 1e-9)),"
s=s.replace(a,b); open(p,'w').write(s); print('p88v ok')
