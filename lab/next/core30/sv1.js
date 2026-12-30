// a file of SAVE1 of logic.js in the format of recheck.js and xp2.js: node sv1.js <in> <out> [name]
const fs=require('fs'),d=JSON.parse(fs.readFileSync(process.argv[2]));fs.writeFileSync(process.argv[3],JSON.stringify({...d.plan,state:d.state,goals:d.goals,pools:d.pools,name:process.argv[4]||'x'}));
