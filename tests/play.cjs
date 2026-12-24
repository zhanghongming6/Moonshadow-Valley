const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:960}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e.message.slice(0,160))})
 await p.addInitScript(()=>window.requestAnimationFrame=()=>{})
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href)
 await p.waitForSelector('#book[open]',{timeout:5000})
 await p.screenshot({path:'docs/start.jpg'})
 await p.click('#book button:nth-of-type(2)')
 for(let i=0;i<5;i++){
  assert.equal(await p.locator('#book figure').count(),12)
  await p.click('#book button:last-child')
 }
 await p.click('#book .primary');await p.click('#book .primary')
 for(const key of 'jkluoi')await p.keyboard.press(key)
 await p.evaluate(()=>{for(let i=0;i<203;i++)update(.02);paint()})
 await p.screenshot({path:'docs/battle.jpg'})
 const results=await p.evaluate(()=>{
  const ids=new Set(),times=[]
  if(!monsters.naturalWidth)throw Error('missing monster sheet')
  damage(hero,999,{dx:0,dy:0})
  for(let i=0;i<50&&!book.open;i++)update(.02)
  if(!book.open||over.win)throw Error('defeat')
  book.querySelector('button').click()
  for(let n=0;n<12;n++){
   if(chapter!==n)throw Error('chapter '+n)
   route()
   if(enemies.some(e=>field[index(e.x,e.y)]<0))throw Error('unreachable '+n)
   for(let i=0;i<6000&&!book.open;i++){
    enemies.forEach(e=>ids.add(e.mob))
    update(.02)
    if(!(i%180))paint()
   }
   times.push([n,Math.round(t),hero.hp])
   if(!book.open||!over.win)return {times,ids:ids.size,blocked:enemies.map(e=>[e.mob,e.hp,e.x,e.y])}
   if(n<11)book.querySelectorAll('button')[n%3===2?1:0].click()
  }
  return {times,ids:ids.size,end:book.textContent.includes('天亮了')}
 })
 console.log(results)
 assert.equal(results.ids,60);assert.ok(results.end)
 assert.equal(await p.evaluate(()=>records.summoner.level),13)
 await p.reload();await p.waitForSelector('#book[open]')
 assert.equal(await p.evaluate(()=>chapter),11)
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
