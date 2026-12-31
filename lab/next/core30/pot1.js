'use strict'
/* all potions of the tables: which actions can use them, what they do, charges, and what their recipe asks for */
const fs=require('fs'),T=JSON.parse(fs.readFileSync('/tmp/m17/js79l/tables.json'));const by=new Map();
for(const a of T.acts) for(const c of a.combos||[]) if(c.pot&&!c.tabs.length&&!(c.cons||[]).length&&!c.gl){const n=T.items[c.pot[0]]; if(!by.has(n)) by.set(n,{pot:c.pot,mods:JSON.stringify(c.mods),acts:new Map(),reqs:JSON.stringify(c.reqs)}); const z=by.get(n); const s=T.skills[a.skill].split(':')[1]; z.acts.set(s,(z.acts.get(s)||0)+1)}
for(const [n,z] of [...by].sort((a,b)=>a[0]<b[0]?-1:1)) console.log(n.split(':')[1].padEnd(34),JSON.stringify(z.pot).padEnd(16),z.mods.slice(0,110).padEnd(60),[...z.acts].map(x=>x.join(' ')).join(', ').slice(0,60),z.reqs.slice(0,60))
