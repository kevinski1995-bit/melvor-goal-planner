// t_heap2.js <js dir> <plans>: steps of the stored plans that collect less than a whole find
const js=process.argv[2], D=process.argv[3], fs=require('fs'); const T=JSON.parse(fs.readFileSync(js+'tables.json')); const H=T.heap, by=new Map(T.acts.map(a=>[a.key,a]));
const {Conv}=require(js+'convert.js'), C=new Conv(T);
const heapOf=a=>{ const k=a.mon||a.key; return H[k]||(a.mon!==undefined?H[k.slice(k.lastIndexOf(':',k.lastIndexOf(':')-1)+1)]:undefined) };
let n=0, plans=0; const per=new Map();
for(const f of fs.readdirSync(D)){ const d=JSON.parse(fs.readFileSync(D+'/'+f)); if(!d.genes) continue; let hit=0; for(const g0 of d.genes){ let g; try { g=C.from(g0) } catch { continue } if(g.k!=='do'||g.u[0]!=='have'||g.a==='AGI') continue; const a=T.acts[T.tiers[g.a]?T.tiers[g.a][0]:-1]; if(!a) continue; const l=heapOf(a); if(!l) continue; for(let k=0;k<l.length;k+=3) if(l[k]===g.u[1]&&g.u[2]<l[k+1]){ n++; hit=1; const id=g.a.split(':').slice(-2)[0]+' -> '+T.items[g.u[1]].split(':').pop()+' '+(+g.u[2].toFixed(1))+' of '+l[k+1]; const z=per.get(id)||[0,'']; z[0]++; z[1]=d.goal; per.set(id,z) } } plans+=hit }
console.log(n,'steps in',plans,'plans'); for(const [k,[c,g]] of [...per].sort((a,b)=>b[1][0]-a[1][0]).slice(0,60)) console.log(c,k,g);
