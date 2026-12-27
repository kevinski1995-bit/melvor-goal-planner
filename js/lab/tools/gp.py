import re,sys
"""gp.py <regex> <files>: short surroundings of every match"""
w=int(__import__('os').environ.get('W','130'))
for f in sys.argv[2:]:
    for n,l in enumerate(open(f,encoding='utf-8'),1):
        for m in re.finditer(sys.argv[1],l): print(f.split('/')[-1]+':'+str(n),l[max(0,m.start()-w):m.end()+w].strip().replace('\n',' '))
