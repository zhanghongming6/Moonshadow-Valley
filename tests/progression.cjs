const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:1320,height:1000}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>{})
  const reload=async()=>{await p.reload();await p.waitForSelector('#book[open]',{timeout:15000})}
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await p.waitForSelector('#book[open]')
  await p.evaluate(()=>localStorage.setItem('moonshadow-v1',JSON.stringify({chapter:2,life:1,power:1})))
  await reload()
  console.log(await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   check(chapter===2&&growth.life===1&&growth.power===1,'migration')
   const initial=JSON.stringify(snapshot())
   for(const id of jobIds){
    const r=records[id]
    check(r.level===1&&r.xp===0,'job isolation')
    for(let i=0;i<12;i++){
     chapter=i
     for(let j=0;j<5;j++)award({kind:j===4?'boss':'beast',x:90,y:120},{job:id})
     check(r.level===i+2&&r.xp===0,'xp curve '+i)
     check(r.bag.at(-1).tier>0,'boss loot')
     const hp=150+(r.level-1)*3
     check(hp>=150&&hp<=186,'hp')
    }
    chapter=2
    const base=JSON.stringify(attributes(id))
    for(let i=0;i<r.bag.length;i++){
     const item=r.bag[i]
     check(new Set(affixes(item).map(a=>a[0])).size===item.tier+1,'duplicate affix')
     wear(id,i);check(JSON.stringify(attributes(id))!==base,'no modifier')
     wear(id,i);check(JSON.stringify(attributes(id))===base,'residual modifier')
    }
    spend(id,3);check(!r.tree[3],'prerequisite')
    for(let i=0;i<3;i++){spend(id,i);spend(id,i);spend(id,i+3);spend(id,i+3)}
    check(!points(r)&&validSave(snapshot()),'skill points')
    spend(id,0);check(r.tree[0]===2,'overspend')
    for(let n=0;n<16;n++)award({kind:'boss',x:90,y:120},{job:id})
    check(r.level===16&&r.xp===0&&points(r)===3,'level cap')
    visuals=[]
   }
   applySave(JSON.parse(initial));start()
   const player=records.summoner
   player.bag=[{slot:0,level:12,tier:2,mods:[['guard',5],['haste',3]]}]
   wear('summoner',0)
   const foe=enemies[0]
   foe.max=foe.hp=500
   critSeed=1
   damage(foe,100,{job:'summoner',i:0,dx:0,dy:0})
   check(foe.hp===380,'equip attack bonus')
   damage(hero,100,{dx:0,dy:0})
   check(hero.max-hero.hp===95,'gear guard')
   start();cast(0)
   check(Math.abs(ready-jobs.summoner.skills[0][4]*.97)<.0001,'gear cooldown')
   applySave(JSON.parse(initial));start()
   const e=enemies[0];e.hp=1
   damage(e,10,{job:'archer',i:1,dx:1,dy:0})
   check(records.archer.xp===14&&!records.summoner.xp,'delayed owner')
   award({kind:'beast',x:120,y:130},{attacker:{}})
   check(records.summoner.xp===14,'pet XP')
   const r=records.summoner
   r.level=8;r.xp=104;r.tree=[2,2,0,1,0,0]
   r.bag=[.2,.56,.88,.98,.999].map((n,j)=>{
    const it=makeDrop(false,()=>n);it.slot=[0,1,2,1,2][j]
    it.mods=modPool.filter(k=>k!==['power','life','crit'][it.slot]).slice(0,it.tier).map((k,i)=>[k,k==='life'?12:2+i])
    return it
   })
   r.gear=[0,1,2];refreshHero();persist()
   check(validSave(snapshot()),'fixture')
   return '6 jobs, 72 chapter rewards, affix reversibility, talents, owner checks passed'
  }))
  await p.click('#book button:last-child')
  await p.waitForSelector('#workshop')
  await p.screenshot({path:path.resolve(__dirname,'../docs/inventory.jpg')})
  await p.click('.loot [data-wear="4"]')
  await p.click('[data-tab="tree"]')
  await p.click('[data-node="4"]')
  await p.screenshot({path:path.resolve(__dirname,'../docs/tree.jpg')})
  await p.click('[data-tab="save"]')
  const pending=p.waitForEvent('download')
  await p.click('#saveOut')
  const file=await (await pending).path()
  await reload()
  assert.deepEqual(await p.evaluate(()=>[records.summoner.gear[2],records.summoner.tree[4]]),[4,1])
  await p.evaluate(()=>{persist();localStorage.setItem(storageKey,'bad')})
  await reload()
  assert.equal(await p.evaluate(()=>saveMessage),'已从备份恢复')
  await p.click('#book button:last-child')
  await p.click('[data-tab="tree"]');await p.click('#respec')
  assert.equal(await p.evaluate(()=>points(records.summoner)),7)
  await p.click('[data-tab="save"]')
  await p.setInputFiles('#saveFile',file)
  await p.getByText('确认载入',{exact:true}).click()
  assert.equal(await p.evaluate(()=>records.summoner.tree[4]),1)
  await p.evaluate(()=>{
   chapter=11;growth={life:4,power:7};enemies=wave(true);over={win:true};settle()
  })
  await p.click('#book .primary')
  assert.deepEqual(await p.evaluate(()=>[journey,chapter,growth.power,records.summoner.gear[2],records.summoner.level]),[2,0,0,4,8])
  await p.evaluate(()=>localStorage.setItem(storageKey,'{"version":9}'))
  await reload()
  assert.ok(await p.evaluate(()=>{persist();return writeLocked&&JSON.parse(localStorage.getItem(storageKey)).version===9}))
  assert.deepEqual(errors,[])
  console.log('equip UI, respec, reload, backup, export/import, new game plus, future version passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})

