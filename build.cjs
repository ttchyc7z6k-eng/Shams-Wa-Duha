const fs=require('fs'),p=require('path'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const d=__dirname,scripts=['profiles.js','astronomy.js','astronomy-engine.js','lunar.js','dial.js','app.js'];
const template=fs.readFileSync(p.join(d,'interface.html'),'utf8');
const manifest={name:'الشمس وضحاها',short_name:'الشمس وضحاها',description:'مزولة شمسية ثلاثية الأبعاد ومواقيت الفضائل',lang:'ar',dir:'rtl',start_url:'./',scope:'./',display:'standalone',background_color:'#101c16',theme_color:'#101c16',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]};
fs.writeFileSync(p.join(d,'manifest.webmanifest'),JSON.stringify(manifest,null,2));
const inline=scripts.map(n=>'<script>\n'+fs.readFileSync(p.join(d,n),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
fs.writeFileSync(p.join(__dirname,'Shams_Wa_Duha_V1.1.5_Preview.html'),template.replace('<!--PWA-->','').replace('<!--SCRIPTS-->',inline));
// A self-contained HTML shell prevents an older service worker serving a
// new page with an old app.js during an upgrade. The independent source files
// remain in GitHub for maintenance and the Kitaban integration.
const release='1.1.5';
const pwa='<meta name="shams-release" content="'+release+'"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png">';
fs.writeFileSync(p.join(d,'index.html'),template.replace('<!--PWA-->',pwa).replace('<!--SCRIPTS-->',inline));
const assets=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./yousef-signature.webp'];
fs.writeFileSync(p.join(d,'sw.js'),`const NAME='shams-v${release}',RELEASE='${release}',ASSETS=${JSON.stringify(assets)};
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
});`);
const code=scripts.slice(0,-1).map(n=>fs.readFileSync(p.join(d,n),'utf8')).join('\n');
const api=new Function(code+'\nreturn {paintDial,stateAt,fiqhChoices};')();
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'};
const st=api.stateAt(Date.parse('2026-12-26T14:15:00+03:00'),loc,'sistani');
for(const [file,size] of [['icon-192.png',192],['icon-512.png',512],['apple-touch-icon.png',180]]){
 if(fs.existsSync(p.join(d,file))&&!process.argv.includes('--icons'))continue;
 const cv=createCanvas(size,size),ctx=cv.getContext('2d');api.paintDial(ctx,size,size,st,{pitch:24,heading:0},{qibla:false});ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#101c16';ctx.fillRect(0,0,size,size);fs.writeFileSync(p.join(d,file),cv.toBuffer('image/png'))
}
console.log('Standalone preview and PWA generated.');
