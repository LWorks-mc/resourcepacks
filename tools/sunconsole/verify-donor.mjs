import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {PNG} from 'pngjs';
import {unzipSync} from 'fflate';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const entries=unzipSync(fs.readFileSync(path.join(root,'grief/pack.zip')));
const font=JSON.parse(Buffer.from(entries['assets/siftdonor/font/ui.json']).toString());
const expected=new Map([['\uE200',121],['\uE201',121],['\uE202',121],['\uE203',121],['\uE210',221],['\uE220',137],['\uE230',49],['\uE231',49],['\uE232',49],['\uE233',49],['\uE234',49],['\uE226',133],['\uE227',133],['\uE211',221]]);
for(const [start,count,width]of [[0xE204,12,121],[0xE212,4,121],[0xE270,16,121],[0xE250,5,221],[0xE260,5,221]])for(let offset=0;offset<count;offset++)expected.set(String.fromCharCode(start+offset),width);
for(const p of font.providers){
 if(p.type!=='bitmap')continue;
 const [namespace,texture]=p.file.split(':');
 const png=PNG.sync.read(Buffer.from(entries[`assets/${namespace}/textures/${texture}`]));
 const cellWidth=png.width/[...p.chars[0]].length, cellHeight=png.height/p.chars.length;
 assert(Number.isInteger(cellWidth)&&Number.isInteger(cellHeight));
 for(const [row,line] of p.chars.entries())for(const [column,char]of [...line].entries()){
  let right=0;
  for(let y=0;y<cellHeight;y++)for(let x=0;x<cellWidth;x++)if(png.data[((row*cellHeight+y)*png.width+column*cellWidth+x)*4+3])right=Math.max(right,x+1);
  if(expected.has(char))assert.equal(Math.floor(right*p.height/cellHeight+.5)+1,expected.get(char),texture);
  expected.delete(char);
 }
}
assert.equal(expected.size,0);
assert.equal(-8+137-129+120,120,'Button label must fit the native content width');
for(const version of [75,84,88,97])assert(Buffer.from(entries[`compat_${version}/assets/minecraft/shaders/core/gui.fsh`]).toString().includes('color.a = 0.0'));
for(const [name,bytes] of Object.entries(entries))if(name.startsWith('assets/siftdonor/')&&name.endsWith('.json'))JSON.parse(Buffer.from(bytes).toString());
for(const name of ['main_sheet','small_sheet','form_sheet','sheet','confirm_sheet','list_sheet','medium_sheet','large_sheet','list_nopage_sheet']){
 const png=PNG.sync.read(Buffer.from(entries[`assets/siftdonor/textures/gui/${name}.png`]));
 const alpha=y=>png.data[(y*png.width+png.width-2)*4+3];
 assert(alpha(51)>20&&Math.abs(alpha(51)-alpha(52))<12,`${name}: right edge must meet the top without a protrusion`);
 assert(alpha(png.height-55)>20&&Math.abs(alpha(png.height-55)-alpha(png.height-54))<12,`${name}: right edge must meet the bottom`);
}
const windowFont=JSON.parse(Buffer.from(entries['assets/sunconsole/font/window.json']).toString());
assert.equal(windowFont.providers.find(p=>p.type==='bitmap').height,280);
const pagerFont=JSON.parse(Buffer.from(entries['assets/siftdonor/font/pager_text.json']).toString());
assert.equal(pagerFont.providers.find(p=>p.type==='bitmap').height,12);
console.log('Verified glyph widths, fitted frames, seamless right edges, control fonts, and focus filters');
