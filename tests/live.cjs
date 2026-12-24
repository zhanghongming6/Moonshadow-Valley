const {chromium}=require('playwright')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:960}})
  p.on('pageerror',e=>{console.error(e.message.slice(0,200));process.exitCode=1})
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await p.waitForSelector('#book[open]')
  await p.click('#book .primary')
  const results=await p.evaluate(async()=>{
   const times=[]
   let before=await new Promise(requestAnimationFrame)
   for(let i=0;i<180;i++){
    const now=await new Promise(requestAnimationFrame)
    times.push(now-before);before=now
   }
   if(!t||!weather.checked)throw Error('battle not running')
   times.sort((a,b)=>a-b)
   return {median:times[90],p95:times[171],slow:times.filter(x=>x>50).length,gameTime:t}
  })
  console.log('180 live frames ms',results)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1})
