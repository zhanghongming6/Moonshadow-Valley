const portrait=id=>'<div class="portrait" style="background-position:'+jobIds.indexOf(id)*20+'% 50%"></div>'
const relic=n=>'<div class="relic" style="background-position:'+n*100/15+'% 50%"></div>'
function home(){
 panel('月影谷','<div class="subtitle">十 二 月 印</div><p>第 '+journey+' 周目　◆　'+valleys[chapter]+'<br>'+jobs[job].name+'　Lv.'+records[job].level+'　'+saveMessage+'</p>',
 [[t?'返回战斗':chapter?'继续远征':'踏入山谷',()=>book.close()],['生灵图鉴',()=>gallery(0,home)],['职业选择',()=>choose(job)],['世界地图',()=>world(chapter)],['角色属性',()=>workshop(job,'stats',home)],['装备与天赋',()=>workshop(job,'bag',home)]])
 book.dataset.screen='home'
}
function choose(id){
 const p=records[id],j=jobs[id]
 const cards=jobIds.map(k=>'<button data-pick="'+k+'" class="'+(k===id?'on':'')+'">'+portrait(k)+jobs[k].name+'</button>').join('')
 panel('选择旅者','<div class="picks">'+cards+'</div><div class="profile"><div>'+portrait(id)+'<canvas id="model" width="96" height="96"></canvas></div><div><h3>'+j.name+'　Lv.'+p.level+'</h3>'+careers[id][0]+'　·　基础移速 '+j.speed+
 j.skills.map(([title,,color,,,desc],i)=>'<p><strong style="color:'+color+'">'+(i+1)+'　'+title+'</strong>　'+desc+'</p>').join('')+'</div></div><div class="poses">'+['待机','移动','攻击','受击','死亡'].map((name,i)=>'<button data-pose="'+i+'" class="'+(i?'':'on')+'">'+name+'</button>').join('')+'</div>',
 [['确认职业',()=>{selectJob(id);if(!t)hero.hp=hero.max;paint();home()}],['返回',home]])
 book.dataset.screen='choose'
 for(const el of book.querySelectorAll('[data-pick]'))el.onclick=()=>choose(el.dataset.pick)
 const canvas=$('model')
 let clip=sheet.clips[id].idle,startTime=performance.now()
 for(const el of book.querySelectorAll('[data-pose]'))el.onclick=()=>{
  book.querySelector('.poses .on').classList.remove('on')
  el.classList.add('on')
  clip=sheet.clips[id][['idle','move','attack','hurt','death'][el.dataset.pose]]
  startTime=performance.now()
  drawPreview(startTime)
 }
 function drawPreview(ms){
  const cycle=(ms-startTime)/Math.max(850,clip.seconds*1000)
  const frame=Math.floor((cycle%1)*clip.count)
  const direction=(Math.floor(cycle)+1)%8
  if(!canvas.isConnected)return
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,96,96)
  ctx.drawImage(atlas,96*(clip.column+frame),96*(clip.row+direction),96,96,0,0,96,96)
 }
 function preview(ms){
  if(!canvas.isConnected)return
  drawPreview(Math.max(startTime,ms))
  requestAnimationFrame(preview)
 }
 preview(startTime)
}
const routePoints=[[12,78],[26,66],[39,82],[53,68],[68,82],[87,71],[79,49],[61,42],[42,51],[19,32],[41,17],[67,21]]
function world(n){
 const nodes=routePoints.map(([x,y],i)=>'<button data-place="'+i+'" aria-label="'+valleys[i]+'" class="'+(i===n?'on ':'')+(i===chapter?'here':i<chapter?'won':'')+'" style="left:'+x+'%;top:'+y+'%">'+(i+1)+'</button>').join('')
 const path='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+routePoints.join(' ')+'" fill="none" stroke="#ffe3a3" stroke-width=".7" stroke-dasharray="1.1 1"/></svg>'
 const actions=[['返回',home]]
 if(n===chapter)actions.unshift([t?'返回战斗':'进入关卡',()=>book.close()])
 panel('十二月印','<div class="atlas"><div class="route">'+path+nodes+'</div><div><h3>'+valleys[n]+'</h3>'+(n<chapter?'已收回月印':n===chapter?'当前关卡':'尚未解锁')+'<section>'+card(48+n)+'</section><p>'+groups[n].map(i=>roster[i]).join(' · ')+'</p></div></div>',actions)
 book.dataset.screen='world'
 for(const el of book.querySelectorAll('[data-place]'))el.onclick=()=>world(+el.dataset.place)
}
function profile(id,a){
 const p=records[id],values=[['生命上限',150+growth.life*25+a.life],['伤害加成',growth.power*12+a.power+'%'],['减伤',a.guard+'%'],['暴击率',10+a.crit+'%'],['冷却缩减',a.haste+'%'],['移速加成',a.speed+'%']]
 return '<div class="profile"><div>'+portrait(id)+'</div><div><h3>'+jobs[id].name+'　Lv.'+p.level+'</h3><progress max="'+xpCost(p.level)+'" value="'+(p.level===cap?xpCost(p.level):p.xp)+'"></progress>'+values.map(([k,v])=>'<div class="loot">'+k+'<strong>'+v+'</strong></div>').join('')+'</div></div>'
}
let report
function results(title,detail,actions){
 panel(title,'<div class="profile"><div>'+portrait(job)+'</div><div><h3>'+valleys[chapter]+'　·　'+Math.floor(t)+' 秒</h3>击败 '+report.kills+'　◆　经验 +'+report.xp+'　◆　掉落 '+report.items.length+'<p>'+report.items.join(' ／ ')+'</p></div></div><p>'+detail+'</p>',actions)
 book.dataset.screen='result'
}
$('menu').onclick=()=>{if(!over)home()}
