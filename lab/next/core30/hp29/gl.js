const fs=require('fs'); const T=JSON.parse(fs.readFileSync('/tmp/m17/dist_728/tables.json')); console.log(Object.keys(T).slice(0,80).join(' ').slice(0,900));
console.log('goals' in T, T.goals && Object.keys(T.goals).length, T.mids && T.mids.slice(0,3), T.mskill && T.mskill.slice(0,5), T.skills && T.skills.slice(0,4));
if (T.goals) for (const n of ['item_Dragon_Bones','mast_Death_Rune50','dung_Bandit_Base_5','pool_Astrology_95','item_Bobs_Rake']) console.log(n, JSON.stringify(T.goals[n]).slice(0,300));
