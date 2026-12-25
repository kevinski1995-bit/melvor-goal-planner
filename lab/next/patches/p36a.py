# p36a: what was worked out for fights is common to the whole process: a chest that is a goal stays closed, so those searches need records of their own
import sys
p = sys.argv[1] + '/core.js'; s = open(p).read()
a = "for (const [i] of goal?.items || []) this.open.delete(i);"
assert s.count(a) == 1
s = s.replace(a, a + " this.chests = T.open.map(z => z[0]).filter(i => !this.open.has(i)).join();")
b = "k = `${this.raw ? 'raw' : ''}${this.wide ? 'wide' : ''}`, R = this.T.reg.fights ||= {};"
assert s.count(b) == 1
s = s.replace(b, "k = `${this.raw ? 'raw' : ''}${this.wide ? 'wide' : ''}${this.chests}`, R = this.T.reg.fights ||= {};")
open(p, 'w').write(s)
