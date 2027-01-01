#!/usr/bin/env python3
"""mkpn.py <commit of the mod branch> <plans> <out folder>: the stored plans that are other ones than in runs/plans of the commit (for PLANSNEW of rel43.sh), hard links"""
import sys,os,subprocess,hashlib
h,src,out=sys.argv[1:4]; assert not os.path.exists(out)
L=subprocess.run(['git','-C','/home/user/gpn','ls-tree',h,'runs/plans/'],capture_output=True,text=True).stdout.splitlines()
B={os.path.basename(l.split('\t')[1]):l.split()[2] for l in L}
os.mkdir(out); n=same=new=0
for f in sorted(os.listdir(src)):
    if not f.endswith('.json'): continue
    b=open(f'{src}/{f}','rb').read(); s=hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()
    if B.get(f)==s: same+=1; continue
    if f not in B: new+=1
    os.link(f'{src}/{f}',f'{out}/{f}'); n+=1
print('in the commit',len(B),'same',same,'changed',n,'of them new',new,'only in the commit',len(set(B)-set(os.listdir(src))))
