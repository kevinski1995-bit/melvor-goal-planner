#!/usr/bin/env python3
"""p88d (Denkfehler 99): the order of the monsters of a slayer task is kept by levels, equipment and variant. Asked for once while something the variant needs was still missing (a familiar, a prayer), it was kept as an empty list, and the fight stayed impossible after the repair had brought the missing thing: the plan changed to a fight without familiars. What is missing is asked for by the fights themselves, the order is worked out without it. The list kept is no longer sorted in place, so an order with ties does not depend on who asked before."""
import sys
J = sys.argv[1]; p = J + '/core.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("l = this.rank(st, a, lvA, eq, ek, this.blur ? pair(this.vars[0]) : one, mask, open), k0", "l = this.rank(st, a, lvA, eq, ek, this.blur ? pair(this.vars[0]) : one, mask, open).slice(), k0")
sub(": `${a.key}|${lv.join()}|${ek}|${one}|${mask}|${this.ownMods(st).id}|${on}`;", ": `${a.key}|${lv.join()}|${ek}|${one}|${mask}|${this.ownMods(st).id}|${on}${this.vars[one].apart && !this.unlinked(st, this.vars[one].fam) ? 's' : ''}`;")
sub("const r = this.fight(st, acts[n], lv, eq, ek, ALL, one, [0, 0]); if (typeof r !== 'string') l.push(", "const r = this.fight(st, acts[n], lv, eq, ek, ALLOPEN, one, [0, 0]); if (typeof r !== 'string') l.push(")
sub("const NONE = [], ALL = () => true,", "const NONE = [], ALL = () => true, ALLOPEN = Object.assign(() => true, { open: true }),")
open(p, 'w').write(s); print('p88d ok')
