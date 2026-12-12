import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {PNG} from 'pngjs';
import {unzipSync,zipSync,strToU8} from 'fflate';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const pack=path.join(root,'grief/pack.zip');
const entries=unzipSync(fs.readFileSync(pack));
const reference=path.join(root,'tools/siftdonor/reference');
const defs=`<defs><filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="1.2" flood-color="#000" flood-opacity=".65"/></filter><linearGradient id="edge" x2=".8" y2="1"><stop stop-color="#f5f8ff" stop-opacity=".85"/><stop offset=".45" stop-color="#afbed5" stop-opacity=".3"/><stop offset="1" stop-color="#dde8ff" stop-opacity=".65"/></linearGradient><linearGradient id="green" x2="0" y2="1"><stop stop-color="#50d86a"/><stop offset="1" stop-color="#1caa43"/></linearGradient><linearGradient id="blue" x2="0" y2="1"><stop stop-color="#54bcf7"/><stop offset="1" stop-color="#1263bd"/></linearGradient><linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#a4b2c7" stop-opacity=".36"/><stop offset=".2" stop-color="#20232d" stop-opacity=".38"/><stop offset="1" stop-color="#535b6b" stop-opacity=".32"/></linearGradient></defs>`;
function render(namespace,name,w,h,body,marker=true){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}${marker?`<rect x="${w-.5}" y="${h-.5}" width=".5" height=".5" fill="white" fill-opacity=".01"/>`:''}</svg>`;
 const output=new Resvg(svg,{fitTo:{mode:'width',value:w*2}}).render().asPng();
 entries[`assets/${namespace}/textures/gui/${name}.png`]=output;
 return output;
}
const data=bytes=>'data:image/png;base64,'+Buffer.from(bytes).toString('base64');
function crop(bytes,x,y,w,h){
 const source=PNG.sync.read(Buffer.from(bytes)),out=new PNG({width:w,height:h});
 PNG.bitblt(source,out,x,y,w,h,0,0);
 return PNG.sync.write(out);
}
function joinedSheet(file,height){
 const image=PNG.sync.read(fs.readFileSync(path.join(reference,file))),joined=new PNG({width:928,height});
 PNG.bitblt(image,joined,0,0,928,height,0,0);
 return data(PNG.sync.write(joined));
}
const top=joinedSheet('sheet_top_464.png',52);
const bottom=joinedSheet('sheet_bot_464.png',54);
const sides=fs.readFileSync(path.join(reference,'dglass7_36x252_35520f60.png'));
const left=data(crop(sides,0,0,32,252)),right=data(crop(sides,36,0,32,252));
function glass(height){return `<rect x="16" y="26" width="448" height="${height-53}" fill="#11131c" fill-opacity="${92/255}"/><image x="0" y="0" width="480" height="26" preserveAspectRatio="none" href="${top}"/><image x="0" y="26" width="16" height="${height-53}" preserveAspectRatio="none" href="${left}"/><image x="464" y="26" width="16" height="${height-53}" preserveAspectRatio="none" href="${right}"/><image x="0" y="${height-27}" width="480" height="27" preserveAspectRatio="none" href="${bottom}"/>`;}
render('siftdonor','sheet',480,306,glass(306));
render('sunconsole','bg_sheet',480,216,glass(216)+`<rect x="9.5" y="65.5" width="461" height="140" rx="10" fill="#10131e" fill-opacity=".32" stroke="#d5e0f5" stroke-opacity=".4" stroke-width=".65"/>`);

const vanilla=unzipSync(fs.readFileSync(process.env.MINECRAFT_CLIENT_JAR||'C:/Users/7bylo/AppData/Roaming/.tlauncher/legacy/Minecraft/game/versions/Fabric 1.21.11/Fabric 1.21.11.jar'));
const item=name=>data(vanilla[`assets/minecraft/textures/item/${name}.png`]);
const gift=`<g filter="url(#shadow)"><path d="M5 15L25 6L43 14V37L24 45L5 35Z" fill="#be653d"/><path d="M5 15L24 24L43 14L25 6Z" fill="#ffc889"/><path d="M24 24V45L43 37V14Z" fill="#8f3d37"/><path d="M16 10L34 19V41L28 43V22L10 13Z" fill="#f5d276"/><path d="M33 10L14 19V39L9 37V17L27 8Z" fill="#ffe8a0"/><path d="M24 11C11 9 10 0 17 2L25 10C29 -1 39 1 36 7L26 13" fill="#f9d776" stroke="#ad7a34" stroke-width="1"/></g>`;
const terminal=`<g filter="url(#shadow)"><rect x="3" y="6" width="42" height="34" rx="5" fill="#162334" stroke="#89a9c5"/><path d="M4 15H44" stroke="#50667c"/><circle cx="9" cy="11" r="1.4" fill="#ff7a91"/><circle cx="14" cy="11" r="1.4" fill="#ffda7c"/><circle cx="19" cy="11" r="1.4" fill="#7ee5b1"/><path d="M12 22L19 27L12 32M24 33H33" fill="none" stroke="#b9ecff" stroke-width="2.5" stroke-linecap="square"/></g>`;
const crate=`<g filter="url(#shadow)"><path d="M5 14L25 6L43 14V36L24 45L5 36Z" fill="#795234"/><path d="M5 14L24 22L43 14L25 6Z" fill="#d8ab64"/><path d="M24 22V45L43 36V14Z" fill="#9c683c"/><path d="M7 25L24 33L41 25M15 10L34 18V40M33 10L14 18V40" fill="none" stroke="#edc984" stroke-width="3"/><rect x="21" y="25" width="7" height="7" fill="#f4d576"/></g>`;
const art=[gift,`<image x="3" y="1" width="42" height="42" href="${item('gold_ingot')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`,`<image x="3" y="1" width="42" height="42" href="${item('ender_eye')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`,`<image x="3" y="1" width="42" height="42" href="${item('emerald')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`,terminal,crate,`<image x="3" y="1" width="42" height="42" href="${item('totem_of_undying')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`,`<image x="3" y="1" width="42" height="42" href="${item('netherite_axe')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`,`<image x="3" y="1" width="42" height="42" href="${item('nether_star')}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`];
const skin=vanilla['assets/minecraft/textures/entity/player/wide/steve.png'];
art.push(skin?`<image x="6" y="4" width="36" height="36" href="${data(crop(skin,8,8,8,8))}" image-rendering="optimizeSpeed" filter="url(#shadow)"/>`:gift);
art.push(`<g filter="url(#shadow)"><rect x="4" y="4" width="17" height="17" rx="4" fill="#93c7f7"/><rect x="26" y="4" width="17" height="17" rx="4" fill="#d5a5ff"/><rect x="4" y="26" width="17" height="17" rx="4" fill="#88dbb4"/><rect x="26" y="26" width="17" height="17" rx="4" fill="#efd491"/></g>`);
art.forEach((shape,i)=>render('siftdonor',`icon_${i}`,48,48,shape));

render('siftdonor','action',132,16,`<rect x=".5" y=".5" width="131" height="15" rx="7.5" fill="url(#green)" stroke="#a1f2b2" stroke-opacity=".8" stroke-width=".65"/>`);
render('siftdonor','action_disabled',132,16,`<rect x=".5" y=".5" width="131" height="15" rx="7.5" fill="#2a303d" fill-opacity=".75" stroke="#777f91" stroke-opacity=".45" stroke-width=".65"/>`);
render('siftdonor','list_card',220,40,`<rect x=".5" y=".5" width="219" height="39" rx="7" fill="url(#glass)" stroke="url(#edge)" stroke-width=".65"/>`);
const ui=JSON.parse(Buffer.from(entries['assets/siftdonor/font/ui.json']).toString());
ui.providers=ui.providers.filter(p=>!['siftdonor:gui/action.png','siftdonor:gui/action_disabled.png','siftdonor:gui/list_card.png'].includes(p.file));
for(const p of ui.providers){
 if(p.file?.includes('icon_'))p.height=48;
 if(p.file?.includes('close.png')||p.file?.includes('back.png')||p.file?.includes('pager.png'))p.ascent=11;
}
for(const [file,char,height,ascent]of [['action','\uE226',16,9],['action_disabled','\uE227',16,9],['list_card','\uE211',40,7]])ui.providers.push({type:'bitmap',file:`siftdonor:gui/${file}.png`,height,ascent,chars:[char]});
for(let i=5;i<art.length;i++)ui.providers.push({type:'bitmap',file:`siftdonor:gui/icon_${i}.png`,height:48,ascent:-4,chars:[String.fromCharCode(0xE230+i)]});
ui.providers=ui.providers.filter((p,i,list)=>!p.file||i===list.findIndex(q=>q.file===p.file));
entries['assets/siftdonor/font/ui.json']=strToU8(JSON.stringify(ui,null,2));
entries['assets/siftdonor/font/header_icons.json']=strToU8(JSON.stringify({providers:art.map((_,i)=>({type:'bitmap',file:`siftdonor:gui/icon_${i}.png`,height:16,ascent:12,chars:[String.fromCharCode(0xE230+i)]}))},null,2));
for(const height of [9,10,12,16]){
 const font=JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString());
 for(const p of font.providers){if(p.type==='bitmap'){p.height=height;p.ascent=height-2;}if(p.type==='space'&&p.advances[' ']!==undefined)p.advances[' ']=height===16?6:4;}
 entries[`assets/siftdonor/font/${height===9?'body_9':`heading_${height}`}.json`]=strToU8(JSON.stringify(font,null,2));
}

const defaults=JSON.parse(Buffer.from(entries['assets/minecraft/font/default.json']).toString());
const donorProviders=[],smallProviders=[],seen=new Set();
for(const p of defaults.providers){
 if(p.type!=='bitmap'||p.height!==10||!/(prefix|rank|downer|owner|dmoder|dadmin|dmladmin|dglmoder|dstmoder)/.test(p.file))continue;
 const [namespace,file]=p.file.split(':'),bytes=entries[`assets/${namespace}/textures/${file}`];
 if(!bytes)continue;
 const png=PNG.sync.read(Buffer.from(bytes)),w=png.width/[...p.chars[0]].length,h=png.height/p.chars.length;
 for(const [row,line]of p.chars.entries())for(const [column,char]of [...line].entries()){
  if(char==='\0'||seen.has(char))continue;
  seen.add(char);
  const cell=PNG.sync.read(crop(bytes,column*w,row*h,w,h));
  let x0=w,y0=h,x1=0,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(cell.data[(y*w+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
  if(x1===0)continue;
  const raw=crop(PNG.sync.write(cell),x0,y0,x1-x0,y1-y0),scale=Math.min(58/(x1-x0),22/(y1-y0));
  const iw=(x1-x0)*scale,ih=(y1-y0)*scale,name=`donor_${char.codePointAt(0).toString(16)}`;
  render('siftdonor',name,68,48,`<g filter="url(#shadow)"><image x="${34-iw/2}" y="${24-ih/2}" width="${iw}" height="${ih}" href="${data(raw)}" image-rendering="optimizeSpeed"/></g>`);
  donorProviders.push({type:'bitmap',file:`siftdonor:gui/${name}.png`,height:48,ascent:-4,chars:[char]});
  smallProviders.push({type:'bitmap',file:`siftdonor:gui/${name}.png`,height:32,ascent:0,chars:[char]});
 }
}
entries['assets/siftdonor/font/donor_icons.json']=strToU8(JSON.stringify({providers:donorProviders},null,2));
entries['assets/siftdonor/font/donor_icons_small.json']=strToU8(JSON.stringify({providers:smallProviders},null,2));

const textFont=JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString()).providers.find(p=>p.type==='bitmap');
const textPng=PNG.sync.read(Buffer.from(entries['assets/sunconsole/textures/font/text.png']));
const glyphs=new Map();
textFont.chars.forEach((line,row)=>[...line].forEach((char,column)=>{
 const paths=[];let right=0;
 for(let y=0;y<12;y++)for(let x=0;x<9;x++)if(textPng.data[((row*12+y)*textPng.width+column*9+x)*4+3]){paths.push(`M${x} ${y}h1v1h-1z`);right=Math.max(right,x+1);}
 glyphs.set(char,{path:paths.join(''),right});
}));
function pixelText(text,x,y,height=10){
 const scale=height/12,advance=c=>c===' '?4:Math.floor((glyphs.get(c)?.right||5)*scale+.5)+1;
 let cursor=x-[...text].reduce((n,c)=>n+advance(c),0)/2;
 return [...text].map(c=>{const g=glyphs.get(c);const shape=g?`<path d="${g.path}" transform="translate(${cursor},${y}) scale(${scale})" fill="#f7fcff"/>`:'';cursor+=advance(c);return shape;}).join('');
}
for(const [name,label,advance]of [['all','Все',48],['chat','Чат',48],['console','Консоль',64],['commands','Команды',68]])for(const active of [false,true])render('sunconsole',`tab_${name}_${active?'on':'off'}`,advance-1,18,`<rect x=".5" y=".5" width="${advance-2}" height="17" rx="8.5" fill="url(#${active?'blue':'glass'})" stroke="url(#edge)" stroke-width=".7"/>${pixelText(label,(advance-1)/2,4)}`);
render('sunconsole','btn_send_green',124,24,`<rect width="124" height="24" rx="12" fill="#1b2737"/><rect x=".5" y=".5" width="123" height="23" rx="11.5" fill="url(#green)" stroke="url(#edge)" stroke-width=".7"/>${pixelText('Отправить',62,7)}`);
render('sunconsole','back',19,18,`<rect x=".5" y=".5" width="18" height="17" rx="6" fill="url(#glass)" stroke="url(#edge)" stroke-width=".65"/><path d="M11 5L7 9L11 13" fill="none" stroke="#f2f6ff" stroke-width="1"/>`);
const consoleFont=JSON.parse(Buffer.from(entries['assets/sunconsole/font/ui.json']).toString());
for(const p of consoleFont.providers)if(p.chars?.some(line=>line.includes('\uE111'))){p.file='sunconsole:gui/back.png';p.ascent=11;}
entries['assets/sunconsole/font/ui.json']=strToU8(JSON.stringify(consoleFont,null,2));
const packed=Object.fromEntries(Object.keys(entries).sort().map(key=>[key,[entries[key],{mtime:new Date('2026-01-01T00:00:00Z')}]]));
fs.writeFileSync(pack,zipSync(packed,{level:6}));
console.log(`Applied Atlantis glass, ${donorProviders.length} donor stickers, interaction buttons, and console skins`);
