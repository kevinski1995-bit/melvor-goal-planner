#!/usr/bin/env python3
"""gst.py <files>: what gild10 (potion move first) did with the stored plans: hours before and after, share with potions before, after the move and at the end"""
import re,glob,sys
R=[]
for a in sys.argv[1:]:
    for f in glob.glob(a):
        for l in open(f,errors='replace'):
            m=re.match(r'GILD (\S+) (\d+) ([\d.]+) now ([\d.]+) .*? pot ([\d.]+)% potions ([\d.]+) ([\d.]+)% .*?(?:search ([\d.]+))?.*?(?:tidy ([\d.]+))? end pot ([\d.]+)% plays ([\d.]+)',l)
            if m: R.append((m[1],float(m[3]),float(m[5]),float(m[7]),float(m[10]),float(m[11]),float(m[6])))
n=len(R); a=sum(r[1] for r in R); b=sum(min(r[1],r[5]) for r in R); h=sum(r[1]>r[5]+0.01 for r in R)
print(n,'plans',round(a),'->',round(b),'h',round(100*(b/a-1),2),'%','shorter',h,'by over 1 %',sum(r[5]<0.99*r[1] for r in R),'over 5 %',sum(r[5]<0.95*r[1] for r in R))
print('with potions before',sum(r[2]>0 for r in R),'after the move',sum(r[3]>0 for r in R),'at the end',sum(r[4]>0 for r in R),'| hours with potions before',round(sum(r[1]*r[2]/100 for r in R)),'at the end',round(sum(r[5]*r[4]/100 for r in R)))
for r in sorted(R,key=lambda r:r[5]/r[1])[:14]: print('  ',r[0],r[1],'->',r[5],'potions',r[2],'->',r[4],'%')
print('most potions'); 
for r in sorted(R,key=lambda r:r[2]-r[4])[:10]: print('  ',r[0],r[1],'->',r[5],'potions',r[2],'->',r[4],'%')
