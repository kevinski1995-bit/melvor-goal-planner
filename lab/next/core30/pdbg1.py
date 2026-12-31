import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('search.js',[
 ("    }); if (!(brew > 1800)) return p\n","    }); console.log('SOW begin', secs, 'T', (p.T / 3600).toFixed(1), g.length, 'genes brew', (brew / 3600).toFixed(1), 'fetch', (fetch / 3600).toFixed(1), 'due', this.due); if (!(brew > 1800)) return p\n"),
 ("      if (!ok) continue\n      let z = q;","      console.log('SOW try', id, ok, ((Date.now() - t) / 1000).toFixed(1), 's', ok ? (q.T / 3600).toFixed(1) : JSON.stringify(q.why).slice(0, 160)); if (!ok) continue\n      let z = q;"),
 ("if (this.score(z) < this.score(best) - 1e-6) best = z\n    } return best\n  }\n  /* Summoning is best trained","console.log('SOW done', id, (z.T / 3600).toFixed(1), ((Date.now() - t) / 1000).toFixed(1), 's'); if (this.score(z) < this.score(best) - 1e-6) best = z\n    } return best\n  }\n  /* Summoning is best trained"),
])
print(n,'changes')
