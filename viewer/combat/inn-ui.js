import * as T from 'three'
import {ink} from '../town/inn-art.js'
import portrait from '../partners.png?inline'

const el=id=>document.getElementById(id)
function silhouette(model,tint,flash){
  const edge={value:new T.Color(tint)},hit={value:new T.Color(flash)},pulse={value:0}
  model.pivot.traverse(o=>{
    if(!o.isSkinnedMesh)return
    o.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{edge,hit,pulse})
      shader.fragmentShader='uniform vec3 edge,hit;uniform float pulse;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=diffuseColor.rgb*.32+edge*(.06+1.25*rim*rim)+hit*pulse;
        #include <opaque_fragment>`)
    }
    o.material.customProgramCacheKey=()=> 'innRim'
  })
  return (actor,calm)=>{pulse.value=!calm&&actor?.hurt>.16?1.5:0}
}

export function innUI(models,partner,helpers,actor,keys){
  const accents=models.map((m,i)=>silhouette(m,i?ink.red:ink.amber,i?0xffecd6:ink.red))
  const support=[partner,...helpers].map(m=>silhouette(m,ink.blue,0xffead1))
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
  return (s,calm)=>{
    const p=s.player
    accents.forEach((fn,i)=>fn(i?s.foes[i-1]:p,calm))
    const officers=[s.police.partner,...s.support]
    support.forEach((fn,i)=>fn(officers[i],calm))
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
