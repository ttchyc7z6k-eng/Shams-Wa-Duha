const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const src=['profiles.js','astronomy.js','dial.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {paintDial,stateAt,fiqhChoices,solarDay};')();
for(const f of ['NotoSansArabic-Regular.ttf','NotoSansArabic-Bold.ttf'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/'+f,'Noto Sans Arabic');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','DejaVu Sans');
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'},W=720,H=1190;
function render(t,qibla,picker=false){
 const s=api.stateAt(Date.parse(t),loc,'sistani'),cv=createCanvas(W,H),c=cv.getContext('2d'),D=createCanvas(632,620);
 c.fillStyle='#101c16';c.fillRect(0,0,W,H);
 const bg=c.createRadialGradient(W/2,360,20,W/2,420,700);bg.addColorStop(0,'#1b3526');bg.addColorStop(1,'#101c16');c.fillStyle=bg;c.fillRect(0,0,W,H);
 api.paintDial(D.getContext('2d'),D.width,D.height,s,{pitch:24,heading:0},{qibla});c.drawImage(D,(W-D.width)/2,12);
 const tx=(t,x,y,size,color='#ebd4a6',weight=500,rtl=false)=>{c.save();c.font=(weight>=650?'bold ':'')+size+'px '+(rtl?'"Noto Sans Arabic"':'"DejaVu Sans"');c.textAlign='center';c.textBaseline='middle';c.direction=rtl?'rtl':'ltr';c.fillStyle=color;c.fillText(t,x,y);c.restore()};
 function rect(x,y,w,h,r,fill='#14291e',stroke='#bfa16a80'){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke()}
 function ln(x,y,x2,y2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle='#bfa16a66';c.lineWidth=1;c.stroke()}
 const left=27,right=W-left,width=right-left;
 // The authority caption appears directly beneath the dial, not inside settings.
 rect(117,637,486,51,12,'#12271a','#bfa16a50');tx('حساب الفضائل بحسب فتاوى المرجع: السيستاني',360,661,19,'#e9cd92',500,true);tx('⌄',139,661,21,'#e9cd92');
 let y=712;rect(left,y,width,127,14);let label=s.active.map(a=>'فضيلة '+a[0]).join(' · ')||s.natural;tx(label,360,y+24,23,s.active.length?s.active[0][3]:'#b9cfbb',700,true);ln(left,y+46,right,y+46);
 let ncol=qibla?3:2,w=width/ncol;
 tx(s.frac===null?'—':s.frac+'/7',left+w/2,y+74,35,'#9cf1df',700);tx('طول ظل الشاخص',left+w/2,y+107,16,'#e9cd92',500,true);
 if(qibla){ln(left+w,y+46,left+w,y+126);tx(s.guide.angle.toFixed(1).replace(/\.0$/,'')+'°',left+w*1.5,y+74,33,'#9cf1df',700);tx('يمين عكس الظل',left+w*1.5,y+107,16,'#e9cd92',500,true)}
 ln(left+w*(ncol-1),y+46,left+w*(ncol-1),y+126);
 const qx=left+w*(ncol-.5);
 tx('القبلة',qx+24,y+73,20,qibla?'#9cf1df':'#e9cd92',700,true);c.beginPath();c.roundRect(qx-61,y+60,43,24,12);c.fillStyle=qibla?'#399f85':'#59675b';c.fill();c.beginPath();c.arc(qx-49+(qibla?19:0),y+72,9,0,Math.PI*2);c.fillStyle='#e9f8e9';c.fill();if(qibla)tx('اتجه عكس الظل أولًا',qx,y+107,14,'#e9cd92',500,true);
 y+=149;ln(left,y,right,y);tx('26 ديسمبر 2026',148,y+25,18,'#e9cd92',600,true);tx('١٦ رجب ١٤٤٨ هـ',385,y+25,18,'#e9cd92',600,true);tx('السبت',608,y+25,18,'#e9cd92',600,true);ln(left,y+50,right,y+50);ln(266,y+7,266,y+43);ln(516,y+7,516,y+43);
 y+=72;const tileW=(width-3*12)/4;
 for(const [i,label,ico] of [[0,'الإعدادات','⚙'],[1,'المحاكاة','▷▷'],[2,'زاوية الرؤية','◇'],[3,'الموقع','⌖']]){
  const x=left+i*(tileW+12),mid=x+tileW/2;rect(x,y,tileW,89,12);
  if(i===3){const yy=y+22;c.strokeStyle='#e4c98d';c.lineWidth=2;c.beginPath();c.moveTo(mid,yy+17);c.bezierCurveTo(mid-4,yy+12,mid-11,yy+6,mid-11,yy-2);c.arc(mid,yy-2,11,Math.PI,0);c.bezierCurveTo(mid+11,yy+6,mid+4,yy+12,mid,yy+17);c.stroke();c.beginPath();c.arc(mid,yy-2,4,0,Math.PI*2);c.stroke()}else tx(ico,mid,y+25,28,'#e4c98d');
  tx(label,mid,y+57,17,'#f4e8c9',500,true);if(i===3||i===2)tx(i===3?'الكويت':'مثبتة',mid,y+77,13,'#e9cd92',500,true)
 }
 tx('الشمس وضحاها',360,y+126,26,'#e9cd92',700,true);tx('فكرة وتطوير: يوسف العبدالمحسن',360,y+159,16,'#b4c8b7',500,true);tx('V1.0.0  ↻',360,y+187,14,'#b4c8b7');
 if(picker){
  c.fillStyle='#020b07b8';c.fillRect(0,0,W,H);const x=28,dy=82,ww=664,hh=1020;rect(x,dy,ww,hh,20,'#14291e','#bfa16a');tx('اختيار المرجع',360,dy+45,27,'#e9cd92',700,true);tx('×',x+28,dy+45,32,'#e9cd92');
  api.fiqhChoices.forEach(([id,g],i)=>{let yy=dy+83+i*70;rect(x+21,yy,ww-42,61,11,id==='sistani'?'#293c29':'#1b3526',id==='sistani'?'#e9cd92':'#91aaa849');c.save();c.direction='rtl';c.textAlign='right';c.textBaseline='middle';c.font=(id==='sistani'?'bold ':'')+'23px "Noto Sans Arabic"';c.fillStyle=id==='sistani'?'#e9cd92':'#f4e8c9';c.fillText(g.ar,x+ww-39,yy+30);c.restore();if(id==='sistani')tx('✓',x+46,yy+30,25,'#e9cd92',700)})
 }
 return cv;
}
const day=render('2026-12-26T12:45:12+03:00',true);
const picker=render('2026-12-26T12:45:12+03:00',true,true);
const review=createCanvas(W*2+26,H),rc=review.getContext('2d');rc.fillStyle='#0b1810';rc.fillRect(0,0,review.width,H);rc.drawImage(day,0,0);rc.drawImage(picker,W+26,0);fs.writeFileSync(__dirname+'/Shams_V1.0.0_Preview2_Layout.png',review.toBuffer('image/png'));
const night=render('2026-12-26T22:00:00+03:00',false);fs.writeFileSync(__dirname+'/Shams_V1.0.0_Preview2_Night.png',night.toBuffer('image/png'));
// Actual renderer in four solar positions near sunset.
const a=api.stateAt(Date.parse('2026-12-27T15:00:00+03:00'),loc,'sistani'),set=a.s.set;
const seq=createCanvas(1200,380),sc=seq.getContext('2d');sc.fillStyle='#101c16';sc.fillRect(0,0,1200,380);
[-75,-12,-2,5].forEach((d,i)=>{const s=api.stateAt(set+d*60000,loc,'sistani'),v=createCanvas(288,288);api.paintDial(v.getContext('2d'),288,288,s,{pitch:24,heading:0},{qibla:false});sc.drawImage(v,6+i*300,8);sc.font='18px "DejaVu Sans"';sc.fillStyle='#e9cd92';sc.textAlign='center';sc.fillText(new Intl.DateTimeFormat('en-GB',{timeZone:loc.zone,hour:'2-digit',minute:'2-digit'}).format(s.t),150+i*300,323);sc.font='15px "DejaVu Sans"';sc.fillStyle='#b4c8b7';sc.fillText('Altitude '+(s.p.alt*180/Math.PI).toFixed(1)+'°',150+i*300,350)});
fs.writeFileSync(__dirname+'/Shams_V1.0.0_Preview2_Sunset.png',seq.toBuffer('image/png'));
