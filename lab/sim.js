const R='/home/user/gpd/js/',fs=require('fs'),{Search}=require(R+'search.js'),{Conv}=require(R+'convert.js'),T=JSON.parse(fs.readFileSync(R+'tables.json')),C=new Conv(T);const g='all99m',H=+process.argv[2]*3600,d=JSON.parse(fs.readFileSync('/home/user/gpn/runs/plans/all99m.json')),P=new Search(T,T.goals[g],1);let p=P.plan(d.genes.map(x=>C.from(x)));P.start_=P.root();P.repair(p,Infinity,0,60);
const N=p.genes.length,k0=p.snap.findIndex(z=>z[0]>=H),st0=p.snap[k0][1],E=p.snap[N][1],X99=13034431;
const mOf=new Map();for(const a of T.acts)if(a.m>=0&&a.kind!=='combat'&&a.kind!=='agility'&&!a.two){if(!mOf.has(a.m))mOf.set(a.m,[]);mOf.get(a.m).push(a)}
for(const s of T.skills.keys()){const l=(P.masteries(s)||[]).filter(z=>st0.mxp[z.m]<z.x-1);if(!l.length||s===P.AGI)continue;
 const st=P.copy(E);for(let i=0;i<P.nI;i++)st.items[i]+=1e12;st.gp+=1e15;for(const m of P.mOf[s])st.mxp[m]=st0.mxp[m];st.pool[s]=st0.pool[s];let t=0,dir=0;
 // each open mastery trained directly, the pool pays by itself for the slowest; best variant and action by mastery experience
 const todo=l.slice().sort((a,b)=>a.w-b.w);let best=0;const out=[];
 for(const z of todo){if(st.mxp[z.m]>=z.x-1)continue;let b=null;for(const a of mOf.get(z.m)||[])for(let c=0;c<a.combos.length;c++){if(a.combos[c].use.length||!a.combos[c].reqs.every(q=>P.has(st,q)))continue;const gr=P.gearFor(st,a,c,['mxp',z.m]),r=P.rec(st,a,c,gr);if(!b||r.mxp+r.pool>b[0]*(1+1e-9))b=[r.mxp+r.pool,a,c]}
  const t0=t;try{t=P.play(st,t,{k:'do',a:b[1].key,c:b[2],u:['mxp',z.m,z.x],p:1},0,Infinity,null)}catch(e){console.log(T.skills[s],T.mids[z.m],e.kind,T.items[e.what]);break}out.push(T.mids[z.m].slice(8)+' '+((t-t0)/3600).toFixed(1))}
 const R=P.unmastered(st,s);console.log(T.skills[s].slice(8).padEnd(13),'open',l.length,'time',(t/3600).toFixed(0).padStart(4),'h, left',(R/1e6).toFixed(1),'M |',out.slice(0,9).join(', '))}
