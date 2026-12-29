# python3 show.py <file> <method,..>: methods of a class, folded
import sys,textwrap
s=open(sys.argv[1]).read()
for name in sys.argv[2].split(','):
    i=s.find('\n  '+name+'(')
    if i<0: print('no',name); continue
    k=s.find('\n',i+1); line=s[i+1:k]
    if line.rstrip().endswith('}') and line.count('{')==line.count('}'): e=k
    else: e=s.find('\n  }\n',i)+4
    t=s[i+1:e]; c=s.rfind('\n',0,i); 
    prev=s[s.rfind('\n',0,i)+1:i]
    if prev.strip().startswith(('//','*','/*')) or prev.rstrip().endswith('*/'): print('\n'.join(textwrap.wrap(prev,230)))
    print('\n'.join('\n'.join(textwrap.wrap(l,230,replace_whitespace=False,drop_whitespace=False)) for l in t.split('\n')))
