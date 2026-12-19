import css from './music.css?inline'
import {score} from '../music/score.js'
import {cues,themes,stems,sections,mix,director} from '../music/director.js'

const $=id=>document.getElementById(id)
document.head.append(Object.assign(document.createElement('style'),{textContent:css}))
// Cypress silhouettes and reflections on the river behind the live waveform.
for(let i=0;i<130;i++){
  const x=i*5.8,h=8+Math.sin(i*83)**2*26+(x>635?44:0)
  $('bank').insertAdjacentHTML('beforeend',`<path d="M${x} 112v-${h}m-10 6q9 -12 19 0l-3 5 -2 -2 -1 7 -2 -6 -5 2 -3 -1Z" fill="#293a36" stroke="#293a36" opacity=".72"/>`)
  $('water').insertAdjacentHTML('beforeend',`<path d="M${521+Math.sin(i*42)*i*.46} ${118+i*.47}h${4+i%24}" stroke="#ffdc98" opacity=".48"/>`)
}
let ctx,engine,scope,meters=[],playing=false,cue='garage',level=4,solo=null
let demo=null,decide=director(),voiceUntil=0,hitUntil=0
const mute=new Set(),wave=$('wave'),pen=wave.getContext('2d')
const samples=new Float32Array(1024)
const pad=n=>String(n).padStart(2,'0')
function button(text,fn,parent){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=fn;parent.append(b)
  return b
}
function pressed(b,on){b.setAttribute('aria-pressed',String(on))}
function send(extra={}){
  if(!playing)return
  engine.update({cue,level,gang:Number($('gang').value),solo,muted:[...mute],volume:Number($('gain').value)/100,
    hp:Number($('health').value),corruption:Number($('heat').value)/100,speed:level===7?18:0,...extra})
}
function stopDemo(){
  if(demo!==null)clearInterval(demo)
  demo=null
  $('demo').textContent='Simulate encounter'
}
function select(id,l){
  stopDemo();cue=id;level=l;refresh()
}
const library=Object.entries(cues).map(([id,[title,l]],i)=>{
  const b=button(title,()=>select(id,l),$('cues'))
  b.prepend(Object.assign(document.createElement('span'),{textContent:pad(i+1)}))
  return [id,b]
})
$('count').textContent=library.length+' CUES'
themes.forEach(([name],i)=>$('gang').add(new Option(name,i)))
const presets=sections.map((name,i)=>button(name,()=>select(cue,i),$('states')))
const bars=Array.from({length:16},()=>$('beats').appendChild(document.createElement('i')))
const tracks=stems.map(name=>{
  const row=document.createElement('div')
  row.className='layer'
  const title=document.createElement('span'),meter=document.createElement('em')
  title.textContent=name
  const fill=meter.appendChild(document.createElement('i'))
  row.append(title,meter)
  const m=button('M',()=>{
    if(solo===name)solo=null
    if(mute.has(name))mute.delete(name);else mute.add(name)
    refresh()
  },row)
  const s=button('S',()=>{solo=solo===name?null:name;refresh()},row)
  m.setAttribute('aria-label','Mute '+name)
  s.setAttribute('aria-label','Solo '+name)
  $('layers').append(row)
  return {name,m,s,fill}
})
function refresh(){
  $('track').textContent=cues[cue][0]
  $('source').textContent='CHAPTER ONE  /  '+(demo!==null?'LIVE SIMULATION':'SCORE PREVIEW')
  $('strength').value=sections[level]
  $('intensity').value=level
  $('theme').textContent=themes[Number($('gang').value)][1]
  for(const [id,b] of library)pressed(b,id===cue)
  presets.forEach((b,i)=>pressed(b,i===level))
  for(const t of tracks){
    pressed(t.m,mute.has(t.name))
    pressed(t.s,solo===t.name)
  }
  $('healthValue').value=$('health').value+' HP'
  $('heatValue').value=$('heat').value+'%'
  $('play').classList.toggle('playing',playing)
  $('demo').classList.toggle('running',demo!==null)
  $('play').textContent=playing?'Pause':'Play'
  $('report').textContent=demo!==null?'Moss Motor to Warehouse 41 · Live threat simulation':playing?
    'Intensity changes on the beat. New cues enter on the next bar.':'Choose a cue and press Play. Changes follow the beat.'
  send()
}
function init(){
  if(ctx)return
  ctx=new AudioContext()
  scope=ctx.createAnalyser()
  scope.fftSize=1024;scope.connect(ctx.destination)
  engine=score(ctx,scope)
  meters=engine.meters()
}
async function play(){
  try{
    init()
    await ctx.resume()
    playing=true;refresh();engine.start()
  }catch{
    playing=false;refresh()
    $('report').textContent='Audio unavailable. Check browser audio permissions.'
  }
}
function pause(){
  playing=false;stopDemo();engine?.stop();refresh()
}
$('play').onclick=()=>playing?pause():play()
$('stop').onclick=()=>{
  pause()
  ctx?.close();ctx=null;scope=null;engine=null;meters=[]
  voiceUntil=hitUntil=0
}
$('resetMix').onclick=()=>{solo=null;mute.clear();refresh()}
$('intensity').oninput=()=>select(cue,Number($('intensity').value))
for(const id of ['gang','gain','health','heat'])$(id).oninput=refresh
$('radio').onclick=async()=>{
  if(!playing)await play()
  voiceUntil=performance.now()+1550
  send({voice:true})
}
$('impact').onclick=async()=>{
  if(!playing)await play()
  hitUntil=performance.now()+800
  send({blast:true})
}
$('demo').onclick=async()=>{
  if(demo!==null){stopDemo();refresh();return}
  if(!playing)await play()
  if(!playing)return
  const events=[
    ['station',{}],['store',{base:1}],['approach',{hostiles:2}],['garage',{hostiles:3,aiming:true}],
    ['garage',{shots:2}],['garage',{reinforcements:true}],['chase',{pursuit:true}],
    ['warehouse',{boss:true,reinforcements:true}],['honest',{clear:true}]
  ]
  let i=0
  decide=director()
  function change(){
    const [id,s]=events[i++]
    cue=id;level=decide(ctx.currentTime,s)
    if(i===events.length)stopDemo()
    refresh()
  }
  demo=setInterval(change,5000)
  $('demo').textContent='End simulation'
  change()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
function draw(now){
  requestAnimationFrame(draw)
  const state=playing?engine.status():null
  const values=state?.levels||mix(level,Number($('gang').value))
  const width=wave.clientWidth
  if(wave.width!==width*2){wave.width=width*2;wave.height=90}
  pen.clearRect(0,0,wave.width,90)
  pen.beginPath();pen.strokeStyle='#ffe1a3';pen.lineWidth=2
  if(state)scope.getFloatTimeDomainData(samples)
  for(let i=0;i<samples.length;i++)pen.lineTo(i*wave.width/1023,45+(state?samples[i]*88:0))
  pen.stroke()
  tracks.forEach(({name,fill},i)=>{
    let value=solo?Number(solo===name):mute.has(name)?0:values[i]
    if(state){
      meters[i].getFloatTimeDomainData(samples)
      let peak=0
      for(const v of samples)peak=Math.max(peak,Math.abs(v))
      value=Math.min(1,Math.sqrt(peak*3))
    }
    fill.style.transform='scaleX('+value+')'
  })
  bars.forEach((b,i)=>b.classList.toggle('lit',state?.step===i))
  $('position').value=state?pad(state.bar)+' / '+pad(1+Math.floor(state.step/4)):'01 / 01'
  $('section').textContent=(state?'Playing · ':'Ready · ')+sections[state?.level??level]+(state&&state.cue!==cue?' · Cue queued':'')
  $('meter').textContent=playing&&now<voiceUntil?'Radio · ducked':playing&&now<hitUntil?'Impact':solo?'Solo · '+solo:state?'Live levels':'Layer mix'
}
refresh()
requestAnimationFrame(draw)
