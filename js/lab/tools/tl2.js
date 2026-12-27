const T=JSON.parse(require('fs').readFileSync(process.argv[2]+'tables.json'));
const nm=i=>T.items[i];
const C=T.acts.filter(a=>a.kind==='combat'); console.log('combat acts',C.length);
const pat={}; for(const a of C){ const k=a.key.replace(/[A-Z][A-Za-z_0-9]*/g,'X').replace(/\d+/g,'n'); pat[k]=pat[k]||[0,a]; pat[k][0]++ } for(const k in pat){ const {gear,boost,combos,...b}=pat[k][1]; console.log(k,pat[k][0],JSON.stringify(b).slice(0,330)) }
console.log(Object.keys(T.mon).map(k=>k.replace(/[A-Z][A-Za-z_0-9]*/g,'X')).reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{}));
console.log('slay',JSON.stringify(T.slay).slice(0,600));
console.log('T.rich',JSON.stringify(T.rich),'event',JSON.stringify(T.event).slice(0,300));
