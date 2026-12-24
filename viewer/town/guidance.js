import {Vector3} from 'three'

const modes={dynamic:'Dynamic',always:'Always visible',minimal:'Minimal',cinematic:'Cinematic'}
const preference='delta.objectives.v1'

// Use a stable mission step as the identity. Moving, ticking clocks and changing
// health must never keep an automatic reminder alive.
export function reminder(){
  let previous,until=-Infinity
  return (now,step,mode,requested,quiet)=>{
    if(step!==previous)until=mode==='dynamic'?now+5000:-Infinity
    if(requested)until=now+5000
    previous=step
    const left=until-now
    const opacity=mode==='always'?1:Math.max(0,Math.min(1,left/550))
    const pulse=quiet||left<3500?0:Math.sin((5000-left)*Math.PI/750)**2
    return {opacity,pulse}
  }
}

export function guidance(panel,settings,audio,embedded=false){
  const label=document.createElement('label')
  label.textContent='Objective HUD'
  const select=document.createElement('select')
  select.id='objectiveMode'
  for(const [key,name] of Object.entries(modes))select.add(new Option(name,key))
  label.append(select)
  settings.after(label)
  const pointer=document.createElement('div')
  pointer.id='guidePointer'
  pointer.setAttribute('aria-hidden','true')
  pointer.hidden=true
  document.body.append(pointer)
  const point=new Vector3()
  const map=document.querySelector('#districtRoads aside')
  let mapBounds
  if(map){
    new ResizeObserver(()=>{mapBounds=null}).observe(map)
    window.addEventListener('resize',()=>{mapBounds=null})
  }
  let advance=reminder()
  function setMode(mode){
    if(!Object.hasOwn(modes,mode))return
    select.value=mode
    document.body.dataset.guidance=mode
    advance=reminder()
  }
  let saved
  try{saved=localStorage.getItem(preference)}catch{}
  setMode('dynamic')
  setMode(embedded?new URLSearchParams(location.search).get('guidance')||saved:saved)
  function save(mode){
    if(!Object.hasOwn(modes,mode))return
    setMode(mode)
    try{localStorage.setItem(preference,mode)}catch{}
  }
  select.onchange=()=>{
    save(select.value)
    if(embedded)parent.postMessage({type:'objective-mode',mode:select.value},'*')
  }
  function update(now,step,requested,quiet,camera,target,marker){
    const {opacity,pulse}=advance(now,step,select.value,requested,quiet)
    if(requested)audio.chirp(740,.11,.58,1.24)
    panel.style.opacity=opacity
    panel.style.setProperty('--pulse',pulse)
    pointer.hidden=true
    if(marker){
      marker.visible=!!target&&opacity>0
      marker.material.opacity=opacity
      marker.scale.setScalar(1+.65*pulse)
    }
    if(!opacity||!target)return
    camera.updateMatrixWorld()
    point.set(target.x,target.y??2.15,target.z).applyMatrix4(camera.matrixWorldInverse)
    const behind=point.z>=0
    point.applyMatrix4(camera.projectionMatrix)
    const w=innerWidth/2,h=innerHeight/2
    const x=point.x*w*(behind?-1:1),y=-point.y*h*(behind?-1:1)
    let scale=Math.min(1,(w-38)/Math.abs(x),(h-66)/Math.abs(y))
    if(map?.hidden)mapBounds=null
    else if(map&&!mapBounds)mapBounds=map.getBoundingClientRect()
    if(mapBounds&&x>0&&w+scale*x>mapBounds.left-22&&h+scale*y<mapBounds.bottom+22){
      scale=Math.min(scale,Math.max(.15,(mapBounds.left-22-w)/x))
    }
    const edge=behind||scale<1
    if(!edge&&marker)return
    if(edge&&marker)marker.visible=false
    pointer.hidden=false
    pointer.classList.toggle('edge',edge)
    pointer.style.opacity=opacity
    pointer.style.left=w+x*scale+'px'
    pointer.style.top=h+y*scale+'px'
    pointer.style.transform='translate(-50%,-50%) rotate('+(edge?Math.atan2(y,x):0)+'rad) scale('+(1+.28*pulse)+')'
  }
  return {update,save,get mode(){return select.value},reset(){advance=reminder();pointer.hidden=true;panel.style.opacity=0}}
}
