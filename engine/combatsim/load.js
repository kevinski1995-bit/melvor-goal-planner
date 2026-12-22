const vm=require('vm'),fs=require('fs');
const G=(process.env.MELVOR_GAME_DIR||'/home/user/game')+'/';
function any(name='any'){const f=function(){return any()};return new Proxy(f,{get(t,p){if(p===Symbol.toPrimitive)return()=>'';if(p==='then')return undefined;if(p===Symbol.iterator)return function*(){};if(p==='length')return 0;if(p in t&&p!=='name')return t[p];return any()},set(){return true},construct(){return any()},apply(){return any()},has(){return true}});}
const ctx={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},queueMicrotask,performance,URL,TextEncoder,TextDecoder,structuredClone,Intl,fetch:async(u)=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(G+u.replace('assets/data/','').split('?')[0]))})};
ctx.window=ctx;ctx.parent=ctx;ctx.top=ctx;ctx.checkFileVersion=()=>{};ctx.gonative=any();ctx.self=ctx;ctx.globalThis=ctx;
const store={};ctx.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};ctx.sessionStorage=ctx.localStorage;
for(const n of ['document','$','jQuery','Swal','tippy','PIXI','Sortable','PetiteVue','Velocity','ifvisible','PlayFab','PlayFabClientSDK','fflate','Dexie','dagre','mitt','Fuse','One','customElements','navigator','location','history','screen','nativeManager','Capacitor','cordova','sidebar','Minibar','basis','pako']) ctx[n]=any(n);
ctx.mitt=()=>{const all=new Map();return{all,on(t,h){all.has(t)?all.get(t).push(h):all.set(t,[h])},off(t,h){const l=all.get(t);if(l){if(h){const i=l.indexOf(h);if(i>=0)l.splice(i,1)}else all.set(t,[])}},emit(t,e){(all.get(t)||[]).slice().forEach(h=>h(e))}}};
ctx.HTMLElement=class{};for(const n of ["HTMLTemplateElement","HTMLDivElement","HTMLSpanElement","HTMLImageElement","HTMLButtonElement","HTMLInputElement","SVGElement","Node","Text"])ctx[n]=class{};ctx.DocumentFragment=class{};ctx.Element=class{};ctx.Image=class{};ctx.Event=class{};ctx.CustomEvent=class{};ctx.MutationObserver=class{observe(){}};ctx.ResizeObserver=class{observe(){}};ctx.IntersectionObserver=class{observe(){}};
ctx.addEventListener=()=>{};ctx.removeEventListener=()=>{};ctx.requestAnimationFrame=()=>0;ctx.matchMedia=()=>({matches:false,addEventListener(){}});
vm.createContext(ctx);
const order=fs.readFileSync(__dirname+'/script_order.txt','utf8').trim().split('\n');
let fails=[];
for(const f of order){try{let src=fs.readFileSync(G+'js/'+f,'utf8');if(f==='cloudManager.js')src=src.replace('const cloudManager = (() => {','const cloudManager = {hasFullVersionEntitlement:true,hasTotHEntitlement:false,hasTotHEntitlementAndIsEnabled:false,hasAoDEntitlement:false,hasAoDEntitlementAndIsEnabled:false,hasItAEntitlement:false,hasItAEntitlementAndIsEnabled:false,hasExpansionEntitlement:false,hasExpansionEntitlementAndIsEnabled:false,isBirthdayEvent2023Active:()=>false,isAprilFoolsEvent2024Active:()=>false,isTest:false,log(){},setStatus(){}}; const _cmOrig = (() => {');vm.runInContext(src,ctx,{filename:f})}catch(e){fails.push(f+': '+e.message.slice(0,150))}}
ctx.__any=any;module.exports={ctx,fails,vm};
if(require.main===module){console.log(fails.length,'fails');fails.forEach(x=>console.log(x));}
