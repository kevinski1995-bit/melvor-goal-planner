// t_heap1.js <js dir>: how long 1 Emerald takes from each source, and what a block "until 1 Emerald" does
const js=process.argv[2], fs=require('fs'); const T=JSON.parse(fs.readFileSync(js+'tables.json')); const {Conv}=require(js+'convert.js'); new Conv(T);
const {Search}=require(js+'search.js'); T.loot=T.stock=1800; const I=n=>T.items.indexOf(n);
const em=I('melvorD:Emerald'); const goal={label:'x',xp:[],items:[[em,1]],gp:0,mxp:[],buy:[],lost:[],own:[]};
const P=new Search(T,goal,1); P.estimate(); const st=P.start_; for(const s of P.cs) st.xp[s]=P.xpt[59]; st.xp[P.HP]=P.xpt[59]; st.xp[T.skills.indexOf('melvorD:Mining')]=P.xpt[59];
P.sync(st); P.estimate(st);
const P0=P; const l=P.ready(st,P.src(st,'item',em)).slice(); console.log(l.length,'sources');
const show=(q)=>{ const r=l.map(z=>[z[1]*(P.finds?P.finds(z[0],em,q):q)/60,z[0].key,z[3]||0,P.finds?P.finds(z[0],em,q):q]).sort((a,b)=>a[0]-b[0]).slice(0,6); console.log('need',q); for(const x of r) console.log('  ',x[0].toFixed(1)+' min',x[1],x[2],x[3].toFixed(1)) };
show(1); show(10); show(100);

const G2={label:'y',xp:[[P.ATT,P.xpt[98]]],items:[],gp:0,mxp:[],buy:[],lost:[],own:[]};
const Q=new Search(T,G2,1); const s2=Q.start_; for(const s of Q.cs) s2.xp[s]=Q.xpt[59]; s2.xp[Q.HP]=Q.xpt[59]; s2.xp[T.skills.indexOf('melvorD:Mining')]=Q.xpt[59]; Q.sync(s2); Q.estimate(s2);
for(const key of ['combat:melvorD:Leech:Slash','melvorD:Coal_Ore']) for(const n of [1,10,100]) { const a=T.acts.find(a=>a.key===key); const g={k:'do',a:a.key,c:0,u:['have',em,n],p:1}, p=Q.plan([g]); Q.repair(p,Infinity,0,300); const k=p.genes.findIndex(x=>x.k==='do'&&x.u[0]==='have'&&x.u[1]===em); console.log(key,n,k<0?'no block':p.genes[k].a+' '+((p.snap[k+1][0]-p.snap[k][0])/60).toFixed(1)+' min, then '+p.snap[k+1][1].items[em].toFixed(2)) }
{ const g={k:'do',a:T.acts.find(a=>a.key==='combat:melvorD:Leech:Slash').key,c:0,u:['goal',0,0],p:1}; const p=P0.plan([g]); console.log('goal block',P0.repair(p,Infinity,0,300),p.genes.map(x=>x.k+' '+(x.a||'')+' '+(x.u||'')).join(' | ').slice(0,300),(p.T/60).toFixed(1)+' min',p.snap[p.genes.length][1].items[em]) }
