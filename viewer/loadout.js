import * as T from 'three'
import {wardrobe} from './people/clothing.js'
import {previewAudio} from './weather.js'

const variants={
  delta:{color:0x333940,length:1,pitch:1},
  reed:{color:0x70634c,length:.78,pitch:1.22},
  levee:{color:0x999b96,length:1.12,pitch:.84}
}
const get=id=>document.getElementById(id)
const fields=['sidearm','armor','utility','lamp']
const reduce=matchMedia('(prefers-reduced-motion: reduce)')

export function setupLoadouts(roster,onChange){
  const kits=roster.map(model=>wardrobe(model.scene,model.scene.getObjectByName('Deputy')?'SHERIFF':'POLICE'))
  const saved=new Map()
  let actor,kit,variant
  function apply(){
    const values=Object.fromEntries(fields.map(id=>[id,get(id).value]))
    variant=variants[values.sidearm]
    kit.finish.color.setHex(variant.color)
    kit.vest.visible=values.armor==='vest'
    kit.pouch.visible=values.utility==='pouch'
    get('kitName').textContent=get('sidearm').selectedOptions[0].text
    saved.set(actor,values)
    try{
      localStorage.setItem(actor,JSON.stringify(values))
      get('kitStatus').textContent='Saved on this device'
    }catch{get('kitStatus').textContent='Saved for this session'}
  }
  function panel(open){
    get('kit').hidden=!open
    get('kitToggle').setAttribute('aria-expanded',String(open))
    if(!open)get('kitToggle').focus()
  }
  get('kitToggle').onclick=()=>panel(get('kit').hidden)
  get('kitClose').onclick=()=>panel(false)
  for(const id of fields)get(id).onchange=()=>{apply();onChange(id)}
  try{get('effects').value=localStorage.getItem('delta.previewVolume')??'32'}catch{}
  get('effects').oninput=()=>{
    get('effectsLevel').value=get('effects').value+'%'
    try{localStorage.setItem('delta.previewVolume',get('effects').value)}catch{}
  }
  get('effects').oninput()
  return {
    select(index){
      actor='delta.kit.'+get('viewer').dataset.actor
      kit=kits[index]
      let values=saved.get(actor)
      try{values??=JSON.parse(localStorage.getItem(actor))}catch{}
      for(const id of fields){
        const field=get(id)
        field.value=values?.[id]??''
        if(field.selectedIndex<0)field.selectedIndex=0
      }
      apply()
      panel(false)
    },
    pose(t,name){
      kit.animate(t,name,reduce.matches)
      // The mixer writes a uniform reveal scale. Derive length from X so
      // paused redraws never accumulate a scale change.
      kit.prop.scale.y=kit.prop.scale.x*variant.length
      kit.flash.scale.setScalar(reduce.matches?.00001:kit.flash.scale.x)
    },
    sound(night){
      const ctx=previewAudio()
      const level=Number(get('effects').value)/100
      if(!ctx||!level||document.hidden)return
      const pitch=variant.pitch*(.95+Math.random()*.1)
      const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.42),ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      const now=ctx.currentTime
      for(const [delay,hz,decay,gain] of [[0,4400,.085,.56],[0,480,.31,.94],[night?.14:.09,1100,.38,.18]]){
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain()
        source.buffer=noise
        filter.frequency.value=hz*pitch
        env.gain.setValueAtTime(level*gain,now+delay)
        env.gain.exponentialRampToValueAtTime(.0001,now+delay+decay)
        source.connect(filter).connect(env).connect(ctx.destination)
        source.start(now+delay)
      }
    }
  }
}
