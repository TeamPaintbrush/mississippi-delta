import portrait from '../partners.png?inline'

const el=id=>document.getElementById(id)

export function innUI(actor,keys){
  const life=document.querySelector('#combatUI .life')
  life.insertAdjacentHTML('afterbegin','<div id="badgePhoto"></div>')
  el('badgePhoto').style.backgroundImage='url('+portrait+')'
  el('badgePhoto').style.backgroundPosition=actor==='deputy'?'23% 6%':'71% 9%'
  el('kits').hidden=true
  life.insertAdjacentHTML('beforeend','<div id="units"></div>')
  el('combatUI').insertAdjacentHTML('beforeend','<section id="actions"></section>')
  const tiles=['Reload','Backup','First aid','Dive','Cuff'].map(label=>{
    const tile=document.createElement('div')
    tile.innerHTML='<kbd></kbd><span>'+label+'</span><small></small>'
    el('actions').append(tile)
    return tile
  })
  const keyboard=['R','B','M','Space','E']
  let pad=null
  addEventListener('keydown',()=>pad=null)
  addEventListener('pointerdown',()=>pad=null)
  return s=>{
    const p=s.player
    const officers=[s.police.partner,...s.support]
    el('units').textContent=officers.filter(Boolean).slice(0,2).map((a,i)=>
      'Unit '+(i+1)+'  '+(a.hp?a.hp+' HP':a.dead?'Lost':Math.ceil(a.left??30)+'s')).join('   ·   ')
    const device=[...(navigator.getGamepads?.()||[])].find(d=>d?.mapping==='standard'&&(d.buttons.some(b=>b.pressed)||d.axes.some(a=>Math.abs(a)>.45)))
    if(device)pad=/sony|playstation|054c|dualshock|dualsense/i.test(device.id)?['□','R1','←','L2 + ○','×']:['X','RB','←','LT + B','A']
    const timer=n=>n>0?Math.ceil(n)+'s':'Ready'
    const states=[p.reload?timer(p.reload):'Ready',timer(s.backupWait),s.medical.kits+(s.medical.kits===1?' kit':' kits'),timer(p.diveRest),/cuff/i.test(s.police.prompt)?'Hold':'—']
    tiles.forEach((tile,i)=>{
      tile.firstChild.textContent=(pad||keyboard)[i]
      tile.lastChild.textContent=states[i]
      tile.classList.toggle('dim',states[i]==='—'||states[i]==='0 kits'||/^\d+s$/.test(states[i]))
      tile.classList.toggle('held',keys.keys.has(i===3?'Space':'Key'+keyboard[i])||i===3&&p.dive>0)
    })
  }
}
