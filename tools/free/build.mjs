import fs from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(new URL('../sunconsole/package.json',import.meta.url))
const {PNG}=require('pngjs')
const {unzipSync,zipSync}=require('fflate')
const read=x=>{const b=Buffer.from(x);return PNG.sync.read(b.subarray(0,b.indexOf('IEND')+8))}, encode=x=>PNG.sync.write(x)
const font=JSON.parse(fs.readFileSync(new URL('letters.json',import.meta.url)))
const [base,out,preview]=process.argv.slice(2)
const zip=unzipSync(fs.readFileSync(base))
const gui='assets/siftworld/textures/gui/',rw='assets/reallyworld/textures/gui/',up=gui+'upgrader/'
const get=n=>read(zip[n+'.png']), put=(n,p)=>zip[n+'.png']=encode(p)
function canvas(w=256,h=w,anchor=false){
 const p=new PNG({width:w,height:h});p.data.fill(0)
 if(anchor){pixel(p,0,0,[0,0,0,25]);pixel(p,w-1,h-1,[0,0,0,25])}
 return p
}
const color=x=>typeof x==='string'?[...Buffer.from(x,'hex'),255]:x
function pixel(p,x,y,c){
 if(x<0||y<0||x>=p.width||y>=p.height)return
 p.data.set(color(c),(p.width*y+x)*4)
}
function at(p,x,y){const i=(p.width*y+x)*4;return p.data.subarray(i,i+4)}
function box(p,x,y,w,h,c){c=color(c);for(let r=y;r<y+h;r++)for(let q=x;q<x+w;q++)pixel(p,q,r,c)}
function paste(p,a,x,y,tint){for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){let c=at(a,i,j);if(c[3]>45)pixel(p,i+x,j+y,tint||c)}}
function crop(p,x,y,w,h){const a=canvas(w,h);PNG.bitblt(p,a,x,y,w,h,0,0);return a}
function zoom(p,n){let a=canvas(p.width*n,p.height*n);for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++)box(a,x*n,y*n,n,n,at(p,x,y));return a}
const mix=(a,b,t)=>Array.from(color(a)).map((v,i)=>Math.round(v+(color(b)[i]-v)*t))
function text(p,s,cx,y,fg='fffbee',shade='362044',max=200){
 let glyphs=[...s].map(k=>font[k].split('/')),w=glyphs.reduce((n,g)=>n+g[0].length+1,0)
 if(w>max)throw Error(s+' '+w+' > '+max)
 for(let off of [1,0]){
  let x=cx-Math.floor(w/2)
  for(let g of glyphs){g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')pixel(p,x+i+off,y+j+off,off?shade:fg)}));x+=g[0].length+1}
 }
}

const main=get(rw+'content/content_54'),cases=get(rw+'content/content_55'),donors=get(rw+'content/content_56')
const originalFree=get(gui+'free-main'),social=get(gui+'free-instant'),slots=get(gui+'free-playtime')
const item=k=>get('assets/reallyworld/textures/item/'+k)
const gold=item('gift')
const blank=()=>canvas(256,256,true)
const rows={}
function sample(s,x,y){
 for(let k of s){
  const w=k==='Ы'?6:5
  rows[k]=Array.from({length:7},(_,dy)=>Array.from({length:w},(_,dx)=>at(main,x+dx,y+dy)[0]===255&&at(main,x+dx,y+dy)[1]===255?'1':'0').join(''))
  x+=w+1
 }
}
sample('КРАФТЫ',105,60)
sample('МАРКЕТ',159,60)
sample('МАГАЗИН',105,94)
sample('ДОНАТЫ',51,95)
sample('РАБОТЫ',51,131)
sample('ПУТЕВОДИТЕ',105,131)
sample('Ь',172,131)
const extra={
 И:['10001','10001','10011','10101','11001','10001','10001'],
 Л:['00111','01001','01001','01001','01001','01001','10001'],
 Щ:['101010','101010','101010','101010','101010','101010','111111'],
 Х:['10001','10001','01010','00100','01010','10001','10001'],
 ' ':['00','00','00','00','00','00','00'],
 С:['01111','10000','10000','10000','10000','10000','01111'],
 Ч:['10001','10001','10001','01111','00001','00001','00001'],
 Й:['01010','00100','10001','10011','10101','11001','10001'],
 Я:['01111','10001','10001','01111','00101','01001','10001'],
 Ж:['10101','10101','01110','00100','01110','10101','10101'],
 Ц:['10001','10001','10001','10001','10001','10001','11111'],
 Ю:['10010','10101','10101','11101','10101','10101','10010'],
 Ш:['10101','10101','10101','10101','10101','10101','11111'],
 '!':['1','1','1','1','1','0','1'],
 '-':['000','000','000','111','000','000','000'],
 '+':['00000','00100','00100','11111','00100','00100','00000'],
 '0':['01110','10001','10001','10001','10001','10001','01110'],
 '1':['0010','0110','1010','0010','0010','0010','1111'],
 '5':['11111','10000','10000','11110','00001','00001','11110'],
 X:['10001','10001','01010','00100','01010','10001','10001']
}
Object.assign(rows,extra)
function label(p,s,x,y,shade,center=false){
 const width=[...s].reduce((r,k)=>r+rows[k][0].length+1,0)-1
 if(center)x-=Math.floor(width/2)
 if(x<0||x+width>p.width)throw Error('Label overflow '+s)
 for(const off of [1,0]){
  let xx=x
  for(const k of s){
   const glyph=rows[k]
   glyph.forEach((line,j)=>[...line].forEach((v,i)=>{if(v==='1')pixel(p,xx+i,y+j+off,off?shade:'ffffff')}))
   if(k==='Д'||k==='Ц'||k==='Щ'){
    pixel(p,xx+glyph[0].length-1,y+7+off,off?shade:'ffffff')
    if(k==='Д')pixel(p,xx,y+7+off,off?shade:'ffffff')
   }
   xx+=glyph[0].length+1
  }
 }
}
const palettes={
 orange:['400914','fb963f','f66b26','fbb26b','910e18','99121e'],
 gold:['3e0f0e','f2c64e','e09132','f4d676','8b2a19','992512'],
 sand:['522e2c','dbc88e','d2b37d','e2d6a5','8a584b','926256'],
 aqua:['09263e','60d0dc','279dc0','95e9e9','145784','144671'],
 violet:['271d30','ac83d4','8661b3','c7a6dd','573772','4f3166'],
 green:['1f2d1c','86c5a6','75ba90','9dd2ba','3e683c','305939'],
 blue:['101c43','71abe2','4a83c7','98c9ef','245191','193974'],
 sky:['072140','65c8ef','2c9bcf','94e1f3','146290','114972'],
 iris:['1b1744','9699eb','7174cc','bbbcf1','443987','332d70'],
 gray:['2b2634','aea7b1','89818d','c1bac2','524b56','463e4e'],
 red:['370d17','de8e4b','d56d38','e5a66b','7c1924','871c26']
}
function frame(w,h,key){
 const p=canvas(w,h),[outline,light,base,glint,edge]=palettes[key]
 box(p,1,h-3,w-2,3,'79818e');box(p,0,h-3,w,2,'79818e')
 box(p,1,0,w-2,h-2,outline);box(p,0,1,w,h-4,outline)
 box(p,1,1,w-2,h-4,base);box(p,2,1,w-4,1,light)
 for(let x of [1,w-2]){box(p,x,2,1,h-6,light);box(p,x,h-8,1,4,glint)}
 box(p,1,h-5,w-2,2,edge);box(p,2,h-5,w-4,1,glint)
 return p
}
function band(p,x,y,w,c){box(p,x,y,w,1,c)}

function stamp(p,a,x,y,shade){if(shade)paste(p,a,x+2,y+2,shade);paste(p,a,x,y)}
function turn(a){const b=canvas(a.height,a.width);for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++)pixel(b,a.height-1-y,x,at(a,x,y));return b}
function mask(a,x,y,w,h,keep){
 const b=crop(a,x,y,w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!keep(at(b,i,j),i,j))pixel(b,i,j,[0,0,0,0])
 return b
}
const coin=mask(main,70,36,12,10,([r,g,b],x,y)=>r>=200&&g>90&&b<95&&![224,236,242].includes(r))
const plus=mask(main,53,43,11,13,([r,g,b])=>g>r)
function tower(p,x,y,n){
 for(let j=n-1;j>=0;j--)paste(p,coin,x,y+3*j)
}
function shine(p,x,y,c){box(p,x-2,y,5,1,c);box(p,x,y-2,1,5,c);box(p,x-1,y-1,3,3,c);pixel(p,x,y,'fff5bd')}
function water(p,x,y,w,c){
 for(let k=0;k<w;k+=6){band(p,x+k,y,3,c);band(p,x+k+3,y+1,3,c)}
}
function hourglass(p,x,y){
 const a=canvas(27,34)
 box(a,1,0,25,33,'87472b');box(a,3,3,21,27,'aa6635');box(a,5,3,17,27,'cd8f50')
 box(a,2,3,2,28,'f3b363');box(a,23,3,1,28,'da8746')
 for(let j=0;j<12;j++){
  const m=Math.floor(j*.72)
  for(const dy of [4+j,28-j]){
   band(a,5+m,dy,17-2*m,'8eb6c4')
   band(a,5+m,dy,13-Math.floor(m*1.45),'c7ebf0')
   band(a,5+m,dy,2,'fffde1')
  }
  if(j>=5)band(a,6+m,4+j,15-2*m,'f3b932')
  if(j<=6)band(a,6+j,28-j,15-2*j,'ffca3c')
 }
 band(a,9,9,10,'ffea7e');box(a,13,15,1,10,'ffe773')
 for(const dy of [0,29]){box(a,0,dy,27,4,'87472b');box(a,1,dy,25,3,'c4783e');band(a,2,dy,23,'ffe191');band(a,1,dy+1,19,'e89d52')}
 stamp(p,a,x,y,'a87647')
}
function anvil(p,x,y){
 const a=canvas(42,27)
 box(a,8,2,33,6,'373450');box(a,10,0,31,5,'787791');box(a,11,0,29,1,'c0bdd0')
 box(a,10,2,27,4,'575771');box(a,11,2,12,3,'696985')
 for(let i=0;i<5;i++){band(a,i*2,2+i,11-i*2,i===0?'aca6bf':i<3?'76758f':'514d6c')}
 box(a,13,7,24,3,'46425f');box(a,15,10,19,3,'413e58');box(a,17,12,15,5,'46405c')
 box(a,18,11,4,6,'625f7a');box(a,16,16,17,2,'53516c')
 box(a,14,18,22,2,'686582');box(a,11,20,28,5,'373450');box(a,12,20,26,2,'797790')
 band(a,14,20,12,'a9a7bc');box(a,11,24,7,2,'373450');box(a,32,24,7,2,'373450')
 stamp(p,a,x,y,'674492')
}
function chevron(p,x,y,w,c,d){
 for(let i=0;i<w;i++){
  const dy=Math.abs(i-Math.floor(w/2))
  box(p,x+i,y+dy+2,1,4,d);box(p,x+i,y+dy,1,4,c)
 }
}
const free=blank()
{
 const a=frame(88,54,'orange')
 const pile=mask(main,50,59,48,36,([r,g,b],x,y)=>!(r===224&&g===145&&b===50)&&!(r===236&&g===164&&b===56)&&r!==255)
 const stack=mask(main,69,36,15,28,([r,g,b])=>r>=200&&b<95&&![224,236,242].includes(r))
 paste(a,stack,58,4)
 paste(a,pile,38,9)
 for(let j=0;j<15;j++)band(a,38,28+j,10,'f66b26')
 const gift=zoom(gold,2)
 stamp(a,gift,22,1,'c64014')
 paste(a,plus,7,9)
 label(a,'БОНУСЫ',3,32,'99121e')
 label(a,'ЗА СОЦСЕТИ',3,41,'99121e')
 paste(free,a,48,36)
}
{
 const a=frame(70,54,'sand')
 paste(a,crop(main,106,110,66,21),2,2)
 for(let j=0;j<9;j++)band(a,2,20+j,36-4*j,'d2b37d')
 const timer=canvas(30,36)
 hourglass(timer,0,0)
 paste(a,crop(timer,0,0,27,27),40,2)
 paste(a,crop(timer,0,29,27,6),40,29)
 const clock=mask(originalFree,171,45,17,20,([r,g,b],x,y)=>((x-8)**2+(y-10)**2<72||y<7)&&(b>120||r<170||r>241))
 stamp(a,clock,13,9,'b78751')
 label(a,'НАГРАДЫ',3,32,'89563e')
 label(a,'ЗА ВРЕМЯ',3,41,'89563e')
 paste(free,a,138,36)
}
{
 const a=frame(70,54,'aqua')
 for(let j=0;j<14;j++)band(a,2,2+j,28-2*j,'43b0ca')
 for(const [x,y,w] of [[4,10,12],[48,40,12],[6,22,12],[46,30,18],[29,34,12]])water(a,x,y,w,'80d5e0')
 const pool=mask(originalFree,69,95,46,29,([r,g,b],x,y)=>{
  if(Math.abs(x-22.5)>Math.min(22,4+2*y,55-2*y))return false
  if(x>=33&&y<6)return false
  return !(r===14&&g===148&&b===222)&&!(r===30&&g===168&&b===238)
 })
 paste(a,pool,13,4)
 for(const x of [22,28]){
  box(a,x,10,2,8,'6986a1')
  box(a,x-2,9,3,2,'a7bcd1')
  box(a,x-2,9,3,1,'f6fcff')
  box(a,x,10,1,7,'e1eaf2')
 }
 for(let y of [13,16])band(a,23,y,5,'b5c6e0')
 const z=['11111','00010','00100','01000','11111']
 for(const [x,y] of [[52,10],[59,4]])z.forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='1')pixel(a,x+i,y+j,'d2f6ff')}))
 label(a,'АФК',3,32,'145784')
 label(a,'БАССЕЙН',3,41,'145784')
 paste(free,a,48,90)
}
{
 const a=frame(88,54,'violet')
 for(let j=0;j<32;j++){
  const h=Math.min(j,31-j)
  band(a,48-h,2+j,21+2*h,'75509f')
 }
 const hammer=mask(main,104,39,12,17,([r,g,b],x,y)=>y<7?x>=1:y<9?x>=1&&x<11:x>=5&&x<9)
 paste(a,hammer,6,6)
 chevron(a,22,15,13,'66c18f','3c7855')
 chevron(a,22,6,13,'9ce3ad','498b66')
 anvil(a,40,13)
 for(const [x,y] of [[44,10],[77,6]])shine(a,x,y,'e6bfff')
 for(let j=0;j<10;j++){
  const h=j<3?j+3:9-j
  band(a,64-h,j+3,h*2+1,j<3?'baffee':j<6?'48ebc5':'23b69e')
  pixel(a,64-h,j+3,'dcfff4')
 }
 label(a,'АПГРЕЙДЕР',3,41,'4f3166')
 paste(free,a,120,90)
}
put(gui+'free-main',free)
const instant=blank()
const headline=frame(124,17,'gold')
label(headline,'БОНУСЫ ЗА СОЦСЕТИ',62,3,'992512',true)
paste(instant,headline,66,36)
const networks=['ВК','ТЕЛЕГРАМ','ДИСКОРД']
for(let i=0;i<3;i++){
 const key=['blue','sky','iris'][i],a=frame(52,72,key),sh=palettes[key][5]
 const bg=palettes[key][1]
 for(let j=0;j<25;j++)band(a,2,j+2,48-j*2,bg)
 const emblem=mask(social,54+i*54,76,23,20,([r,g,b],x,y)=>Math.min(r,g,b)>175&&!(x<4&&y>=17))
 stamp(a,emblem,4,4,sh)
 const chest=mask(cases,[102,174,138][i],54,34,32,([r,g,b],x,y)=>x>=5&&x<29&&y>=1&&y<30&&!(r>119&&g>140&&b>132))
 paste(a,chest,16,20)
 tower(a,5,29,3);tower(a,16,37,1)
 shine(a,39,10,'fff0a1')
 label(a,i===2?'+1500':'+500',3,50,sh)
 label(a,networks[i],3,59,sh)
 paste(instant,a,48+54*i,54)
}
put(gui+'free-instant',instant)
const play=blank()
paste(play,slots,0,0)
const models=new Map()
function register(id,p,scale=1){
 const n='item/rewards/'+id
 put('assets/siftworld/textures/'+n,p)
 const model={parent:'minecraft:item/generated',textures:{layer0:'siftworld:'+n}}
 if(scale!==1)model.display={gui:{scale:[scale,scale,1]}}
 zip['assets/siftworld/models/'+n+'.json']=Buffer.from(JSON.stringify(model))
 models.set(id,{p,model:'siftworld:'+n})
}
const locked=read(encode(gold))
for(let y=0;y<16;y++)for(let x=0;x<16;x++){
 const c=at(locked,x,y)
 if(c[3]===0)continue
 const val=(c[0]+c[1]+c[2])/765
 pixel(locked,x,y,mix('4f4956','c8c0c5',Math.floor(val*5)/5))
}
box(locked,6,7,4,4,'49414c');box(locked,7,8,2,2,'a89fa6')
box(locked,5,9,6,5,'504752');box(locked,6,10,4,3,'e1d8d1');box(locked,7,11,2,1,'675968')
register(10623,locked);register(10624,gold);register(10625,item('check'))
const strip=frame(126,17,'gold')
label(strip,'НАГРАДЫ ЗА ВРЕМЯ',63,3,'992512',true)
paste(play,strip,65,36)
for(const [x,txt,model] of [[66,'ЗАКРЫТО',10623],[109,'ЗАБРАТЬ',10624],[152,'ПОЛУЧЕНО',10625]]){
 const mini=models.get(model).p
 for(let y=0;y<8;y++)for(let j=0;j<8;j++){
  const c=at(mini,2*j+1,2*y+1)
  if(c[3]>45)pixel(play,x+j,130+y,c)
 }
 text(play,txt,x+9+Math.floor([...txt].reduce((n,k)=>n+font[k].split('/')[0].length+1,0)/2),131,'514756','e0dbda')
}
put(gui+'free-playtime',play)
const browser=get(rw+'gui_bg'), title=blank()
text(title,'ВЫБОР УЛУЧШЕНИЯ',128,23,'45354c','e0dce1')
const divider=crop(donors,120,36,16,89)
paste(browser,divider,102,45)
paste(browser,crop(slots,65,53,90,72),119,62)
const banner=frame(88,17,'gold')
label(banner,'НАГРАДЫ',44,3,'992512',true)
paste(browser,banner,120,45)
put(up+'categories_background',browser);put(up+'categories_title',title)
function donorLabel(index,active,name,icon){
 const a=canvas(64),col=index<5?0:1,row=index%5
 const sx=63+col*90,sy=36+18*row
 const w=37
 for(let y=0;y<17;y++)for(let x=0;x<w;x++){
  const xx=x<5?x:x>=w-5?55-w+x:Math.round(5+(x-5)*44/(w-10))
  let c=at(donors,sx+xx,sy+y)
  if(x>=4&&x<w-4&&y>=3&&y<=10)c=mix(at(donors,sx+5,sy+6),at(donors,sx+49,sy+6),(x-4)/(w-9))
  if(active&&y<13&&y>0&&x>0&&x<w-1){
   if(x===1||x===w-2||y===1||y===12)c='ffe47a'
   else if(x===2||x===w-3||y===2||y===11)c='ce7b18'
   else c=mix(c,'fff7be',.16)
  }
  pixel(a,21+x,24+y,c)
 }
 const bg=at(donors,sx,sy)
 box(a,6,24,14,15,bg);box(a,6,39,14,1,'79818e');box(a,7,40,12,1,'79818e')
 for(let y=0;y<14;y++)for(let x=0;x<14;x++){
  const c=at(icon,x+1,y+1)
  if(c[3]>100)pixel(a,6+x,24+y,c)
 }
 if(active){band(a,7,37,12,'ffdd72');band(a,7,24,12,'ffdd72')}
 const width=[...name].reduce((n,k)=>n+rows[k][0].length+1,0)-1
 if(width<=31)label(a,name,39,27,at(donors,sx,sy),true)
 else text(a,name,39,28,'ffffff',bg,32)
 return a
}
const names=['ДОНАТ','КИТЫ','ВЕЩИ','ПВЕ','ОРУЖИЕ','РИЛЛИКИ','ЗЕЛЬЯ','РАСХОД','ПРОЧЕЕ','КЕЙСЫ']
const icons=['prefix','kit','key1','pve','season','gift','potion','quest_done','jobs','ec']
for(let i=0;i<10;i++)for(let a=0;a<2;a++)register(10700+i*2+a,donorLabel(i,a,names[i],item(icons[i])),4)
for(const [i,p] of [turn(item('left')),turn(item('right')),item('left'),item('right')].entries())register(10750+i,p)
for(let n=1;n<=99;n++){
 const a=canvas(16)
 text(a,String(n),8,5,'44374b','e9e2e4')
 register(10759+n,a)
}
const bg=get(rw+'gui_bg')
const field=frame(160,88,'violet')
for(let y=0;y<37;y++)band(field,2,2+y,74-y*2,'956ec0')
for(let y=0;y<31;y++)band(field,157-y*2,2+y,1+y*2,'7856a2')
paste(bg,field,48,45)
put(up+'background',bg)
for(let i=0;i<3;i++){
 const a=blank(),key=['green','gold','gray'][i],button=frame(70,18,key)
 label(button,['КРУТИТЬ!','КРУТИМ','КРУТИТЬ!'][i],35,4,palettes[key][5],true)
 paste(a,button,48,126)
 put(up+'spin_'+['normal','pressed','disabled'][i],a)
 const b=blank()
 for(let j=0;j<3;j++){
  const key=j===i?'gold':'violet',piece=frame(22,18,key)
  label(piece,['X1','X5','X10'][j],11,4,palettes[key][5],true)
  paste(b,piece,[119,153,186][j],126)
 }
 put(up+'multiplier_x'+[1,5,10][i],b)
}
for(const n of Object.keys(zip).filter(n=>n.endsWith('/items/chest_minecart.json')||n.endsWith('/models/item/chest_minecart.json'))){
 const d=JSON.parse(Buffer.from(zip[n]).toString('utf8')),old=d.overrides!==undefined
 const list=old?d.overrides:d.model.entries
 for(const [id,{model}] of models){
  const pos=list.findIndex(e=>(old?e.predicate.custom_model_data:e.threshold)===id)
  const entry=old?{predicate:{custom_model_data:id},model}:{threshold:id,model:{type:'minecraft:model',model}}
  if(pos>=0)list[pos]=entry
  else list.push(entry)
 }
 zip[n]=Buffer.from(JSON.stringify(d))
}
fs.writeFileSync(out,zipSync(zip,{level:6,mtime:new Date('2026-12-13T12:00:00Z')}))
if(preview){
 const sheet=canvas(3*218+32,2*171+24)
 box(sheet,0,0,sheet.width,sheet.height,'24232c')
 const views=[main,free,instant,play,bg,browser]
 const titles=get(rw+'title/title_00')
 const examples=['prefix','kit','key1','potion','quest','ec','help','jobs','contracts','quest_done']
 for(let i=0;i<6;i++){
  const p=i<4?get(rw+'gui_bg'):views[i]
  if(i<4){
   paste(p,views[i],0,9)
   const head=crop(titles,0,i===0?0:64,128,32)
   let min=128,max=0
   for(let y=0;y<32;y++)for(let x=0;x<128;x++)if(at(head,x,y)[3]>80){min=Math.min(min,x);max=Math.max(max,x)}
   paste(p,head,128-Math.round((min+max)/2),14)
  }
  if(i===2||i===3)paste(p,item('left'),48,135)
  if(i===3)for(let k=0;k<28;k++)paste(p,models.get(10623+(k<5?2:k<8?1:0)).p,66+(k%7)*18,63+18*Math.floor(k/7))
  if(i===4){
   for(const n of ['title','base','spin_normal','multiplier_x1'])paste(p,get(up+n),0,9)
   paste(p,item('kit'),66,81);paste(p,item('prefix'),174,81)
   text(p,'35%',128,86)
  }
  if(i===5){
   paste(p,title,0,9)
   for(let j=0;j<4;j++)paste(p,models.get(10700+j*2+(j===0?1:0)).p,42,39+j*18)
   paste(p,item('left'),48,135)
   paste(p,models.get(10751).p,66,135);paste(p,models.get(10760).p,156,135)
   for(let j=0;j<10;j++)paste(p,item(examples[j]),120+18*(j%5),63+18*Math.floor(j/5))
  }
  paste(sheet,crop(p,19,0,218,165),8+i%3*226,8+Math.floor(i/3)*173)
 }
 fs.writeFileSync(preview,encode(zoom(sheet,3)))
}
