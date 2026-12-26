# p44d: T has all its properties from the start, no callbacks on arrays where V8 compiles again and again
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('core.js',[
("const alike = T => {\n","const alike = T => {\n  for (const k of ['step', 'loot', 'stock', 'pools', 'most', 'found', 'mine', 'shop', 'packs', 'price', 'pace', 'event', 'killw', 'wear_', 'mneed_', 'mfix_', 'play', 'extras']) if (!(k in T)) T[k] = undefined\n"),
("if (pm >= 0 && it[pm] < 1 && st.marks.every(m => m >= 31 - 1e-9)) { it[pm] = 1; st.log.push(['item', pm]) }","if (pm >= 0 && it[pm] < 1 && full_(st.marks)) { it[pm] = 1; st.log.push(['item', pm]) }"),
("let RID = 0\n","let RID = 0\nconst full_ = l => { for (let n = 0; n < l.length; n++) if (!(l[n] >= 31 - 1e-9)) return false; return true }      // all marks of all familiars\n"),
])
