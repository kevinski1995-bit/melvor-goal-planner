# python3 ctl.py <file> <text> <line,..> [before] [after]: the text around a word on given lines
import sys
f,w,ls=sys.argv[1:4]; b=int(sys.argv[4]) if len(sys.argv)>4 else 110; a=int(sys.argv[5]) if len(sys.argv)>5 else 130
L=open(f).read().split('\n')
for n in ls.split(','):
    s=L[int(n)-1]; i=s.find(w); print(n+':',s[max(0,i-b):i+a])
