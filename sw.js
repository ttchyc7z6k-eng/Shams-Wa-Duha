const NAME='shams-v1.1.5',RELEASE='1.1.5',ASSETS=["./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./yousef-signature.webp"];
const scope=new URL(self.registration.scope),shell=new URL('index.html',scope).href,root=scope.href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(NAME);
 const response=await fetch(shell+'?release='+RELEASE,{cache:'no-store'});
 if(!response.ok||!(await response.clone().text()).includes('name="shams-release" content="'+RELEASE+'"'))throw new Error('Shams release not ready');
 await cache.put(shell,response.clone());await cache.put(root,response);
 await Promise.all(ASSETS.map(async path=>{const url=new URL(path,scope).href,r=await fetch(url,{cache:'reload'});if(!r.ok)throw new Error('Asset unavailable: '+path);await cache.put(url,r)}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(key=>key.startsWith('shams-')&&key!==NAME).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(req.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname)){
  event.respondWith((async()=>{try{const r=await fetch(req,{cache:'no-store'});if(r.ok)return r;throw new Error('Offline');}catch{const c=await caches.open(NAME);return (await c.match(shell))||Response.error();}})());return;
 }
 event.respondWith((async()=>{const c=await caches.open(NAME);return (await c.match(req))||fetch(req);})());
});