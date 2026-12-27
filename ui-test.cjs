const fs=require('fs'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');const p=__dirname+'/';
let html=fs.readFileSync(p+'interface.html','utf8');
class El{
 constructor(id){this.id=id;this.value='';this.children=[];this.dataset={};this.hidden=false;this.attrs={};this.style={};this.classList={toggle(){}};this.events={}}
 append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}addEventListener(k,fn){this.events[k]=fn}focus(){} showModal(){this.open=true}close(){this.open=false}getBoundingClientRect(){return {width:430,height:421.56}}closest(){return this}removeAttribute(n){delete this.attrs[n]}setPointerCapture(){}
}
const items={};for(const [,id] of html.matchAll(/id="([^"]+)"/g))items[id]=new El(id);
const canvas=createCanvas(430,422);items.dial.getContext=()=>canvas.getContext('2d');Object.defineProperties(items.dial,{width:{get:()=>canvas.width,set:v=>canvas.width=v},height:{get:()=>canvas.height,set:v=>canvas.height=v}});
const document={documentElement:{},activeElement:null,getElementById:id=>items[id],querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>new El('generated'),addEventListener(){}};
const window={devicePixelRatio:1,addEventListener(){}},localStorage={getItem:k=>k==='shams-weather-v1'?JSON.stringify({key:'29.27,48.02',at:Date.now()-5000,time:Date.now()-5000,temp:24,code:0,day:1}):null,setItem(){}},navigator={},location={protocol:'file:'},requestAnimationFrame=()=>{};
const source=['profiles.js','astronomy.js','astronomy-engine.js','lunar.js','dial.js','app.js'].map(n=>fs.readFileSync(p+n,'utf8')).join('\n');
const app=new Function('document','window','localStorage','navigator','location','requestAnimationFrame',source+'\nreturn {prefs,compactLocationName,fillLocation,get sim(){return sim},get simT(){return simT},get dir(){return dir},get unlocked(){return unlocked},currentTime,updateNow,stateAt,localDate,scrubTo,advanceScrub,finishScrub,get scrub(){return scrub}};')(document,window,localStorage,navigator,location,requestAnimationFrame);
assert.equal(items.dialWeather.textContent,'24°C');assert(!items.dialWeather.hidden);
assert.equal(items.dialLocationName.textContent,'الكويت');assert(!items.dialOffset);
items.moonToggle.onclick();assert.equal(items.moonToggle.attrs['aria-pressed'],'false');items.moonToggle.onclick();
items.dialLocationBtn.onclick();assert(items.locationDialog.open);items.citySearch.value='Australia';items.citySearch.oninput();assert.equal(items.city.children.length,5);
items.citySearch.value='Sydney';items.citySearch.oninput();assert.equal(items.city.children.length,2);assert.equal(items.city.value,'31');items.citySearch.value='';items.citySearch.oninput();
assert(items.weekday.textContent);assert(items.hijri.textContent);assert(items.fraction.textContent);
items.qToggle.onclick();assert(app.prefs.qibla);items.viewBtn.onclick();assert(app.unlocked);items.dial.events.pointerdown({pointerId:1,clientX:0,clientY:0,preventDefault(){}});items.dial.events.pointermove({pointerId:1,clientX:2,clientY:24});items.dial.events.pointerup();assert(app.prefs.pitch>24);
items.simBtn.onclick();assert(app.sim);assert(items.clockLine.hidden);assert(!items.simTime.hidden);assert(items.dialWeather.hidden);items.simDate.value='2026-12-26';items.simTime.value='12:45';items.simTime.onchange();assert.equal(app.localDate(app.simT,app.prefs.loc.zone),'2026-12-26');items.play.onclick();assert.equal(app.dir,1);items.speed.onchange({target:{value:'-600'}});assert.equal(app.dir,-1);items.play.onclick();assert.equal(app.dir,0);items.play.onclick();assert.equal(app.dir,-1);items.play.onclick();assert.equal(app.dir,0);app.updateNow();assert(items.angleValue.textContent.startsWith('29'));
const starting=app.simT,target=starting+3600000;app.scrubTo(target,1000);assert.equal(app.simT,starting);app.advanceScrub(1060);assert(app.simT>starting&&app.simT<target);const intermediate=app.simT;app.scrubTo(target-7200000,1060);assert.equal(app.simT,intermediate);app.advanceScrub(1100);assert(app.simT<intermediate);app.advanceScrub(2000);assert.equal(app.simT,target-7200000);assert.equal(app.scrub,null);
items.simDate.value='2026-07-21';items.simTime.value='10:53';items.simTime.onchange();app.updateNow();assert.equal(items.fraction.textContent,'2/7');assert(!items.shadowLength.hidden);items.simTime.value='18:33';items.simTime.onchange();app.updateNow();assert(parseInt(items.fraction.textContent)>=100);assert(items.shadowLength.hidden);items.simTime.value='18:49';items.simTime.onchange();app.updateNow();assert(items.phase.children.some(el=>el.textContent==='الغروب'&&el.style.color==='#ed9c56'));items.city.value='32';items.applyCity.onclick();assert.equal(app.prefs.loc.en,'Jakarta');items.simDate.value='2026-12-26';items.simTime.value='08:32';items.simTime.onchange();app.updateNow();assert(items.angleText.textContent==='القبلة باتجاه الظل');
items.marjaBtn.onclick();assert(items.homeMarjaDialog.open);assert(!items.settingsDialog.open);assert.equal(items.homeMarjaList.children.length,13);assert.equal(items.homeMarjaList.children.filter(b=>b.attrs['aria-pressed']==='true').length,1);items.homeMarjaList.children[12].onclick();assert.equal(app.prefs.fiqh,'ahsai');assert.equal(items.marja.value,'ahsai');assert(!items.homeMarjaDialog.open);assert(items.marjaCaption.textContent.includes('مدرسة الشيخ الأحسائي'));items.marja.onchange({target:{value:'sistani'}});assert.equal(app.prefs.fiqh,'sistani');assert(items.marjaCaption.textContent.includes('السيستاني'));items.live.onclick();assert(!app.sim);assert(items.simPanel.hidden);assert(!items.clockLine.hidden);for(let i=0;i<20;i++)items.declMinus.onclick();assert.equal(app.prefs.declination,-20);assert(/^\d{2}:\d{2}:\d{2}$/.test(items.digitalClock.textContent));assert(items.simTime.hidden);items.lang.onchange({target:{value:'en'}});assert.equal(document.documentElement.dir,'ltr');
console.log('PASS: UI initialization, Qibla switch, view drag, simulation input and direction, city change, alignment text, authority selection, live return, English layout (emulated DOM; not Safari hardware).');

// Verify the actual words generated by stateText for each stage of a local event.
items.lang.onchange({target:{value:'ar'}});items.simBtn.onclick();
function cityByName(n){const i=require('./cities.json').findIndex(c=>c[1]===n);assert(i>=0);items.city.value=String(i);items.applyCity.onclick()}
function inspect(date,time,title){items.simDate.value=date;items.simTime.value=time;items.simTime.onchange();app.updateNow();assert.equal(items.phase.children.find(x=>x.className==='eclipseStatus')?.textContent,title);assert.equal(items.simTime.value,time)}
cityByName('Jeddah');for(const time of ['12:30:00','13:25:10','14:05:00'])inspect('2027-08-02',time,'كسوف كلي');
cityByName('Sydney');for(const time of ['21:30:00','22:33:00','23:30:00'])inspect('2026-03-03',time,'خسوف كلي');
cityByName('Madrid');inspect('2026-08-12','20:32:00','كسوف جزئي');
cityByName('Kuwait');items.simDate.value='2028-12-31';items.simTime.value='19:52:00';items.simTime.onchange();app.updateNow();assert.equal(items.phase.children.find(x=>x.className==='eclipseStatus')?.textContent,'خسوف كلي');
items.lang.onchange({target:{value:'en'}});app.updateNow();assert.equal(items.phase.children.find(x=>x.className==='eclipseStatus')?.textContent,'Total lunar eclipse');
console.log('PASS: total solar/lunar labels persist throughout local partial stages, genuine Madrid partial solar event, Kuwaiti total lunar event, English label, and precise simulated seconds.');

const longGPS={ar:'Dahiyat Mubarak al Abd Allah, الكويت',en:'Dahiyat Mubarak al Abd Allah, Kuwait',lat:29.27,lon:48.02,zone:'Asia/Kuwait'};
assert.equal(app.compactLocationName(longGPS,true,'ar'),'الكويت');
assert.equal(app.compactLocationName(longGPS,true,'en'),'Kuwait');
assert.equal(app.compactLocationName({...longGPS,ar:'Salmiya, Kuwait'},true,'ar'),'الكويت');
assert.equal(app.compactLocationName({...longGPS,ar:'حولي, الكويت'},true,'ar'),'حولي');
assert.equal(app.compactLocationName({...longGPS,ar:'29.270, 48.020'},true,'ar'),'موقعي');
let oldLoc=app.prefs.loc;app.prefs.loc=longGPS;app.prefs.auto=true;items.lang.onchange({target:{value:'ar'}});app.fillLocation();
assert.equal(items.dialLocationName.textContent,'الكويت');assert.equal(items.dialLocationBtn.title,longGPS.ar);assert.equal(app.prefs.loc.lat,29.27);assert.equal(app.prefs.loc.zone,'Asia/Kuwait');
assert(html.includes('grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr)'));assert(html.includes('grid-area:place;min-width:0;max-width:100%'));assert(!html.includes('min-width:max-content;display:flex;justify-content:flex-end'));
app.prefs.loc=oldLoc;
console.log('PASS: long GPS name falls back to localized country; short city retained; unknown coordinates use neutral label; full name, location and time zone preserved; equal grid side tracks.');
