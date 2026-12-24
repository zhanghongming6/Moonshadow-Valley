const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:960}})
 page.on('pageerror',err=>{console.error(err.message.slice(0,250));process.exitCode=1})
 await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForSelector('#book[open]')
 await page.click('#book button:nth-of-type(2)')
 await page.locator('#book figure').last().click()
 await page.waitForSelector('#matrix')
 await page.screenshot({path:path.resolve(__dirname,'../docs/matrix.jpg')})
 const data=await page.evaluate(()=>{
  const out=document.createElement('canvas')
  out.width=1080;out.height=864
  const ctx=out.getContext('2d')
  const maps=new Set()
  for(chapter=0;chapter<12;chapter++){
   enter();route()
   for(const enemy of [...enemies,...wave(true)])if(field[index(enemy.x,enemy.y)]<0)throw Error('unreachable '+chapter+' '+enemy.mob)
   maps.add(blocked.join(''))
   paint()
   const x=chapter%3*360,y=Math.floor(chapter/3)*216
   ctx.drawImage(v,x,y,360,216)
   ctx.fillStyle='#191a31';ctx.fillRect(x,y,109,27)
   ctx.fillStyle='#ffdf9d';ctx.font='bold 15px system-ui';ctx.fillText((chapter+1)+' · '+valleys[chapter],x+9,y+19)
  }
  if(maps.size!==12||new Set(enemySkills.map(r=>r.fx)).size!==60)throw Error('duplicate')
  chapter=0;enter()
  for(let i=0;i<60;i++){
   start();auto(false)
   const r=enemySkills[i]
   if(!effects[r.fx])throw Error(r.fx)
   const e=actor(76,152,120,36,39,i>=48?'boss':ranged.has(i)?'eye':'beast')
   e.mob=i;enemies=[e]
   enemyTurn(e,.02);warnings()
   if(!e.pending)throw Error('missing windup '+i)
   damage(e,1,{dx:0,dy:0})
   if(e.pending)throw Error('not interrupted '+i)
   t=4;enemyTurn(e,.02);t+=r.windup+.01;enemyTurn(e,.02)
   for(let j=0;j<20;j++){t+=.02;flight(.02);weaponTick(.02)}
   paint()
   if(hero.hp===hero.max)throw Error('miss '+i+' '+r.name)
   if(hero.max-hero.hp!==r.damage)throw Error('duplicate hit '+i)
  }
  return out.toDataURL()
 })
 fs.writeFileSync(path.resolve(__dirname,'../docs/maps.png'),Buffer.from(data.split(',')[1],'base64'))
 console.log('12 maps, 60 interrupts, 60 hits, 60 effects passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
