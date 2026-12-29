# ctx.py <file> <regex> <before> <after> [max]: every place with its neighbourhood
import re,sys
s=open(sys.argv[1],encoding='utf8').read(); n=0
for m in re.finditer(sys.argv[2],s):
    a,b=int(sys.argv[3]),int(sys.argv[4]); print(s.count('\n',0,m.start())+1,':',s[max(0,m.start()-a):m.end()+b].replace('\n',' ⏎ ')); n+=1
    if n>=int(sys.argv[5] if len(sys.argv)>5 else 20): break
