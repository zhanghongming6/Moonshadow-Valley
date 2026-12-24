const {chromium}=require('playwright')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({viewport:{width:1320,height:1024}})
  page.on('pageerror',e=>{console.error(e.message.slice(0,250));process.exitCode=1})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForSelector('#book[open]')
  await page.click('#book .primary')
  await page.click('#guide')
  if(await page.locator('.manual tbody tr').count()!==6)throw Error('guide')
  await page.click('#book .primary')
  await page.keyboard.down('d')
  await page.keyboard.press('Shift')
  await page.keyboard.up('d')
  console.log(await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const tick=n=>{for(let i=0;i<n;i++)update(.02)}
   const src={dx:0,dy:0}
   const x=hero.x
   check(rolling()&&!automatic,'Shift input')
   tick(6);damage(hero,10,src)
   check(hero.hp===hero.max&&hero.x>x,'dodge')
   tick(6);damage(hero,10,src)
   check(hero.hp===hero.max-10,'recovery')
   tick(5);dodge();check(!rolling(),'cooldown')
   start();hero.x=195;hero.y=149;dodge();tick(16)
   check(hero.x<218&&free(hero.x,hero.y),'river collision')
   for(const [id,art] of Object.entries(arts)){
    start();selectJob(id);hero.hp=80
    const e=actor(120,152,5000,32,0,'beast')
    e.cool=999;e.mob=0;enemies=[e]
    check(effects[art.fx],id+' fx')
    for(let j=0;j<3;j++){
     e.x=hero.x+20;e.y=hero.y
     cast(+art.keys[j]-1,e.x,e.y)
     tick(22);paint()
     check(chain.progress===(j+1)%3,id+' link '+j)
     if(j!==2)while(t<ready)update(.02)
    }
    check($('event').textContent.includes(art.name),id+' finisher')
    check(e.hp<e.max,id+' hit')
    if(id==='summoner')check(allies.length===2&&empowered-t>5,'summon buff')
    if(id==='warrior')check(e.slow>t+1,'warrior slow')
    if(id==='assassin')check(labels.some(l=>l.tag?.includes('暴击')),'guaranteed crit')
    if(id==='paladin')check(hero.hp===124,'paladin healing')
    if(id==='mage'){
     check(t>=ready,'mage recovery on release')
     tick(33)
    }
   }
   start();selectJob('mage')
   linkSkill({job,i:0});t+=3;linkSkill({job,i:1})
   check(!chain.progress,'expired')
   for(const [pair,[name,,mult]] of Object.entries(reactions)){
    for(const seq of [pair,[...pair].reverse()]){
     start()
     const e=enemies[0];e.hp=e.max=999
     for(const element of seq){
      critSeed=1;damage(e,100,{...src,element})
     }
     check(e.hp===899-Math.round(100*mult)&&labels.at(-1).tag===name&&!e.markUntil,name)
    }
   }
   start();selectJob('mage')
   cast(0,120,152);dodge();tick(16)
   check(!chain.progress&&!shots.length,'cancel windup')
   start();streak.hits=99;check(critChance()===.35,'crit cap')
   for(chapter=0;chapter<12;chapter++){
    enter();enemies=wave(true)
    const e=enemies[0]
    for(const phase of [2,3]){
     damage(e,9999,src)
     check(e.phase===phase&&e.protected&&e.pending,'phase '+chapter)
     const hp=e.hp;damage(e,9999,src);check(e.hp===hp,'shield')
     paint();tick(56)
     check(!e.protected&&!e.pending,'phase release '+chapter)
    }
    damage(e,9999,src);check(e.hp===0,'boss death')
   }
   chapter=11;enter();enemies=wave(true)
   damage(enemies[0],9999,src);tick(56)
   damage(enemies[0],9999,src);tick(18);paint()
   return 'roll, 6 finishers, 6 reaction orders and 36 boss phases OK'
  }))
  await page.screenshot({path:path.resolve(__dirname,'../docs/boss.jpg')})
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,480));process.exitCode=1})
