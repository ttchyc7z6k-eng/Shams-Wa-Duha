const fs=require('fs'),assert=require('assert'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const dir=__dirname+'/';
const src=['profiles.js','astronomy.js','dial.js'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
const api=new Function(src+'\nreturn {solarDay,schedule,stateAt,hourAngle,angleAt,qiblaBearing,localToUTC,localDate,shiftDate,bandColor,paintDial,fiqhChoices,fiqhProfiles,RAD};')();
const kw={lat:29.27,lon:48.02,zone:'Asia/Kuwait'},jk={lat:-6.2088,lon:106.8456,zone:'Asia/Jakarta'},sg={lat:1.3521,lon:103.8198,zone:'Asia/Singapore'},polar={lat:69.65,lon:18.96,zone:'Europe/Oslo'};
const state=(date,loc,profile='sistani')=>api.stateAt(Date.parse(date),loc,profile);
const t=state('2026-12-26T12:45:12+03:00',kw);
assert(abs(t.guide.angle-29)<.1&&t.guide.reverse&&t.guide.delta>0);
assert(!t.dayNorth&&Math.abs(t.q/api.RAD-225.17)<.1);
const align=state('2026-12-26T08:32:19+07:00',jk);
assert(!align.dayNorth&&align.alignment==='shadow');
const june=state('2026-06-21T12:00:00+08:00',sg),dec=state('2026-12-21T12:00:00+08:00',sg);assert(june.dayNorth&&!dec.dayNorth);
const night=state('2026-12-26T22:00:00+03:00',kw);assert(!night.shadowExists&&night.frac===null&&!night.sunAbove);
const p=state('2026-12-21T12:00:00+01:00',polar);assert(!p.sunAbove&&p.unavailable);
const ps=state('2026-06-21T12:00:00+02:00',polar);assert(ps.sunAbove&&ps.unavailable&&Number.isNaN(ps.a.mid));
assert.strictEqual(api.fiqhChoices.length,13);
for(const [id,g] of api.fiqhChoices){const s=state('2026-12-26T14:15:00+03:00',kw,id);assert(s.a.rows.length===6);assert(s.a.rows.every(r=>Number.isFinite(r[1])&&Number.isFinite(r[2])));}
for(const z of ['Asia/Kuwait','Asia/Jakarta','America/New_York','Pacific/Auckland','Europe/London'])for(const d of ['2026-03-28','2026-03-29','2026-12-26'])assert.equal(api.localDate(api.localToUTC(d,12,z),z),d);
for(const [n,s] of [['Kuwait_Qibla',t],['Jakarta_Shadow',align],['Kuwait_Night',night],['Singapore_June',june],['Singapore_December',dec],['Polar_Night',p]]){
 const cv=createCanvas(900,880),ctx=cv.getContext('2d');ctx.fillStyle='#101c16';ctx.fillRect(0,0,900,880);
 api.paintDial(ctx,900,880,s,{pitch:24,heading:0},{qibla:true});
 fs.writeFileSync(__dirname+'/'+n+'.png',cv.toBuffer('image/png'));console.log(n, s.alignment,s.frac,Number(s.p.alt/api.RAD).toFixed(2),s.dayNorth);
}
console.log('PASS: 13 profiles, solar geometry, Qibla, night shadow, tropical flip, polar conditions and local-time round trip.');
function abs(n){return Math.abs(n)}
