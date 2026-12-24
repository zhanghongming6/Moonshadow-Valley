function itemName(id,item){
 return qualities[item.tier]+' · '+careers[id][item.slot]+' Lv.'+item.level
}
function itemDetail(item){
 return affixes(item).map(([key,v])=>stats[key]+' +'+v+units(key)).join('　')
}
function compareItem(p,item){
 const current=p.gear[item.slot]
 if(current===null||p.bag[current]===item)return ''
 const changes=Object.fromEntries(affixes(item))
 for(const [k,v] of affixes(p.bag[current]))changes[k]=(changes[k]||0)-v
 return Object.entries(changes).filter(([,n])=>n).map(([k,n])=>'<span style="color:'+(n>0?'#73e4b3':'#ff939d')+'">'+stats[k]+(n>0?' +':' ')+n+units(k)+'</span>').join('　')
}
function workshop(id=job,tab='bag',back=()=>book.close(),page=0){
 const p=records[id],a=attributes(id),list=p.bag.map((_,i)=>i).reverse()
 const show=(newTab=tab,n=page)=>workshop(id,newTab,back,n)
 const btn=(label,attr='',on=false)=>'<button '+attr+' class="'+(on?'on':'')+'">'+label+'</button>'
 const jobsBar=jobIds.map(k=>btn(jobs[k].name,'data-career="'+k+'"',k===id)).join('')
 const tabs=['角色属性','装备背包 '+p.bag.length,'技能树 · '+points(p)+' 点','存档'].map((title,i)=>{
  const key=['stats','bag','tree','save'][i]
  return btn(title,'data-tab="'+key+'"',tab===key)
 }).join('')
 let content=''
 if(tab==='stats')content=profile(id,a)
 else if(tab==='bag'){
  const gear=p.gear.map((n,i)=>{
   const item=p.bag[n]
   return '<div class="socket">'+relic([1,2,7][i])+'<strong>'+slots[i]+'</strong><br>'+(item?btn(careers[id][i]+' · 卸下','data-wear="'+n+'" style="color:'+rarityColors[item.tier]+'"'):'<div class="empty">'+careers[id][i]+' · 空</div>')+'</div>'
  }).join('')
  const rows=list.slice(page*5,page*5+5).map(n=>{
   const item=p.bag[n],equipped=p.gear[item.slot]===n
   return '<div class="loot">'+relic([1,2,7][item.slot])+'<div><strong style="color:'+rarityColors[item.tier]+'">'+itemName(id,item)+'</strong><div>'+itemDetail(item)+'</div><div>'+compareItem(p,item)+'</div></div>'+btn(equipped?'卸下':'穿戴','data-wear="'+n+'"',equipped)+'</div>'
  }).join('')
  const pages=Math.ceil(list.length/5)
  content='<div class="branches">'+gear+'</div><div class="legend">按获得时间倒序 · 彩色数值为与当前装备的差额</div>'+(rows||'<p>击败怪物可获得本职业装备。守印者必掉精良以上装备。</p>')+
   (pages>1?btn('上一页','id="prevLoot" '+(!page?'disabled':''))+(page+1)+' / '+pages+btn('下一页','id="nextLoot" '+(page+1>=pages?'disabled':'')):'')
 }else if(tab==='tree'){
  content='<p>每升一级获得 1 点。基础技能投入 2 点，解锁下方专精。</p><div class="branches">'+jobs[id].skills.map((s,i)=>{
   const [title,k,v]=careers[id][i+3]
   const node=(j,name,desc,max)=>btn(relic([1,2,7,8,9,3][j])+'<strong>'+name+'</strong><br>'+desc+'<br>'+p.tree[j]+' / '+max+'　'+'◆'.repeat(p.tree[j])+'◇'.repeat(max-p.tree[j]),'data-node="'+j+'" '+(!points(p)||p.tree[j]>=max||(j>=3&&p.tree[i]<2)?'disabled':''),p.tree[j]>0)
   return '<div class="branch">'+node(i,s[0],'每点伤害 +8%',3)+'<div>↓</div>'+node(i+3,title,stats[k]+' +'+v+units(k)+' / 点',2)+'</div>'
  }).join('')+'</div>'+btn('重置本职业技能点','id="respec"')
 }else{
  content='<p id="saveStatus">'+(saveMessage||'本地自动保存')+'　·　第 '+journey+' 周目　'+valleys[chapter]+'</p><p>保留六职业成长和关卡起点。浏览器或游戏文件路径改变前，请导出 JSON 备份。</p>'+btn('导出存档','id="saveOut"')+btn('导入存档','id="saveIn"')+'<input id="saveFile" hidden type="file" accept=".json,application/json">'
 }
 const xp=p.level===cap?'满级':p.xp+' / '+xpCost(p.level)+' XP'
 const summary='Lv.'+p.level+'　'+xp+'　·　生命 '+(150+growth.life*25+a.life)+'　伤害 +'+(growth.power*12+a.power)+'%　减伤 '+a.guard+'%　暴击 '+(10+a.crit)+'%　冷却缩减 '+a.haste+'%　移速 +'+a.speed+'%'
 panel(({stats:'角色属性',bag:'装备背包',tree:'技能树',save:'旅程存档'})[tab],'<div id="workshop">'+jobsBar+'<div class="summary">'+summary+'</div>'+tabs+content+'</div>',[['返回',back]])
 book.dataset.screen=tab
 for(const el of book.querySelectorAll('[data-career]'))el.onclick=()=>workshop(el.dataset.career,tab,back)
 for(const el of book.querySelectorAll('[data-tab]'))el.onclick=()=>show(el.dataset.tab,0)
 for(const el of book.querySelectorAll('[data-wear]'))el.onclick=()=>{wear(id,+el.dataset.wear);show()}
 for(const el of book.querySelectorAll('[data-node]'))el.onclick=()=>{spend(id,+el.dataset.node);show()}
 if($('prevLoot')){
  $('prevLoot').onclick=()=>show(tab,page-1)
  $('nextLoot').onclick=()=>show(tab,page+1)
 }
 if($('respec'))$('respec').onclick=()=>{p.tree.fill(0);persist();refreshHero();show()}
 if($('saveIn')){
  $('saveOut').onclick=exportSave
  $('saveIn').onclick=()=>$('saveFile').click()
  $('saveFile').onchange=e=>importSave(e.target.files[0])
 }
}
$('level').onclick=()=>{if(!over)workshop()}
