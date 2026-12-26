const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const api=new Function(['profiles.js','astronomy.js','dial.js'].map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n')+'\nreturn {paintDial,stateAt,schedule};')();
for(const f of ['NotoSansArabic-Regular.ttf','NotoSansArabic-Bold.ttf'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/'+f,'Noto Sans Arabic');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','DejaVu Sans');
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'},W=520,H=1100;
function review(t,sim=false,kitaban=false,compass=false){
 const s=api.stateAt(Date.parse(t),loc,'sistani'),cv=createCanvas(W,H),c=cv.getContext('2d');
 c.fillStyle='#101c16';c.fillRect(0,0,W,H);
 const gold='#e9cd92',ink='#f4e8c9',cyan='#9cf1df',gray='#b9cfbb',line='#bfa16a80',left=17,right=W-left,ww=right-left;
 function txt(t,x,y,size,color=gold,bold=false,arabic=true){c.save();c.direction=arabic?'rtl':'ltr';c.font=(bold?'bold ':'')+size+'px '+(arabic?'"Noto Sans Arabic"':'"DejaVu Sans"');c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);c.restore()}
 function box(x,y,w,h,r=10,fill='#14291e',stroke=line){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
 function ln(x,y,x2,y2){c.strokeStyle=line;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 let y=12;
 if(kitaban){box(54,y,412,43,10,'#0c211c');box(58,y+4,202,35,7,'#dbc18b',null);txt('الشمس وضحاها',159,y+22,16,'#13271e',true);txt('مواقيت الصلاة',361,y+22,16,gold,true);y+=48}
 const D=createCanvas(480,470);api.paintDial(D.getContext('2d'),480,470,s,{pitch:24,heading:0},{qibla:false});c.drawImage(D,(W-480)/2,y);
 y+=470;const time=new Intl.DateTimeFormat('en-GB',{timeZone:loc.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(s.t);
 if(sim){box(left,y,ww,104,11);box(left+7,y+6,ww*.47,29,6,'#1b3526');box(left+ww*.5,y+6,ww*.485,29,6,'#1b3526');txt(time,left+ww*.24,y+21,15,ink,false,false);txt('27 Dec 2026',left+ww*.75,y+21,15,ink,false,false);
  const h=+time.slice(0,2),m=+time.slice(3,5),u=(h*60+m)/1439;box(left+10,y+47,ww-20,5,3,'#bda167',null);c.beginPath();c.arc(left+10+(ww-20)*u,y+49,9,0,Math.PI*2);c.fillStyle='#fff';c.fill();
  box(left+7,y+63,55,34,7,'#193326',cyan);txt('▶',left+34,y+80,18,cyan,true,false);box(left+68,y+63,ww*.39,34,7,'#193326');txt('▶  ×600',left+68+ww*.195,y+80,15,ink,false,false);box(left+74+ww*.39,y+63,ww-81-ww*.39,34,7,'#bda167',null);txt('العودة إلى الآن',left+74+ww*.39+(ww-81-ww*.39)/2,y+80,14,'#101c16',true);y+=112;
 }
 txt(time,W/2+(sim?25:0),y+12,21,gold,true,false);if(sim)txt('محاكاة',W/2-48,y+12,14,'#ffa668');y+=34;
 box(47,y,426,33,8,'#12271a','#bfa16a50');txt('حساب الفضائل بحسب فتاوى المرجع: السيستاني',W/2,y+16,14,gold);txt('⌄',64,y+16,16,gold,false,false);y+=42;
 let status=[];if(s.adhan)status.push(['حان الآن موعد أذان '+s.adhan[0],s.adhan[2]]);if(s.active.length)status.push(...s.active.map(a=>['فضيلة '+a[0],a[3]]));else if(!s.adhan)status.push([s.natural,gray]);if(s.nightThird&&!status.some(a=>a[0]===s.nightThird))status.push([s.nightThird,gray]);if(s.midnight&&!status.some(a=>a[0]==='منتصف الليل الشرعي'))status.push(['منتصف الليل الشرعي','#ffa668']);
 const dataHeight=Math.max(74,status.length*22+20),fracW=ww*.357;
 box(left,y,ww,39+dataHeight,11);box(W/2-58,y+6,116,27,15,'#1b3023');txt('القبلة',W/2-15,y+20,15,ink);box(W/2+16,y+13,30,14,8,'#59675b',null);c.beginPath();c.arc(W/2+38,y+20,6,0,Math.PI*2);c.fillStyle='#f5f5e9';c.fill();
 ln(left,y+39,right,y+39);box(left+fracW+1,y+40,ww-fracW-2,dataHeight-1,7,'#070a08',null);
 status.forEach(([v,col],i)=>txt(v,left+fracW+(ww-fracW)/2,y+39+dataHeight/2+(i-(status.length-1)/2)*22,15,col,true));
 txt(s.frac===null?'—':s.frac+'/7',left+fracW/2,y+39+dataHeight/2-14,28,s.t<s.s.transit||!s.sunAbove?'#a9afaa':cyan,true,false);txt('طول ظل الشاخص',left+fracW/2,y+39+dataHeight/2+9,13,gold);if(s.sunAbove)txt('الظل الفعلي: '+(s.p.shadow*7).toFixed(1)+'/7',left+fracW/2,y+39+dataHeight/2+27,11,gold);y+=39+dataHeight+10;
 ln(left,y,right,y);ln(left,y+37,right,y+37);ln(194,y+5,194,y+32);ln(388,y+5,388,y+32);txt('27 ديسمبر 2026',105,y+19,14,gold,true);txt('١٧ رجب ١٤٤٨ هـ',290,y+19,14,gold,true);txt('الأحد',446,y+19,14,gold,true);y+=46;
 const tileW=(ww-21)/4;for(const [i,label,ico,sub] of [[0,'الإعدادات','⚙',''],[1,'المحاكاة','▷▷',''],[2,'زاوية الرؤية','◇','مثبتة'],[3,'الموقع','⌖','الكويت']]){const x=left+i*(tileW+7);box(x,y,tileW,68,9,'#182e22',sim&&i===1?cyan:line);if(i===3){const m=x+tileW/2; c.strokeStyle=gold;c.lineWidth=1.8;c.beginPath();c.moveTo(m,y+26);c.bezierCurveTo(m-15,y+10,m-8,y+4,m,y+4);c.bezierCurveTo(m+8,y+4,m+15,y+10,m,y+26);c.stroke();c.beginPath();c.arc(m,y+12,3,0,Math.PI*2);c.stroke()}else txt(ico,x+tileW/2,y+17,23,gold,true,false);txt(label,x+tileW/2,y+39,13,ink);if(sub)txt(sub,x+tileW/2,y+56,11,gold)}
 y+=76;box(right-147,y,147,35,8,'#193326',compass?cyan:line);txt(compass?'إيقاف البوصلة':'تشغيل البوصلة',right-73,y+17,14,compass?cyan:gold,true);if(compass){txt('بانتظار القراءة',left+110,y+17,12,gray);y+=43;box(left,y,ww,42,8);txt('تصحيح البوصلة',right-83,y+21,14,gold);box(left+8,y+6,34,30,7);txt('−',left+25,y+21,21,gold,false,false);box(left+48,y+6,70,30,7);txt('-20',left+83,y+21,16,ink,true,false);box(left+124,y+6,34,30,7);txt('+',left+141,y+21,21,gold,false,false);y+=43}else y+=43;
 if(kitaban){ln(left,y,right,y);const labels=['عن التطبيق','الهلال','الإعدادات','القبلة','التقويم','الرئيسية'];labels.forEach((l,i)=>txt(l,left+(i+.5)*ww/6,y+23,12,i===5?gold:gray,true));txt('v23.0.0',W/2,y+49,12,gold,false,false);y+=65}else{txt('الشمس وضحاها',W/2,y+16,22,gold,true);txt('فكرة وتطوير: يوسف العبدالمحسن',W/2,y+41,13,gray);txt('V1.0.1  ↻',W/2,y+62,12,gold,false,false);y+=76}
 const out=createCanvas(W,Math.max(y+5,H));out.getContext('2d').fillStyle='#101c16';out.getContext('2d').fillRect(0,0,W,out.height);out.getContext('2d').drawImage(cv,0,0);return out;
}
const day=review('2026-12-27T08:35:00+03:00',true),night=review('2026-12-27T03:05:00+03:00',false,true,true);
let c=createCanvas(W*2+20,Math.max(day.height,night.height));let ctx=c.getContext('2d');ctx.fillStyle='#091811';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(day,0,0);ctx.drawImage(night,W+20,0);fs.writeFileSync(__dirname+'/Shams_Kitaban_Review_V1.0.1_V23.0.0.png',c.toBuffer('image/png'));
