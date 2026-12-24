const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:980}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForSelector('#book[open]',{timeout:12000})
  const result=await page.evaluate(()=>{
   const ms=[]
   for(chapter=0;chapter<12;chapter++){
    enter()
    const grid=blocked.join()
    const sample=time=>{t=time;ground();return v.toDataURL()}
    calm.checked=false;weather.checked=true
    const a=sample(.2)
    if(a===sample(1.3))throw Error('static '+chapter)
    weather.checked=false
    if(a===sample(.2))throw Error('weather '+chapter)
    calm.checked=true
    if(sample(.2)!==sample(1.3))throw Error('calm '+chapter)
    calm.checked=false;weather.checked=true
    for(let i=0;i<15;i++){
     t=i*.03
     const begin=performance.now()
     paint()
     ms.push(performance.now()-begin)
    }
    if(grid!==blocked.join())throw Error('collision changed')
   }
   const board=document.createElement('canvas')
   board.width=864;board.height=300
   const g=board.getContext('2d');g.imageSmoothingEnabled=false
   g.fillStyle='#14162b';g.fillRect(0,0,864,300)
   for(const [j,id] of ['warrior','mage','archer','assassin','summoner','paladin'].entries()){
    const clip=sheet.clips[id].idle
    g.fillStyle='#262b47';g.fillRect(5+144*j,8,134,284)
    for(const [i,d] of [1,5].entries())g.drawImage(atlas,clip.column*96+16,(clip.row+d)*96+12,64,64,8+j*144,14+i*136,128,128)
   }
   ms.sort((a,b)=>a-b)
   return {median:ms[90],p95:ms[171],art:board.toDataURL()}
  })
  if(errors.length)throw Error(errors.join())
  fs.writeFileSync(path.resolve(__dirname,'../docs/heroes.png'),Buffer.from(result.art.split(',')[1],'base64'))
  console.log('12 scenes OK. paint ms median',result.median,'p95',result.p95)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
