import json,sys,collections
"""cprof3.py <file.cpuprofile> <function> <source file>: the hottest lines of a function (positionTicks), with the text of the line"""
p=json.load(open(sys.argv[1])); C=collections.Counter(); tot=0
for n in p['nodes']:
    for z in n.get('positionTicks',[]):
        tot+=z['ticks']
        if n['callFrame']['functionName']==sys.argv[2]: C[(z['line'])]+=z['ticks']
L=open(sys.argv[3]).read().split('\n'); o=int(sys.argv[5]) if len(sys.argv)>5 else 0; print('all ticks',tot,'in it',sum(C.values()))
for l,c in C.most_common(int(sys.argv[4]) if len(sys.argv)>4 else 14): print(str(c).rjust(6),l,(L[l-1+o].strip()[:150] if 0<=l-1+o<len(L) else '?'))
