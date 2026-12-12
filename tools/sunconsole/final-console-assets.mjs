import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {PNG} from 'pngjs';
import {unzipSync,zipSync,strToU8} from 'fflate';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const file=path.join(root,'grief/pack.zip'),entries=unzipSync(fs.readFileSync(file));
const vanilla=unzipSync(fs.readFileSync(process.env.MINECRAFT_CLIENT_JAR||'C:/Users/7bylo/AppData/Roaming/.tlauncher/legacy/Minecraft/game/versions/Fabric 1.21.11/Fabric 1.21.11.jar'));
const url=b=>'data:image/png;base64,'+Buffer.from(b).toString('base64');
function render(namespace,name,w,h,body){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}<rect x="${w-.5}" y="${h-.5}" width=".5" height=".5" fill="white" fill-opacity=".01"/></svg>`;
 entries[`assets/${namespace}/textures/gui/${name}.png`]=new Resvg(svg,{fitTo:{mode:'width',value:w*2}}).render().asPng();
}
function crop(source,x,y,w,h){const p=PNG.sync.read(Buffer.from(source)),o=new PNG({width:w,height:h});PNG.bitblt(p,o,x,y,w,h,0,0);return PNG.sync.write(o);}
const chest=vanilla['assets/minecraft/textures/entity/chest/normal.png'];
function face(x,texture=chest){
 const out=new PNG({width:14,height:14});
 PNG.bitblt(PNG.sync.read(crop(texture,x,14,14,5)),out,0,0,14,5,0,0);
 PNG.bitblt(PNG.sync.read(crop(texture,x,33,14,10)),out,0,0,14,10,0,4);
 if(x===14)PNG.bitblt(PNG.sync.read(crop(texture,1,1,2,4)),out,0,0,2,4,6,3);
 return url(PNG.sync.write(out));
}
const chestArt=`<ellipse cx="25" cy="44" rx="17" ry="3" fill="#000" fill-opacity=".25"/><image width="14" height="14" transform="matrix(${18/14} ${9/14} ${-18/14} ${9/14} 25 5)" href="${url(crop(chest,28,0,14,14))}" image-rendering="optimizeSpeed"/><image width="14" height="14" transform="matrix(${18/14} ${9/14} 0 ${20/14} 7 14)" href="${face(14)}" image-rendering="optimizeSpeed"/><image width="14" height="14" transform="matrix(${18/14} ${-9/14} 0 ${20/14} 25 23)" href="${face(0)}" image-rendering="optimizeSpeed"/><path d="M25 23L43 14V34L25 43Z" fill="#000" fill-opacity=".12"/>`;
for(const i of [0,5])render('siftdonor',`icon_${i}`,48,48,chestArt);
const ender=vanilla['assets/minecraft/textures/entity/chest/ender.png'];
render('siftdonor','event_ender_chest',48,48,`<image width="14" height="14" transform="matrix(${18/14} ${9/14} ${-18/14} ${9/14} 25 5)" href="${url(crop(ender,28,0,14,14))}" image-rendering="optimizeSpeed"/><image width="14" height="14" transform="matrix(${18/14} ${9/14} 0 ${20/14} 7 14)" href="${face(14,ender)}" image-rendering="optimizeSpeed"/><image width="14" height="14" transform="matrix(${18/14} ${-9/14} 0 ${20/14} 25 23)" href="${face(0,ender)}" image-rendering="optimizeSpeed"/>`);
render('siftdonor','salary_diamond',48,48,`<image x="2" y="2" width="44" height="44" href="${url(vanilla['assets/minecraft/textures/item/diamond.png'])}" image-rendering="optimizeSpeed"/>`);
const ghostSvg=fs.readFileSync(path.join(root,'tools/siftdonor/reference/ghost-laptop.svg'),'utf8');
const ghost=new Resvg(ghostSvg,{fitTo:{mode:'width',value:400}}).render().asPng();
entries['assets/siftdonor/textures/gui/ghost-laptop.png']=ghost;
render('siftdonor','icon_4',48,48,`<image x="2" y="4" width="44" height="38" preserveAspectRatio="xMidYMid meet" href="${url(ghost)}"/>`);

const ref=path.join(root,'tools/siftdonor/reference');
function joined(name,h){const p=PNG.sync.read(fs.readFileSync(path.join(ref,name))),o=new PNG({width:928,height:h});PNG.bitblt(p,o,0,0,928,h,0,0);return url(PNG.sync.write(o));}
const sides=fs.readFileSync(path.join(ref,'dglass7_36x252_35520f60.png'));
const top=joined('sheet_top_464.png',52),bottom=joined('sheet_bot_464.png',54),left=url(crop(sides,0,0,32,252)),right=url(crop(sides,36,0,32,252));
const height=280;
render('sunconsole','bg_sheet',480,height,`<rect x="16" y="26" width="448" height="${height-53}" fill="#11131c" fill-opacity="${92/255}"/><image x="0" y="0" width="480" height="26" preserveAspectRatio="none" href="${top}"/><image x="0" y="26" width="16" height="${height-53}" preserveAspectRatio="none" href="${left}"/><image x="464" y="26" width="16" height="${height-53}" preserveAspectRatio="none" href="${right}"/><image x="0" y="${height-27}" width="480" height="27" preserveAspectRatio="none" href="${bottom}"/><rect x="9.5" y="65.5" width="461" height="140" rx="10" fill="#10131e" fill-opacity=".4" stroke="#d5e0f5" stroke-opacity=".4" stroke-width=".65"/>`);
render('sunconsole','field_sheet',480,64,`<defs><mask id="aperture"><rect width="480" height="30" fill="white"/><rect x="28" y="6" width="424" height="16" fill="black"/></mask><linearGradient id="field" x2="0" y2="1"><stop stop-color="#161e24"/><stop offset="1" stop-color="#161e24"/></linearGradient></defs><g mask="url(#aperture)"><rect x="20" y="1" width="440" height="27" rx="9" fill="url(#field)" stroke="#b4c6de" stroke-opacity=".65" stroke-width=".7"/></g><rect x="28" y="6" width="424" height="16" fill="#7ba7c7" fill-opacity=".18"/>`);
const ui=JSON.parse(Buffer.from(entries['assets/sunconsole/font/ui.json']).toString());
for(const p of ui.providers)if(p.file?.endsWith('/bg_sheet.png')){p.height=height;p.ascent=8;}
for(const p of ui.providers)if(p.file?.endsWith("/close_x.png"))p.ascent=11;
const windowFont={providers:[ui.providers.find(p=>p.type==='space'),{type:'bitmap',file:'sunconsole:gui/bg_sheet.png',height,ascent:-47,chars:['\uE100\uE101\uE102\uE103']}]};
entries['assets/sunconsole/font/window.json']=strToU8(JSON.stringify(windowFont,null,2));
entries['assets/sunconsole/font/ui.json']=strToU8(JSON.stringify(ui,null,2));
const tabFont=JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString());
for(const p of tabFont.providers)if(p.type==='bitmap'){p.height=12;p.ascent=4;}
entries['assets/siftdonor/font/console_tab.json']=strToU8(JSON.stringify(tabFont,null,2));
const logFont=JSON.parse(JSON.stringify(tabFont));
for(const p of logFont.providers)if(p.type==='bitmap')p.ascent=10;
entries['assets/siftdonor/font/console_log.json']=strToU8(JSON.stringify(logFont,null,2));
const pixel=new PNG({width:1,height:1});pixel.data.fill(255);
entries['assets/siftdonor/textures/gui/head_pixel.png']=PNG.sync.write(pixel);
entries['assets/siftdonor/font/head_pixels.json']=strToU8(JSON.stringify({providers:Array.from({length:8},(_,row)=>({type:'bitmap',file:'siftdonor:gui/head_pixel.png',height:5,ascent:-7-row*5,chars:[String.fromCharCode(0xE280+row)]}))},null,2));
const control=JSON.parse(JSON.stringify(logFont));
for(const p of control.providers)if(p.type==='bitmap')p.ascent=8;
const defaultFont=JSON.parse(Buffer.from(entries['assets/minecraft/font/default.json']).toString());
const rankProviders=defaultFont.providers.filter(p=>p.type==='bitmap'&&p.height===10&&/(prefix|rank|owner|dmoder|dadmin|dmladmin|dglmoder|dstmoder)/.test(p.file));
entries['assets/siftdonor/font/rank_prefixes.json']=strToU8(JSON.stringify({providers:rankProviders},null,2));
const crests=[],crestCrops=[],seenCrests=new Set();
for(const p of rankProviders){
 const [namespace,texture]=p.file.split(':'),source=PNG.sync.read(Buffer.from(entries[`assets/${namespace}/textures/${texture}`]));
 const width=source.width/[...p.chars[0]].length,cellHeight=source.height/p.chars.length;
 for(const [row,line]of p.chars.entries())for(const [column,char]of [...line].entries()){
  if(char==='\0'||seenCrests.has(char))continue;seenCrests.add(char);
  const png=new PNG({width:48,height:48});
  const ink=x=>Array.from({length:cellHeight},(_,y)=>source.data[((row*cellHeight+y)*source.width+column*width+x)*4+3]).some(alpha=>alpha>16);
  let start=0;while(start<width&&!ink(start))start++;
  if(start>=width)continue;
  const coverage=x=>Array.from({length:cellHeight},(_,y)=>source.data[((row*cellHeight+y)*source.width+column*width+x)*4+3]).reduce((sum,alpha)=>sum+alpha,0);
  const candidates=Array.from({length:Math.min(width,Math.ceil(cellHeight*1.4))-Math.floor(cellHeight*.6)},(_,i)=>Math.floor(cellHeight*.6)+i);
  const gap=candidates.reduce((best,x)=>coverage(x)<coverage(best)?x:best,candidates[0]);
  let y0=cellHeight,y1=0;
  for(let y=0;y<cellHeight;y++)for(let x=start;x<gap;x++)if(source.data[((row*cellHeight+y)*source.width+column*width+x)*4+3]>16){y0=Math.min(y0,y);y1=Math.max(y1,y+1);}
  const scale=Math.floor(48/Math.max(gap-start,y1-y0)),cw=(gap-start)*scale,ch=(y1-y0)*scale,dx=Math.floor((48-cw)/2),dy=Math.floor((48-ch)/2);
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const sx=column*width+start+Math.floor(x/scale),sy=row*cellHeight+y0+Math.floor(y/scale);
   const from=(sy*source.width+sx)*4,to=((y+dy)*48+x+dx)*4;
   for(let channel=0;channel<4;channel++)png.data[to+channel]=source.data[from+channel];
  }
  const file=`rank_crest_${char.codePointAt(0).toString(16)}`;
  png.data[png.data.length-4]=255;png.data[png.data.length-3]=255;png.data[png.data.length-2]=255;png.data[png.data.length-1]=1;
  entries[`assets/siftdonor/textures/gui/${file}.png`]=PNG.sync.write(png);
  crestCrops.push({char,source:p.file,x:column*width+start,y:row*cellHeight+y0,width:gap-start,height:y1-y0,scale,dx,dy,file:`siftdonor:gui/${file}.png`});
  const large=new PNG({width:136,height:96}),largeScale=5,largeX=(136-(gap-start)*largeScale)/2,largeY=Math.floor((96-(y1-y0)*largeScale)/2);
  for(let y=0;y<(y1-y0)*largeScale;y++)for(let x=0;x<(gap-start)*largeScale;x++){
   const from=((row*cellHeight+y0+Math.floor(y/largeScale))*source.width+column*width+start+Math.floor(x/largeScale))*4,to=((y+largeY)*136+x+largeX)*4;
   for(let channel=0;channel<4;channel++)large.data[to+channel]=source.data[from+channel];
  }
  large.data[large.data.length-4]=255;large.data[large.data.length-3]=255;large.data[large.data.length-2]=255;large.data[large.data.length-1]=1;
  entries[`assets/siftdonor/textures/gui/donor_${char.codePointAt(0).toString(16)}.png`]=PNG.sync.write(large);
  crests.push({type:'bitmap',file:`siftdonor:gui/${file}.png`,height:24,ascent:-2,chars:[char]});
 }
}
entries['assets/siftdonor/font/rank_crests.json']=strToU8(JSON.stringify({providers:crests},null,2));
entries['assets/siftdonor/crest-crops.json']=strToU8(JSON.stringify(crestCrops,null,2));
control.providers.unshift(...rankProviders,...defaultFont.providers.filter(p=>p.type==='bitmap'&&p.chars.some(row=>row.includes('\uA402')||row.includes('\uA403'))));
for(const p of control.providers)if(p.chars?.some(row=>row.includes('\uA403')))p.ascent=6;
entries['assets/siftdonor/font/control.json']=strToU8(JSON.stringify(control,null,2));
const formButton=JSON.parse(JSON.stringify(control));
for(const p of formButton.providers)if(p.type==='bitmap'&&p.file?.endsWith('/text.png'))p.ascent=12;
entries['assets/siftdonor/font/form_button.json']=strToU8(JSON.stringify(formButton,null,2));
const donorUi=JSON.parse(Buffer.from(entries['assets/siftdonor/font/ui.json']).toString());
donorUi.providers=donorUi.providers.filter(p=>p.file!=='siftdonor:gui/event_ender_chest.png');
donorUi.providers.push({type:'bitmap',file:'siftdonor:gui/event_ender_chest.png',height:48,ascent:-4,chars:['\uE23B']});
entries['assets/siftdonor/font/ui.json']=strToU8(JSON.stringify(donorUi,null,2));
const headerIcons=JSON.parse(Buffer.from(entries['assets/siftdonor/font/header_icons.json']).toString());
headerIcons.providers=headerIcons.providers.filter(p=>p.file!=='siftdonor:gui/event_ender_chest.png');
headerIcons.providers.push({type:'bitmap',file:'siftdonor:gui/event_ender_chest.png',height:16,ascent:10,chars:['\uE23B']});
entries['assets/siftdonor/font/header_icons.json']=strToU8(JSON.stringify(headerIcons,null,2));
const buttonDefs=`<defs><linearGradient id="edge" x2=".8" y2="1"><stop stop-color="#f5f8ff" stop-opacity=".85"/><stop offset=".45" stop-color="#afbed5" stop-opacity=".3"/><stop offset="1" stop-color="#dde8ff" stop-opacity=".65"/></linearGradient><linearGradient id="blue" x2="0" y2="1"><stop stop-color="#54bcf7"/><stop offset="1" stop-color="#1263bd"/></linearGradient><linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#a4b2c7" stop-opacity=".36"/><stop offset=".2" stop-color="#20232d" stop-opacity=".38"/><stop offset="1" stop-color="#535b6b" stop-opacity=".32"/></linearGradient></defs>`;
for(const [name,advance]of [['all',48],['chat',48],['console',64],['commands',68]])for(const active of [false,true])render('sunconsole',`tab_${name}_${active?'on':'off'}`,advance-1,18,buttonDefs+`<rect x=".5" y=".5" width="${advance-2}" height="17" rx="8.5" fill="url(#${active?'blue':'glass'})" stroke="url(#edge)" stroke-width=".7"/>`);
render('sunconsole','btn_send_green',124,24,buttonDefs+`<rect width="124" height="24" rx="12" fill="#1b2737"/><rect x=".5" y=".5" width="123" height="23" rx="11.5" fill="url(#blue)" stroke="url(#edge)" stroke-width=".7"/>`);
render('sunconsole','btn_send_compact',72,24,buttonDefs+`<rect width="72" height="24" rx="9" fill="#1b2737"/><rect x=".5" y=".5" width="71" height="23" rx="8.5" fill="url(#blue)" stroke="url(#edge)" stroke-width=".7"/>`);
ui.providers=ui.providers.filter(p=>p.file!=='sunconsole:gui/btn_send_compact.png');
ui.providers.push({type:'bitmap',file:'sunconsole:gui/btn_send_compact.png',height:24,ascent:15,chars:['\uE170']});
entries['assets/sunconsole/font/ui.json']=strToU8(JSON.stringify(ui,null,2));
const sendFont=JSON.parse(JSON.stringify(control));
for(const p of sendFont.providers)if(p.type==='bitmap'&&p.file?.endsWith('/text.png'))p.ascent=10;
entries['assets/siftdonor/font/console_send.json']=strToU8(JSON.stringify(sendFont,null,2));
entries['assets/sunconsole/layout.json']=strToU8(JSON.stringify({canvas_width:480,canvas_height:280,input_width:432,log_top:72,log_rows:14,row_height:9,back_x:10,close_x:450},null,2));
const blur=JSON.parse(Buffer.from(vanilla['assets/minecraft/post_effect/blur.json']).toString());
blur.passes=blur.passes.slice(0,2);
for(const pass of blur.passes){for(const value of pass.uniforms.BlurConfig){if(value.name==='BlurDir')value.value=[0,0];if(value.name==='Radius')value.value=1;}}
entries['compat_75/assets/minecraft/post_effect/blur.json']=strToU8(JSON.stringify(blur,null,2));
fs.writeFileSync(file,zipSync(Object.fromEntries(Object.keys(entries).sort().map(key=>[key,[entries[key],{mtime:new Date('2026-01-01T00:00:00Z')}]])),{level:6}));
console.log('Added Minecraft chest, ghost laptop, sharp background and integrated console frame');
