// Screen feedback advances in real time, separate from combat time.
const shake=$('shake'), calm=$('calm'), dim=$('dim')
calm.checked=dim.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
try{
 const prefs=JSON.parse(localStorage.getItem('moonshadow-feel'))
 if(prefs){shake.value=prefs.shake;calm.checked=prefs.calm;dim.checked=prefs.dim}
}catch{}
let trauma=0,stopLeft=0,queuedCast=null
function resetFeedback(){
 trauma=stopLeft=0;queuedCast=null;v.style.transform=''
}
function saveFeedback(){
 $('strength').textContent=shake.value+'%'
 shake.disabled=calm.checked
 if(calm.checked||!+shake.value){trauma=0;v.style.transform=''}
 if(calm.checked)stopLeft=0
 try{localStorage.setItem('moonshadow-feel',JSON.stringify({shake:shake.value,calm:calm.checked,dim:dim.checked}))}catch{}
}
for(const input of [shake,calm,dim])input.oninput=saveFeedback
saveFeedback()
function impact(e,n,interrupt){
 const large=!e.hp&&(e.kind==='boss'||e===hero)
 const heavy=large||n>=40||interrupt||e===hero
 if(!calm.checked&&heavy){
  stopLeft=Math.max(stopLeft,large?.105:.042)
  trauma=Math.max(trauma,large?.94:.48)
 }
 labels.push({x:e.x,y:e.y-(e===hero?65:e.size+9),n,time:t,enemy:e!==hero,interrupt,heavy})
}
function tickCombat(dt){
 const held=Math.min(dt,stopLeft)
 stopLeft-=held
 trauma=Math.max(0,trauma-dt*3.6)
 const amplitude=trauma**2*shake.value*.065
 v.style.transform=amplitude?'translate('+Math.round(amplitude*Math.sin(trauma*39))+'px,'+Math.round(amplitude*Math.cos(trauma*54))+'px)':''
 if(dt<=held)return
 if(queuedCast){
  const cmd=queuedCast;queuedCast=null
  if(cmd.job===job)cast(...cmd.args)
 }
 update(dt-held)
}
function drawLabels(){
 for(const l of labels){
  const age=(t-l.time)/.75
  if(age>=1)continue
  const x=Math.max(18,Math.min(W-18,l.x))
  const y=Math.max(l.interrupt?27:14,l.y-(calm.checked?0:24*(1-(1-age)**3)))
  const pop=calm.checked?0:Math.round(Math.max(0,1-age*4)**2*5)
  c.save();c.globalAlpha=Math.min(1,(1-age)*4)
  if(l.tag)textAt(l.tag,x,Math.max(10,y-(l.interrupt?27:14)),'#ffb04a',10)
  if(l.interrupt)textAt('打断',x,y-15,'#8effe3',10)
  textAt((l.heal?'+':'-')+l.n,x,y,l.heal?'#89ffbf':l.enemy?'#ffe584':'#ff7586',(l.heavy?14:11)+pop)
  c.restore()
 }
}
