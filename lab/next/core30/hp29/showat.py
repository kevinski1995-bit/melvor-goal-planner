# showat.py <file> <text> [before] [after] [n]: n-th place of a text with so many characters around, wrapped
import sys,textwrap
s=open(sys.argv[1]).read(); b=int(sys.argv[3]) if len(sys.argv)>3 else 300; a=int(sys.argv[4]) if len(sys.argv)>4 else 900; n=int(sys.argv[5]) if len(sys.argv)>5 else 1; i=-1
for _ in range(n): i=s.find(sys.argv[2],i+1)
print(s.count(sys.argv[2]),'places, this one at',i)
if i>=0:
    for l in s[max(0,i-b):i+a].split('\n'):
        for w in textwrap.wrap(l,240,drop_whitespace=False,break_long_words=True): print(w)
