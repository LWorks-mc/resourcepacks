import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire(new URL('../sunconsole/package.json',import.meta.url))
const {PNG}=require('pngjs')
const {unzipSync,zipSync}=require('fflate')
const read=x=>PNG.sync.read(Buffer.from(x)), encode=x=>PNG.sync.write(x)
const font=JSON.parse(fs.readFileSync(new URL('letters.json',import.meta.url)))
const atlas=read(fs.readFileSync(new URL('atlas.png',import.meta.url)))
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
const mix=(a,b,t)=>color(a).map((v,i)=>Math.round(v+(color(b)[i]-v)*t))
function text(p,s,cx,y,fg='fffbee',shade='362044',max=200){
 let glyphs=[...s].map(k=>font[k].split('/')),w=glyphs.reduce((n,g)=>n+g[0].length+1,0)
 if(w>max)throw Error(s+' '+w+' > '+max)
 for(let off of [1,0]){
  let x=cx-Math.floor(w/2)
  for(let g of glyphs){g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')pixel(p,x+i+off,y+j+off,off?shade:fg)}));x+=g[0].length+1}
 }
}
function sprite(id,size){
 const x=[0,310,618,943,1254],y=[0,318,625,935,1254],col=id%4,row=id>>2
 let x0=x[col],x1=x[col+1],y0=y[row],y1=y[row+1]
 if(id===10)x0=615
 if(id===2)x0=620
 if(id===5)x1=618
 let l=x1,t=y1,r=x0,b=y0
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)if(at(atlas,i,j)[3]>180){l=Math.min(i,l);t=Math.min(j,t);r=Math.max(i,r);b=Math.max(j,b)}
 const step=Math.max(b-t+1,r-l+1)/size,w=Math.round((r-l+1)/step),h=Math.round((b-t+1)/step)
 const a=canvas(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const rgb=[0,0,0];let n=0
  for(let u=0;u<5;u++)for(let v=0;v<5;v++){
   let c=at(atlas,Math.floor(l+(i+.1+u*.2)*step),Math.floor(t+(j+.1+v*.2)*step))
   if(c[3]<135)continue
   n++;for(let k=0;k<3;k++)rgb[k]+=c[k]
  }
  if(n>10)pixel(a,i,j,[...rgb.map(q=>Math.min(255,Math.round(q/n/8)*8)),255])
 }
 return a
}
function center(p,a,x,y,shadow){
 let l=x-Math.floor(a.width/2),t=y-Math.floor(a.height/2)
 if(shadow)paste(p,a,l+1,t+1,shadow)
 paste(p,a,l,t)
}
const palettes={
 gold:['ffcb49','ed7a18','9a400e'],blue:['42caff','1765c2','103576'],pink:['ff799c','d33259','7c1d4c'],
 aqua:['41e2ce','088899','144366'],purple:['bc75ff','6936cf','462280'],green:['94e353','2d9a51','175238'],
 orange:['ff9f3c','ec4d19','8f271d'],slate:['8b99b6','52617f','30395b'],navy:['5b5e91','343561','212045'],
 red:['fa6c45','ba2947','6a1a39'],indigo:['8795ff','5446cf','31317c'],ice:['7beaef','258ec7','235290']
}
function plate(p,x,y,w,h,key,shine=true){
 const [a,b,c]=palettes[key]
 box(p,x+1,y+1,w-2,h-1,'312139');box(p,x,y+1,w,h-3,'312139');box(p,x+1,y,w-2,1,'312139')
 box(p,x+1,y+1,w-2,h-3,c)
 for(let j=2;j<h-3;j++){
  box(p,x+2,y+j,w-4,1,mix(a,b,(j-2)/(h-4)))
  if(shine&&j<h-6){
   let dx=Math.floor(j*.65)
   for(let i=2;i<w-2;i++)if((i+dx)%25<4)pixel(p,x+i,y+j,mix(mix(a,b,j/h),'ffffff',.09))
  }
 }
 box(p,x+2,y+1,w-4,1,mix(a,'ffffff',.62))
 box(p,x+1,y+2,1,h-6,a);box(p,x+w-2,y+2,1,h-6,b)
 box(p,x+2,y+h-4,w-4,1,b);pixel(p,x+2,y+2,'ffffff')
}
function spark(p,x,y,c='fff3b7'){box(p,x-1,y,3,1,c);box(p,x,y-1,1,3,c);pixel(p,x,y,'ffffff')}
function card(p,x,y,w,h,id,key,lines){
 plate(p,x,y,w,h,key)
 const cut=y+h-5-7*lines.length,mid=x+Math.floor(w/2)
 const size=Math.min(w-8,cut-y-3)
 let a=sprite(id,size)
 center(p,a,mid,Math.floor((y+cut)/2)+1,palettes[key][2])
 spark(p,x+7,y+7);spark(p,x+w-8,cut-5)
 box(p,x+2,cut,w-4,1,mix(palettes[key][0],'ffffff',.4))
 box(p,x+2,cut+1,w-4,h-(cut-y)-4,palettes[key][2])
 lines.forEach((s,i)=>text(p,s,mid,cut+2+7*i,'fffce5','2e1936',w-4))
}
const main=canvas(256,256,true)
for(const [x,y,h,id,k,s] of [[0,0,4,4,'gold','ДОНАТЫ'],[1,0,2,5,'orange','КРАФТЫ'],[2,0,2,6,'aqua','МАРКЕТ'],[1,2,2,7,'purple','МАГАЗИН'],[2,2,2,8,'pink','АУКЦИОН'],[0,4,2,9,'green','РАБОТЫ'],[1,4,2,10,'blue','ГИД'],[2,4,2,0,'red','ФРИШКА']])
 card(main,48+x*54,36+y*18,52,18*h-2,id,k,[s])
put(rw+'content/content_54',main)
const free=canvas()
for (const [i,k,s] of [[0,'orange',['МГНОВЕННЫЕ','НАГРАДЫ']],[1,'gold',['НАГРАДЫ','ЗА ВРЕМЯ']],[2,'ice',['АФК-БАССЕЙН']],[3,'purple',['АПГРЕЙДЕР']]])
 card(free,66+i%2*72,36+(i>>1)*54,52,52,i,k,s)
put(gui+'free-main',free)
const instant=canvas(),old=get(gui+'free-instant')
for(let i=0;i<3;i++){
 const x=48+54*i,k=['blue','ice','indigo'][i]
 plate(instant,x,54,52,70,k)
 let logo=crop(old,54+i*54,76,23,20)
 for(let y=0;y<logo.height;y++)for(let j=0;j<logo.width;j++){
  const c=at(logo,j,y)
  if(Math.min(...c.slice(0,3))<175||(j<4&&y>=17))pixel(logo,j,y,[0,0,0,0])
 }
 center(instant,logo,x+26,70,palettes[k][2])
 spark(instant,x+7,63);spark(instant,x+44,75)
 text(instant,['ВКОНТАКТЕ','TELEGRAM','DISCORD'][i],x+26,85)
 box(instant,x+2,95,48,26,palettes[k][2])
 center(instant,sprite(i===2?7:0,14),x+11,108)
 text(instant,i===2?'+1500':'+500',x+34,102,'ffdf7b')
 text(instant,'РИЛЛ.',x+34,111)
}
text(instant,'БОНУСЫ ЗА СОЦСЕТИ',128,41,'463952','e3e1ef')
pixel(instant,208,108,[0,0,0,25])
put(gui+'free-instant',instant)
const play=canvas()
function cell(p,x,y){
 box(p,x,y,18,18,'b8b9c9');box(p,x,y,17,17,'504b62')
 box(p,x+1,y+1,16,16,'777389');box(p,x+2,y+2,15,15,'9593a5')
 box(p,x+2,y+16,15,1,'acaabb');box(p,x+1,y+17,17,1,'e8e5e9')
}
for(let j=0;j<4;j++)for(let i=0;i<7;i++)cell(play,65+18*i,53+18*j)
text(play,'НАГРАДЫ ЗА ВРЕМЯ',128,42,'493654','e5e3ef')
text(play,'ВЫБЕРИ ПОДАРОК',128,131,'493654','e5e3ef')
put(gui+'free-playtime',play)
const models=new Map()
function register(id,p,scale=1){
 const n='item/rewards/'+id
 put('assets/siftworld/textures/'+n,p)
 const model={parent:'minecraft:item/generated',textures:{layer0:'siftworld:'+n}}
 if(scale!==1)model.display={gui:{scale:[scale,scale,1]}}
 zip['assets/siftworld/models/'+n+'.json']=Buffer.from(JSON.stringify(model))
 models.set(id,{p,model:'siftworld:'+n})
}
for(let i=0;i<3;i++){
 let a=canvas(16),k=['slate','gold','green'][i]
 plate(a,0,0,16,16,k,false)
 if(i===0){
  box(a,5,3,6,6,'29314f');box(a,6,4,4,4,'bfc7db');box(a,7,5,2,3,'465479')
  box(a,4,7,8,6,'2c3154');box(a,5,8,6,4,'dbe4fb');box(a,7,9,2,2,'49537c')
 }else if(i===1){center(a,sprite(0,13),8,7);pixel(a,12,2,'ffffff')}
 else for(let j=0;j<2;j++)for(let t=0;t<9;t++)box(a,3+t,Math.round(t<3?6+t:12-t)+1-j,2,3,j?'f1ffce':'1d643c')
 register(10623+i,a)
}
const browser=get(up+'categories_background')
box(browser,46,43,164,111,'b3b3b3')
plate(browser,46,43,56,110,'navy',false)
plate(browser,116,43,94,110,'navy',false)
text(browser,'НАГРАДЫ',163,50,'ffe29a')
for(let j=0;j<4;j++)for(let i=0;i<5;i++)cell(browser,119+18*i,62+18*j)

for(let y=57;y<143;y+=14)spark(browser,109,y,'787186')
put(up+'categories_background',browser)
let title=canvas(256,256,true)
text(title,'ВЫБОР УЛУЧШЕНИЯ',128,23,'42304b','d7d4da')
put(up+'categories_title',title)
const names=['ДОНАТ','КИТЫ','ДОН.ВЕЩИ','ПВЕ','ОРУЖИЕ','РИЛЛИКИ','ЗЕЛЬЯ','РАСХОД.','ПРОЧЕЕ','КЕЙСЫ']
for(let i=0;i<10;i++)for(let on=0;on<2;on++){
 const a=canvas(64),k=on?'gold':'navy'
 plate(a,6,24,52,16,k,false)
 const icon=i===4?get('assets/siftworld/textures/item/upgrader/categories/swords'):sprite([4,12,13,9,3,7,14,15,5,11][i],13)
 if(i===4){
  const small=canvas(16)
  for(let y=0;y<16;y++)for(let x=0;x<16;x++)pixel(small,x,y,at(icon,2*x,2*y))
  center(a,small,15,31)
 }else center(a,icon,15,31)
 text(a,names[i],39,29,on?'fffbd2':'f3edff',on?'77331b':'211d3c',34)
 if(on)box(a,7,27,2,9,'fff6aa')
 register(10700+i*2+on,a,4)
}
for(let i=0;i<4;i++){
 let a=canvas(16);plate(a,0,0,16,16,i<2?'purple':'blue',false)
 for(let j=0;j<4;j++)for(let x=0;x<2+2*j;x++){
  let u=7-j+x,v=5+j
  if(i%2)v=14-v
  pixel(a,i<2?u:v,i<2?v:u,'fffbd9')
 }
 register(10750+i,a)
}
for(let n=1;n<=99;n++){
 const a=canvas(16)
 text(a,String(n),8,5,'ffe79c')
 register(10759+n,a)
}
const bg=get(up+'background'),baseLayer=get(up+'base')
for(let y=44;y<153;y++)for(let x=46;x<210;x++){
 let v=Math.max(0,1-Math.hypot((x-128)/100,(y-88)/82))
 pixel(bg,x,y,mix('282045','7749b5',v))
}
for(const [x,y] of [[56,52],[85,60],[162,58],[199,55],[79,119],[183,120],[103,126],[154,127]])spark(bg,x,y,'cca6ff')
put(up+'background',bg)
for(let i=0;i<3;i++){
 const a=canvas(256,256,true)
 plate(a,48,126,70,16,['green','gold','slate'][i])
 text(a,['КРУТИТЬ!','КРУТИМ...','КРУТИТЬ!'][i],83,131)
 put(up+'spin_'+['normal','pressed','disabled'][i],a)
 const b=canvas(256,256,true)
 for(let j=0;j<3;j++){
  const x=[119,153,187][j]
  plate(b,x,126,22,16,j===i?'gold':'purple',false)
  text(b,['X1','X5','X10'][j],x+11,131)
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
 box(sheet,0,0,sheet.width,sheet.height,'18182c')
 const views=[main,free,instant,play,bg,browser]
 for(let i=0;i<6;i++){
  const p=i<4?get(rw+'gui_bg'):views[i]
  if(i<4){
   paste(p,views[i],0,9)
   text(p,['МЕНЮ','НАГРАДЫ','НАГРАДЫ','НАГРАДЫ'][i],128,32,'45374e','dbdae4')
  }
  if(i===3)for(let k=0;k<28;k++)paste(p,models.get(10623+(k<5?2:k<8?1:0)).p,66+(k%7)*18,63+18*Math.floor(k/7))
  if(i===4){
   for(const n of ['title','base','spin_normal','multiplier_x1'])paste(p,get(up+n),0,9)
   center(p,sprite(13,16),74,89);center(p,sprite(4,16),182,89)
   text(p,'35%',128,86)
  }
  if(i===5){
   paste(p,title,0,9)
   for(let j=0;j<4;j++)paste(p,models.get(10700+j*2+(j===0?1:0)).p,42,39+j*18)
   paste(p,models.get(10751).p,66,135);paste(p,models.get(10760).p,156,135)
   for(let j=0;j<10;j++)center(p,sprite([4,12,11,7,13,3,14,9,15,0][j],14),128+18*(j%5),71+18*Math.floor(j/5))
  }
  paste(sheet,crop(p,19,0,218,165),8+i%3*226,8+Math.floor(i/3)*173)
 }
 fs.writeFileSync(preview,encode(zoom(sheet,3)))
}
