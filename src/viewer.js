function inspectMonster(id,back){
 const skill=enemySkills[id]
 const kind=id===7?'beast':id===16?'eye':id===52?'boss':null
 const clips=kind?sheet.clips[kind]:rigClips
 const source=kind?atlas:rigs[Math.floor(id/10)]
 const unit=kind?sheet.size:64
 const labels=['待机','移动','攻击','受击','死亡']
 const actions=['idle','move','attack','hurt','death']
 panel(roster[id],'<p>'+skill.name+'　·　伤害 '+skill.damage+'　·　前摇 '+skill.windup+' 秒<br>'+tactics[id].role+' · '+tacticNotes[tactics[id].role]+'</p><canvas id="matrix" width="704" height="456" style="width:100%;height:auto;image-rendering:pixelated"></canvas>',[['返回图鉴',back],['上一种',()=>inspectMonster((id+59)%60,back)],['下一种',()=>inspectMonster((id+1)%60,back)]])
 const canvas=$('matrix'),ctx=canvas.getContext('2d')
 ctx.imageSmoothingEnabled=false
 function draw(ms){
  if(!canvas.isConnected||!book.open)return
  ctx.clearRect(0,0,704,456)
  ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillStyle='#fee0a7'
  actions.forEach((key,row)=>{
   const clip=clips[key],col=clip.column+Math.floor(ms/110)%clip.count
   ctx.fillText(labels[row],27,76+row*84)
   for(let d=0;d<8;d++){
    const y=kind?clip.row+d:id%10*8+d
    const x=58+d*80
    if(!row)ctx.fillText(['东','东南','南','西南','西','西北','北','东北'][d],x+40,20)
    ctx.drawImage(source,col*unit,y*unit,unit,unit,x,28+row*84,80,80)
   }
  })
  requestAnimationFrame(draw)
 }
 draw(performance.now())
}
