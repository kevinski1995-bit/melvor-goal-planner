// which items come only in finds of several pieces (no source gives them one at a time)
const js=process.argv[2]; const {heaps}=require(js+'heaps.js'), {data}=require(js+'extend.js'); const T=heaps(JSON.parse(require('fs').readFileSync(js+'tables.json')), data('/tmp/melvor_game')); const H=T.heap;
const src=new Map(), add=(i,k,b)=>{ const z=src.get(i)||[]; z.push([k,b]); src.set(i,z) };
const inH=(k,i)=>{ const l=H[k]; if(l) for(let n=0;n<l.length;n+=3) if(l[n]===i) return l[n+1]; return 1 };
const open=new Map(T.open);
const put=(k,l)=>{ const s=new Set(); for(const i of l){ if(open.has(i)) for(const [o] of open.get(i)) s.add(o); else s.add(i) } for(const i of s) add(i,k,inH(k,i)) };
for(const a of T.acts) if(a.kind!=='combat'){ const l=[...(a.out||[]).map(z=>z[0])]; for(const i of l) add(i,'out:'+a.key,1); if(a.perfect>=0) add(a.perfect,'perfect',1); put(a.key,[...(a.drops||[]).map(z=>z[0]),...(a.auniq||[]).map(z=>z[0]),...(a.gen||[]).map(z=>z[0]),...(a.nu?[a.nu[0]]:[]),...(a.fish?[...a.fish.special.map(z=>z[0]),...a.fish.junk.map(z=>z[0])]:[]),...(a.burn||[]).map(z=>z[0]),...(a.rare||[]).map(z=>z.i),...(a.dust||[]).map(z=>z[0])]) }
for(const k in T.mon) if(/^melvor/.test(k)) put(k,[...T.mon[k].loot.map(z=>z[0]),...(T.mon[k].bones?[T.mon[k].bones[0]]:[])]);
for(const d of T.dung) put('dungeon:'+d.id,d.loot.map(z=>z[0]));
for(const i of [...T.gems.map(z=>z[0]),...T.shop.map(z=>z[0])]) add(i,'gem/shop',1);
const only=[...src].filter(([i,l])=>l.every(z=>z[1]>1)).map(([i,l])=>[T.items[i].split(':').pop(),Math.min(...l.map(z=>z[1])),l.length]).sort((a,b)=>b[1]-a[1]);
console.log(only.length, only.map(z=>z[0]+' '+z[1]+(z[2]>1?' ('+z[2]+')':'')).join(', '));
