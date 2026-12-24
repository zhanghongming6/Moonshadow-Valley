// Species order follows roster. Signed offset selects the preferred flank.
// Role, preferred distance, lateral offset, summon bias, attack interval percentage.
const tactics=`前锋 28 12 1 102
游射 98 -32 0 110
伏击 30 -35 2 106
夹击 29 45 1 99
前锋 39 -16 2 104
游射 101 38 1 108
猎杀 18 32 3 96
夹击 24 -48 0 94
游射 92 -46 1 103
伏击 81 33 2 109
前锋 40 21 2 101
夹击 28 -52 1 92
伏击 36 -39 0 102
前锋 21 12 3 112
夹击 22 49 2 97
游射 87 35 0 106
狙击 118 -28 0 109
前锋 26 19 2 93
猎杀 47 -42 3 95
夹击 55 54 1 104
前锋 30 -21 2 113
伏击 18 30 1 94
狙击 135 36 3 107
夹击 38 -48 0 99
前锋 30 -20 1 97
狙击 126 -42 0 104
猎杀 29 45 3 98
游射 96 39 1 109
伏击 86 -30 2 112
狙击 121 27 1 111
前锋 29 22 2 107
夹击 44 -41 2 97
前锋 34 -15 3 109
伏击 33 39 1 96
狙击 77 37 3 99
游射 94 -45 0 101
前锋 39 15 1 113
游射 69 31 2 103
猎杀 52 -50 3 94
夹击 23 43 1 98
游射 103 30 2 100
前锋 59 -18 0 105
夹击 32 48 2 103
猎杀 25 -31 3 101
游射 102 -40 3 98
前锋 41 16 1 110
狙击 116 30 0 109
伏击 21 -36 1 96
封路 45 -23 1 105
风筝 72 43 0 104
围猎 95 -31 2 103
猎杀 41 -34 3 101
压制 38 18 2 110
风筝 108 -41 1 98
猎杀 69 46 3 93
风筝 115 37 0 95
围猎 62 -35 2 100
压制 52 24 1 97
封路 119 -40 0 102
围猎 88 42 1 94`.split('\n').map(line=>{
 const [role,range,flank,bias,tempo]=line.split(' ')
 return {role,range:+range,flank:+flank,bias:+bias,tempo:+tempo/100}
})
const tacticNotes={
 前锋:'正面牵制，优先发起集火',游射:'沿射程横移，贴近时撤退',狙击:'保持远距，退到射程边缘',
 夹击:'从队友另一侧切入，封住退路',伏击:'等待接近或友军接战，再突进',
 猎杀:'优先追猎受伤的目标和召唤物',封路:'以预判落点封锁移动路线',
 风筝:'保持距离，近身时优先使用反制招式',围猎:'识别聚集目标，优先范围攻击',压制:'近身压制，远处选择阶段招式'
}
const inspectAI=$('inspectAI')
const distanceTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const validTarget=u=>u&&u.hp>0&&(u===hero||allies.includes(u)&&u.expires>t)
function nearbyCover(e){
 // Prefer a reachable edge that breaks line of sight, without changing navigation.
 let best=-Infinity,point=e
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  for(const r of [24,44,64]){
   const x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r
   if(!clear(e.x,e.y,x,y))continue
   const wall=[[-14,0],[14,0],[0,14],[0,-14]].some(([dx,dy])=>!free(x+dx,y+dy))
   const score=(wall?50:0)+(clear(x,y,hero.x,hero.y)?0:34)-Math.hypot(x-hero.x,y-hero.y)-r*.25
   if(score>best){best=score;point={x,y}}
  }
 }
 return point
}
function initMind(e){
 const plan=tactics[e.mob]
 return e.mind={plan,threat:new Map(),focus:hero,next:0,last:t,action:'观察',signal:null,
  cover:plan.role==='伏击'?nearbyCover(e):null,holdUntil:plan.role==='伏击'?t+3.6+Math.abs(plan.flank)/30:0,
  side:Math.sign(plan.flank),sideUntil:0,anchor:{x:e.x,y:e.y},checked:t,approachUntil:0}
}
function addThreat(e,attacker,n){
 const m=e.mind||initMind(e)
 if(!validTarget(attacker))return
 decayThreat(m)
 m.threat.set(attacker,Math.min(180,(m.threat.get(attacker)||0)+n))
 m.holdUntil=0;m.next=0
}
function decayThreat(m){
 const elapsed=t-m.last
 m.last=t
 for(const [u,v] of m.threat){
  if(!validTarget(u))m.threat.delete(u)
  else m.threat.set(u,v*Math.exp(-.34*elapsed))
 }
}
function perceive(e){
 const m=e.mind,p=m.plan
 decayThreat(m)
 m.next=t+.14+(e.mob%5)*.009
 if(m.signal&&(m.signal.until<t||!validTarget(m.signal.target)||!m.signal.leader.hp))m.signal=null
 let best=-Infinity,focus=hero
 for(const u of [hero,...allies]){
  if(!validTarget(u))continue
  const d=distanceTo(e,u)
  const visible=clear(e.x,e.y,u.x,u.y)
  const score=Math.max(0,1-d/190)*.36+Math.min(1,(m.threat.get(u)||0)/75)*.71+
   (u===hero?.18:p.bias*.075)+(visible?.13:0)+(m.focus===u?.13:0)+
   (p.role==='猎杀'?(1-u.hp/u.max)*.42:0)+(m.signal?.target===u?.26:0)
  if(score>best){best=score;focus=u}
 }
 m.focus=focus
 const d=distanceTo(e,focus)
 if(m.holdUntil>t&&(d<Math.max(85,p.range+12)||m.signal||enemies.filter(o=>o.hp).length===1)){
  m.holdUntil=0;m.sprint=t+.85
 }
 if(t-m.checked>1.2){
  if(e.walk&&distanceTo(e,m.anchor)<3){m.side*=-1;m.approachUntil=t+1.1}
  m.anchor={x:e.x,y:e.y};m.checked=t
 }
 if(t>=m.sideUntil){
  m.sideUntil=t+1.6+Math.abs(p.flank)/55
  if(p.role==='游射'||p.role==='风筝')m.side*=-1
 }
}
// Re-evaluate only outside attack commitments. Avoid repeating a poor attack.
function chooseSkill(e,u,d){
 const base=enemySkills[e.mob]
 if(!(e.phase>1))return base
 const p=e.mind.plan,other=nextForm(e)
 const clustered=[hero,...allies].filter(a=>validTarget(a)&&distanceTo(a,u)<55).length>1
 const score=r=>{
  const area=['radial','pulse','trap','cross','fan'].includes(r.shape)
  const close=['pulse','cone','drain','radial'].includes(r.shape)
  let v=d<=r.reach?1:0
  if(r.shape==='cross'&&Math.min(Math.abs(u.x-e.x),Math.abs(u.y-e.y))>10)v-=.85
  if(clustered&&area)v+=p.role==='围猎'?.7:.28
  if(d<48&&close)v+=p.role==='压制'?.7:.44
  if(d>p.range&&missiles.has(r.shape))v+=.37
  if(u.walk&&['trap','fan','dash'].includes(r.shape))v+=p.role==='封路'?.6:.29
  if(u===hero&&t-roll.start<1.3&&r.windup<.86)v+=.23
  if(e.lastShape===r.shape)v-=.34
  return v
 }
 return score(other)>score(base)?other:base
}
function rally(e,u){
 if(e.phase||t<(e.mind.signal?.until||0))return
 const alliesNear=enemies.filter(o=>o!==e&&o.hp&&o.mind&&!o.pending&&distanceTo(o,e)<174)
 alliesNear.sort((a,b)=>distanceTo(a,u)-distanceTo(b,u))
 for(const [i,o] of alliesNear.slice(0,2).entries()){
  if(o.mind.signal?.until>t)continue
  o.mind.signal={leader:e,target:u,until:t+2.3,after:t+e.pending.windup+.53*(i+1)}
  o.mind.side=i===0?e.mind.side:-e.mind.side
  o.mind.next=0
 }
}
function hunt(e,dt,u){
 const m=e.mind,p=m.plan,d=distanceTo(e,u)
 const side=p.role==='夹击'||p.role==='猎杀'||m.signal
 const visible=clear(e.x,e.y,u.x,u.y)
 let dest=u
 if(side&&visible&&d>p.range+15&&d<175&&t>=m.approachUntil&&enemies.some(o=>o!==e&&o.hp)){
  const front=enemies.find(o=>o!==e&&o.hp&&o.mind?.focus===u&&o.mind.plan.role==='前锋')
  const a=Math.atan2((front||e).y-u.y,(front||e).x-u.x)+m.side*1.45
  const r=Math.min(d*.56,Math.abs(p.flank))
  const point={x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r}
  if(clear(e.x,e.y,point.x,point.y)&&clear(u.x,u.y,point.x,point.y))dest=point
 }
 m.action=dest!==u?'侧翼':m.signal?'支援':'追击'
 if(!visible)route(u)
 e.walk=true
 chase(e,dt*(t<m.sprint?1.45:1),dest)
}
function evade(e,dt,u,d){
 const m=e.mind,p=m.plan
 if(!['游射','狙击','风筝'].includes(p.role))return
 const a=Math.atan2(u.y-e.y,u.x-e.x),back=d<p.range*.79
 if(!back&&p.role==='狙击')return
 for(const offset of [back?2.64:1.57,back?-2.64:-1.57,Math.PI]){
  const dx=Math.cos(a+offset*m.side),dy=Math.sin(a+offset*m.side)
  const x=e.x+dx*14,y=e.y+dy*14
  if(!clear(e.x,e.y,x,y)||!clear(x,y,u.x,u.y)||Math.hypot(x-u.x,y-u.y)>enemySkills[e.mob].reach)continue
  const step=dt*e.speed*(e.slow>t?.38:1)
  moveBy(e,dx*step,dy*step);e.walk=true;m.action=back?'拉距':'游走'
  return
 }
}
function enemyTurn(e,dt){
 const m=e.mind||initMind(e)
 if(!e.hp||!hero.hp||t-e.hurt<.28){e.walk=false;return}
 const age=t-e.attack
 if(e.pending){
  e.walk=false
  if(age>=e.pending.windup)release(e)
  return
 }
 if(age<(e.castWindup||0)+.23){e.walk=false;m.action='收招';return}
 if(t>=m.next||!validTarget(m.focus)||m.signal&&(!m.signal.leader.hp||m.signal.until<t))perceive(e)
 e.walk=false
 const u=m.focus,dx=u.x-e.x,dy=u.y-e.y,d=Math.hypot(dx,dy)||1
 if(t<m.holdUntil){
  m.action='潜伏'
  if(distanceTo(e,m.cover)>3&&clear(e.x,e.y,m.cover.x,m.cover.y)){
   e.walk=true;chase(e,dt*.72,m.cover)
  }
  return
 }
 const r=chooseSkill(e,u,d)
 if(d>r.reach||!clear(e.x,e.y,u.x,u.y)){hunt(e,dt,u);return}
 turn(e,dx,dy)
 const follow=m.signal?.target===u
 const earliest=follow?m.signal.after-r.windup:0
 if(t<Math.max(e.cool,earliest)){
  m.action=follow?'策应':'警戒';evade(e,dt,u,d);return
 }
 e.attack=t;e.cool=t+roles[e.kind].cool*m.plan.tempo*(e.phase===3?.8:1)
 e.pending=aim(e,r,dx,dy,d,u);e.castWindup=r.windup;e.lastShape=r.shape
 m.action=follow?'合击':'蓄力'
 if(!follow)rally(e,u)
 else m.signal=null
}
function tacticOverlay(){
 if(!inspectAI.checked)return
 for(const e of enemies){
  if(!e.hp||!e.mind)continue
  const m=e.mind,u=e.pending?.victim||m.focus
  if(!validTarget(u))continue
  const color=u===hero?'#ffd289':'#7fffe5'
  c.save();c.setLineDash([3,5]);c.strokeStyle=color;c.globalAlpha=.56
  c.beginPath();c.moveTo(e.x,e.y);c.lineTo(u.x,u.y);c.stroke();c.restore()
  const x=Math.min(W-29,Math.max(29,e.x)),y=Math.min(H-4,e.y+14)
  box(x-26,y-10,52,13,'#11182add')
  textAt(m.plan.role+'·'+m.action,x,y,color,9)
 }
}

