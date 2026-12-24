// One permanent record per job. Stage blessings are intentionally run-local.
const careers={
 warrior:['狮心长剑','誓卫重甲','军团徽记',['破阵','crit',3],['不屈','guard',4],['震岳','finish',12]],
 mage:['星砂法杖','霜纹法袍','雷光法典',['凝霜','reaction',9],['余烬','power',4],['疾咏','haste',5]],
 archer:['苍藤长弓','巡林轻甲','翎羽箭筒',['鹰眼','crit',4],['疾风','speed',6],['引燃','reaction',10]],
 assassin:['夜鸦双刃','赤影斗篷','隐月面具',['割喉','critical',15],['瞬步','roll',8],['噬影','finish',14]],
 summoner:['弦月灵杖','月白祭衣','双生灵契',['兽心','petLife',18],['灵视','petPower',10],['共振','duration',1]],
 paladin:['黎明圣锤','晨曦板甲','日轮圣盾',['惩戒','power',5],['壁垒','life',20],['慈悲','heal',8]]
}
const jobIds=Object.keys(careers),slots=['武器','护甲','信物']
const qualities=['普通','精良','稀有','史诗','传说']
const rarityColors=['#d6d9ed','#78e5aa','#79caff','#dc9bff','#ffc66b']
const stats={power:'伤害',life:'生命',guard:'减伤',haste:'技能冷却缩减',crit:'暴击率',speed:'移速',finish:'终结伤害',reaction:'反应伤害',critical:'暴伤',roll:'翻滚冷却缩减',petLife:'召唤生命',petPower:'召唤伤害',duration:'强化时间',heal:'祷言治疗'}
const modPool=['power','life','guard','haste','crit','speed']
const units=k=>k==='duration'?'秒':['life','heal','petLife'].includes(k)?'':'%'
const cap=16,xpCost=lv=>85+(lv-1)*14
const fresh=()=>Object.fromEntries(jobIds.map(k=>[k,{level:1,xp:0,tree:[0,0,0,0,0,0],bag:[],gear:[null,null,null]}]))
let records=fresh(),journey=1,lastLoot='',saveMessage='',writeLocked=false
const storageKey='moonshadow-v2',backupKey=storageKey+'-backup'
const points=p=>p.level-1-p.tree.reduce((a,b)=>a+b,0)
function snapshot(){
 return {version:2,chapter,...growth,job,journey,records}
}
function validSave(d){
 const int=(n,max=1e7)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 if(!d||d.version!==2||!int(d.chapter,11)||!int(d.life)||!int(d.power)||d.life+d.power!==d.chapter||!jobIds.includes(d.job)||!int(d.journey)||!d.journey)return false
 return jobIds.every(id=>{
  const p=d.records?.[id]
  if(!p||!int(p.level,cap)||!p.level||!int(p.xp,p.level===cap?0:xpCost(p.level)-1))return false
  if(!Array.isArray(p.tree)||p.tree.length!==6||!p.tree.every((v,i)=>int(v,i<3?3:2)&&(!v||i<3||p.tree[i-3]>=2))||points(p)<0)return false
  if(!Array.isArray(p.bag)||!p.bag.every(item=>item&&int(item.slot,2)&&int(item.tier,4)&&int(item.level,cap)&&item.level&&Array.isArray(item.mods)&&item.mods.length===item.tier&&new Set(item.mods.map(m=>m?.[0])).size===item.tier&&item.mods.every(m=>Array.isArray(m)&&modPool.includes(m[0])&&int(m[1],60)&&m[1]>0)))return false
  return Array.isArray(p.gear)&&p.gear.length===3&&p.gear.every((n,i)=>n===null||int(n)&&p.bag[n]?.slot===i)
 })
}
function applySave(d){
 chapter=d.chapter;growth={life:d.life,power:d.power};journey=d.journey;records=d.records;job=d.job
}
function readSave(){
 try{
  let damaged=false
  for(const key of [storageKey,backupKey]){
   const raw=localStorage.getItem(key)
   if(!raw)continue
   let d
   try{d=JSON.parse(raw)}catch{damaged=true;continue}
   if(d?.version>2){writeLocked=true;saved=false;saveMessage='存档版本较新，已停止写入';return}
   if(validSave(d)){applySave(d);if(damaged||key===backupKey)saveMessage='已从备份恢复';return}
   damaged=true
  }
  if(damaged){saved=false;writeLocked=true;saveMessage='存档损坏，已停止写入，请导入备份';return}
  const old=localStorage.getItem('moonshadow-v1')
  if(old){
   const d={...JSON.parse(old),version:2,journey:1,job,records}
   if(validSave(d)){applySave(d);saveMessage='已继承旧版关卡和祝福';persist()}
  }
 }catch{saved=false;saveMessage='本地存储不可用，请导出存档'}
}
function persist(){
 if(writeLocked)return
 try{
  const old=localStorage.getItem(storageKey)
  if(old){
   let d
   try{d=JSON.parse(old)}catch{}
   if(d?.version>2){writeLocked=true;saved=false;saveMessage='检测到新版存档，停止写入';return}
   if(validSave(d))localStorage.setItem(backupKey,old)
  }
  localStorage.setItem(storageKey,JSON.stringify(snapshot()));saved=true
 }catch{saved=false;saveMessage='无法保存，请导出存档'}
}
function makeDrop(boss,random=Math.random){
 const draw=random(),tier=(boss?[0,.18,.65,.93]:[.45,.78,.95,.995]).filter(n=>draw>=n).length
 const slot=Math.floor(random()*3),level=Math.min(cap,chapter+journey)
 const pool=modPool.filter(k=>k!==['power','life','crit'][slot]),mods=[]
 for(let i=0;i<tier;i++){
  const key=pool.splice(Math.floor(random()*pool.length),1)[0]
  const amount=1+Math.floor(random()*3)+Math.floor(level/6)
  mods.push([key,key==='life'?amount*4:amount])
 }
 return {slot,tier,level,mods}
}
function affixes(item){
 const {slot,tier,level,mods}=item
 const main=[2+tier+Math.floor(level/3),8+4*tier+level,1+tier+Math.floor(level/5)][slot]
 return [[['power','life','crit'][slot],main],...mods]
}
function attributes(id=job){
 const p=records[id],out=Object.fromEntries(Object.keys(stats).map(k=>[k,0]))
 out.life=3*(p.level-1);out.power=p.level-1
 for(const n of p.gear)if(n!==null)for(const [key,v] of affixes(p.bag[n]))out[key]+=v
 for(let i=0;i<3;i++){
  const [,key,v]=careers[id][i+3]
  out[key]+=p.tree[i+3]*v
 }
 for(const [k,limit] of Object.entries({guard:30,haste:25,crit:25,speed:30}))out[k]=Math.min(out[k],limit)
 return out
}
function maxHealth(){return 150+growth.life*25+attributes().life}
function refreshHero(){
 if(hero&&hero.hp){
  hero.max=maxHealth();hero.hp=Math.min(hero.hp,hero.max)
 }
 updateLevel()
}
function updateLevel(){
 const p=records[job]
 $('level').textContent='Lv.'+p.level+'　'+(p.level===cap?'满级':p.xp+'/'+xpCost(p.level)+' XP')+'　背包 · 天赋 '+points(p)
 $('level').title=saved?'B 打开职业面板':'未写入本地，请导出备份'
 $('level').classList.toggle('on',points(p)>0)
 $('level').classList.toggle('unsaved',!saved)
}
function award(e,source){
 const id=source.attacker?'summoner':source.job||job,p=records[id]
 const boss=e.kind==='boss',xp=boss?45+6*chapter:10+2*chapter
 let msg=jobs[id].name+(p.level===cap?' · 满级':' +'+xp+' XP')
 report.kills++
 if(p.level<cap){report.xp+=xp;p.xp+=xp}
 while(p.level<cap&&p.xp>=xpCost(p.level)){
  p.xp-=xpCost(p.level);p.level++
  if(p.level===cap)p.xp=0
  msg+=' ↑ Lv.'+p.level
  sparkle('holy/blessing',hero.x,hero.y)
 }
 if(boss||Math.random()<.34){
  const item=makeDrop(boss)
  p.bag.push(item)
  lastLoot=qualities[item.tier]+' · '+careers[id][item.slot]
  report.items.push(jobs[id].name+' · '+lastLoot)
  msg+='　'+lastLoot
  sparkle('pickups/loot-beam',e.x,e.y)
 }
 notifyCombat(msg);persist();refreshHero()
}
function spend(id,i){
 const p=records[id]
 if(points(p)<1||p.tree[i]>=(i<3?3:2)||(i>=3&&p.tree[i-3]<2))return
 p.tree[i]++;persist();refreshHero()
}
function wear(id,n){
 const p=records[id],item=p.bag[n]
 if(!item)return
 p.gear[item.slot]=p.gear[item.slot]===n?null:n
 persist();refreshHero()
}
function exportSave(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}))
 a.download='Moonshadow-'+Date.now()+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
async function importSave(file){
 if(!file)return
 if(writeLocked&&saveMessage.includes('新版')){$('saveStatus').textContent='检测到新版存档，请在更新版本中载入';return}
 let d
 try{d=JSON.parse(await file.text())}catch{}
 if(!validSave(d)){$('saveStatus').textContent='无法读取此存档，现有进度未变';return}
 panel('载入存档','<p>第 '+d.journey+' 周目 · '+valleys[d.chapter]+' · '+jobs[d.job].name+' Lv.'+d.records[d.job].level+'<br>确认后将替换当前进度，从该关起点继续。</p>',[['取消',()=>workshop()],['确认载入',()=>{
  applySave(d);writeLocked=false;saveMessage='';persist();lastLoot=''
  hero=null;over=null;selectJob(job);enter();paint();home()
 }]])
}
