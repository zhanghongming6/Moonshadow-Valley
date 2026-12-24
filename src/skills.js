// Name, shape, reach, footprint or projectile speed, damage, windup (ms), PixelFX.
const enemySkills=`萌芽弹跳 leap 44 19 11 420 nature/healing-bloom
涟漪水珠 bolt 132 97 10 530 water/water-orb
孢子雾 pulse 36 38 12 620 nature/spore-burst
棘刺反卷 cross 42 49 13 510 nature/thorns
卷甲冲撞 dash 55 13 14 520 impacts/blunt-hit
流萤追光 seek 134 82 9 680 lightning/ball-lightning
暗翼吸血 drain 25 26 12 410 shadow/life-steal
绯翼撕裂 cone 31 35 14 420 melee/claw-swipe
夜羽散射 fan 130 110 11 640 holy/feather-burst
紫网伏击 trap 105 24 13 750 nature/root-snare
掀角突刺 dash 58 10 16 590 melee/uppercut
翠镰双割 cone 35 39 16 450 melee/double-slash
毒沼落击 leap 53 23 14 580 nature/acid-splash
龟甲回旋 pulse 32 36 15 560 melee/spin-slash
沉泥咬合 cone 29 34 17 500 impacts/crit-hit
浪涌穿流 fork 120 132 12 610 water/water-jet
翠晶射线 bolt 140 150 13 540 lightning/plasma-ball
珊瑚钳杀 cross 32 39 15 490 melee/dagger-flurry
逐月飞扑 leap 63 17 16 440 shadow/shadow-flames
獠牙冲锋 dash 72 16 17 680 nature/boulder
缠根汲取 drain 37 41 13 600 nature/vine-whip
宝箱吞噬 cone 24 30 19 590 pickups/chest-open
骨矢贯风 bolt 155 171 14 670 projectiles/arrow
狐火环舞 radial 58 91 11 580 fire/spirit-flame
断剑劈斩 cone 36 40 17 470 melee/sword-slash
连弩交错 fork 152 158 14 570 projectiles/bullet-tracer
寒魂索命 drain 43 46 15 650 shadow/soul-drain
咒骸追击 seek 126 96 13 690 shadow/necro-skulls
蛛丝结界 trap 112 32 12 730 shadow/hex-sigil
禁术三连 fan 145 116 14 720 arcane/arcane-missiles
熔浆喷溅 pulse 39 45 15 610 fire/fire-ring
魔角焚刺 dash 65 12 16 480 fire/fire-breath
煤岩重坠 leap 45 31 18 710 impacts/ground-slam
炎尾横扫 cone 43 48 16 560 melee/whip-crack
赤蝎毒针 bolt 97 142 15 470 nature/poison-cloud
焰翼火雨 fan 128 127 14 560 fire/fireball
冰核裂响 radial 54 104 13 610 ice/ice-shatter
冰丝交织 cross 90 101 15 750 ice/ice-spikes
凛牙扑猎 leap 70 22 17 510 ice/frost-breath
晶钳碎击 cone 30 37 20 650 ice/ice-crystal
迷雾锁魂 seek 132 91 14 730 shadow/void-orb
霜枪冲阵 dash 78 11 19 630 ice/ice-lance
金甲震波 pulse 43 48 18 650 impacts/heavy-landing
裹尸索命 drain 32 38 18 520 shadow/grasping-hands
流沙蛇信 fork 134 144 14 510 nature/toxic-puddle
砂岩崩裂 cross 56 65 20 680 nature/earth-spike
秘钥坠星 trap 138 33 17 790 arcane/star-fall
吞金暴食 drain 28 33 20 610 pickups/coin-spin
古树地脉 cross 64 78 23 900 nature/quake
月羽风暴 radial 90 97 18 810 nature/tornado
潮汐漩眼 trap 116 46 24 970 water/whirlpool
蛛后噬魂 drain 51 57 22 760 shadow/shadow-tendrils
熔岩震地 pulse 55 60 28 880 fire/flame-pillar
不死焰羽 fan 138 124 19 820 fire/fire-tornado
双首猎杀 dash 96 22 26 710 shadow/dark-explosion
猩红凝视 seek 145 111 21 850 shadow/curse
冰龙俯冲 leap 94 39 24 880 ice/frost-nova
死神收割 cone 67 76 29 800 melee/scythe-reap
月誓圣裁 fork 148 153 23 740 holy/smite
永夜星蚀 radial 115 126 24 930 shadow/eclipse`.split('\n').map(row=>{
 const [name,shape,reach,size,damage,ms,fx]=row.split(' ')
 return {name,shape,reach:+reach,size:+size,damage:+damage,windup:ms/1000,fx}
})
const missiles=new Set(['bolt','fan','fork','radial','seek'])
function aim(e,r,dx,dy,d,victim=hero){
 const target=['trap','leap'].includes(r.shape)
 const rage=e.phase===3
 let x=target?victim.x:e.x,y=target?victim.y:e.y
 if(target&&e.mind?.plan.role==='封路'&&victim.walk){
  const a=x+victim.dx*16,b=y+victim.dy*16
  if(clear(e.x,e.y,a,b)){x=a;y=b}
 }
 return {...r,victim,x,y,dx:dx/d,dy:dy/d,
  angle:Math.atan2(dy,dx),size:r.size*(rage?1.2:1),rage}
}
function spread(p){
 if(p.shape==='radial')return Array.from({length:p.rage?12:8},(_,i)=>i*Math.PI/(p.rage?6:4))
 if(p.shape==='fan')return p.rage?[-.6,-.3,0,.3,.6]:[-.39,0,.39]
 if(p.shape==='fork')return [-.14,.14]
 return [0]
}
function release(e){
 const p=e.pending
 e.pending=null;e.protected=false
 const {shape,size,angle,x,y}=p
 sparkle(p.fx,x,y-6,{light:.7})
 if(missiles.has(shape)){
  for(const offset of spread(p)){
   const a=angle+offset
   bolts.push({x,y,vx:size*Math.cos(a),vy:size*Math.sin(a),born:t,skill:p})
  }
  return
 }
 if(shape==='dash')moveBy(e,p.dx*p.reach,p.dy*p.reach)
 if(shape==='leap')moveBy(e,x-e.x,y-e.y)
 // Resolve the telegraphed footprint against everyone still inside it.
 for(const u of [hero,...allies]){
  const dx=u.x-x,dy=u.y-y,d=Math.hypot(dx,dy)
  const front=dx*p.dx+dy*p.dy,side=Math.abs(dx*p.dy-dy*p.dx)
  let hit=d<=size
  if(shape==='cone')hit=hit&&front>=d*.45
  if(shape==='cross')hit=Math.min(Math.abs(dx),Math.abs(dy))<=10&&Math.max(Math.abs(dx),Math.abs(dy))<=size
  if(shape==='dash')hit=front>=0&&front<=p.reach+7&&side<=size
  if(!hit||!clear(x,y,u.x,u.y))continue
  const hp=u.hp
  strike(dx,dy,p.damage,u)
  if(shape==='drain'&&u.hp<hp)e.hp=Math.min(e.max,e.hp+Math.ceil((hp-u.hp)/2))
 }
}
function warnings(){
 for(const e of enemies){
  const p=e.pending
  if(!p)continue
  const {x,y,size,shape,angle}=p
  c.save();c.translate(x,y)
  c.fillStyle='#fb514951';c.strokeStyle='#ffb979'
  if(missiles.has(shape)){
   for(const off of spread(p)){
    const a=angle+off
    for(let k=8;k<=p.reach;k+=6)box(k*Math.cos(a),k*Math.sin(a),2,2,'#ffb881')
   }
  }else if(shape==='cross'){
   c.fillRect(-size,-10,2*size,20);c.fillRect(-10,-size,20,2*size)
  }else if(shape==='dash'){
   c.rotate(angle);c.fillRect(0,-size,p.reach+7,size*2)
  }else if(shape==='cone'){
   c.beginPath();c.moveTo(0,0);c.arc(0,0,size,angle-Math.acos(.45),angle+Math.acos(.45));c.closePath();c.fill();c.stroke()
  }else{
   ring(0,0,size,'#ffa772','#ff425441');ring(0,0,size*Math.min(1,(t-e.attack)/p.windup),'#fff39d')
  }
  c.restore()
 }
}
function drawWindups(){
 const slots=[]
 for(const e of enemies){
  const p=e.pending
  if(!p)continue
  const x=Math.max(26,Math.min(W-26,e.x))
  let y=Math.max(12,e.y-e.size-29)
  while(slots.some(([a,b])=>Math.abs(a-x)<54&&Math.abs(b-y)<18))y-=18
  if(y<12){
   y=12
   while(slots.some(([a,b])=>Math.abs(a-x)<54&&Math.abs(b-y)<18))y+=18
  }
  slots.push([x,y])
  box(x-25,y-10,50,16,'#191329ea')
  textAt(p.name,x,y,'#ffe7ae',9)
  box(x-23,y+2,46,2,'#683436')
  box(x-23,y+2,Math.ceil(46*Math.min(1,(t-e.attack)/p.windup)),2,'#ffb556')
 }
}
