import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {previewAudio} from './weather.js'

const variants={
  delta:{color:0x333940,length:1,pitch:1},
  reed:{color:0x70634c,length:.78,pitch:1.22},
  levee:{color:0x999b96,length:1.12,pitch:.84}
}
const get=id=>document.getElementById(id)
const fields=['sidearm','armor','utility','lamp']
const reduce=matchMedia('(prefers-reduced-motion: reduce)')

// Seed the fabric grain so the same outfit looks consistent after reloading.
function wornCanvas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  let seed=173
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.fillStyle='#d9d6cb'
  ctx.fillRect(0,0,256,256)
  for(let i=0;i<16000;i++){
    ctx.fillStyle=random()>.5?'#ffffff55':'#47391f33'
    ctx.fillRect(random()*256,random()*256,1+random()*3,1)
  }
  for(let i=0;i<90;i++){
    ctx.fillStyle='#fff5dc88'
    ctx.fillRect(random()*256,random()*256,2+random()*15,1)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}
const fabric=wornCanvas()
function wardrobe(figure,patch){
  const vest=new T.Group(),pouch=new T.Group()
  figure.getObjectByName('Spine').add(vest)
  figure.getObjectByName('Pelvis').add(pouch)
  function pad(group,color,w,h,d,x,y,z){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.009),
      new T.MeshStandardMaterial({color,map:fabric,roughness:.92}))
    mesh.position.set(x,y,z)
    group.add(mesh)
  }
  const cloth=0x303633,trim=0x1d2323
  for(const side of [-1,1]){
    pad(vest,cloth,.34,.305,.07,0,.193,side*.144)
    for(const x of [-.115,.115]){
      pad(vest,cloth,.068,.135,.066,x,.371,side*.115)
      pad(vest,trim,.061,.035,.077,x,.329,side*.115)
    }
    pad(vest,cloth,.063,.054,.25,side*.115,.425,0)
    pad(vest,trim,.055,.19,.27,side*.164,.155,0)
    for(let i=0;i<3;i++)pad(vest,trim,.31,.018,.012,0,.11+i*.043,side*.18)
    pad(vest,trim,.225,.07,.012,0,.267,side*.182)
    const canvas=document.createElement('canvas')
    canvas.width=256;canvas.height=64
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#e2dac2';ctx.font='bold 58px Arial';ctx.textAlign='center'
    ctx.fillText(patch,128,53,236)
    const label=new T.Mesh(new T.PlaneGeometry(.21,.055),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true}))
    label.position.set(0,.267,side*.19)
    label.rotation.y=side===1?0:Math.PI
    vest.add(label)
  }
  pad(pouch,0x634d33,.124,.14,.068,.114,.008,.133)
  pad(pouch,0x86694b,.127,.06,.024,.114,.048,.169)
  pad(pouch,trim,.025,.064,.012,.114,.012,.184)
  const prop=figure.getObjectByName('DutyProp')
  const flash=figure.getObjectByName('Spark')
  let finish
  figure.traverse(node=>{
    if(node.material?.name==='333940')finish=node.material
  })
  return {vest,pouch,prop,flash,finish}
}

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
    pose(){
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
