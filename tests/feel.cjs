const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:1280,height:980}})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await p.goto(require('node:url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href)
  await p.waitForSelector('#book[open]')
  await p.click('#book .primary')
  await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   calm.checked=false;saveFeedback();auto(false)
   const e=enemies[0],hit={dx:1,dy:0}
   e.pending={};damage(e,8,hit)
   check(labels.at(-1).interrupt&&stopLeft===.042,'interrupt')
   tickCombat(.03);check(t===0,'freeze')
   manual(0);check(queuedCast,'queue')
   impact({kind:'boss',hp:0,x:0,y:0,size:50},40,false)
   tickCombat(.03);impact(e,50,false)
   check(Math.abs(stopLeft-.075)<1e-6,'overlap')
   for(let i=0;i<20;i++)tickCombat(.02)
   check(!queuedCast&&ready>0&&t>0&&!trauma&&!stopLeft,'resume')
   impact(e,42,false);start()
   check(!stopLeft&&!trauma&&!v.style.transform,'reset')
   calm.checked=true;dim.checked=true;saveFeedback()
   damage(enemies[0],42,hit);paint()
   check(!stopLeft&&!trauma,'calm')
  })
  await p.reload();await p.waitForSelector('#book[open]')
  if(!await p.isChecked('#calm')||!await p.isChecked('#dim'))throw Error('preferences')
  console.log('feedback OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1})
