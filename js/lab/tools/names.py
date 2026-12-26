# names.py <js dir> <worker.js>: names that are both a method and something assigned (this.x = / P.x =), and methods defined twice
import re, sys
D, W = sys.argv[1], sys.argv[2]; M = {}; A = {}
for f in ['core', 'planner', 'search', 'skills', 'arms']:
    s = open(f'{D}/{f}.js').read()
    for m in re.finditer(r'^  (?:static |async |get |set |\*)?([A-Za-z_][A-Za-z_0-9]*)\([^\n]*\) \{', s, re.M): M.setdefault(m.group(1), []).append(f)
    for m in re.finditer(r'\b(?:this|P|Q|S)\.([A-Za-z_][A-Za-z_0-9]*) (?:=|\|\|=|\?\?=)(?!=)', s): A.setdefault(m.group(1), set()).add(f)
s = open(W).read()
for m in re.finditer(r'^  (?:static |async |get |set |\*)?([A-Za-z_][A-Za-z_0-9]*)\([^\n]*\) \{', s, re.M): M.setdefault(m.group(1), []).append('worker')
for m in re.finditer(r'\b(?:this|P|Q|S)\.([A-Za-z_][A-Za-z_0-9]*) (?:=|\|\|=|\?\?=)(?!=)', s): A.setdefault(m.group(1), set()).add('worker')
print('both a method and assigned:', {n: (M[n], sorted(A[n])) for n in M if n in A})
print('defined more than once:', {n: M[n] for n in M if len(M[n]) > 1})
