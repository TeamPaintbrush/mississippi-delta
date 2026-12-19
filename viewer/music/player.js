import {score} from './score.js'
import {director} from './director.js'

const key='delta.music.volume.v1'
export function playerMusic(after,audio,embedded=false){
  const label=document.createElement('label')
  label.textContent='Music '
  const output=document.createElement('output'),slider=document.createElement('input')
  Object.assign(slider,{type:'range',id:'musicVolume',min:0,max:100,value:52})
  try{slider.value=localStorage.getItem(key)??52}catch{}
  if(embedded)slider.value=new URLSearchParams(location.search).get('music')??slider.value
  label.append(output,slider)
  after.after(label)
  let engine,decide=director(),signals={cue:'menu',base:0},paused=false
  function update(s){
    signals=s
    if(!audio.ctx||paused||document.hidden||!Number(slider.value))return
    engine??=score(audio.ctx,audio.out)
    engine.update({...s,level:decide(audio.ctx.currentTime,s),hp:s.hp??100,gang:s.gang??null,
      corruption:s.corruption??0,volume:Number(slider.value)/100})
    engine.start()
  }
  function save(value){
    if(!Number.isFinite(value)||value<0||value>100)return
    slider.value=value
    try{localStorage.setItem(key,value)}catch{}
    if(embedded)parent.postMessage({type:'music-volume',value},'*')
    display()
    if(value)update(signals)
    else engine?.stop()
  }
  function display(){output.value=Number(slider.value)?slider.value+'%':'Off'}
  slider.oninput=()=>save(Number(slider.value))
  display()
  function pause(value){
    paused=value
    if(value)engine?.stop()
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)engine?.stop()
    else if(!paused)update(signals)
  })
  window.addEventListener('pagehide',()=>engine?.stop())
  return {update,pause,save,reset(){decide=director()},get volume(){return slider.value},status:()=>engine?.status()}
}
