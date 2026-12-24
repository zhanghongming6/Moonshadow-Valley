// Feet occupy one navigation cell. Obstacles include clearance for the actor.
const cell=4,cols=W/cell,rows=H/cell,blocked=new Uint8Array(cols*rows)
const index=(x,y)=>Math.floor(y/cell)*cols+Math.floor(x/cell)
const free=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&!blocked[index(x,y)]
const banks=y=>232+Math.round(5*Math.sin(y/35+seed*.42))*4
const bridge=y=>Math.abs(y-72)<20||Math.abs(y-216)<20
const trees=[],ripples=[]
let goal=-1
const field=new Int32Array(blocked.length),queue=new Int32Array(blocked.length)
function route(target=hero){
 const dest=index(target.x,target.y)
 if(goal===dest)return
 goal=dest;field.fill(-1);field[goal]=0;queue[0]=goal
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
function rock(x,y){
 oval(x,y,17,8,'#123b40')
 for(let [a,b,r] of [[-5,-5,11],[7,-3,8],[0,-10,9]]){
  oval(x+a,y+b,r,r-2,'#232f4b');oval(x+a,y+b-3,r-1,r-4,'#515e79')
  oval(x+a-2,y+b-5,r-4,3,'#8492a3');box(x+a-4,y+b-8,5,2,'#c0c8ba')
 }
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
function landscape(){
 s=seed;goal=-1;trees.length=0;ripples.length=0
 const obstacles=[]
 box(0,0,W,H,'#235c50')
 for(let i=0;i<840;i++)oval(rnd(W),rnd(H),6+rnd(19),3+rnd(9),['#296956','#206053','#28705a','#255d52'][rnd(4)])
 for(let i=0;i<6500;i++)box(rnd(W),rnd(H),1+rnd(4),1+rnd(2),['#3f8560','#19554b','#367c58'][rnd(3)])
 for(let i=0;i<370;i++){
  let x=rnd(W),y=rnd(H);box(x,y,1,3,'#85ac56');box(x+2,y+1,1,2,'#78a855')
  if(i%3===0)box(x-1,y-1,3,2,i%2?'#ffbb5f':'#e7b1ff')
 }
 for(let lane of [72,216])for(let x=18;x<W-18;x+=2){
  let y=lane+Math.round(Math.sin(x/46)*9),h=9+rnd(5)
  box(x,y-h,2,2*h,'#887351');box(x,y-h+3,2,2*h-6,'#ac8858')
  box(x,y+rnd(15)-8,3,2,rnd(2)?'#c99e6a':'#95724e')
 }
 for(let y=0;y<H;y+=4){
  let x=banks(y+2)
  for(const [r,color] of [[30,'#92a755'],[27,'#584b46'],[24,'#57ccc0'],[21,'#299aa9'],[17,'#217b9e'],[12,'#236493']])box(x-r,y,r*2,4,color)
  ripples.push([x+rnd(32)-16,y,rnd(6)+2])
 }
 for(let y of [72,216]){
  let x=banks(y)
  box(x-40,y-19,80,38,'#432d31')
  for(let j=-39;j<40;j+=5){
   box(x+j,y-17,4,34,j%3?'#bd7340':'#a6603c');box(x+j,y-16,1,32,'#e7a562')
   box(x+j+2,y-10+rnd(12),1,9,'#945134')
  }
  for(let k of [-17,16]){
   box(x-41,y+k,82,4,'#542e28');box(x-41,y+k,82,1,'#ffbe70')
   for(let j of [-40,0,40]){box(x+j-3,y+k-6,7,10,'#553031');box(x+j-2,y+k-6,5,4,'#ffc16d')}
  }
 }
 for(let [x,y,kind] of [[43,48,1],[113,53,1],[166,38,0],[47,133,0],[152,126,1],[161,163,0],[62,202,1],[115,249,0],[178,267,1],[342,51,1],[421,55,1],[319,123,0],[386,164,1],[444,151,0],[305,190,1],[363,259,0],[448,261,1]]){
  x+=rnd(15)-7;y+=rnd(11)-5
  obstacles.push({x,y,kind})
  if(kind)trees.push({x,y});else rock(x,y)
 }
 for(let i=0;i<blocked.length;i++){
  let x=i%cols*4+2,y=Math.floor(i/cols)*4+2
  blocked[i]=x<14||x>W-14||y<46||y>H-10||
    (Math.abs(x-banks(y))<32&&(!bridge(y)||Math.min(Math.abs(y-72),Math.abs(y-216))>12))||
    obstacles.some(o=>Math.hypot(x-o.x,(y-o.y+3)*1.32)<(o.kind?19:24))
 }
 // Tint terrain only so combat warnings retain their original colors.
 c.save()
 c.fillStyle=['#1037330a','#133c752b','#0097c335','#49277440','#f851233f','#ec822444','#9b294a42','#9b195951','#a5dfff5a','#52538856','#5854ad47','#43178b61'][chapter]
 c.fillRect(0,0,W,H)
 c.restore()
 bg=c.getImageData(0,0,W,H)
}
function ground(){
 c.putImageData(bg,0,0)
 for(let [x,y,n] of ripples)if(!bridge(y))box(x+Math.sin(t*2+y)*3,y,n,1,'#87e9dc')
 for(let i=0;i<45;i++)box((i*79+t*6)%W,(i*47)%H+Math.sin(t+i)*5,1,1,'#fff597')
}
function drawTree(o){
 c.save()
 if([hero,...enemies,...allies].some(e=>e.hp&&e.y<o.y&&e.y>o.y-55&&Math.abs(e.x-o.x)<33))c.globalAlpha=.36
 canopy(o.x,o.y);c.restore()
}
