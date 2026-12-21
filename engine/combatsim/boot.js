const {ctx,vm}=require('./load.js');const fs=require('fs');
const run=s=>vm.runInContext(s,ctx);
module.exports=async function boot(){
 run(`loadedLangJson=new Proxy({},{get:(t,k)=>String(k)});initGameClass();`);
 for(const p of ['melvorDemo.json','melvorFull.json']){ctx.__pkg=JSON.parse(fs.readFileSync((process.env.MELVOR_GAME_DIR||'/home/user/game')+'/'+p));run('game.registerDataPackage(__pkg)');}
 run('game.postDataRegistration()');
 return {ctx,run};
};
if(require.main===module)module.exports().then(({run})=>console.log(run('game.monsters.size+" monsters, "+game.items.size+" items"'))).catch(e=>console.log('ERR',e.stack.split('\n').slice(0,6).join('\n')));
