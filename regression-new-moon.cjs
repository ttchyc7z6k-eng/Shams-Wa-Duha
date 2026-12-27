const fs=require('fs'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const src=['profiles.js','astronomy.js','astronomy-engine.js','lunar.js','dial.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const a=new Function(src+'\nreturn {stateAt,celestialState,paintDial,localToUTC};')();
const loc={lat:29.27,lon:48.02,zone:'Asia/Kuwait'},w=760,h=745;
function render(day,hour,show){
 const t=a.localToUTC(day,hour,loc.zone),st=a.stateAt(t,loc,'sistani');st.celestial=a.celestialState(st);
 const cv=createCanvas(w,h),ctx=cv.getContext('2d');ctx.fillStyle='#101c16';ctx.fillRect(0,0,w,h);
 a.paintDial(ctx,w,h,st,{pitch:24,heading:0},{moon:show,qibla:false});
 return {st,cv,pixels:Buffer.from(ctx.getImageData(0,0,w,h).data)};
}
const day='2026-12-09',above=render(day,9,true),without=render(day,9,false);
assert(above.st.celestial.illum<.006&&above.st.celestial.moon.alt>0&&!above.st.celestial.solar);
assert(!above.pixels.equals(without.pixels),'The new Moon must be visible with moon toggle on');
const below=render(day,3,true),belowOff=render(day,3,false);assert(below.st.celestial.moon.alt<-.004);assert(below.pixels.equals(belowOff.pixels),'Hidden below horizon');
fs.writeFileSync(__dirname+'/Shams_V1.1.1_New_Moon.png',above.cv.toBuffer('image/png'));
console.log('PASS: dark new Moon rendered above the horizon, removable by toggle, invisible below the horizon; event is not a solar eclipse.');
