const book=$('book'), monsters=new Image()
monsters.src='data:image/png;base64,@MOBS@'
const roster='芽露胶 水铃胶 伞菇童 棘球 紫壳虫 灯火虫 暮蝠 绯翼兽 夜鸮 斑蛛 巨角甲 翠镰 苔蛙 石背龟 泥鳄 浪鳗 翠晶魔眼 珊瑚蟹 灰狼 棕鬃豚 枯根妖 藤箱 骨弓手 朱尾狐 断刃骸 骸弩手 蓝衣魂 紫焰颅 缚网灵 禁书 熔胶 火角魔 煤岩兵 炎蜥 钩尾蝎 焰蝠 霜胶 冰蛛 雪狼 晶钳 寒雾灵 霜甲卫 金甲虫 缠布尸 沙蛇 砂岩卫 秘钥偶 吞金箱 青冠古树 月面鸮王 沧海长蛇 苔纹蛛后 熔岩巨像 赤日不死鸟 双首狱犬 红晶魔眼 冰脊龙 收魂者 月誓骑士 永夜月蛾'.split(' ')
const valleys='萌芽渡 鸮鸣林 沉潮湾 盘丝桥 熔岩口 烬羽滩 双牙关 血晶窟 冰镜湖 遗忘岸 旧王庭 蚀月台'.split(' ')
const groups=[[0,1,2,3],[4,5,6,7],[12,13,14,15],[8,9,10,11],[30,31,32,33],[34,35,18,19],[20,21,22,23],[16,17,28,29],[36,37,38,39],[24,25,26,27],[40,41,42,43],[44,45,46,47]]
const ranged=new Set(enemySkills.flatMap((r,i)=>r.reach>=90?[i]:[]))
const rigClips=@RIGS@
const rigs=['@RIG0@','@RIG1@','@RIG2@','@RIG3@','@RIG4@','@RIG5@'].map(data=>{
 const img=new Image();img.src='data:image/png;base64,'+data;return img
})
const saveKey='moonshadow-v1'
let chapter=0,growth={life:0,power:0},saved=true
try{
 const data=JSON.parse(localStorage.getItem(saveKey))
 if(data&&Number.isInteger(data.chapter)&&groups[data.chapter]&&[data.life,data.power].every(n=>Number.isInteger(n)&&n>=0)&&data.life+data.power===data.chapter){
  chapter=data.chapter;growth={life:data.life,power:data.power}
 }
}catch{saved=false}
function persist(){
 try{localStorage.setItem(saveKey,JSON.stringify({chapter,...growth}))}
 catch{saved=false}
}
function place(e){
 if(free(e.x,e.y))return
 for(let r=4;r<160;r+=4)for(let dx=-r;dx<=r;dx+=4)for(let dy=-r;dy<=r;dy+=4){
  if(free(e.x+dx,e.y+dy)){e.x+=dx;e.y+=dy;return}
 }
}
function wave(boss){
 const ids=boss?[48+chapter]:groups[chapter]
 $('chapter').textContent='第 '+(chapter+1)+' / 12 关　'+valleys[chapter]+'　 ◆　'+(boss?'守印者　':'')+ids.map(i=>roster[i]).join(' · ')+'　｜　月印 '+chapter+(saved?'':'　未存档')
 return ids.map((mob,j)=>{
  const [x,y]=boss?[392,148]:[[325,84],[412,112],[393,219],[310,204]][j]
  const eye=ranged.has(mob)
  const e=boss?actor(x,y,155+chapter*20,56,29,'boss'):actor(x,y,(eye?42:53)+chapter*5,eye?36:32,eye?39:46,eye?'eye':'beast')
  if(boss)e.phase=1
  e.mob=mob;place(e);initMind(e);return e
 })
}
function drawMonster(e,x,y){
 const age=t-e.attack,wind=e.castWindup||enemySkills[e.mob].windup
 let action='idle',f=(t/(1.05+e.mob%6*.1)+e.mob*.17)%1
 if(!e.hp){action='death';f=(t-e.death)/.72}
 else if(t-e.hurt<.28){action='hurt';f=(t-e.hurt)/.28}
 else if(age<wind+.23){action='attack';f=age<wind?age/wind*.625:.625+(age-wind)/.23*.375}
 else if(e.walk){action='move';f=e.travel%26/26}
 const clip=rigClips[action],col=clip.column+Math.min(clip.count-1,Math.floor(f*clip.count))
 const size=e.kind==='boss'?96:64
 c.drawImage(rigs[Math.floor(e.mob/10)],col*64,(e.mob%10*8+e.dir)*64,64,64,x-size/2,y-Math.round(size*51/64),size,size)
}
function enter(){
 seed=47+chapter;landscape();start()
}
function panel(title,html,actions){
 keys.clear()
 book.innerHTML='<small>✦　MOONSHADOW VALLEY　✦</small><h2>'+title+'</h2>'+html
 actions.forEach(([label,fn],i)=>{
  const button=document.createElement('button')
  button.textContent=label;button.onclick=fn
  if(!i)button.className='primary'
  book.append(button)
 })
 if(!book.open)book.showModal()
 book.scrollTop=0
}
book.oncancel=e=>e.preventDefault()
function card(id){
 return '<figure class="'+(id>=48?'lord':'')+'"><i style="background-position:'+id%10*100/9+'% '+Math.floor(id/10)*20+'%"></i>'+roster[id]+'<small>'+(id>=48?'守印者':ranged.has(id)?'远程':'近战')+' · '+enemySkills[id].name+'</small></figure>'
}
function home(){
 panel('月影谷 · 十二月印','<p>月亮落入河底，整座山谷困在了同一个夜晚。<br>渡过双桥，唤醒十二位守印者，让黎明重新抵达。</p><section>'+[...groups[chapter],48+chapter].map(card).join('')+'</section><p>第 '+(chapter+1)+' 关　'+valleys[chapter]+'　 /　生命 '+hero.max+'　伤害 +'+growth.power*12+'%</p>',[[chapter?'继续远征':'踏入山谷',()=>book.close()],['图鉴 · 60',()=>gallery(0,home)]])
}
function gallery(page,back=()=>book.close()){
 const cards=roster.map((_,i)=>i).slice(page*12,page*12+12).map(card).join('')
 panel('谷中生灵　'+(page+1)+' / 5','<p>点击生灵查看八方向动作</p><section>'+cards+'</section>',[['返回',back],['上一页',()=>gallery((page+4)%5,back)],['下一页',()=>gallery((page+1)%5,back)]])
 book.querySelectorAll('figure').forEach((el,i)=>{
  el.tabIndex=0;el.setAttribute('role','button');el.style.cursor='pointer'
  el.onclick=()=>inspectMonster(page*12+i,()=>gallery(page,back))
  el.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();el.click()}}
 })
}
function settle(){
 if(over.win&&enemies[0].kind!=='boss'){
  resetFeedback();resetCombat();over=null;enemies=wave(true);bolts=[];shots=[];arrows=[]
  hero.hp=Math.min(hero.max,hero.hp+35);return
 }
 function replay(){book.close();enter()}
 if(!over.win)return panel('月光渐隐','<p>'+valleys[chapter]+' · 月印仍在。重试将从本关第一波开始。</p>',[['重试本关',replay]])
 if(chapter===11)return panel('天亮了','<section>'+card(59)+'</section><p>十二枚月印在水面拼成一轮满月。月蛾收拢翅膀，河水终于映出晨光。<br>十二关通关　·　六十种生灵已唤醒</p>',[['新旅程',()=>{chapter=0;growth={life:0,power:0};persist();replay();home()}]])
 function upgrade(key){growth[key]++;chapter++;persist();replay()}
 panel('收回第 '+(chapter+1)+' 枚月印','<section>'+card(48+chapter)+'</section><p>下一站　'+valleys[chapter+1]+'　·　选择一项祝福并满血出发</p>',[['月刃　伤害 +12%',()=>upgrade('power')],['星露　生命 +25',()=>upgrade('life')]])
}
