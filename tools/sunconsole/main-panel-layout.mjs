import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {PNG} from 'pngjs';
import {unzipSync,zipSync,strToU8} from 'fflate';
import {blockTitle as title} from './block-lettering.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const file=path.join(root,'grief/pack.zip'),entries=unzipSync(fs.readFileSync(file));
const defs=`<defs><linearGradient id="edge" x2=".8" y2="1"><stop stop-color="#f5f8ff" stop-opacity=".6"/><stop offset=".4" stop-color="#9ba9be" stop-opacity=".2"/><stop offset="1" stop-color="#dce4f2" stop-opacity=".4"/></linearGradient><filter id="mono"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".46"/><feFuncG type="linear" slope=".46"/><feFuncB type="linear" slope=".46"/></feComponentTransfer></filter></defs>`;
const url=b=>'data:image/png;base64,'+Buffer.from(b).toString('base64');
function render(name,w,h,body,disabled=false){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}<rect x="${w-.5}" y="${h-.5}" width=".5" height=".5" fill="white" fill-opacity=".01"/></svg>`;
 if(/NaN|Infinity/.test(svg))throw new Error(`Invalid geometry: ${name}`);
 const scale=/^main_(grant|salary|events|distribution|console)/.test(name)?4:2;
 let bytes=new Resvg(svg,{fitTo:{mode:'width',value:w*scale}}).render().asPng();
 if(disabled){
  const png=PNG.sync.read(bytes);
  for(let i=0;i<png.data.length;i+=4){const gray=Math.round((png.data[i]*.2126+png.data[i+1]*.7152+png.data[i+2]*.0722)*.46);png.data[i]=gray;png.data[i+1]=gray;png.data[i+2]=gray;}
  bytes=PNG.sync.write(png);
 }
 entries[`assets/siftdonor/textures/gui/${name}.png`]=bytes;
}
function background(h,color){const ox=h>100?130:168,oy=h>100?55:36;let rays='';for(let i=0;i<18;i++){const a=i*Math.PI*2/18,b=a+.16;rays+=`<path d="M${ox} ${oy}L${ox+500*Math.cos(a)} ${oy+500*Math.sin(a)}L${ox+500*Math.cos(b)} ${oy+500*Math.sin(b)}Z" fill="#fff" fill-opacity=".08"/>`;}return `<defs><linearGradient id="fill" x2="1" y2=".2"><stop stop-color="${color}" stop-opacity=".8"/><stop offset="1" stop-color="${color}" stop-opacity=".15"/></linearGradient><clipPath id="shape"><rect x=".5" y=".5" width="219" height="${h-1}" rx="7"/></clipPath></defs><rect x=".5" y=".5" width="219" height="${h-1}" rx="7" fill="#0c0d15" fill-opacity=".85"/><g clip-path="url(#shape)"><rect width="220" height="${h}" fill="url(#fill)"/>${rays}</g><rect x=".5" y=".5" width="219" height="${h-1}" rx="7" fill="none" stroke="url(#edge)" stroke-width=".7"/>`;}
const image=(name,x,y,w,h,angle=0)=>`<g transform="rotate(${angle} ${x+w/2} ${y+h/2})"><image x="${x}" y="${y}" width="${w}" height="${h}" href="${url(entries[`assets/siftdonor/textures/gui/${name}.png`])}" image-rendering="optimizeSpeed"/></g>`;
const defaults=JSON.parse(Buffer.from(entries['assets/minecraft/font/default.json']).toString());
function badge(character,x,y,width,angle=0){
 const provider=defaults.providers.find(p=>p.type==='bitmap'&&p.height===10&&p.chars.some(row=>row.includes(character)));
 const [namespace,texture]=provider.file.split(':'),source=PNG.sync.read(Buffer.from(entries[`assets/${namespace}/textures/${texture}`]));
 const row=provider.chars.findIndex(line=>line.includes(character)),column=[...provider.chars[row]].indexOf(character),w=source.width/[...provider.chars[0]].length,h=source.height/provider.chars.length;
 let x0=w,y0=h,x1=0,y1=0;for(let py=0;py<h;py++)for(let px=0;px<w;px++)if(source.data[((row*h+py)*source.width+column*w+px)*4+3]){x0=Math.min(x0,px);y0=Math.min(y0,py);x1=Math.max(x1,px+1);y1=Math.max(y1,py+1);}
 const png=new PNG({width:x1-x0,height:y1-y0});PNG.bitblt(source,png,column*w+x0,row*h+y0,png.width,png.height,0,0);
 const height=width*png.height/png.width,unit=width/png.width,pixels=[];
 for(let py=0;py<png.height;py++)for(let px=0;px<png.width;px++){
  const i=(py*png.width+px)*4,alpha=png.data[i+3];if(!alpha)continue;
  pixels.push(`<rect x="${x+px*unit}" y="${y+py*unit}" width="${unit+.005}" height="${unit+.005}" fill="rgb(${png.data[i]} ${png.data[i+1]} ${png.data[i+2]})" fill-opacity="${alpha/255}"/>`);
 }
 return `<g transform="rotate(${angle} ${x+width/2} ${y+height/2})"><rect x="${x+2}" y="${y+3}" width="${width}" height="${height}" fill="#000" fill-opacity=".35"/>${pixels.join('')}</g>`;
}
const grant=background(153,'#d23b65')+badge('\uA534',28,9,154,-3)+badge('\uA542',44,45,154,3)+badge('\uE626',28,81,154,-3)+title('ДОНАТЫ',14,125,19,'#ffd3de','#f56b88');
const specs=[
 ['main_grant',153,grant],
 ['main_salary',72,background(72,'#b17f16')+image('salary_diamond',124,-4,69,69,-8)+image('icon_3',173,22,44,44,8)+title('ЗАРПЛАТА',10,49,16,'#fff7c0','#ffc128')],
 ['main_events',72,background(72,'#196bb0')+image('event_ender_chest',122,12,57,57)+image('icon_6',169,-5,48,48,8)+image('icon_8',181,40,29,29,-10)+title('СОБЫТИЯ',10,49,16,'#d8fbff','#4bb8ff')],
 ['main_distribution',72,background(72,'#168a4a')+image('icon_3',123,-7,77,77,-7)+image('icon_3',173,29,40,40,9)+title('РАЗДАЧА',10,49,16,'#dcffe6','#4af08b')],
 ['main_console',72,background(72,'#663f9a')+image('icon_4',131,-3,88,77)+title('КОНСОЛЬ',10,49,16,'#f3e7ff','#b98aff')]
];
const ui=JSON.parse(Buffer.from(entries['assets/siftdonor/font/ui.json']).toString());
for(const [i,[name,h,body]]of specs.entries())for(const disabled of [false,true]){const n=name+(disabled?'_disabled':'');render(n,220,h,body,disabled);ui.providers.push({type:'bitmap',file:`siftdonor:gui/${n}.png`,height:h,ascent:7,chars:[String.fromCharCode((disabled?0xE260:0xE250)+i)]});}
function crop(source,x,y,w,h){const p=PNG.sync.read(Buffer.from(source)),o=new PNG({width:w,height:h});PNG.bitblt(p,o,x,y,w,h,0,0);return PNG.sync.write(o);}
const ref=path.join(root,'tools/siftdonor/reference');
function joined(name,h){const p=PNG.sync.read(fs.readFileSync(path.join(ref,name))),o=new PNG({width:928,height:h});PNG.bitblt(p,o,0,0,928,h,0,0);return url(PNG.sync.write(o));}
const top=joined('sheet_top_464.png',52),bottom=joined('sheet_bot_464.png',54),sides=fs.readFileSync(path.join(ref,'dglass7_36x252_35520f60.png')),left=url(crop(sides,0,0,32,252)),right=url(crop(sides,36,0,32,252));
for(const [name,h,chars]of [['sheet',298,'\uE200\uE201\uE202\uE203'],['main_sheet',282,'\uE204\uE205\uE206\uE207'],['list_sheet',234,'\uE208\uE209\uE20A\uE20B'],['small_sheet',216,'\uE20C\uE20D\uE20E\uE20F'],['confirm_sheet',120,'\uE212\uE213\uE214\uE215'],['form_sheet',158,'\uE270\uE271\uE272\uE273'],['medium_sheet',202,'\uE274\uE275\uE276\uE277'],['large_sheet',284,'\uE278\uE279\uE27A\uE27B'],['list_nopage_sheet',224,'\uE27C\uE27D\uE27E\uE27F']]){render(name,480,h,`<defs><clipPath id="frameBounds"><rect x=".5" y=".5" width="479" height="${h-1}" rx="14"/></clipPath></defs><g clip-path="url(#frameBounds)"><rect x="16" y="26" width="448" height="${h-53}" fill="#11131c" fill-opacity="${92/255}"/><image x="0" y="0" width="480" height="26" preserveAspectRatio="none" href="${top}"/><image x="0" y="26" width="16" height="${h-53}" preserveAspectRatio="none" href="${left}"/><image x="464" y="26" width="16" height="${h-53}" preserveAspectRatio="none" href="${right}"/><image x="0" y="${h-27}" width="480" height="27" preserveAspectRatio="none" href="${bottom}"/></g>`);ui.providers=ui.providers.filter(p=>p.file!==`siftdonor:gui/${name}.png`);ui.providers.push({type:'bitmap',file:`siftdonor:gui/${name}.png`,height:h,ascent:7,chars:[chars]});}
entries['assets/siftdonor/font/form.json']=strToU8(JSON.stringify({providers:[ui.providers.find(p=>p.type==='space'),{type:'bitmap',file:'siftdonor:gui/form_sheet.png',height:158,ascent:-47,chars:['\uE270\uE271\uE272\uE273']}]},null,2));
ui.providers=ui.providers.filter((p,i,list)=>!p.file||i===list.findIndex(q=>q.file===p.file));
entries['assets/siftdonor/font/ui.json']=strToU8(JSON.stringify(ui,null,2));
const header=JSON.parse(Buffer.from(entries['assets/siftdonor/font/heading_16.json']).toString());
for(const p of header.providers)if(p.type==='bitmap')p.ascent=10;
entries['assets/siftdonor/font/heading_16.json']=strToU8(JSON.stringify(header,null,2));
const headerIcons=JSON.parse(Buffer.from(entries['assets/siftdonor/font/header_icons.json']).toString());
for(const p of headerIcons.providers)if(p.type==='bitmap')p.ascent=10;
entries['assets/siftdonor/font/header_icons.json']=strToU8(JSON.stringify(headerIcons,null,2));
const pager=JSON.parse(Buffer.from(entries['assets/sunconsole/font/text.json']).toString());
for(const p of pager.providers)if(p.type==='bitmap'){p.height=12;p.ascent=7;}
entries['assets/siftdonor/font/pager_text.json']=strToU8(JSON.stringify(pager,null,2));

fs.writeFileSync(file,zipSync(Object.fromEntries(Object.keys(entries).sort().map(key=>[key,[entries[key],{mtime:new Date('2026-01-01T00:00:00Z')}]])),{level:6}));
console.log('Built asymmetric panel, gradient capital headings, donor stack and fitted frames');
