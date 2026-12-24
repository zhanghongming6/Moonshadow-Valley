// World-space decoration only. The navigation mask is owned by terrain.js.
const climates=[
 ['花信微风','petal','#ffd4ae','#7ecc69','#266753'],
 ['夜林流萤','firefly','#9effc6','#39aa8b','#144452'],
 ['潮湾阵雨','rain','#95faff','#9fc269','#61643f'],
 ['蛛桥薄雾','mist','#ddb8ff','#be89dc','#543566'],
 ['火山飞灰','ash','#ff7d32','#cb6146','#5a2b3a'],
 ['余烬热风','ember','#ffb83c','#ffc066','#953629'],
 ['风沙过隘','dust','#ffe19c','#dbb974','#715436'],
 ['晶洞星尘','gem','#ff65c7','#ce60b6','#57274f'],
 ['冰湖飘雪','snow','#cbffff','#e2ffff','#5387ab'],
 ['墓岸冷雨','drizzle','#64dbe9','#599ca2','#233654'],
 ['王庭金叶','leaf','#ffcf63','#cfa258','#674854'],
 ['月蚀星雨','star','#bc98ff','#9d87ff','#433676']
]
const foliage=[],lights=[],weather=$('weather')
try{weather.checked=localStorage.getItem('valley-weather')!=='off'}catch{}
weather.onchange=()=>{try{localStorage.setItem('valley-weather',weather.checked?'on':'off')}catch{}}
const halos=new Map()
function glow(x,y,r,color,alpha){
 const key=color+r
 if(!halos.has(key)){
  const tile=document.createElement('canvas')
  tile.width=tile.height=r*2
  const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(r,r,0,r,r,r)
  g.addColorStop(0,color);g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(0,0,2*r,2*r)
  halos.set(key,tile)
 }
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha*.8
 c.drawImage(halos.get(key),Math.round(x)-r,Math.round(y)-r);c.restore()
}
let grassAtlas
function cacheGrass(leaf,shadow){
 grassAtlas=document.createElement('canvas')
 grassAtlas.width=140;grassAtlas.height=240
 const g=grassAtlas.getContext('2d')
 for(let h=3;h<=14;h++)for(let sway=-3;sway<=3;sway++){
  const x=(sway+3)*20+10,y=(h-3)*20+17
  g.fillStyle=shadow;g.fillRect(x-2,y,6,1)
  for(let k=0;k<h;k++){
   const u=x+Math.round(k*sway/h)
   g.fillStyle=k<h/2?shadow:leaf;g.fillRect(u,y-k,1,1)
   g.fillStyle=leaf
   if(k<h*.7){g.fillRect(u-(k>>1)-1,y-k,1,1);g.fillRect(u+(k>>1)+1,y-k,1,1)}
  }
 }
}
function shard(x,y,h,tint){
 for(let j=0;j<h;j++){
  const w=Math.ceil(Math.min(h-j,j+3)*.38)
  box(x-w,y-j,2*w+1,1,'#291c45');box(x-w+1,y-j,w,1,tint);box(x+1,y-j,w-1,1,'#663971')
 }
 box(x-1,y-h+2,1,Math.floor(h*.55),'#fff7e0')
}
function grove(x,y,hue,shade){
 oval(x,y,9,3,'#0c163165')
 for(let j=0;j<8;j++){
  const a=x+rnd(15)-7,b=y-rnd(6)
  oval(a,b,4,3,shade);oval(a,b-2,3,2,hue);box(a-2,b-4,2,1,'#e0ffaf99')
 }
}
function torch(x,y,color){
 box(x-3,y-17,7,17,'#27182e');box(x-1,y-16,2,15,'#ae7251')
 box(x-5,y-17,11,4,'#3a2331');box(x-4,y-16,8,1,'#f7a352')
 oval(x,y-21,4,5,color);oval(x,y-20,2,4,'#fffbd4')
 lights.push([x,y-21,36,color])
}
function spire(x,y,h){
 for(let j=0;j<h;j++){
  const w=Math.floor((h-j)*.29)+1
  box(x-w,y-j,w*2,1,'#0d233a');box(x-w+1,y-j,w,1,'#23526a')
  if(j%5===0)box(x-w+1,y-j,w+1,1,'#609694')
 }
}
function dress(water){
 foliage.length=lights.length=0
 const [title,sky,light,leaf,shadow]=climates[chapter]
 $('climate').textContent=title
 cacheGrass(leaf,shadow)
 // Broken edges, flowers and low plants are deliberately walkable.
 for(let i=0;i<470;i++){
  const x=rnd(W),y=rnd(H)
  if(water[index(x,y)]||(!chapter&&(Math.abs(y-73)<14||Math.abs(y-216)<14)))continue
  if(chapter>=10){
   if(i%4===0)box(x,y,2,1,'#ffd48855')
   continue
  }
  if(i%5===0){
   const r=2+rnd(4)
   oval(x,y,r,2,'#1d173555');box(x-r+1,y-2,r+1,2,shadow);box(x-r+1,y-2,r,1,leaf)
  }else if(i%3===0){
   foliage.push([x,y,3+rnd(6),rnd(30)])
  }else if(chapter===0||chapter===1||chapter===9){
   box(x,y,1,3,shadow);box(x-1,y-1,3,2,i%4?'#ffcf79':'#f8beff');box(x,y-2,1,2,'#fffad9')
  }else if(chapter===8){
   box(x,y,7,1,'#f0ffff75');box(x+5,y-1,3,1,'#ffffff80')
  }else if(chapter===4||chapter===5){
   for(let k=0;k<5;k++)box(x+k*2,y+Math.round(2*Math.sin(k)),3,1,k===2?'#ff964d93':'#2e203886')
  }
 }
 for(let i=0;i<water.length;i++){
  if(!water[i])continue
  const x=i%cols*4,y=Math.floor(i/cols)*4
  if(!water[i-cols]||!water[i-1]){
   box(x,y,4,1,'#fffdd684')
   if(chapter===4||chapter===5||chapter===7){
    if(!rnd(7))glow(x,y,24,light,.4)
   }else if(chapter<3&&!rnd(5))foliage.push([x-2,y,9+rnd(6),rnd(30)])
  }
  if(!rnd(24)){
   if(!chapter||chapter===2||chapter===8||chapter===9){
    box(x,y,6,1,'#b6f7ffac');box(x+2,y+2,6,1,'#ffffff60')
   }else if(chapter===4||chapter===5){
    oval(x,y,3,2,'#ff8b18');box(x,y-1,2,1,'#fff099')
   }
  }
 }
 if(chapter===0){
  for(const y of [73,216]){
   for(let j=0;j<520;j++){
    const x=rnd(W)
    if(x>194&&x<280)continue
    box(x,y+rnd(25)-12,2+rnd(5),1+rnd(2),j%3?'#f8cc7955':'#61393455')
   }
   for(let x=201;x<276;x+=5){
    box(x,y-15,1,31,'#ffe3a1');box(x+1,y+8-rnd(21),2,6,'#ab5c3c')
   }
   for(const k of [-18,17]){
    box(193,y+k-1,89,2,'#ecaa56')
    for(const x of [196,237,278]){
     box(x-3,y+k-6,7,10,'#452438');box(x-2,y+k-5,5,6,'#b56439');box(x-2,y+k-6,5,2,'#ffdb81')
    }
   }
   for(const x of [195,279])torch(x,y-15,'#ffb43d')
  }
 }
 for(const [x,y] of regions[chapter][6]){
  c.save();c.translate(x,y);c.transform(1,0,-.62,1,0,0)
  oval(0,5,17,6,'#10172e59');oval(0,11,12,7,'#10172e38');c.restore()
  if(chapter<2||chapter===9){
   grove(x-12,y+4,leaf,shadow)
   for(let j=0;j<4;j++){
    const u=x+8+rnd(10),v=y+4-rnd(10)
    box(u,v-5,2,5,'#e0d8ae');oval(u,v-6,3,2,chapter?'#63efdc':'#fa775c');box(u-1,v-7,1,1,'#fff')
   }
  }
  if(chapter===1||chapter===9)lights.push([x+12,y-5,27,light])
  if(chapter===2){
   for(let k=0;k<5;k++)box(x+12+k,y-k,5,1,'#ffe5afa0')
  }
  if(chapter===3){
   for(let j=0;j<5;j++){
    const u=x-15+j*7,h=rnd(18)+14
    box(u,y-h,1,h,'#ffc6fa69');box(u-1,y-h,3,2,'#fffce0')
   }
  }
  if(chapter===4||chapter===5)lights.push([x,y-14,59,light])
  if(chapter===6){
   box(x-19,y-28,3,30,'#352335');box(x-18,y-27,1,26,'#eeab62')
   for(let k=0;k<15;k++)box(x-17+k,y-27,k%2?1:2,13-Math.floor(k*.5),'#a33336')
   box(x-14,y-26,1,9,'#ffdc76')
  }
  if(chapter===7||chapter===8){
   for(const j of [-1,1])shard(x+j*15,y+4,7+rnd(10),light)
   lights.push([x,y-18,46,light])
  }
  if(chapter===10)torch(x+13,y+4,'#ffc15b')
  if(chapter===11)lights.push([x,y-40,48,light])
 }
 if(chapter<2||chapter===8){
  for(let x=-4;x<W+10;x+=12){
   if(chapter===8)spire(x,30+rnd(11),26+rnd(28))
   else grove(x,10+rnd(18),leaf,shadow)
  }
 }
 if(chapter===3||chapter===6){
  for(let x=2;x<W;x+=15){
   const h=8+rnd(25)
   if(chapter===3)box(x,0,1,h,'#d6b1fa7f')
   else{box(x,0,12,h,'#382837');box(x+1,0,7,h-3,'#956c49')}
  }
 }
 if(chapter===3){
  for(const [x,y,w,h] of regions[3][5]){
   for(let off=0;off<w;off+=16){
    for(const edge of [y-4,y+h+3]){
     box(x+off,edge-2,4,5,'#392034')
     box(x+off,edge-2,3,1,'#d99aaa')
     for(let k=0;k<16;k++)box(x+off+k,edge+Math.sin(k*.196)*2,1,1,'#c5afcd')
    }
   }
  }
 }
 if(chapter===6){
  for(const [x,y,w,h] of regions[6][5]){
   for(let k=0;k<h-5;k+=8){
    for(let j=0;j<w-8;j+=11){
     const u=x+j+(k%16?3:0)
     box(u,y+k,10,7,'#604140');box(u,y+k,10,1,'#c49065');box(u+1,y+k+1,8,3,'#825b43')
    }
   }
  }
 }
 if(chapter>=10){
  for(let j=0;j<36;j++){
   const a=j*Math.PI/18,x=240+Math.cos(a)*106,y=150+Math.sin(a)*106
   box(x-1,y-1,3,3,light);box(x,y,1,1,'#fff5bf')
  }
  if(chapter===11){
   oval(240,150,32,32,'#7562be');oval(249,144,29,29,'#242047')
   for(let i=0;i<40;i++)box(219+rnd(51),124+rnd(54),1,1,'#f5edff')
  }
 }
 const shade=c.createRadialGradient(240,150,89,240,150,276)
 shade.addColorStop(0,'#14153800');shade.addColorStop(1,'#0b09267a')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 // Cache static prop pixels once, then bend only the crowns around the foot anchor.
 bg=c.getImageData(0,0,W,H)
 const sprite=document.createElement('canvas')
 sprite.width=72;sprite.height=80
 c.clearRect(0,0,W,H);landmark(36,64,regions[chapter][4])
 sprite.getContext('2d').drawImage(v,0,0,72,80,0,0,72,80)
 for(const tree of trees)tree.sprite=sprite
 c.putImageData(bg,0,0)
}
function ambient(){
 const [,sky,light,leaf,shadow]=climates[chapter]
 const time=calm.checked?0:t
 const gust=Math.sin(time*1.8)
 for(const [x,y,h,p] of foliage){
  const sway=Math.round(Math.sin(time*2+p+x*.035)*1.5+gust)
  c.drawImage(grassAtlas,(sway+3)*20,(h-3)*20,20,20,x-10,y-17,20,20)
 }
 if([0,1,3,8,9,10,11].includes(chapter)){
  c.save()
  for(let j=0;j<4;j++){
   const x=77+j*134+Math.sin(time*.31+j)*12
   const g=c.createLinearGradient(0,0,0,240)
   g.addColorStop(0,chapter===0?'#fff4af3a':'#bbeaff25');g.addColorStop(1,'#ceeaff00')
   c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+35,0);c.lineTo(x-57,245);c.lineTo(x-133,245);c.fill()
  }
  c.restore()
 }
 for(const [x,y,r,color] of lights)glow(x,y,r,color,.33+.07*Math.sin(time*3+x))
 for(const e of [hero,...enemies,...allies]){
  if(!e.hp)continue
  const k=e===hero?1:e.kind==='boss'?1.3:.7
  for(let j=0;j<4;j++)oval(e.x+3+j*3,e.y+2+j*2,Math.round((10-j)*k),3,'#100d2a30')
  if(e===hero||e.pending)glow(e.x,e.y-8,30,e===hero?'#ffe5a6':'#ff7551',e.pending?.35:.17)
 }
 if(!weather.checked)return
 if(sky==='mist'||sky==='drizzle'){
  for(let i=0;i<12;i++)oval((i*79+time*8)%640-80,40+i*23,80,7,'#c7dcff10')
 }
 for(let i=0;i<70;i++){
  const q=i*7.41,wind=Math.sin(time+q)
  const rain=sky==='rain'||sky==='drizzle',hot=sky==='ash'||sky==='ember'
  const speed=rain?156:hot?-27:sky==='firefly'?2:sky==='dust'?5:21
  const x=((i*173+time*(rain?-46:sky==='dust'?54:9)+wind*6)%W+W)%W
  const y=((i*67+time*speed*(1+i%4*.15)+wind*4)%H+H)%H
  if(rain){
   for(let j=0;j<5;j++)box(x-j*.35,y+j,1,2,'#bde7ff75')
   if(i%7===0)oval(x,y+7,3,1,'#aff7ff69')
  }else if(sky==='petal'||sky==='leaf'){
   box(x,y,3,1,i%3?light:leaf);box(x+Math.sign(wind),y+1,2,1,i%3?'#ffada3':'#b3df72')
  }else if(sky==='dust'||sky==='mist')box(x,y,4+i%8,1,light+'52')
  else{
   if(i%6===0&&sky!=='snow')glow(x,y,9,light,.35+.2*wind)
   box(x,y,1+i%2,hot?3:2,wind>.2?'#fff9dc':light)
   if((sky==='gem'||sky==='star')&&wind>.8){
    box(x-2,y,5,1,'#fff4df');box(x,y-2,1,5,'#fff4df')
   }
   if(sky==='star'&&i%10===0)for(let j=1;j<9;j++)box(x-j,y-j,1,1,'#c7bfff70')
  }
 }
}
