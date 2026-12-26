# p44e: all lists of the tables have the same kind of elements
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('core.js',[
("const alike = T => {\n","""/* The same for the lists: one of whole numbers, one with fractions and one with names are three kinds for the engine. All of them become the general kind (a value that is no number was in there once) */
const general = (x, seen = new Set()) => { const todo = [x]; while (todo.length) { const o = todo.pop(); if (seen.has(o)) continue; seen.add(o); if (Array.isArray(o)) { if (o.length) { const z = o[0]; o[0] = null; o[0] = z } else { o.push(null); o.pop() } for (let n = 0; n < o.length; n++) if (o[n] !== null && typeof o[n] === 'object') todo.push(o[n]) } else for (const k of Object.keys(o)) if (o[k] !== null && typeof o[k] === 'object') todo.push(o[k]) } }
const alike = T => {
  general(T)
"""),
])
