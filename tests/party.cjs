// Capture the six actual actor draws without advancing the campaign.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage()
  await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForSelector('#book[open]')
  const png=await page.evaluate(()=>{
   const out=document.createElement('canvas')
   out.width=W;out.height=112*96
   const ctx=out.getContext('2d')
   const seen=new Set()
   for(let frame=0;frame<96;frame++){
    t=2+frame/24
    ground()
    jobIds.forEach((kind,i)=>{
     const dir=frame<20?1:frame<68?Math.floor((frame-20)/6)%8:1
     Object.assign(hero,{kind,x:41+79*i,y:145,dir,travel:frame*4,walk:frame>=20&&frame<68,attack:frame>=68?2+68/24:-10})
     const [col,row]=currentFrame(hero)
     if(row*96>=atlas.height||col*96>=atlas.width)throw Error(kind)
     seen.add(kind+':'+dir)
     drawActor(hero)
    })
    ctx.drawImage(v,0,60,W,112,0,frame*112,W,112)
   }
   if(seen.size!==48)throw Error('Missing direction')
   return out.toDataURL()
  })
  fs.writeFileSync(process.argv[2],Buffer.from(png.split(',')[1],'base64'))
  console.log('48 facing checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
