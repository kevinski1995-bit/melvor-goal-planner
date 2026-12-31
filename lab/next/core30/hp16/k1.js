const js='/tmp/m17/js86i/', fs=require('fs'); const {Search}=require(js+'search.js'), {Conv}=require(js+'convert.js'); const T=JSON.parse(fs.readFileSync(js+'tables.json')); 
console.log('T keys', Object.keys(T).join(' ').slice(0,900));
const a=T.acts.find(a=>a.kind==='combat'); const b=T.acts.find(a=>a.kind!=='combat'&&a.combos&&a.combos.length>2);
const show=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k, JSON.stringify(v)?.slice(0,90)]));
console.log(show(b)); console.log(show(b.combos[2])); console.log(show(a));
