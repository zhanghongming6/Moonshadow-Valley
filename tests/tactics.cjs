const {chromium}=require('playwright')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const page=await b.newPage({viewport:{width:1360,height:1040}})
  page.on('pageerror',err=>{console.error(err.message.slice(0,250));process.exitCode=1})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await page.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForSelector('#book[open]')
  await page.click('#book .primary');await page.check('#inspectAI')
  console.log(await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const spawn=(mob,x,y)=>{
    const e=actor(x,y,400,34,42,mob>=48?'boss':ranged.has(mob)?'eye':'beast')
    e.mob=mob;initMind(e);return e
   }
   const tick=n=>{for(let j=0;j<n;j++)update(.02)}
   check(new Set(tactics.map(p=>JSON.stringify(p))).size===60,'profiles')
   auto(false);start()
   const e=spawn(0,74,152)
   enemies=[e];conjure({i:0,dx:1,dy:0,skill:jobs.summoner.skills[0]})
   const pet=allies[0];pet.x=60;pet.y=152
   perceive(e);check(e.mind.focus===hero,'base preference')
   alliedHit(pet,e);perceive(e);check(e.mind.focus===hero,'switch hysteresis')
   t+=1.22;alliedHit(pet,e);perceive(e);check(e.mind.focus===pet,'pet aggro '+e.mind.threat.get(pet))
   const v=e.mind.threat.get(pet)
   t+=1;perceive(e);check(e.mind.threat.get(pet)<v,'decay')
   enemyTurn(e,.02);check(e.pending?.victim===pet,'locked')
   addThreat(e,hero,160);check(e.pending.victim===pet,'retargeted during cast')
   t+=.6;enemyTurn(e,.02);check(pet.hp<pet.max,'ally damage')
   t++;strike(1,0,100,pet);perceive(e)
   check(!allies.length&&e.mind.focus===hero&&!e.mind.threat.has(pet),'dead target')
   start()
   const leader=spawn(0,76,152),wing=spawn(3,42,152),sniper=spawn(1,120,152),lurker=spawn(2,380,212)
   enemies=[leader,wing,sniper,lurker]
   enemyTurn(lurker,.02);check(lurker.mind.action==='潜伏'&&free(lurker.mind.cover.x,lurker.mind.cover.y),'hide')
   enemyTurn(wing,.02);check(wing.mind.action==='侧翼'&&wing.y!==152,'flank')
   enemyTurn(leader,.02)
   check(sniper.mind.signal&&wing.mind.signal&&sniper.mind.signal.after!==wing.mind.signal.after,'coordination')
   enemyTurn(sniper,.02);check(!sniper.pending&&sniper.x>120,'retreat')
   t=1.6;enemyTurn(sniper,.02);check(sniper.mind.action==='合击','assist')
   damage(lurker,3,{dx:0,dy:0});check(!lurker.mind.holdUntil,'ambush interrupted')
   start()
   const boss=spawn(52,72,152);boss.phase=2
   check(chooseSkill(boss,hero,26).shape==='pulse','close boss choice')
   check(chooseSkill(boss,hero,122).shape==='cross','far boss choice')
   for(chapter=0;chapter<12;chapter++){
    enter();route()
    const positions=enemies.map(e=>[e.x,e.y])
    hero.hp=hero.max=5000
    tick(350)
    enemies.forEach((e,j)=>{
     check(free(e.x,e.y),'blocked '+e.mob)
     check(e.attack>=0||Math.hypot(e.x-positions[j][0],e.y-positions[j][1])>8,'stuck '+e.mob)
    })
   }
   chapter=0;enter();conjure({i:0,dx:1,dy:0,skill:jobs.summoner.skills[0]})
   tick(170);paint()
   return '60 profiles, aggro, lock, death, flank, cover, kite, assist, boss, 12 navigation checks OK'
  }))
  await page.screenshot({path:path.resolve(__dirname,'../docs/tactics.jpg')})
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1})

