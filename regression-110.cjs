const fs=require('fs'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const src=['profiles.js','astronomy.js','astronomy-engine.js','lunar.js','dial.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const a=new Function(src+'\nreturn {Astro,celestialState,stateAt,localToUTC,fmtParts,offsetLabel,angleAt,hourAngle,paintDial,schedule,wallCandidates,RAD,signed};')(),cities=require('./cities.json');
const get=n=>{const c=cities.find(x=>x[1]===n);assert(c);return {ar:c[0],en:c[1],lat:c[2],lon:c[3],zone:c[4]}};
assert.equal(cities.length,350);assert.equal(new Set(cities.map(c=>c[1])).size,cities.length);
for(const c of cities)new Intl.DateTimeFormat('en',{timeZone:c[4]});
for(const n of ['Kuwait','Sydney','Melbourne','Brisbane','Perth','Jakarta','Singapore','Auckland','London']){
 const loc=get(n);
 for(const d of ['2026-06-21','2026-12-27']){
  const t=a.localToUTC(d,12,loc.zone),st=a.stateAt(t,loc);
  const ea=a.hourAngle(6,st),wa=a.hourAngle(18,st);
  assert(Math.sin(ea)>.90,n+' morning east');assert(Math.sin(wa)<-.90,n+' evening west');
  const rise=st.s.rise,set=st.s.set;
  if(Number.isFinite(rise)&&Number.isFinite(set)){
   assert(Math.sin(a.angleAt(rise,st))>0,n+' sunrise marker east');assert(Math.sin(a.angleAt(set,st))<0,n+' sunset marker west')
  }
 }
}
assert.equal(a.offsetLabel(a.localToUTC('2026-01-15',12,'Australia/Sydney'),'Australia/Sydney'),'UTC+11');
assert.equal(a.offsetLabel(a.localToUTC('2026-07-15',12,'Australia/Sydney'),'Australia/Sydney'),'UTC+10');
const gap=a.localToUTC('2026-03-29',1.5,'Europe/London');assert.equal(a.fmtParts(gap,'Europe/London').hour,2);
const repeat=a.wallCandidates('2026-10-25',1.5,'Europe/London').filter(x=>x.err===0);assert.equal(repeat.length,2);assert.equal(repeat[1].t-repeat[0].t,3600000);assert.equal(a.localToUTC('2026-10-25',1.5,'Europe/London',repeat[1].t),repeat[1].t);
function render(filename,st){const cv=createCanvas(760,745);const ctx=cv.getContext('2d');ctx.fillStyle='#101c16';ctx.fillRect(0,0,760,745);st.celestial=a.celestialState(st);const r=a.paintDial(ctx,760,745,st,{pitch:24,heading:0},{moon:true});fs.writeFileSync(__dirname+'/'+filename,cv.toBuffer('image/png'));return {st,r}}
const syd=get('Sydney'),k=get('Kuwait'),m=get('Madrid');
render('Sydney-Sunset-V1.1.0.png',a.stateAt(a.localToUTC('2026-12-27',20.05,syd.zone),syd));
const l=a.Astro.SearchLunarEclipse(new Date('2026-03-03T00:00Z'));const moon=render('Sydney-Lunar-Eclipse-V1.1.0.png',a.stateAt(+l.peak.date,syd));assert.equal(moon.st.celestial.lunar.activeKind,'total');
const solar=a.Astro.SearchLocalSolarEclipse(new Date('2026-08-12T00:00Z'),new a.Astro.Observer(m.lat,m.lon,0));const sun=render('Madrid-Solar-Eclipse-V1.1.0.png',a.stateAt(+solar.peak.time.date,m));assert(sun.st.celestial.solar&&sun.st.celestial.solar.obscuration>0.8);
assert(!a.celestialState(a.stateAt(+solar.peak.time.date,k)).solar);
assert(!a.celestialState(a.stateAt(a.localToUTC('2026-12-27',12,k.zone),k)).solar);
console.log('PASS: 350 unique cities and valid timezones, orientation in both hemispheres and tropics by season, automatic DST and gap/repeat handling, local eclipse visibility, rendered solar and lunar eclipses.')
