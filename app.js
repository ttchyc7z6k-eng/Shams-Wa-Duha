/* Local application state and controls. No network calls, no tracking. */
const $=id=>document.getElementById(id),VERSION='1.0.0',KEY='shams-v1-prefs',defaultLoc={ar:'الكويت',en:'Kuwait',lat:29.27,lon:48.02,zone:'Asia/Kuwait'};
const cities=[
['الكويت','Kuwait',29.27,48.02,'Asia/Kuwait'],['المنامة','Manama',26.22,50.59,'Asia/Bahrain'],['الرياض','Riyadh',24.71,46.68,'Asia/Riyadh'],['القطيف','Qatif',26.56,50,'Asia/Riyadh'],['الدمام','Dammam',26.42,50.09,'Asia/Riyadh'],['الأحساء','Al-Ahsa',25.38,49.59,'Asia/Riyadh'],['جدة','Jeddah',21.54,39.17,'Asia/Riyadh'],['مكة','Makkah',21.42,39.83,'Asia/Riyadh'],['المدينة المنورة','Medina',24.47,39.61,'Asia/Riyadh'],['الدوحة','Doha',25.29,51.53,'Asia/Qatar'],['دبي','Dubai',25.2,55.27,'Asia/Dubai'],['أبوظبي','Abu Dhabi',24.45,54.38,'Asia/Dubai'],['مسقط','Muscat',23.59,58.4,'Asia/Muscat'],['بغداد','Baghdad',33.31,44.37,'Asia/Baghdad'],['البصرة','Basra',30.51,47.81,'Asia/Baghdad'],['النجف','Najaf',32,44.33,'Asia/Baghdad'],['كربلاء','Karbala',32.62,44.02,'Asia/Baghdad'],['بيروت','Beirut',33.89,35.5,'Asia/Beirut'],['دمشق','Damascus',33.51,36.29,'Asia/Damascus'],['عمّان','Amman',31.95,35.93,'Asia/Amman'],['القاهرة','Cairo',30.04,31.24,'Africa/Cairo'],['طهران','Tehran',35.69,51.39,'Asia/Tehran'],['مشهد','Mashhad',36.3,59.61,'Asia/Tehran'],['قم','Qom',34.64,50.88,'Asia/Tehran'],['إسطنبول','Istanbul',41.01,28.98,'Europe/Istanbul'],['لندن','London',51.51,-.13,'Europe/London'],['بريستول','Bristol',51.45,-2.59,'Europe/London'],['باريس','Paris',48.86,2.35,'Europe/Paris'],['تورونتو','Toronto',43.65,-79.38,'America/Toronto'],['نيويورك','New York',40.71,-74.01,'America/New_York'],['لوس أنجلوس','Los Angeles',34.05,-118.24,'America/Los_Angeles'],['سيدني','Sydney',-33.87,151.21,'Australia/Sydney'],['جاكرتا','Jakarta',-6.2088,106.8456,'Asia/Jakarta'],['سورابايا','Surabaya',-7.2575,112.7521,'Asia/Jakarta'],['سنغافورة','Singapore',1.3521,103.8198,'Asia/Singapore'],['كوالالمبور','Kuala Lumpur',3.139,101.6869,'Asia/Kuala_Lumpur'],['ترومسو','Tromsø',69.6492,18.9553,'Europe/Oslo']
].map(([ar,en,lat,lon,zone])=>({ar,en,lat,lon,zone}));
let prefs={loc:defaultLoc,auto:true,lang:'ar',fiqh:'sistani',hijri:0,hijriBase:0,hijriHistory:[],pitch:24,yaw:0,declination:0,qibla:false};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}if(!prefs.loc||!valid(prefs.loc.lat)||!valid(prefs.loc.lon))prefs.loc=defaultLoc;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}};
const tr=(a,b)=>prefs.lang==='ar'?a:b, locName=()=>prefs.loc[prefs.lang]||prefs.loc.ar;
let sim=false,simT=Date.now(),dir=0,simSpeed=60,unlocked=false,compassOn=false,heading=0,gotHeading=false,lastFrame=performance.now(),lastDraw=0,force=true,geoToken=0;
const currentTime=()=>sim?simT:Date.now();
function setLoc(loc,auto){prefs.loc=loc;prefs.auto=auto;save();fillLocation();force=true;updateNow()}
function addOption(select,text,value){const o=document.createElement('option');o.textContent=text;o.value=value;select.append(o)}
function populate(){
 document.documentElement.lang=prefs.lang;document.documentElement.dir=prefs.lang==='ar'?'rtl':'ltr';
 for(const el of document.querySelectorAll('[data-ar]'))el.textContent=el.dataset[prefs.lang];
 $('lang').value=prefs.lang;$('declination').value=prefs.declination;$('hijriOffset').value=prefs.hijri;
 $('city').replaceChildren();cities.forEach((c,i)=>addOption($('city'),c[prefs.lang],i));
 $('marja').replaceChildren();fiqhChoices.forEach(([id,g])=>addOption($('marja'),g[prefs.lang],id));$('marja').value=prefs.fiqh;sourceNote();updateHomeFiqh();fillLocation();updateControls();force=true
}
function fillLocation(){$('lat').value=prefs.loc.lat;$('lon').value=prefs.loc.lon;$('zone').value=prefs.loc.zone;$('locationName').textContent=locName();let i=cities.findIndex(c=>c.ar===prefs.loc.ar);if(i>=0)$('city').value=i}
function sourceNote(){const g=getFiqh(prefs.fiqh);$('sourceNote').textContent=[g[prefs.lang==='ar'?'source':'sourceEn'],g[prefs.lang==='ar'?'note':'noteEn'],prefs.fiqh==='unified'?tr('فضيلة العصر لا تشمل الخامنئي في التوقيت الموحّد.','Unified Asr excludes Khamenei.'):null].filter(Boolean).join(' — ')}
function updateHomeFiqh(){
 const g=getFiqh(prefs.fiqh);
 $('marjaCaption').textContent=legacyGroupIds.includes(prefs.fiqh)?tr('اختر المرجع من مجموعتك السابقة','Choose your individual authority'):prefs.fiqh==='unified'?tr('التوقيت الموحّد · فضيلة العصر لا تشمل الخامنئي','Unified timing · Asr excludes Khamenei'):tr('حساب الفضائل بحسب فتاوى المرجع: ','Fathilah rulings: ')+g[prefs.lang];
}
function selectFiqh(id){
 if(!fiqhChoiceIds.includes(id))return;
 prefs.fiqh=id;save();$('marja').value=id;sourceNote();updateHomeFiqh();force=true;updateNow();
}
function homeFiqhChooser(){
 const list=$('homeMarjaList');list.replaceChildren();let selected=null;
 for(const [id,g] of fiqhChoices){
  const b=document.createElement('button'),label=document.createElement('span'),mark=document.createElement('b');
  b.type='button';b.className='pickRow';b.setAttribute('aria-pressed',String(prefs.fiqh===id));label.textContent=g[prefs.lang];mark.textContent=prefs.fiqh===id?'✓':'';b.append(label,mark);b.onclick=()=>{selectFiqh(id);closeDialog($('homeMarjaDialog'));$('marjaBtn').focus({preventScroll:true})};list.append(b);if(prefs.fiqh===id)selected=b;
 }
 openDialog('homeMarjaDialog');if(selected&&selected.scrollIntoView)selected.scrollIntoView({block:'nearest'});
}
function updateControls(){
 $('qToggle').setAttribute('aria-pressed',String(prefs.qibla));$('viewBtn').setAttribute('aria-pressed',String(unlocked));$('lockText').textContent=unlocked?tr('مفتوحة','Unlocked'):tr('مثبتة','Locked');$('dial').classList.toggle('unlocked',unlocked);
 $('simBtn').setAttribute('aria-pressed',String(sim));$('simPanel').hidden=!sim;
 $('compass').setAttribute('aria-pressed',String(compassOn));$('compass').textContent=compassOn?tr('إيقاف البوصلة','Disable compass'):tr('تشغيل البوصلة','Enable compass');
 $('back').setAttribute('aria-pressed',String(dir<0));$('pause').setAttribute('aria-pressed',String(dir===0));$('forward').setAttribute('aria-pressed',String(dir>0))
}
function offsetOn(day){let n=Date.parse(day+'T00:00:00Z');for(let i=prefs.hijriHistory.length-1;i>=0;i--)if(prefs.hijriHistory[i].from<=n)return prefs.hijriHistory[i].offset;return prefs.hijriBase??prefs.hijri}
function clockText(t){const p=fmtParts(t,prefs.loc.zone);return pad(p.hour)+':'+pad(p.minute)}
function naturalText(n){let map={'قبل الزوال':'Before solar noon','الزوال':'Solar noon','بعد الزوال':'After solar noon','الفجر الصادق':'True dawn','الثلث الأول من الليل':'First third of night','الثلث الثاني من الليل':'Second third of night','الثلث الأخير من الليل':'Last third of night','منتصف الليل الشرعي':'Islamic midnight','الشروق أو الغروب':'Sunrise or sunset','الليل':'Night'};return tr(n,map[n]||n)}
const prayerEn={'الفجر':'Fajr','الظهر':'Dhuhr','العصر':'Asr','المغرب':'Maghrib','العشاء':'Isha','صلاة الليل':'Night prayer'};
function makeSpan(s,c){let e=document.createElement('span');e.textContent=s;e.style.color=c;return e}
function stateText(s){
 $('phase').replaceChildren();
 if(s.active.length){for(const [name,, ,color] of s.active)$('phase').append(makeSpan(tr('فضيلة '+name,prayerEn[name]+' Fathilah'),color))}
 else $('phase').append(makeSpan(naturalText(s.natural),'#b9cfbb'));
 if(s.alignment!=='none')$('phase').append(makeSpan(s.alignment==='shadow'?tr('القبلة باتجاه الظل','Qibla along shadow'):tr('القبلة باتجاه الشمس','Qibla toward Sun'),'#9cf1df'));
 $('fraction').textContent=s.frac===null?'—':s.frac+'/7';
 $('angleCell').hidden=!prefs.qibla;$('angleValue').textContent=s.guide.defined?s.guide.angle.toFixed(1).replace(/\.0$/,'')+'°':'—';
 if(s.guide.defined){const side=s.guide.delta>=0?tr('يمين','right'):tr('يسار','left');$('angleText').textContent=s.alignment==='shadow'?tr('باتجاه الظل','Along shadow'):s.alignment==='sun'?tr('عكس الظل','Opposite shadow'):prefs.lang==='ar'?side+(s.guide.reverse?' عكس الظل':' الظل'):(s.guide.reverse?'Opposite shadow, ':'From shadow, ')+side}
 else $('angleText').textContent=tr('لا ظل شمسي قابل للقياس','No measurable solar shadow');
 $('guideHint').textContent=prefs.qibla&&s.guide.defined&&s.guide.reverse?tr('اتجه عكس الظل أولًا','Face away from shadow first'):'';
 const d=new Date(s.t),l=prefs.lang==='ar'?'ar-KW-u-nu-latn':'en-GB';$('weekday').textContent=new Intl.DateTimeFormat(l,{timeZone:prefs.loc.zone,weekday:'long'}).format(d);
 $('greg').textContent=new Intl.DateTimeFormat(l,{timeZone:prefs.loc.zone,day:'numeric',month:'long',year:'numeric'}).format(d);
 $('hijri').textContent=new Intl.DateTimeFormat(tr('ar-KW-u-ca-islamic-civil-nu-arab','en-GB-u-ca-islamic-civil'),{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(Date.parse(s.date+'T00:00:00Z')+offsetOn(s.date)*D));
 $('notice').hidden=!s.unavailable;$('notice').textContent=tr('بعض الظواهر الفلكية غير متحققة في هذا اليوم؛ لا تُعيَّن لها أوقات افتراضية.','Some solar events do not occur on this date; no synthetic times are assigned.');
 $('simBanner').hidden=!sim;$('simBanner').textContent=tr('محاكاة · ','Simulation · ')+clockText(s.t)+(dir===0?'':(' · ×'+simSpeed+(dir<0?' ◀':' ▶')));
}
function syncSimulation(){if(!sim)return;const p=fmtParts(simT,prefs.loc.zone);if(document.activeElement!==$('simDate'))$('simDate').value=localDate(simT,prefs.loc.zone);if(document.activeElement!==$('simTime'))$('simTime').value=pad(p.hour)+':'+pad(p.minute);if(document.activeElement!==$('simRange'))$('simRange').value=p.hour*60+p.minute}
const canvas=$('dial'),ctx=canvas.getContext('2d');
function updateNow(forceDial=true){
 const s=stateAt(currentTime(),prefs.loc,prefs.fiqh);stateText(s);syncSimulation();
 if(forceDial){const dpi=Math.min(2,window.devicePixelRatio||1),rect=canvas.getBoundingClientRect(),w=Math.max(1,Math.round(rect.width*dpi)),h=Math.max(1,Math.round(rect.width/1.02*dpi));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 paintDial(ctx,w,h,s,{pitch:prefs.pitch,heading:compassOn&&gotHeading?heading+prefs.declination+prefs.yaw:prefs.yaw},{qibla:prefs.qibla})}
}
function frame(now){let elapsed=Math.min(1000,Math.max(0,now-lastFrame));lastFrame=now;if(sim&&dir!==0){simT+=elapsed*simSpeed*dir;if(simT<Date.UTC(1900,0,1)||simT>Date.UTC(2100,11,31,23,59)){dir=0;simT=clamp(simT,Date.UTC(1900,0,1),Date.UTC(2100,11,31,23,59));updateControls()}}
 const freq=unlocked||compassOn||(sim&&dir)?80:1000;
 if(force||now-lastDraw>=freq){force=false;lastDraw=now;updateNow()}requestAnimationFrame(frame)
}
function openDialog(id){const d=$(id);if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','')}
function closeDialog(d){if(d.close)d.close();else d.removeAttribute('open')}
document.querySelectorAll('dialog .close').forEach(b=>b.addEventListener('click',()=>closeDialog(b.closest('dialog'))));
 $('locationBtn').onclick=()=>{fillLocation();openDialog('locationDialog')};
 $('settingsBtn').onclick=()=>openDialog('settingsDialog');$('marjaBtn').onclick=homeFiqhChooser;
 $('qToggle').onclick=()=>{prefs.qibla=!prefs.qibla;save();updateControls();force=true};
 $('viewBtn').onclick=()=>{unlocked=!unlocked;updateControls();force=true};
 $('lang').onchange=e=>{prefs.lang=e.target.value;save();populate()};
 $('marja').onchange=e=>selectFiqh(e.target.value);
 $('hijriOffset').onchange=e=>{const v=+e.target.value,d=Date.parse(localDate(Date.now(),prefs.loc.zone)+'T00:00:00Z');prefs.hijriHistory=prefs.hijriHistory.filter(x=>x.from!==d);prefs.hijriHistory.push({from:d,offset:v});prefs.hijriHistory.sort((a,b)=>a.from-b.from);prefs.hijri=v;save();force=true};
 $('declination').onchange=e=>{prefs.declination=clamp(+e.target.value||0,-180,180);save();force=true};
 $('resetView').onclick=()=>{prefs.pitch=24;prefs.yaw=0;save();force=true;closeDialog($('settingsDialog'))};
 $('applyCity').onclick=()=>{geoToken++;setLoc(cities[+$('city').value],false);closeDialog($('locationDialog'))};
 $('applyManual').onclick=()=>{let lat=+$('lat').value,lon=+$('lon').value,zone=$('zone').value;try{if($('lat').value===''||$('lon').value===''||!valid(lat)||!valid(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error();new Intl.DateTimeFormat('en',{timeZone:zone});geoToken++;setLoc({ar:'موقع مخصص',en:'Custom location',lat,lon,zone},false);closeDialog($('locationDialog'))}catch(e){$('locationStatus').textContent=tr('تحقق من الإحداثيات والمنطقة الزمنية.','Check coordinates and time zone.')}};
 function requestGPS(explicit=false){if(!navigator.geolocation){$('locationStatus').textContent=tr('تحديد الموقع غير متاح. اختر موقعًا يدويًا.','Geolocation unavailable; choose a location manually.');return}const token=++geoToken;prefs.auto=true;save();$('locationStatus').textContent=tr('جارٍ تحديد الموقع…','Locating…');let get=high=>new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{enableHighAccuracy:high,timeout:high?12000:18000,maximumAge:0}));
 (async()=>{try{let pos;try{pos=await get(true)}catch(e){if(e.code===1||token!==geoToken)throw e;pos=await get(false)}if(token!==geoToken)return;const {latitude:lat,longitude:lon}=pos.coords,zone=Intl.DateTimeFormat().resolvedOptions().timeZone;let near=cities.map(c=>({c,d:Math.hypot((lat-c.lat)*111,(lon-c.lon)*111*Math.cos(lat*RAD))})).sort((a,b)=>a.d-b.d)[0];setLoc({ar:near.d<50?near.c.ar:'موقعي الحالي',en:near.d<50?near.c.en:'My location',lat,lon,zone},true);$('locationStatus').textContent='';if(explicit)closeDialog($('locationDialog'))}catch(e){if(token!==geoToken)return;$('locationStatus').textContent=tr('تعذر تحديد الموقع. الموقع المختار محفوظ؛ يمكنك اختياره يدويًا.','Could not get location. Previous location retained; choose manually.')}})()}
 $('gps').onclick=()=>requestGPS(true);
 $('simBtn').onclick=()=>{if(!sim){sim=true;simT=Date.now();dir=0}else{sim=false;dir=0}updateControls();force=true};
 function applyTime(){const dt=$('simDate').value,tm=$('simTime').value;if(!dt||!tm)return;let [h,m]=tm.split(':').map(Number);simT=localToUTC(dt,h+m/60,prefs.loc.zone);dir=0;updateControls();force=true}
 $('simDate').onchange=applyTime;$('simTime').onchange=applyTime;$('simRange').oninput=e=>{const n=+e.target.value;simT=localToUTC(localDate(simT,prefs.loc.zone),n/60,prefs.loc.zone);dir=0;updateControls();force=true};
 $('speed').value=String(simSpeed);$('speed').onchange=e=>simSpeed=+e.target.value;$('back').onclick=()=>{dir=-1;updateControls()};$('pause').onclick=()=>{dir=0;updateControls()};$('forward').onclick=()=>{dir=1;updateControls()};$('live').onclick=()=>{sim=false;dir=0;updateControls();force=true};
 let pointer=null;canvas.addEventListener('pointerdown',e=>{if(!unlocked)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);e.preventDefault()});
 canvas.addEventListener('pointermove',e=>{if(!unlocked||!pointer||pointer.id!==e.pointerId)return;prefs.pitch=clamp(prefs.pitch+(e.clientY-pointer.y)*.25,7,65);if(!compassOn)prefs.yaw=mod(prefs.yaw-(e.clientX-pointer.x)*.7,360);pointer.x=e.clientX;pointer.y=e.clientY;force=true});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{if(pointer){pointer=null;save()}});
 let orientationHandler=e=>{if(!compassOn)return;let h=valid(e.webkitCompassHeading)?e.webkitCompassHeading:e.absolute&&valid(e.alpha)?mod(360-e.alpha,360):NaN;if(valid(h)){heading=h;gotHeading=true;$('compassStatus').textContent=tr('البوصلة نشطة. راعِ معايرة الجهاز وتصحيح الانحراف المغناطيسي عند الحاجة.','Compass active. Calibrate device and apply magnetic correction if needed.');force=true}};
 window.addEventListener('deviceorientation',orientationHandler);window.addEventListener('deviceorientationabsolute',orientationHandler);
 $('compass').onclick=async()=>{if(compassOn){compassOn=false;gotHeading=false;updateControls();force=true;return}try{if(typeof DeviceOrientationEvent==='undefined')throw Error();if(typeof DeviceOrientationEvent.requestPermission==='function'&&(await DeviceOrientationEvent.requestPermission())!=='granted')throw Error();compassOn=true;gotHeading=false;prefs.yaw=0;updateControls();$('compassStatus').textContent=tr('بانتظار قراءة البوصلة. أمسك الجهاز أفقيًا.','Waiting for compass; hold the device flat.');force=true}catch(e){$('compassStatus').textContent=tr('لم يُمنح إذن البوصلة أو المستشعر غير متاح.','Compass permission denied or sensor not available.')}};
 $('refresh').onclick=()=>{dir=0;force=true;if(prefs.auto&&!sim)requestGPS(false)};
 try{for(const z of Intl.supportedValuesOf('timeZone')){const o=document.createElement('option');o.value=z;$('zones').append(o)}}catch(e){}
 window.addEventListener('resize',()=>{force=true});document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();force=true});
 populate();updateNow();requestAnimationFrame(frame);
 if(prefs.auto&&location.protocol!=='file:')requestGPS(false);
 if('serviceWorker' in navigator&&location.protocol!=='file:'&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
