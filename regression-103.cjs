const fs=require('fs'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');const api=new Function(['profiles.js','astronomy.js','dial.js'].map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n')+'\nreturn {stateAt,schedule,paintDial,localToUTC,solarPose};')();
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'},sc=api.schedule('2026-12-27',loc,'sistani'),S=t=>api.stateAt(t,loc,'sistani'),m=60000,s=sc.s;
for(const [name,t] of [['الفجر',s.fo],['الظهرين',s.dh],['العشاءين',s.mg]]){assert.equal(S(t).adhan[0],name);assert.equal(S(t+5*m-1).adhan[0],name);assert(!S(t+5*m).adhan)}
assert.equal(S(s.rise+1000).natural,'الشروق');assert.equal(S(s.set+1000).natural,'الغروب');assert(!S(s.mg-1).nightThird);assert.equal(S(s.mg+1).nightThird,'الثلث الأول من الليل');assert.equal(S(sc.third+1).nightThird,'الثلث الثاني من الليل');assert.equal(S(sc.last+1).nightThird,'الثلث الثالث من الليل');assert(S(sc.mid+1).midnight);assert.equal(S(s.transit+1).natural,'بداية الزوال');
const ctx=createCanvas(400,400).getContext('2d'),morning=api.paintDial(ctx,400,400,S(s.rise+90*m)),evening=api.paintDial(ctx,400,400,S(s.transit+120*m)),sunrise=api.paintDial(ctx,400,400,S(s.rise+2*m));
assert.equal(morning.activeRing,null);assert.notEqual(evening.activeRing,null);
assert(sunrise.marker.radius>.827&&sunrise.marker.radius<.932);
assert(sunrise.solarPose.rho>1.01);
const july=api.schedule('2026-07-21',loc,'sistani'),J=t=>api.stateAt(t,loc,'sistani');
let state=J(api.localToUTC('2026-07-21',10+53/60,loc.zone));assert.equal(state.frac,2);
assert.equal(J(api.localToUTC('2026-07-21',13.1,loc.zone)).frac,1);
assert(J(july.s.set-14*m).frac>=100);
let atHour=J(api.localToUTC('2026-07-21',13,loc.zone)),r=api.paintDial(ctx,400,400,atHour,{pitch:24,heading:0});
assert.equal(r.labels.length,24);assert(r.labels[13].r<.71);assert.equal(r.marker.radius,.881);
const r2=api.paintDial(ctx,400,400,atHour,{pitch:46,heading:35});assert.notDeepEqual(r.solarCenter,r2.solarCenter);assert.equal(r.marker.angle,r2.marker.angle);
const nearSet=api.paintDial(ctx,400,400,J(july.s.set-60000));assert(nearSet.solarPose.rho>1.08);assert(nearSet.solarPose.alpha<.2);assert(nearSet.solarCenter);
const after=api.paintDial(ctx,400,400,J(july.s.set+1000));assert.equal(after.solarCenter,null);assert(after.marker);
console.log('PASS: adhan, horizon labels, night thirds, zawal, real morning shadow, all 24 labels, single ring marker, perspective, outside-rim solar setting and dark night.');

// Fixed celestial radius and smooth orbit: test every simulated minute from sunrise to sunset.
const view={pitch:48,heading:137},background=createCanvas(400,400),start=s.rise+60000,end=s.set-60000;
let previous=null,maximum=0,maxLabelDelta=0;const t0=performance.now();
for(let t=start;t<=end;t+=60000){
 const st=S(t),a=api.paintDial(ctx,400,400,st,view,{background});
 const p=a.solarPose;
 assert(Math.abs(Math.hypot(p.rho,p.z)-1.086)<1e-10);
 if(previous&&previous.solarCenter&&a.solarCenter){
  const jump=Math.hypot(a.solarCenter[0]-previous.solarCenter[0],a.solarCenter[1]-previous.solarCenter[1]);
  maximum=Math.max(maximum,jump);assert(jump<1.5,'Unexpected solar position jump: '+jump);
  for(let i=0;i<24;i++)maxLabelDelta=Math.max(maxLabelDelta,Math.abs(a.labels[i].r-previous.labels[i].r));
 }
 previous=a;
}
assert(maxLabelDelta<.012,'Unexpected label jump '+maxLabelDelta);
const t=s.transit+123*m,opts={pitch:48,heading:137};
const a=api.paintDial(ctx,400,400,S(t),opts),b=api.paintDial(ctx,400,400,S(t),opts,{background});
assert.deepEqual(a.solarCenter,b.solarCenter);assert.deepEqual(a.labels,b.labels);
console.log('PASS: continuous fixed-radius solar orbit, smooth numeral displacement, cached face equality. Max step:',maximum.toFixed(3),'px/min; label step:',maxLabelDelta.toFixed(4),'render time:',(performance.now()-t0).toFixed(0),'ms');
