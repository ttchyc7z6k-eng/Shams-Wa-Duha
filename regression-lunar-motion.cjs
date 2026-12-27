const fs=require('fs'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const source=['profiles.js','astronomy.js','astronomy-engine.js','lunar.js','dial.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const a=new Function(source+'\nreturn {stateAt,celestialState,paintDial,localToUTC,eclipseEvents,Astro,separation};')();
const R=215,W=500,H=500,sr=R*.055;
const noop=()=>{},gradient={addColorStop:noop},x=new Proxy({}, {get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:noop,set:()=>true});
const location={lat:21.54,lon:39.17,zone:'Asia/Riyadh'},day='2027-08-02';
const state=(loc,t)=>{const s=a.stateAt(t,loc);s.celestial=a.celestialState(s);return s};
const ep=a.eclipseEvents(a.localToUTC(day,12,location.zone),location).solar;
const viewList=[{pitch:7,heading:0},{pitch:43,heading:38},{pitch:65,heading:0},{pitch:65,heading:180},{pitch:24,heading:90}];
const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let max=0;
for(const view of viewList){
 for(const contact of [ep.start,ep.totalStart,ep.peak,ep.totalEnd,ep.end]){
  let prior=null;
  for(let t=contact-15000;t<=contact+15000;t+=1000){
   const st=state(location,t),r=a.paintDial(x,W,H,st,view,{moon:true}),m=r.moonPose,c=st.celestial;
   assert(m.visible&&r.solarCenter);
   assert(m.center.every(Number.isFinite)&&Number.isFinite(m.radius));
   if(prior){const step=delta(prior.center,m.center);max=Math.max(max,step);assert(step<0.25,'Discontinuity '+step+'px at '+new Date(t).toISOString()+' view '+JSON.stringify(view));}
   if(c.solar){assert(Math.abs(delta(r.solarCenter,m.center)-sr*c.solar.dist)<.04);assert(Math.abs(m.radius-sr*c.solar.radius)<.001);}
   if(!c.solar&&m.sep>c.rm+c.rs&&m.sep<3*Math.PI/180)assert(delta(r.solarCenter,m.center)+1e-7>=sr+m.radius,'False overlap');
   prior=m
  }
 }
}
for(const [date,loc,hrs] of [[day,location,[7.883,10.5,11.617,12.267,12.617,13.817,14.433,14.833]],['2026-12-09',{lat:29.27,lon:48.02,zone:'Asia/Kuwait'},[3,8,9,12,15]],['2026-03-03',{lat:-33.87,lon:151.21,zone:'Australia/Sydney'},[19,21.5,22.55,23.5]]]){
 for(const h of hrs){
  const st=state(loc,a.localToUTC(date,h,loc.zone)),c=st.celestial;
  const render=moon=>{const cv=createCanvas(W,H),ctx=cv.getContext('2d');const r=a.paintDial(ctx,W,H,st,{pitch:43,heading:38},{moon});return {cv,r,buf:Buffer.from(ctx.getImageData(0,0,W,H).data)}};
  const on=render(true),off=render(false);
  if(c.solar)assert(on.buf.equals(off.buf),'Real eclipse must always render');
  else if(c.moon.alt>.04)assert(!on.buf.equals(off.buf),'Visible Moon must be drawn independently at '+date+' '+h);
  else if(c.moon.alt<-.004)assert(on.buf.equals(off.buf),'Below horizon');
  if(date===day)console.log(h.toFixed(3),'separation',on.r.moonPose.distance.toFixed(2),'radius',on.r.moonPose.radius.toFixed(2),'eclipse',c.solar?.activeKind??'none');
 }
}
console.log('PASS: continuous lunar center and radius across all eclipse contacts in five camera orientations, realistic overlap, ordinary new Moon and lunar eclipse. Max one-second step '+max.toFixed(4)+' px.');
