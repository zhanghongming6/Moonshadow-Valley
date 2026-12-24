// Feet occupy one navigation cell. Obstacles include clearance for the actor.
const cell=4,cols=W/cell,rows=H/cell,blocked=new Uint8Array(cols*rows)
const index=(x,y)=>Math.floor(y/cell)*cols+Math.floor(x/cell)
const free=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&!blocked[index(x,y)]
const trees=[],ripples=[]
let goal=-1
const routes=new Map()
let field=new Int32Array(blocked.length)
const queue=new Int32Array(blocked.length)
function route(target=hero){
 const dest=index(target.x,target.y)
 if(goal===dest)return
 goal=dest
 if(routes.has(dest)){field=routes.get(dest);return}
 if(routes.size>=12){
  const first=routes.keys().next().value
  field=routes.get(first);routes.delete(first)
 }else field=new Int32Array(blocked.length)
 routes.set(dest,field)
 field.fill(-1);field[goal]=0;queue[0]=goal
 let tail=1
 for(let head=0;head<tail;head++){
  const a=queue[head]
  for(const b of [a+1,a-1,a+cols,a-cols]){
   if(!blocked[b]&&field[b]===-1){field[b]=field[a]+1;queue[tail++]=b}
  }
 }
}
function clear(x,y,a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)))
 for(let i=1;i<=n;i++)if(!free(x+(a-x)*i/n,y+(b-y)*i/n))return false
 return true
}
function moveBy(e,dx,dy){
 const n=Math.ceil(Math.hypot(dx,dy))
 for(let i=0;i<n;i++){
  if(free(e.x+dx/n,e.y))e.x+=dx/n
  if(free(e.x,e.y+dy/n))e.y+=dy/n
 }
}
function chase(e,dt,target=hero){
 let x=target.x,y=target.y
 if(!clear(e.x,e.y,x,y)){
  let a=index(e.x,e.y)
  // Follow decreasing distance, skipping visible intermediate waypoints.
  for(let i=0;i<12&&field[a]>0;i++){
   const b=[a+1,a-1,a+cols,a-cols].find(b=>field[b]===field[a]-1)
   const u=(b%cols)*cell+2,v=Math.floor(b/cols)*cell+2
   if(i&&!clear(e.x,e.y,u,v))break
   x=u;y=v;a=b
  }
 }
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1
 const k=Math.min(1,dt*e.speed*(e.slow>t?.38:1)/d)
 turn(e,dx,dy);moveBy(e,dx*k,dy*k)
}
function canopy(x,y){
 oval(x,y,20,7,'#143f3e');box(x-5,y-20,11,22,'#342437');box(x-3,y-18,5,19,'#905739')
 sprite('tree',40,x-20,y-42,{leafColor:'#176050',trunkColor:'#684839'})
 for(const [a,b,r] of [[0,-21,19],[-11,-21,11],[11,-22,12],[3,-29,14],[-7,-31,12],[4,-36,10]]){
  oval(x+a,y+b,r,r*.8|0,'#102f3d')
  oval(x+a,y+b-3,r-1,r*.73|0,'#176357')
  oval(x+a-2,y+b-5,r-3,r*.54|0,'#399254')
  for(let j=0;j<10;j++){
   let u=x+a-r+1+(j*7)%(r*2-5),v=y+b-7+Math.round(Math.sin(j*3.7+a)*3)
   box(u,v,4,2,j%3?'#53ac57':'#8ac758');box(u+1,v-1,2,1,'#81bc56')
  }
 }
}
// Ground, flecks, hazard, edge, landmark, solid rectangles and landmark centres.
const regions=[
 ['245e4e','57ac66','2068ab','5fdcc8','tree',[[211,0,50,56],[211,91,50,106],[211,235,50,53]],[[48,78],[144,108],[146,220],[345,156],[420,64],[386,249]]],
 ['17384c','38826b','0e2137','31766b','tree',[[140,48,32,112],[275,150,35,138],[376,34,32,62]],[[58,104],[147,111],[158,161],[211,226],[284,161],[294,215],[380,83],[408,221]]],
 ['b68b54','ffe083','1267a6','6ef6e6','shell',[[0,0,480,58],[0,238,480,50],[172,55,66,67],[248,179,92,62],[354,57,48,39]],[[70,87],[171,211],[300,121],[418,178]]],
 ['493054','906994','170f2b','956781','web',[[0,91,174,29],[220,91,260,29],[60,188,224,29],[340,188,140,29]],[[50,71],[141,156],[251,66],[376,155],[218,250]]],
 ['502e39','ad5044','c63413','ffbb3e','basalt',[[148,0,35,112],[148,156,35,132],[289,0,37,183],[289,229,37,59]],[[51,224],[204,72],[232,172],[383,104],[436,237]]],
 ['79403c','ec904d','922418','ffda66','flame',[[210,109,76,76],[0,215,137,73],[349,0,131,69]],[[46,92],[153,172],[254,74],[262,233],[364,163],[430,92]]],
 ['6a5644','b8a15a','36232e','be8355','fang',[[121,0,49,115],[121,192,49,96],[307,0,47,115],[307,192,47,96],[207,130,60,39]],[[71,94],[160,113],[160,211],[320,107],[325,219],[418,169]]],
 ['362041','754370','1f1137','df4d91','ruby',[[116,86,71,40],[225,42,40,72],[287,160,67,43],[176,201,65,38]],[[74,231],[157,107],[239,83],[204,220],[320,177],[412,77],[422,230]]],
 ['87acc6','defaff','214f83','abfaff','ice',[[115,0,38,92],[190,119,104,63],[338,212,42,76],[0,238,142,50]],[[63,78],[143,201],[231,153],[304,78],[344,241],[429,199]]],
 ['32425b','637792','163043','5ba5a6','grave',[[0,0,115,86],[148,128,68,83],[267,0,46,104],[356,189,124,99]],[[58,214],[147,76],[239,245],[323,141],[398,96],[410,170]]],
 ['56415d','97707b','2b1937','d4a258','pillar',[[124,84,225,31],[124,192,225,31],[214,136,40,32]],[[66,78],[67,231],[135,102],[335,102],[135,213],[335,213],[411,77],[411,235]]],
 ['211d46','50428e','100b26','977ddb','moon',[[0,0,134,101],[0,203,134,85],[346,0,134,101],[346,203,134,85],[218,0,44,60],[218,246,44,42]],[[147,115],[147,192],[334,115],[334,192],[240,65],[240,243]]]
]
function landmark(x,y,type){
 if(type==='tree'){canopy(x,y);return}
 oval(x,y,17,6,'#15132d88')
 const col='#'+regions[chapter][3]
 if(type==='web'){
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   for(let r=0;r<22;r++)box(x+Math.cos(a)*r,y-15+Math.sin(a)*r,1,1,'#eadcff')
  }
  for(const r of [6,13,19])ring(x,y-15,r,'#d4b6d9')
 }else if(type==='grave'||type==='pillar'||type==='moon'){
  const h=type==='pillar'?42:27
  box(x-11,y-h,22,h,'#201933');box(x-8,y-h,13,h,'#675980');box(x-6,y-h,3,h,'#aa9bbb')
  for(const k of [0,-h]){box(x-15,y+k-5,30,7,'#302843');box(x-13,y+k-5,26,2,col)}
  for(let j=-1;j<=1;j++){
   box(x+5*j-1,y-h+3,2,h-7,'#373351')
   box(x+5*j-2,y-h+4,1,h-9,'#bba3c7')
  }
  for(const k of [-h+2,-7]){
   box(x-10,y+k,19,3,'#39223b');box(x-10,y+k,19,1,col)
   for(const j of [-7,0,7])box(x+j,y+k-1,2,3,'#ffe3a6')
  }
  if(type==='pillar'){oval(x,y-22,5,7,'#392338');oval(x,y-22,3,5,col);box(x-1,y-25,1,4,'#fff7cf')}
  if(type==='moon'){oval(x,y-41,10,10,'#ffefb1');oval(x+4,y-44,9,9,'#27214b')}
  if(type==='grave'){box(x-1,y-23,3,15,col);box(x-5,y-19,11,3,col)}
 }else if(type==='flame'||type==='basalt'){
  for(let j=-1;j<=1;j++){
   oval(x+j*8,y-5,9,9,'#25172f');oval(x+j*8,y-8,7,6,'#493048')
   for(let k=0;k<(type==='flame'?23:11);k++){
    const w=Math.max(1,5-Math.floor(k/4))
    box(x+j*7-w+Math.sin(k*.31+j)*2,y-7-k,w*2,2,k<11?'#ffcf54':'#f85425')
   }
  }
 }else if(type==='shell'){
  for(let j=-3;j<=3;j++){
   oval(x+j*4,y-13+Math.abs(j)*2,5,10,'#713e55')
   oval(x+j*4,y-14+Math.abs(j)*2,4,8,j%2?'#fa9471':'#ffe1ad')
  }
  box(x-7,y-3,14,3,'#fff5d6')
 }else{
  for(let j=-1;j<=1;j++){
   const h=(type==='shell'?20:36)-Math.abs(j)*9
   for(let k=0;k<h;k++){
    const w=Math.ceil((1-k/h)*8),u=x+j*(8+k*.23)
    box(u-w-1,y-k,w*2+3,1,'#211932');box(u-w,y-k,w,1,col);box(u,y-k,w,1,'#744e65')
    if(k>h*.6)box(u-w,y-k,2,1,'#fff5cc')
   }
  }
 }
}
function landscape(){
 s=seed;goal=-1;routes.clear();trees.length=0;ripples.length=0
 const [base,speck,pit,edge,type,rects,props]=regions[chapter]
 box(0,0,W,H,'#'+base)
 if(chapter>=10){
  for(let i=0;i<W;i+=24)for(let j=0;j<H;j+=16)box(i,j,23,15,'#ffffff0d')
  for(const r of [54,60,103,110])ring(240,150,r,'#'+edge)
 }else{
  for(let i=0;i<620;i++)oval(rnd(W),rnd(H),4+rnd(18),2+rnd(7),i%2?'#ffffff0a':'#0c0b2220')
  for(let i=0;i<3800;i++)box(rnd(W),rnd(H),1+rnd(4),1,'#'+speck+'99')
 }
 if(!chapter)for(const y of [73,216]){
  box(0,y-12,W,24,'#ad8056')
  for(let x=200;x<276;x+=5){box(x,y-17,5,34,'#422039');box(x,y-16,4,32,'#e29144')}
  for(let dy of [-18,16])box(196,y+dy,83,4,'#522339')
 }
 blocked.fill(0)
 // Use a single four-pixel mask for shorelines, bank highlights and navigation.
 const water=new Uint8Array(blocked.length)
 const organic=chapter<10&&chapter!==3&&chapter!==6
 for(let i=0;i<water.length;i++){
  const x=i%cols*4+2,y=Math.floor(i/cols)*4+2
  const u=organic?x+6*Math.sin(y/17+chapter)+3*Math.cos(y/6):x
  const v=organic&&chapter?y+5*Math.sin(x/15)+2*Math.cos(x/7):y
  water[i]=rects.some(([a,b,w,h])=>u>=a&&u<a+w&&v>=b&&v<b+h)
 }
 const near=(i,n)=>[i-n,i+n,i-n*cols,i+n*cols].some(k=>k>=0&&k<water.length&&!water[k])
 for(let i=0;i<water.length;i++){
  if(!water[i])continue
  const x=i%cols*4,y=Math.floor(i/cols)*4
  box(x,y,4,4,near(i,1)?'#'+edge:near(i,2)?'#'+edge+'99':'#'+pit)
  if(near(i,2))box(x,y+2,4,2,'#'+pit+'88')
  if(!rnd(10))box(x,y,3,1,'#'+edge+'66')
  if(!rnd(66))ripples.push([x,y,3])
 }
 for(const [x,y] of props)trees.push({x,y,type})
 for(let i=0;i<blocked.length;i++){
  const x=i%cols*4+2,y=Math.floor(i/cols)*4+2
  blocked[i]=x<14||x>W-14||y<46||y>H-10||
   [i,i+1,i-1,i+cols,i-cols].some(k=>water[k])||
   props.some(([a,b])=>Math.hypot(x-a,(y-b+4)*1.25)<19)
 }
 dress(water)
}
function ground(){
 c.putImageData(bg,0,0)
 const col='#'+regions[chapter][3]
 for(const [x,y,n] of ripples)box(x+Math.sin((calm.checked?0:t)*2+y)*3,y,n,1,col)
 ambient()
}
function drawTree(o){
 c.save()
 if([hero,...enemies,...allies].some(e=>e.hp&&e.y<o.y&&e.y>o.y-55&&Math.abs(e.x-o.x)<33))c.globalAlpha=.36
 c.translate(o.x,o.y)
 if(o.type==='tree'&&!calm.checked)c.transform(1,0,.032*Math.sin(t*1.9+o.x*.03),1,0,0)
 c.drawImage(o.sprite,-36,-64)
 if(o.type==='flame'||o.type==='basalt'){
  const k=calm.checked?0:Math.sin(t*6+o.x)
  glow(0,-12,22,'#ff6d1c',.33+k*.11)
  box(k*2,-23-k*3,2,5,'#ffe49b')
 };c.restore()
}
