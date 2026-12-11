import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {PNG} from 'pngjs';
import {unzipSync, zipSync, strToU8} from 'fflate';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const archivePath=path.join(root,'grief/pack.zip');
const entries=unzipSync(fs.readFileSync(archivePath));
const sourceDir=path.join(root,'tools/siftdonor/svg');
fs.mkdirSync(sourceDir,{recursive:true});
const defs=`<defs>
<linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#b6c8e5" stop-opacity=".32"/><stop offset=".14" stop-color="#151d2b" stop-opacity=".92"/><stop offset="1" stop-color="#202a3b" stop-opacity=".9"/></linearGradient>
<linearGradient id="edge" x2=".8" y2="1"><stop stop-color="#f1f5ff" stop-opacity=".85"/><stop offset=".4" stop-color="#a9bbdd" stop-opacity=".23"/><stop offset="1" stop-color="#c4d2ec" stop-opacity=".6"/></linearGradient>
<linearGradient id="card" x2="1" y2=".7"><stop stop-color="#d0d0d0"/><stop offset=".6" stop-color="#343434"/><stop offset="1" stop-color="#121212"/></linearGradient>
<linearGradient id="button" x2="0" y2="1"><stop stop-color="#617189"/><stop offset=".2" stop-color="#303e51"/><stop offset="1" stop-color="#1c293b"/></linearGradient>
</defs>`;
function svg(name,w,h,body){
 const source=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}<rect x="${w-.5}" y="${h-.5}" width=".5" height=".5" fill="white" fill-opacity=".01"/></svg>`;
 fs.writeFileSync(path.join(sourceDir,name+'.svg'),source);
 const png=new Resvg(source,{fitTo:{mode:'width',value:w*2}}).render().asPng();
 entries[`assets/siftdonor/textures/gui/${name}.png`]=png;
}
svg('sheet',480,306,`<rect x=".5" y=".5" width="479" height="305" rx="13" fill="url(#glass)" stroke="url(#edge)"/>
<rect x="2" y="2" width="476" height="302" rx="12" fill="none" stroke="#afc4e5" stroke-opacity=".1"/>
<path d="M14 38H466" stroke="#bdcbe3" stroke-opacity=".15"/>`);
let rays='';
for(let i=0;i<18;i++){
 const a=i*Math.PI*2/18,b=a+.16;
 rays+=`<path d="M35 36L${35+500*Math.cos(a)} ${36+500*Math.sin(a)}L${35+500*Math.cos(b)} ${36+500*Math.sin(b)}Z" fill="#d5deef" fill-opacity=".12"/>`;
}
svg('card',220,72,`<defs><clipPath id="clip"><rect x=".5" y=".5" width="219" height="71" rx="7"/></clipPath></defs>
<rect x=".5" y=".5" width="219" height="71" rx="7" fill="url(#card)"/>
<g clip-path="url(#clip)">${rays}<path d="M0 50L120 0H142L22 63H0Z" fill="white" fill-opacity=".035"/>
<circle cx="34" cy="35" r="32" fill="#c9d6ec" fill-opacity=".035"/></g>
<rect x=".5" y=".5" width="219" height="71" rx="7" fill="none" stroke="url(#edge)" stroke-width=".65"/>`);
svg('button',136,28,`<rect width="136" height="28" rx="14" fill="#1c293b"/>
<rect x=".5" y=".5" width="135" height="27" rx="13.5" fill="url(#button)" stroke="url(#edge)" stroke-width=".8"/>`);
svg('pager',88,18,`<rect x=".5" y=".5" width="87" height="17" rx="8" fill="url(#glass)" stroke="url(#edge)" stroke-width=".6"/>`);
svg('back',20,18,`<rect x=".5" y=".5" width="19" height="17" rx="6" fill="url(#glass)" stroke="url(#edge)" stroke-width=".6"/><path d="M11 5L7 9L11 13" fill="none" stroke="#e9f2ff" stroke-width="1"/>`);
svg('mouse',8,8,`<rect x="1" y=".5" width="6" height="7" rx="1" fill="#d5d9de" stroke="#46474c" stroke-width=".8"/><path d="M1 1H4V4H1Z" fill="#ffff55"/><path d="M4 1V4M1 4H7" stroke="#46474c" stroke-width=".7"/>`);
svg('close',20,18,`<circle cx="9" cy="8" r="7" fill="#253144" stroke="url(#edge)" stroke-width=".6"/><path d="M6 5L12 11M12 5L6 11" stroke="#e9f2ff" stroke-width="1"/>`);

const clientJar='C:/Users/7bylo/AppData/Roaming/.tlauncher/legacy/Minecraft/game/versions/Fabric 1.21.11/Fabric 1.21.11.jar';
const client=unzipSync(fs.readFileSync(clientJar));
const items=['diamond','gold_ingot','nether_star','emerald','ender_pearl'];
for(const [i,name] of items.entries()){
 const bytes=client[`assets/minecraft/textures/item/${name}.png`];
 if(!bytes)throw Error('Missing vanilla icon '+name);
 entries[`assets/siftdonor/textures/gui/icon_${i}.png`]=bytes;
}
const providers=[{type:'space',advances:{}}];
for(let i=0;i<10;i++){
 providers[0].advances[String.fromCharCode(0xF801+i)]=-(1<<i);
 providers[0].advances[String.fromCharCode(0xF811+i)]=(1<<i);
}
providers.push({type:'bitmap',file:'siftdonor:gui/sheet.png',height:306,ascent:7,chars:['\uE200\uE201\uE202\uE203']});
providers.push({type:'bitmap',file:'siftdonor:gui/card.png',height:72,ascent:7,chars:['\uE210']});
providers.push({type:'bitmap',file:'siftdonor:gui/button.png',height:28,ascent:19,chars:['\uE220']});
providers.push({type:'bitmap',file:'siftdonor:gui/close.png',height:18,ascent:7,chars:['\uE221']});
providers.push({type:'bitmap',file:'siftdonor:gui/pager.png',height:18,ascent:7,chars:['\uE222']});
providers.push({type:'bitmap',file:'siftdonor:gui/back.png',height:18,ascent:7,chars:['\uE224']});
providers.push({type:'bitmap',file:'siftdonor:gui/mouse.png',height:8,ascent:7,chars:['\uE225']});
items.forEach((name,i)=>providers.push({type:'bitmap',file:`siftdonor:gui/icon_${i}.png`,height:48,ascent:-4,chars:[String.fromCharCode(0xE230+i)]}));
for(const height of [12,16]){
 const textFont=JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString());
 for(const p of textFont.providers){
  if(p.type==='bitmap'){p.height=height;p.ascent=height-2;}
  if(p.type==='space' && p.advances[' ']!==undefined)p.advances[' ']=height===16?6:4;
 }
 entries[`assets/siftdonor/font/heading_${height}.json`]=strToU8(JSON.stringify(textFont,null,2));
}
entries['assets/siftdonor/font/ui.json']=strToU8(JSON.stringify({providers},null,2));
entries['assets/siftdonor/layout.json']=strToU8(JSON.stringify({width:480,height:306,card_width:220,card_height:72,line_height:9},null,2));
const transparent = PNG.sync.write(new PNG({width:1,height:1}));
for(const name of ['warning_button','warning_button_disabled','warning_button_highlighted']){
 entries[`assets/minecraft/textures/gui/sprites/dialog/${name}.png`]=transparent;
}

const shader=`#version 330
layout(std140) uniform DynamicTransforms {
    mat4 ModelViewMat;
    vec4 ColorModulator;
    vec3 ModelOffset;
    mat4 TextureMat;
};
in vec4 vertexColor;
out vec4 fragColor;
void main() {
    vec4 color = vertexColor;
    if (color.a == 0.0) discard;
    if (min(min(color.r, color.g), min(color.b, color.a)) > 0.999) color.a = 0.0;
    fragColor = color * ColorModulator;
}
`;
entries['compat_75/assets/minecraft/shaders/core/gui.fsh']=strToU8(shader);
entries['compat_84/assets/minecraft/shaders/core/gui.fsh']=strToU8(shader);
entries['compat_88/assets/minecraft/shaders/core/gui.fsh']=strToU8(shader);
entries['compat_97/assets/minecraft/shaders/core/gui.fsh']=strToU8(shader
 .replace('    vec4 ColorModulator;\n    vec3 ModelOffset;\n    mat4 TextureMat;', '    mat4 TextureMat;\n    vec4 ColorModulator;\n    vec3 ModelOffset;')
 .replace('in vec4 vertexColor;', 'layout(location=0) in vec4 vertexColor;')
 .replace('out vec4 fragColor;', 'layout(location=0) out vec4 fragColor;'));

const fonts=JSON.parse(Buffer.from(entries['assets/minecraft/font/default.json']).toString());
const customWidths={};
for(const p of fonts.providers){
 if(p.type!=='bitmap'||p.height<=0||p.height>32)continue;
 const [namespace,file]=p.file.split(':');
 const bytes=entries[`assets/${namespace}/textures/${file}`];
 if(!bytes)continue;
 const png=PNG.sync.read(Buffer.from(bytes)), rows=p.chars, columns=[...rows[0]].length;
 const cellW=png.width/columns,cellH=png.height/rows.length;
 for(let row=0;row<rows.length;row++)for(const [col,char] of [...rows[row]].entries()){
  if(char.codePointAt(0)<0xA000||customWidths[char]!==undefined)continue;
  let right=0;
  for(let y=0;y<cellH;y++)for(let x=0;x<cellW;x++)if(png.data[((row*cellH+y)*png.width+col*cellW+x)*4+3])right=Math.max(right,x+1);
  customWidths[char]=Math.floor(right*p.height/cellH+.5)+1;
 }
}
fs.writeFileSync(path.join(root,'tools/siftdonor/prefix-widths.json'),JSON.stringify(customWidths,null,2));
const packed=Object.fromEntries(Object.keys(entries).sort().map(key=>[key,[entries[key],{mtime:new Date('2026-01-01T00:00:00Z')}]]));
fs.writeFileSync(archivePath,zipSync(packed,{level:6}));
console.log('Built donor UI with '+Object.keys(customWidths).length+' prefix metrics');
