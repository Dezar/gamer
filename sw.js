const CACHE='arcade-v83';
const GAMES=['bunkersweep','loopshot','boltworks','linkloom','tintlands','mergekeep','marketacres','brickburst','chompcafe','grandstay','thrillhill','sudsempire','rollingfeast','gridbloom','holdout','lastlight','podhop','ringfort','shardlands','snackstreet','splitlane','sporeline','squadrun','sudoku'];
const ASSETS=['./','index.html','wallet.js','menu.js','boosts.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png',...GAMES.map(g=>g+'/index.html'),...GAMES.map(g=>g+'/')];
// cache:'reload' skips the browser HTTP cache so a new version always gets fresh files
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    // Network first for our own files (always newest when online), cache when offline
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}
      return res;
    }).catch(()=>caches.match(req,{ignoreSearch:true})));
    return;
  }
  // Fonts etc: cache first
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));return res;})));
});
