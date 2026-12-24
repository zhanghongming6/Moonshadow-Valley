// Strings are 1-based skill slots. The chain counts releases, the hit streak counts damage.
const arts={
 warrior:{name:'裂阵回锋',keys:'132',elements:'雷火冰',fx:'melee/heavy-cleave',bonus:'减速 2 秒'},
 mage:{name:'霜焰天罚',keys:'123',elements:'冰火雷',fx:'lightning/thunderclap',bonus:'冷却缩短 0.44 秒'},
 archer:{name:'流星贯日',keys:'213',elements:'冰雷火',fx:'explosions/firework-burst',bonus:'额外伤害 24'},
 assassin:{name:'夜幕绝杀',keys:'321',elements:'火雷冰',fx:'shadow/black-hole',bonus:'必定暴击'},
 summoner:{name:'双灵共鸣',keys:'231',elements:'火冰雷',fx:'arcane/magic-circle-cast',bonus:'双灵强化 6 秒'},
 paladin:{name:'晨星裁决',keys:'312',elements:'雷冰火',fx:'holy/sunburst',bonus:'额外恢复 20'}
}
const reactions={
 '冰火':['融爆','explosions/small-explosion',1.45],
 '冰雷':['霜缚','ice/freeze',1.18],
 '火雷':['过载','lightning/chain-lightning',1.32]
}
const colors={'冰':'#8fefff','火':'#ffa169','雷':'#ffe569'}
let roll,chain,streak,noticeUntil,critSeed
function resetCombat(){
 roll={start:-5,ready:0};chain={progress:0,end:0};streak={hits:0,end:0}
 noticeUntil=0;critSeed=seed*1009+17
 $('event').textContent=''
}
function notifyCombat(msg){
 $('event').textContent=msg;noticeUntil=t+1.35
}
function rolling(){return t-roll.start<.28}
function dodge(){
 if(paused||book.open||library.open||over||!hero.hp||t<roll.ready)return
 auto(false)
 const [x,y]=input()
 if(x||y)turn(hero,x,y)
 roll={start:t,ready:t+1.45*(1-attributes().roll/100),dx:hero.dx,dy:hero.dy}
 // Cancel windups, never recall a projectile already in flight.
 queuedCast=null;swingFX=[];shots=shots.filter(p=>p.when<=t);hero.attack=-5
 sparkle('spawn/poof',hero.x,hero.y,{light:.4})
}
function advanceRoll(dt){
 const u=Math.min(1,(t-roll.start)/.28),last=Math.max(0,(t-dt-roll.start)/.28)
 const distance=64*((1-last)**2-(1-u)**2)
 moveBy(hero,roll.dx*distance,roll.dy*distance)
}
function rollPose(x,y){
 const f=(t-roll.start)/.28
 ring(x,y,14,f<.72?'#9effff':'#959ba5')
 if(calm.checked)return
 c.translate(x,y-18);c.rotate(Math.PI*2*f*(roll.dx<0?-1:1))
 c.scale(.88,.78);c.translate(-x,18-y)
}
function linkSkill(q){
 const art=arts[q.job],press=String(q.i+1)
 if(job!==q.job)return
 if(t>chain.end)chain.progress=0
 chain.progress=art.keys[chain.progress]===press?chain.progress+1:Number(press===art.keys[0])
 chain.end=t+2.45
 if(chain.progress!==3)return
 chain.progress=0;q.finish=true
 notifyCombat('终结 · '+art.name)
 sparkle(art.fx,hero.x,hero.y-8,{light:.7})
 if(q.job==='mage')ready=Math.max(t,ready-.44)
 if(q.job==='summoner')empowered=t+6+attributes('summoner').duration
}
function hitPower(e,n,source){
 const owner=source.attacker?'summoner':source.job||job
 const bonuses=attributes(owner)
 const slot=source.attacker?(source.attacker.kind==='eye'?1:0):source.i
 if(slot!=null)n*=1+records[owner].tree[slot]*.08
 if(source.attacker)n*=1+bonuses.petPower/100
 const art=arts[source.job]
 const mark=source.element||art?.elements[source.i]
 const tag=[]
 if(t>streak.end)streak.hits=0
 streak.hits++;streak.end=t+1.8
 if(mark){
  const prior=e.markUntil>t?e.element:null
  const reaction=prior&&prior!==mark&&(reactions[mark+prior]||reactions[prior+mark])
  if(reaction){
   const [name,fx,multiplier]=reaction
   n*=multiplier+bonuses.reaction/100;tag.push(name);sparkle(fx,e.x,e.y-6,{light:.6})
   if(name==='霜缚')e.slow=Math.max(e.slow,t+2.2)
   if(name==='过载')moveBy(e,source.dx*9,source.dy*9)
   e.markUntil=0
  }else{e.element=mark;e.markUntil=t+3.5}
 }
 if(source.finish){
  n*=1.3+bonuses.finish/100
  if(source.job==='warrior')e.slow=Math.max(e.slow,t+2)
  if(source.job==='archer')n+=24
  if(!source.rewarded){
   source.rewarded=true
   if(source.job==='paladin'){
    const heal=Math.min(20,hero.max-hero.hp)
    hero.hp+=heal
    if(heal)labels.push({x:hero.x,y:hero.y-59,n:heal,time:t,heal:true})
   }
  }
 }
 critSeed=(Math.imul(1664525,critSeed)+1013904223)>>>0
 if(critSeed/4294967296<critChance(streak.hits,bonuses.crit)||(source.finish&&source.job==='assassin')){
  n*=1.65+bonuses.critical/100;tag.push('暴击');sparkle('impacts/crit-hit',e.x,e.y-12)
 }
 return {value:Math.max(1,Math.round(n*(1+growth.power*.12+bonuses.power/100))),tag:tag.join(' ')}
}
function critChance(hit=streak.hits,bonus=attributes().crit){return Math.min(.35,.1+.025*Math.max(0,hit-1))+bonus/100}
const phaseNames=['守印','裂变','狂化']
const bossForms=[
 ['trap','radial'],['cross','trap'],['fan','radial'],['trap','cross'],
 ['cross','fan'],['radial','trap'],['fan','cross'],['trap','radial'],
 ['radial','cross'],['fan','trap'],['cross','radial'],['trap','fan']
]
const forms={
 trap:['落印',45,'arcane/star-fall'],cross:['十字封锁',110,'nature/earth-spike'],
 fan:['裂空飞刃',128,'arcane/arcane-missiles'],radial:['环形星潮',108,'shadow/eclipse']
}
function nextForm(e){
 const shape=bossForms[e.mob-48][e.phase-2]
 const [name,size,fx]=forms[shape]
 return {shape,name,fx,size,damage:e.phase===2?17:21,windup:e.phase===2?1.04:.87,reach:165}
}
function transitionBoss(e){
 e.phase++;e.walk=false;e.attack=t;e.hurt=-5
 const dx=hero.x-e.x,dy=hero.y-e.y,d=Math.hypot(dx,dy)||1
 turn(e,dx,dy)
 e.pending=aim(e,nextForm(e),dx,dy,d)
 e.protected=true;e.cool=t+e.pending.windup+.55;e.castWindup=e.pending.windup;e.lastShape=e.pending.shape
 if(e.mind){e.mind.focus=hero;e.mind.action='转阶段'}
 sparkle('arcane/rune-circle',e.x,e.y)
 notifyCombat(roster[e.mob]+' · '+phaseNames[e.phase-1]+'　金盾期间先闪避')
}
function updateCombatHud(){
 const art=arts[job],progress=t<chain.end?chain.progress:0
 const hits=t<streak.end?streak.hits:0
 const boss=enemies[0]?.kind==='boss'?enemies[0]:null
 const display=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
 display('comboName',art.name)
 $('comboName').title=art.bonus
 for(let j=0;j<3;j++){
  const key=art.keys[j],el=$('link'+j),mark=art.elements[key-1]
  display('link'+j,key+' '+mark)
  el.style.color=colors[mark];el.className=j===progress?'next':j<progress?'done':''
 }
 $('window').value=progress?(chain.end-t)/2.45:0
 display('hits',hits+' 连击　暴击 '+(critChance(hits+1)*100).toFixed(1)+'%')
 display('dodge',t<roll.ready?'翻滚 '+(roll.ready-t).toFixed(1)+'s':'Shift 翻滚')
 if(boss?.protected||t>=noticeUntil)display('event',boss?.protected?'金盾 · 闪避 '+boss.pending.name:boss?roster[boss.mob]+'　'+boss.phase+'/3 · '+phaseNames[boss.phase-1]+'　'+boss.hp+'/'+boss.max:art.bonus)
}
$('dodge').onclick=dodge

$('guide').onclick=()=>{
 const rows=Object.entries(arts).map(([key,a])=>'<tr><td>'+jobs[key].name+'</td><td>'+a.keys.split('').join(' → ')+'</td><td>'+a.name+'</td><td>'+a.bonus+'</td></tr>').join('')
 panel('战斗手册','<div class="manual"><p>按 Shift 朝移动方向翻滚，静止时沿面朝方向。前 0.2 秒免伤，翻滚会取消尚未出手的技能。</p><table><thead><tr><th>职业</th><th>技能顺序</th><th>终结技</th><th>额外效果</th></tr></thead><tbody>'+rows+'</tbody></table><p>按亮起的数字出招，每段间隔不超过 2.45 秒。造成伤害的终结招提高 30% 伤害。连续命中间隔不超过 1.8 秒时，下次暴击率基础值由 10% 逐次提高至 35%，装备与天赋另计。暴击基础倍率 1.65。</p><p>同一目标在 3.5 秒内被两种元素命中，会消耗印记。冰火融爆 ×1.45，冰雷霜缚 ×1.18 并减速，火雷过载 ×1.32 并击退。召唤翼兽属火，魔眼属冰。</p><p>开启战术观察可查看怪物目标，金线指向玩家，青线指向召唤物。青色短条为友军生命，下面为剩余时间。翼兽与魔眼能吸引火力，重复召唤可恢复部分生命。</p><p>守印者在血条两处刻度转换阶段。金盾期间无法造成伤害，躲过预警招式后反击。狂化时冷却缩短 20%。</p></div>',[['返回战斗',()=>book.close()]])
}
