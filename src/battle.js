const atlas=new Image(),sheet=@CLIPS@,frame=FX.createFrame(W,H),buttons=[...document.querySelectorAll('.spell')]
const spells=[
 {fx:FX.ice,r:64,dmg:26,delay:.12,color:'#87f6ff'},
 {fx:FX.fire,r:42,dmg:44,delay:.06,color:'#ffac63'},
 {fx:FX.storm,r:35,dmg:72,delay:.76,color:'#ecd3ff'}
]
let hero,enemies,shots,labels,over,ready
const effects=FX.effects
const jobs={
 assassin:{name:'赤巾刺客',speed:137,skills:[
  ['双刃连斩','melee/dagger-flurry','#ff93cf',43,.39,'双匕快速切割前方'],
  ['影袭','shadow/dark-explosion','#c3a3ff',63,.81,'沿朝向突袭，受地形阻挡'],
  ['暗影缠绕','shadow/shadow-tendrils','#df93ff',48,1.12,'周围敌人减速 2 秒']
 ]},
 summoner:{name:'月契召唤师',speed:99,skills:[
  ['召唤翼兽','arcane/rune-circle','#7deaff',19,.78,'近战翼兽 · 存在 16 秒'],
  ['召唤魔眼','spawn/spawn-portal','#a9dcff',17,.84,'远程魔眼 · 存在 16 秒'],
  ['灵契爆发','arcane/mana-burst','#dfacff',40,1.18,'范围爆发，友军强化 4 秒']
 ]},
 paladin:{name:'曙光圣骑士',speed:90,skills:[
  ['裁决之锤','melee/hammer-smash','#ffce75',52,.72,'前方重击并降下圣光'],
  ['圣盾震荡','holy/divine-shield','#fff3aa',32,1.4,'震退敌人，减伤 60% 持续 2.2 秒'],
  ['圣光祷言','holy/heal-aoe','#ffeebc',36,1.62,'治疗 24 点并灼伤周围敌人']
 ]},
 warrior:{name:'金羽战士',speed:104,skills:[
  ['弧光斩','melee/sword-slash','#93d8ff',46,.49,'前方扇形斩击'],
  ['旋风斩','melee/spin-slash','#ffcd74',54,.85,'横扫周围的敌人'],
  ['裂地冲锋','impacts/ground-slam','#ff8751',68,1.05,'向前突进后震地']
 ]},
 mage:{name:'星辉法师',speed:98,skills:[
  ['冰霜新星','ice/frost-nova','#87f6ff',26,.68,'范围伤害并减速'],
  ['烈焰爆破','explosions/small-explosion','#ffac63',44,.68,'在落点引爆火焰'],
  ['天穹雷击','lightning/lightning-strike','#ecd3ff',72,.68,'延迟落雷，重创目标']
 ]},
 archer:{name:'林风弓手',speed:119,skills:[
  ['贯风箭','impacts/crit-hit','#79ffbd',42,.54,'贯穿直线上的敌人'],
  ['扇形齐射','impacts/hit-spark','#ffe493',23,.84,'五箭散射，可近身多重命中'],
  ['爆炎箭','explosions/small-explosion','#ff9251',56,.94,'首个命中点爆炸']
 ]}
}
let job='summoner',arrows=[],visuals=[],swingFX=[],extra={}
function selectJob(id){
 if(over||!jobs[id]||job===id&&hero)return
 const changed=job!==id
 job=id
 if(changed){mode=0;chain={progress:0,end:0}}
 if(hero&&hero.hp&&!over&&changed){
  hero.kind=id;hero.attack=-5;hero.travel=0;persist();refreshHero()
  swingFX=[];shots=shots.filter(p=>p.when<=t)
  sparkle('arcane/blink-in',hero.x,hero.y)
 }
 document.querySelectorAll('[data-job]').forEach(b=>b.classList.toggle('on',b.dataset.job===id))
 buttons.forEach((el,i)=>{
  const [title,,color,power,,desc]=jobs[id].skills[i]
  el.innerHTML='<i style="--c:'+color+'">'+(i+1)+'</i>'+title
  el.title=desc+' · '+power+(job==='summoner'&&i<2?' 每击':' 伤害')
  el.classList.toggle('on',mode===i)
 })
 showSkill()
}
function portraits(){
 for(const b of document.querySelectorAll('[data-job]')){
  const icon=document.createElement('canvas'),clip=sheet.clips[b.dataset.job].idle
  icon.width=60;icon.height=60
  icon.getContext('2d').drawImage(atlas,clip.column*sheet.size+18,(clip.row+1)*sheet.size+8,60,60,0,0,60,60)
  b.prepend(icon)
 }
}
function showSkill(){
 const [title,,color,power,,desc]=jobs[job].skills[mode]
 $('hint').textContent=desc+' · '+power+(job==='summoner'&&mode<2?' 每击':' 伤害')+(extra[job+mode]?' + '+effects[extra[job+mode]].meta.name:'')
 $('hint').style.color=color
}
function sparkle(id,x,y,opts={}){
 const mod=effects[id]
 const screen=['weather','transitions'].includes(id.split('/')[0])
 if(screen){x=Math.round((W-mod.meta.size[0])/2)+mod.meta.origin[0];y=Math.round((H-mod.meta.size[1])/2)+mod.meta.origin[1]}
 visuals.push({item:FX.createFx(mod,{x:Math.round(x),y:Math.round(y),seed:seed+Math.floor(t*100),...opts}),born:t})
}
let allies=[],orbs=[],ward=0,empowered=0
const releaseAt={warrior:.23,archer:.28,assassin:.15,summoner:.32,paladin:.32}
const meleeJob=()=>['warrior','assassin','paladin'].includes(job)
function conjure(q){
 const kind=q.i===0?'beast':'eye'
 let ally=allies.find(a=>a.kind===kind)
 if(!ally){
  ally=actor(hero.x,hero.y,(kind==='eye'?52:86)+attributes('summoner').petLife,kind==='eye'?30:28,78,kind)
  ally.friendly=true
  moveBy(ally,-q.dy*(q.i?18:-18),q.dx*(q.i?18:-18))
  allies.push(ally)
 }
 ally.max=(kind==='eye'?52:86)+attributes('summoner').petLife
 ally.hp=Math.min(ally.max,ally.hp+18)
 ally.expires=t+16;ally.power=q.skill[3]
 sparkle(q.skill[1],ally.x,ally.y,{light:.65})
 sparkle('holy/feather-burst',ally.x,ally.y,{light:.45})
}
function alliedHit(a,victim){
 if(!victim.hp)return
 const dx=victim.x-a.x,dy=victim.y-a.y,d=Math.hypot(dx,dy)||1
 damage(victim,a.power+(t<empowered?10:0),{attacker:a,element:a.kind==='eye'?'冰':'火',dx:dx/d,dy:dy/d})
 sparkle(a.kind==='eye'?'impacts/bullet-impact':'impacts/hit-spark',victim.x,victim.y-9)
}
function allyTick(dt){
 allies=allies.filter(a=>{
  if(a.expires>t)return true
  sparkle('spawn/poof',a.x,a.y);return false
 })
 for(const a of allies){
  a.walk=false
  if(t-a.hurt<.24&&!a.target)continue
  const melee=a.kind==='beast'
  if(a.target&&t-a.attack>=roles[a.kind].windup){
   const e=a.target;a.target=null
   if(e.hp&&clear(a.x,a.y,e.x,e.y)){
    if(!melee)orbs.push({x:a.x,y:a.y,owner:a,e,born:t})
    else if(Math.hypot(e.x-a.x,e.y-a.y)<34)alliedHit(a,e)
   }
  }
  if(t-a.attack<sheet.clips[a.kind].attack.seconds)continue
  const distance=e=>Math.hypot(e.x-a.x,e.y-a.y)
  const target=enemies.filter(e=>e.hp).sort((x,y)=>distance(x)-distance(y))[0]
  if(!target)continue
  if(distance(target)>(melee?23:122)||!clear(a.x,a.y,target.x,target.y)){
   route(target)
   const x=a.x,y=a.y
   chase(a,dt,target)
   const delta=Math.hypot(x-a.x,y-a.y)
   a.travel+=delta;a.walk=delta>.001
  }else if(t>=a.cool){
   turn(a,target.x-a.x,target.y-a.y)
   a.attack=t;a.target=target;a.cool=t+(melee?1.22:1.44)
  }
 }
 orbs=orbs.filter(o=>{
  if(!o.e.hp||t-o.born>1.5)return false
  const dx=o.e.x-o.x,dy=o.e.y-o.y,d=Math.hypot(dx,dy)
  const k=Math.min(1,dt*208/(d||1)),x=o.x+dx*k,y=o.y+dy*k
  if(!clear(o.x,o.y,x,y))return false
  o.x=x;o.y=y
  if(d<12){alliedHit(o.owner,o.e);return false}
  return true
 })
}
function specialAttack(q){
 const {i,skill,dx,dy,a,b}=q
 if(q.bonus)sparkle(q.bonus,a,b)
 if(q.job==='summoner'){
  if(i<2){conjure(q);return}
  empowered=t+4+attributes('summoner').duration
  sparkle(skill[1],a,b)
  for(const ally of allies)sparkle('holy/blessing',ally.x,ally.y)
  for(const e of enemies)if(e.hp&&Math.hypot(e.x-a,e.y-b)<=50)damage(e,skill[3],q)
  return
 }
 if(q.job==='assassin'){
  if(i===1){
   sparkle('arcane/blink-out',hero.x,hero.y)
   const range=Math.min(88,Math.hypot(a-hero.x,b-hero.y))
   for(let n=0;n<range;n++){
    if(!clear(hero.x,hero.y,hero.x+dx,hero.y+dy))break
    hero.x+=dx;hero.y+=dy
    if(enemies.some(e=>e.hp&&Math.hypot(hero.x-e.x,hero.y-e.y)<13))break
   }
  }
  sparkle(skill[1],hero.x,hero.y,i===0?{angle:Math.atan2(dy,dx)}:{})
  for(const e of enemies){
   const x=e.x-hero.x,y=e.y-hero.y,d=Math.hypot(x,y)
   if(!e.hp||d>[45,34,60][i]||!clear(hero.x,hero.y,e.x,e.y)||(!i&&x*dx+y*dy<0))continue
   damage(e,skill[3],q)
   if(i===2&&!e.protected)e.slow=Math.max(e.slow,t+2)
   sparkle(i===2?'shadow/curse':'impacts/crit-hit',e.x,e.y-4,{light:.48})
  }
  return
 }
 if(i===1)ward=t+2.2
 if(i===2){
  const heal=Math.min(24+attributes('paladin').heal,hero.max-hero.hp)
  hero.hp+=heal
  if(heal)labels.push({x:hero.x,y:hero.y-59,n:heal,time:t,heal:true})
 }
 sparkle(skill[1],hero.x,hero.y,i===0?{angle:Math.atan2(dy,dx)}:{})
 for(const e of enemies){
  const x=e.x-hero.x,y=e.y-hero.y,d=Math.hypot(x,y)
  if(!e.hp||d>[53,42,68][i]||!clear(hero.x,hero.y,e.x,e.y)||(!i&&x*dx+y*dy<0))continue
  damage(e,skill[3],q)
  if(!i)sparkle('holy/smite',e.x,e.y,{light:.52})
 }
}
function drawCompanions(){
 if(t<ward&&hero.hp)ring(hero.x,hero.y-20,26,'#fff1a0','#ffe88224')
 for(const o of orbs){
  oval(o.x,o.y-13,7,7,'#37d4ff63');oval(o.x,o.y-13,4,4,'#60deff');oval(o.x,o.y-13,2,2,'white')
 }
}


function queueWeapon(i,a,b,skill){
 const angle=Math.atan2(b-hero.y,a-hero.x)
 const dx=Math.cos(angle),dy=Math.sin(angle)
 swingFX.push({job,i,skill,dx,dy,a,b,x:hero.x,y:hero.y,time:t+releaseAt[job],bonus:extra[job+i]})
}
function launch(q){
 linkSkill(q)
 const {i,skill,dx,dy}=q
 if(['assassin','paladin','summoner'].includes(q.job))return specialAttack(q)
 if(q.job==='archer'){
  const angle=Math.atan2(dy,dx)
  for(const spread of i===1?[-.36,-.18,0,.18,.36]:[0]){
   arrows.push({...q,dx:Math.cos(angle+spread),dy:Math.sin(angle+spread),left:255,hits:new Set()})
  }
  return
 }
 if(i===2){
  for(let k=0;k<12;k++){
   const x=hero.x+dx*4,y=hero.y+dy*4
   if(!clear(hero.x,hero.y,x,y)||enemies.some(e=>e.hp&&Math.hypot(x-e.x,y-e.y)<14))break
   hero.x=x;hero.y=y
   if(k%4===0)sparkle('impacts/hit-spark',x,y-8)
  }
 }
 const x=hero.x,y=hero.y
 sparkle(skill[1],x,y,i===0?{angle:Math.atan2(dy,dx)}:{})
 if(q.bonus)sparkle(q.bonus,x,y)
 for(const e of enemies){
  const u=e.x-x,v=e.y-y,d=Math.hypot(u,v)
  if(!e.hp||d>[52,57,49][i]||!clear(x,y,e.x,e.y))continue
  if(i===0&&u*dx+v*dy<.32*d)continue
  damage(e,skill[3],q);sparkle('impacts/hit-spark',e.x,e.y-12)
 }
}
function weaponTick(dt){
 visuals=visuals.filter(v=>{
  v.item.update(dt)
  if(t-v.born>2.4)v.item.stop()
  return !v.item.done()
 })
 if(over)return
 swingFX=swingFX.filter(q=>{if(q.time>t)return true;launch(q);return false})
 arrows=arrows.filter(a=>{
  const n=Math.ceil(dt*330)
  for(let j=0;j<n;j++){
   const step=dt*330/n
   const x=a.x+a.dx*step,y=a.y+a.dy*step
   if(!free(x,y)){sparkle('impacts/ricochet',a.x,a.y-9);return false}
   a.x=x;a.y=y;a.left-=step
   for(const e of enemies){
    if(!e.hp||a.hits.has(e)||Math.hypot(e.x-x,e.y-y)>e.size*.37)continue
    a.hits.add(e)
    sparkle(a.skill[1],x,y-10)
    if(a.bonus)sparkle(a.bonus,x,y)
    if(a.i===2){
     for(const o of enemies)if(o.hp&&Math.hypot(o.x-x,o.y-y)<47&&clear(x,y,o.x,o.y))damage(o,a.skill[3],a)
    }else damage(e,a.skill[3],a)
    if(a.i!==0)return false
   }
  }
  return a.left>0
 })
}
function drawArrows(){
 if(over)return
 for(const a of arrows){
  c.save();c.translate(a.x,a.y-15);c.rotate(Math.atan2(a.dy,a.dx))
  c.globalCompositeOperation='lighter'
  for(let j=0;j<17;j++){
   const width=j<5?3:j<11?2:1
   c.globalAlpha=(1-j/17)*.72;box(-j*3,-width,3,2*width+1,a.skill[2])
   const ripple=Math.sin(j*.64+t*24)*j*.45
   if(j%2===0){box(-3*j,ripple,2,1,'#fffdda');box(-3*j,-ripple,2,1,a.skill[2])}
  }
  c.globalCompositeOperation='source-over'
  c.globalAlpha=1;box(-13,0,14,1,'#fffbd8')
  for(let j=0;j<4;j++)box(-j,-j,1,1+2*j,a.skill[2])
  c.restore()
 }
}
function charge(){
 const q=swingFX[0]
 if(!q)return
 const f=1-(q.time-t)/releaseAt[q.job]
 const x=q.x+q.dx*13,y=q.y+q.dy*9-17
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5+f*2.6,r=21*(1-f)+3
  box(x+Math.cos(a)*r,y+Math.sin(a)*r*.72,j%2+1,1,q.skill[2])
 }
 c.globalAlpha=.25;oval(x,y,Math.round(3+f*6),Math.round(3+f*5),q.skill[2]);c.restore()
}
function autoApproach(dt){
 const e=enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0]
 if(!e||t-hero.attack<.46||t-hero.hurt<.25)return
 const d=Math.hypot(hero.x-e.x,hero.y-e.y)
 if(d<(meleeJob()?30:174)&&clear(hero.x,hero.y,e.x,e.y))return
 route(e);hero.speed=jobs[job].speed*(1+attributes().speed/100);hero.walk=true
 chase(hero,dt,e)
}


function turn(e,x,y){
 if(!x&&!y)return
 const angle=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4
 e.dx=Math.round(Math.cos(angle)*1000)/1000;e.dy=Math.round(Math.sin(angle)*1000)/1000
 e.dir=(Math.round(angle*4/Math.PI)+8)%8
}
function input(){
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 return [down('ArrowRight','d')-down('ArrowLeft','a'),down('ArrowDown','s')-down('ArrowUp','w')]
}
function actor(x,y,max,size,speed,kind="mage"){
 return {kind,x,y,dx:speed?-1:1,dy:0,max,hp:max,size,speed,dir:speed?4:0,travel:0,walk:false,hurt:-5,death:-5,attack:-5,cool:0,slow:0}
}
function start(){
 resetFeedback();resetCombat()
 report={kills:0,xp:0,items:[]}
 t=0;next=.55;ready=0;over=null;paused=false
 hero=actor(98,152,maxHealth(),40,0,job)
 updateLevel();place(hero);arrows=[];visuals=[];swingFX=[];allies=[];orbs=[];ward=0;empowered=0
 enemies=wave(false)
 bolts=[];bursts=[];shots=[];labels=[];keys.clear();$('pause').textContent='Ⅱ 暂停'
 buttons.forEach((el,j)=>el.classList.toggle('on',mode===j))
}
function cast(i,a,b){
 if(over||paused||rolling()||!hero.hp||t<ready||t-hero.hurt<.15)return
 const live=enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))
 if(!live.length)return
 if(a===undefined){
  if(!automatic)turn(hero,...input())
  const target=automatic?live[0]:live.find(e=>{
   const x=e.x-hero.x,y=e.y-hero.y,d=Math.hypot(x,y)
   return d<=165&&x*hero.dx+y*hero.dy>=.924*d
  })
  a=target?.x??hero.x+hero.dx*114;b=target?.y??hero.y+hero.dy*114
 }else{
  const e=live.find(e=>Math.abs(a-e.x)<e.size*.55&&b>=e.y-e.size*.94&&b<=e.y+4)
  if(e){a=e.x;b=e.y}
 }
 a=Math.round(Math.max(4,Math.min(W-4,a)));b=Math.round(Math.max(4,Math.min(H-4,b)))
 mode=i;ready=t+jobs[job].skills[i][4]*(1-attributes().haste/100);showSkill();hero.attack=t;turn(hero,a-hero.x,b-hero.y)
 buttons.forEach((el,j)=>el.classList.toggle('on',i===j))
 if(job!=='mage'){queueWeapon(i,a,b,jobs[job].skills[i]);return}
 const skill=spells[i]
 const [ox,oy]=sheet.castOffsets[hero.dir]
 shots.push({job,i,a,b,bonus:extra[job+i],dx:hero.dx,dy:hero.dy,x:hero.x+ox,y:hero.y+oy,skill,when:t+.24,hit:false})
}
function damage(e,n,source){
 if(!e.hp||e.protected||(e===hero&&t-roll.start<.2))return
 let tag='',phaseChange=false
 if(e!==hero){
  const result=hitPower(e,n,source)
  n=result.value;tag=result.tag
  if(e.phase&&e.phase<3){
   const floor=Math.ceil(e.max*(3-e.phase)/3)
   if(e.hp-n<=floor){phaseChange=true;n=e.hp-floor}
  }
 }
 if(e===hero)n=Math.max(1,Math.round(n*(1-attributes().guard/100)))
 if(e===hero&&t<ward){n=Math.round(n*.4);sparkle('impacts/shield-block',e.x,e.y)}
 if(e!==hero)addThreat(e,source.attacker||hero,Math.min(n,e.hp))
 const interrupt=!!e.pending&&n<e.hp
 e.hp=Math.max(0,e.hp-n);e.hurt=t;e.attack=-5;moveBy(e,source.dx*7,source.dy*7);e.pending=false
 impact(e,n,interrupt)
 labels.at(-1).tag=tag
 if(phaseChange)transitionBoss(e)
 if(e===hero){swingFX=[];shots=shots.filter(p=>p.when<=t)}
 if(!e.hp){e.death=t;sparkle('spawn/soul-rise',e.x,e.y);if(e!==hero)award(e,source)}
}
const roles={
 beast:{reach:25,windup:.42,cool:1.55,damage:14,color:'#ff91de'},
 eye:{reach:128,windup:.54,cool:2.15,damage:12,color:'#78ffc2'},
 boss:{reach:55,windup:.88,cool:2.9,damage:28,color:'#ff954a'}
}
let bolts,bursts
function strike(x,y,n,victim=hero){
 if(!validTarget(victim)||t-victim.hurt<.48)return
 const d=Math.hypot(x,y)||1
 if(victim===hero){damage(hero,n,{dx:x/d,dy:y/d});return}
 victim.hp=Math.max(0,victim.hp-n);victim.hurt=t
 if(n>=20){victim.attack=-5;victim.target=null}
 moveBy(victim,x/d*4,y/d*4)
 labels.push({x:victim.x,y:victim.y-victim.size-10,n,time:t})
 if(!victim.hp){
  sparkle('spawn/poof',victim.x,victim.y)
  allies=allies.filter(a=>a!==victim)
 }
}
function flight(dt){
 bursts=bursts.filter(b=>t-b.start<.48)
 bolts=bolts.filter(b=>{
  const target=b.skill.victim
  if(b.skill.shape==='seek'&&t-b.born<.8&&validTarget(target)){
   const a=Math.atan2(target.y-b.y,target.x-b.x)
   b.vx+=(Math.cos(a)*b.skill.size-b.vx)*dt*3
   b.vy+=(Math.sin(a)*b.skill.size-b.vy)*dt*3
  }
  const x=b.x+b.vx*dt,y=b.y+b.vy*dt
  const blocked=!clear(b.x,b.y,x,y)
  if(!blocked){b.x=x;b.y=y}
  const hit=!blocked&&[hero,...allies].find(u=>validTarget(u)&&Math.hypot(x-u.x,y-u.y)<12)
  if(hit){strike(b.vx,b.vy,b.skill.damage,hit);sparkle('impacts/bullet-impact',b.x,b.y-12,{light:.65})}
  if(hit||blocked||t-b.born>2.25){
   bursts.push({x:b.x,y:b.y,kind:'eye',start:t});return false
  }
  return true
 })
}
function ring(x,y,r,color,fill){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 c.strokeStyle=color;c.stroke()
}
function enemyEffects(){
 for(const b of bolts){
  for(let i=5;i>=0;i--)oval(b.x-b.vx*i*.023,b.y-b.vy*i*.023-10,5-i,5-i,'#20ff9a88')
  oval(b.x,b.y-10,3,3,'#ceff9b');oval(b.x,b.y-10,1,2,'white')
 }
 for(const b of bursts){
  const u=Math.min(1,(t-b.start)/.48)
  c.save();c.globalAlpha=1-u
  if(b.kind==='beast'){
   c.translate(b.x,b.y-13);c.rotate(Math.atan2(b.dy,b.dx))
   for(let j=-1;j<=1;j++)for(let i=0;i<26;i++){
    const x=j*6+8*Math.sin(i*.12)+u*5
    box(x,i-15,4,2,'#ed348e');box(x,i-15,2,1,'#fff3db')
   }
  }else if(b.kind==='eye'){
   ring(b.x,b.y-9,u*21,'#67ffbf')
   for(let i=0;i<12;i++)box(b.x+Math.sin(i*4)*u*24,b.y-9+Math.cos(i*4)*u*24,3,3,'#abff73')
  }else{
   ring(b.x,b.y,b.radius,'#fff1a9','#ff511077')
   ring(b.x,b.y,b.radius*Math.sqrt(u),'#ffcc56')
   for(let j=0;j<15;j++){
    const a=j*2.4,r=b.radius*(.24+.7*(j%4)/3)
    const x=b.x+r*Math.cos(a),y=b.y+r*Math.sin(a)
    const h=Math.round((12+j%5*5)*Math.sin(Math.PI*Math.sqrt(u)))
    box(x-3,y-h,7,h,'#ff5623');box(x-1,y-h*.8,3,Math.round(h*.8),'#ffe06b')
    box(x,y-h-6,2,3,'#fff0ac')
   }
  }
  c.restore()
 }
}

function update(dt){
 t+=dt
 weaponTick(dt)
 if(over){for(const p of shots)p.fx?.update(dt);shots=shots.filter(p=>p.fx&&!p.fx.done());if(t-over.time>.82)settle();return}
 if(automatic&&!rolling()&&t>=next){
  const canHit=job==='mage'||job==='summoner'||enemies.some(e=>e.hp&&Math.hypot(e.x-hero.x,e.y-hero.y)<(meleeJob()?42:198)&&clear(hero.x,hero.y,e.x,e.y))
  if(canHit&&(job==='mage'||(t>=ready&&t-hero.hurt>=.15))){
   const slot=Number(arts[job].keys[t<chain.end?chain.progress:0])-1
   cast(slot);next=t+(job==='mage'?1.32:.97)
  }
 }
 const [mx,my]=automatic?job!=='mage'?[0,0]:[t>.7&&t<1.9?1:0,t>.7&&t<1.9?-1:0]:input()
 hero.walk=!!(hero.hp&&(mx||my)&&t-hero.attack>sheet.clips[hero.kind].attack.seconds-.01&&t-hero.hurt>.25)
 const before=[hero,...enemies].map(e=>[e.x,e.y])
 if(t-dt-roll.start<.28){hero.walk=true;advanceRoll(dt)}
 else if(automatic&&job!=='mage')autoApproach(dt)
 else if(hero.walk){
  turn(hero,mx,my)
  const speed=dt*(automatic?46:jobs[job].speed*(1+attributes().speed/100))/Math.hypot(mx,my)
  moveBy(hero,mx*speed,my*speed)
 }
 route()
 for(const p of shots){
  if(t<p.when)continue
  if(!p.fx){linkSkill(p);p.fx=FX.createFx(p.skill.fx,{x:p.a,y:p.b,seed:seed+Math.floor(t*100)});if(p.bonus)sparkle(p.bonus,p.a,p.b)}
  p.fx.update(dt)
  if(!p.hit&&t>=p.when+p.skill.delay){
   p.hit=true
   for(const e of enemies){
    if(e.hp&&Math.hypot(e.x-p.a,e.y-p.b)<=p.skill.r+e.size*.25){
     damage(e,p.skill.dmg,p)
     if(p.skill===spells[0]&&!e.protected)e.slow=Math.max(e.slow,t+1.5)
    }
   }
  }
 }
 shots=shots.filter(p=>!p.fx?.done())
 labels=labels.filter(l=>t-l.time<.75)
 allyTick(dt)
 route()
 flight(dt)
 for(const e of enemies)enemyTurn(e,dt)
 for(let i=0;i<enemies.length;i++)for(const b of enemies.slice(i+1)){
  const a=enemies[i],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)
  if(!a.hp||!b.hp||d>=21)continue
  const push=Math.min(dt*32,(21-d)/2)/(d||1)
  moveBy(a,-x*push,-y*push);moveBy(b,x*push,y*push)
 }
 ;[hero,...enemies].forEach((e,i)=>{
  if(!e.walk)return
  const distance=Math.hypot(e.x-before[i][0],e.y-before[i][1])
  if(distance<.01)e.walk=false
  else e.travel+=distance
 })
 if(!hero.hp||enemies.every(e=>!e.hp)){over={time:t,win:!!hero.hp};swingFX=[];orbs=[]}
}
const ink={k:'#13142e'}
function currentFrame(e){
 const player=e===hero,clips=sheet.clips[e.kind]
 let clip=clips.idle,phase=(t/clip.seconds+e.size*.17)%1
 if(!e.hp){clip=clips.death;phase=(t-e.death)/clip.seconds}
 else if(t-e.hurt<clips.hurt.seconds&&e.hurt>e.attack){clip=clips.hurt;phase=(t-e.hurt)/clip.seconds}
 else if(t-e.attack<(e.mob==null?clips.attack.seconds:(e.castWindup||enemySkills[e.mob].windup)+.23)){
  clip=clips.attack;phase=(t-e.attack)/(e.mob==null?clip.seconds:enemySkills[e.mob].windup+.23)
 }
 else if(e.walk){clip=clips.move;phase=(e.travel/(player?34:25))%1}
 return [clip.column+Math.min(clip.count-1,Math.floor(phase*clip.count)),clip.row+e.dir]
}
function drawActor(e){
 const dead=e.hp===0
 if(dead&&t-e.death>=.72)return
 const [i,row]=currentFrame(e),unit=sheet.size
 const scale=e.kind==='boss'?1.1:e===hero?1:e.size/37,x=Math.round(e.x),y=Math.round(e.y)
 if(!dead)oval(x,y,Math.round(e.size*.4),4,'#100f2866')
 c.save()
 if(e===hero&&rolling())rollPose(x,y)
 if(e.mind?.holdUntil>t)c.globalAlpha=.46
 if(e.protected)ring(x,y-18,32,'#ffe687','#ffce572a')
 if(e.friendly)ring(x,y,13,t<empowered?'#ffe773':'#83f4ff','#46c7ff33')
 if(e.friendly)c.filter=e.kind==='beast'?'hue-rotate(-105deg)':'hue-rotate(55deg)'
 else if(e.slow>t)c.filter='hue-rotate(-75deg)'
 if(e.mob!=null&&![7,16,52].includes(e.mob))drawMonster(e,x,y)
 else c.drawImage(atlas,i*unit,row*unit,unit,unit,x-Math.round(sheet.pivot[0]*scale),y-Math.round(sheet.pivot[1]*scale),Math.round(unit*scale),Math.round(unit*scale))
 c.restore()
 if(dead)return
 if(e.friendly){
  box(x-11,y-e.size-10,22,7,ink.k)
  box(x-10,y-e.size-9,Math.ceil(e.hp*20/e.max),2,'#73eaff')
  box(x-10,y-e.size-5,Math.ceil((e.expires-t)*20/16),1,t<empowered?'#ffe68d':'#64eeff')
  return
 }
 const w=e.size-3,top=Math.max(3,y-(e===hero?71:e.kind==='boss'?60:e.size+10))
 box(x-w/2-1,top-1,w+2,5,ink.k);box(x-w/2,top,w,3,'#49364d')
 box(x-w/2,top,Math.ceil(w*e.hp/e.max),3,e===hero?'#60f6bc':roles[e.kind].color)
 if(e.markUntil>t)textAt(e.element,x+w/2+7,top+4,colors[e.element],9)
 if(e.phase)for(const k of [1,2])box(x-w/2+w*k/3,top,1,3,ink.k)
}
function textAt(msg,x,y,color,size=9){
 c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=ink.k;c.fillText(msg,x+1,y+1);c.fillStyle=color;c.fillText(msg,x,y)
}
function paint(){
 updateCombatHud()
 const rest=Math.max(0,ready-t)
 $('timer').textContent=rest>0?rest.toFixed(1)+' s':'就绪'
 ground()
 if(!over)warnings()
 if(hero.hp){
  for(let j=0;j<4;j++)box(hero.x+hero.dx*(23+j*4)-1,hero.y+hero.dy*(23+j*4)-2,3,3,jobs[job].skills[mode][2])
 }
 ;[hero,...enemies,...allies,...trees].sort((a,b)=>a.y-b.y).forEach(o=>o.hp===undefined?drawTree(o):drawActor(o))
 for(const p of shots)if(t<p.when&&t>p.when-.07){
  const k=Math.max(0,1-(p.when-t)/.07)
  for(let j=0;j<7;j++){
   const u=Math.max(0,k-j*.016)
   oval(p.x+(p.a-p.x)*u,p.y+(p.b-p.y)*u,3-(j>>1),3-(j>>1),j?'#7becfc':p.skill.color)
  }
 }
 charge();drawArrows();drawCompanions()
 if(visuals.length||shots.some(p=>p.fx)){
  FX.clearFrame(frame)
  for(const p of shots)p.fx?.draw(frame)
  for(const v of visuals)v.item.draw(frame)
  const img=c.getImageData(0,0,W,H)
  const base=dim.checked?img.data.slice():null
  FX.composite(frame,img.data,new Uint32Array(img.data.buffer))
  if(base)for(let i=0;i<img.data.length;i+=4){
   for(let j=i;j<i+3;j++)img.data[j]=base[j]+(img.data[j]-base[j])*.35
  }
  c.putImageData(img,0,0)
 }
 if(!over){enemyEffects();tacticOverlay()}
 drawLabels()
 if(!over)drawWindups()

 $('health').textContent='生命 '+hero.hp+' / '+hero.max+'　 ·　敌 '+enemies.filter(e=>e.hp).length+'　友 '+allies.length
}
let last=0
function loop(ms){
 const dt=Math.min(.05,(ms-last)/1000)
 if(library.open)tickPreview(dt)
 else if(!paused&&!book.open){tickCombat(dt);paint()}
 last=ms;requestAnimationFrame(loop)
}
function auto(on){automatic=on;$('auto').classList.toggle('on',on);$('auto').textContent=on?'● 自动战斗':'○ 自动战斗'}
function manual(i,a,b){if(paused)return;auto(false);if(over)return;if(stopLeft>0){queuedCast={job,args:[i,a,b]};return}cast(i,a,b)}
buttons.forEach((el,i)=>el.onclick=()=>manual(i))
$('auto').onclick=()=>{auto(!automatic);next=t}
$('pause').onclick=()=>{$('pause').textContent=(paused=!paused)?'▶ 继续':'Ⅱ 暂停'}
$('map').onclick=()=>gallery(0)
$('retry').onclick=()=>{auto(false);start()}
v.onclick=e=>manual(mode,Math.round(e.offsetX*W/v.clientWidth),Math.round(e.offsetY*H/v.clientHeight))
onkeydown=e=>{
 if(library.open||book.open)return
 if(e.code==='KeyB'&&!e.repeat&&!over){workshop();return}
 if(e.key==='Shift'){if(!e.repeat)dodge();return}
 const id={KeyJ:'warrior',KeyK:'mage',KeyL:'archer',KeyU:'assassin',KeyI:'summoner',KeyO:'paladin'}[e.code]
 if(id){selectJob(id);return}
 const key=e.key.length===1?e.key.toLowerCase():e.key
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','w','s'].includes(key)){e.preventDefault();auto(false);keys.add(key)}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)manual(mode)}
 if(['1','2','3'].includes(e.key)&&!e.repeat)manual(+e.key-1)
}
onkeyup=e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key);onblur=()=>keys.clear()
const library=$('library'),group=$('group'),list=$('effect'),screen=$('stage'),ctx=screen.getContext('2d')
const names='连招 火焰 爆炸 水流 冰霜 雷电 科幻 近战 冲击 弹道 出生与死亡 奥术 圣光 暗影 状态 自然 天气 界面 拾取 转场 生物'.split(' ')
FX.categories.forEach(({id},i)=>group.add(new Option(names[i]+' · '+id,id)))
let stage
function preview(id){
 const mod=effects[id],m=mod.meta
 let [w,h]=m.size,[x,y]=m.origin
 if(mod.act){
  const b=FX.actBounds(mod)
  w=b.x1-b.x0;h=b.y1-b.y0;x=-b.x0;y=-b.y0
 }
 w=Math.ceil(w);h=Math.ceil(h)
 screen.width=w;screen.height=h
 stage={id,mod,x,y,frame:FX.createFrame(w,h),img:ctx.createImageData(w,h),bg:FX.backdrop(m.bg==='none'?'ground':m.bg,w,h,y),
  item:(mod.act?FX.createAct:FX.createFx)(mod,{x,y}),age:0}
 $('stats').textContent=id+'  ·  '+m.duration+' s  ·  '+(m.loop?'循环':'单次')
}
function tickPreview(dt){
 const {id,mod,x,y,frame:f,img,bg,item}=stage
 stage.age+=dt
 item.update(dt);FX.clearFrame(f)
 if(mod.act)item.draw(f)
 else{
  item.draw(f,'back')
  if(mod.meta.actor)FX.drawActor(FX.painterFor(f).place(x,y,false),item.options.actor,FX.actorAlphaOf(mod,item.t,item.options))
  item.draw(f,'front')
 }
 FX.composite(f,img.data,bg);ctx.putImageData(img,0,0)
 if(item.done())preview(id)
}
function fillList(id){
 list.replaceChildren()
 for(const [key,mod] of Object.entries(effects))if(key.startsWith(group.value+'/'))list.add(new Option(mod.meta.name,key))
 if(id)list.value=id
 preview(list.value)
}
$('catalog').onclick=()=>{
 keys.clear()
 const key=extra[job+mode]||jobs[job].skills[mode][1]
 group.value=key.split('/')[0];fillList(key)
 $('equip').textContent='叠加到「'+jobs[job].skills[mode][0]+'」'
 library.showModal()
}
group.onchange=()=>fillList()
list.onchange=()=>preview(list.value)
$('forward').onclick=()=>{list.selectedIndex=(list.selectedIndex+1)%list.length;preview(list.value)}
$('equip').onclick=()=>{extra[job+mode]=list.value;showSkill();library.close()}
$('restore').onclick=()=>{delete extra[job+mode];showSkill();library.close()}
$('close').onclick=()=>library.close()
document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>selectJob(b.dataset.job))
readSave();selectJob(job)



atlas.src='data:image/png;base64,@ATLAS@'


Promise.all([atlas,monsters,...rigs].map(img=>img.decode())).then(()=>{portraits();enter();paint();home();loop(0)})
