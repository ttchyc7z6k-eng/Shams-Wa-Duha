const fs=require('fs'),p=require('path'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const d=__dirname,scripts=['profiles.js','astronomy.js','dial.js','app.js'];
const template=fs.readFileSync(p.join(d,'interface.html'),'utf8');
const manifest={name:'الشمس وضحاها',short_name:'الشمس وضحاها',description:'مزولة شمسية ثلاثية الأبعاد ومواقيت الفضائل',lang:'ar',dir:'rtl',start_url:'./',scope:'./',display:'standalone',background_color:'#101c16',theme_color:'#101c16',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]};
fs.writeFileSync(p.join(d,'manifest.webmanifest'),JSON.stringify(manifest,null,2));
const inline=scripts.map(n=>'<script>\n'+fs.readFileSync(p.join(d,n),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
fs.writeFileSync(p.join(__dirname,'Shams_Wa_Duha_V1.0.0_Preview2.html'),template.replace('<!--PWA-->','').replace('<!--SCRIPTS-->',inline));
fs.writeFileSync(p.join(d,'index.html'),template.replace('<!--PWA-->','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png">').replace('<!--SCRIPTS-->',scripts.map(n=>'<script src="'+n+'"></script>').join('\n')));
const assets=['./','./index.html',...scripts.map(n=>'./'+n),'./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
fs.writeFileSync(p.join(d,'sw.js'),`const NAME='shams-v1.0.0-preview2';const ASSETS=${JSON.stringify(assets)};self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('shams-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())))});`);
const code=scripts.slice(0,3).map(n=>fs.readFileSync(p.join(d,n),'utf8')).join('\n');
const api=new Function(code+'\nreturn {paintDial,stateAt,fiqhChoices};')();
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'};
const st=api.stateAt(Date.parse('2026-12-26T14:15:00+03:00'),loc,'sistani');
for(const [file,size] of [['icon-192.png',192],['icon-512.png',512],['apple-touch-icon.png',180]]){
 const cv=createCanvas(size,size),ctx=cv.getContext('2d');api.paintDial(ctx,size,size,st,{pitch:24,heading:0},{qibla:false});ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#101c16';ctx.fillRect(0,0,size,size);fs.writeFileSync(p.join(d,file),cv.toBuffer('image/png'))
}
console.log('Standalone preview and PWA generated.');
