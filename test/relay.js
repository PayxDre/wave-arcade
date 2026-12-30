// Runs the backup relay on Cloudflare's own runtime (port 8787)
const {Miniflare}=require('../vendor/node_modules/miniflare');const fs=require('fs');
const o={modules:true,script:fs.readFileSync(__dirname+'/../relay/worker.js','utf8'),durableObjects:{ROOMS:{className:'Room',useSQLite:true}},compatibilityDate:'2026-01-01'};
(async()=>{let m;for(const opt of [{port:8787,host:'127.0.0.1',workers:[{name:'relay',...o}]},{port:8787,host:'127.0.0.1',...o}])try{m=new Miniflare(opt);console.log('relay',String(await m.ready));return}catch(e){console.log('relay option failed:',e.message.slice(0,700))}process.exit(1)})();
