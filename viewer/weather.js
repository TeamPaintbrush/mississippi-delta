import {playerMusic} from './music/player.js'
// Menu effects share the slideshow fade. Audio starts only on user input.
const canvas=document.getElementById('weather')
const ctx=canvas.getContext('2d')
const volume=document.getElementById('volume')
const home=document.getElementById('home')
const music=playerMusic(volume.parentElement,{get ctx(){return audio},get out(){return master}})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let scene=0, rain=0, audio, master, wind
const particles=Array.from({length:330},()=>[Math.random(),Math.random(),Math.random()])
function resize(){
  canvas.width=innerWidth
  canvas.height=innerHeight
}
resize()
window.addEventListener('resize',resize)

let last=0
function draw(time){
  requestAnimationFrame(draw)
  if(home.hidden||time-last<32)return
  const w=canvas.width,h=canvas.height,t=time*.001
  ctx.clearRect(0,0,w,h)
  if(reduced.matches)return
  rain+=((scene===1?1:0)-rain)*Math.min(1,(time-last)/410)
  last=time
  for(let i=0;i<5;i++){
    const x=w*(.52+.12*i+.18*Math.sin(t*.085+i))
    const y=h*(.62+.035*i)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(1,.23)
    const fog=ctx.createRadialGradient(0,0,0,0,0,w*.31)
    fog.addColorStop(0,'#efdcc61c')
    fog.addColorStop(1,'#efdcc600')
    ctx.fillStyle=fog
    ctx.fillRect(-w/2,-w/2,w,w)
    ctx.restore()
  }
  ctx.strokeStyle='rgba(202,226,255,'+rain*.32+')'
  ctx.beginPath()
  particles.forEach(([a,b,c],i)=>{
    if(rain>.01){
      const x=((a+t*.032)%1)*w,y=((b+t*(.85+c*.63))%1)*h
      ctx.moveTo(x,y)
      ctx.lineTo(x+2,y+9+c*19)
    }
    if(i<42 && rain<.99){
      const x=w*(.34+a*.66)+Math.sin(t*.44+i)*24
      const y=h*(.44+b*.47)+Math.cos(t*.68+i)*16
      const glow=ctx.createRadialGradient(x,y,0,x,y,5+c*4)
      glow.addColorStop(0,'#fff5a8')
      glow.addColorStop(.25,'#ffc65270')
      glow.addColorStop(1,'#ffc65200')
      ctx.globalAlpha=(1-rain)*Math.pow(.5+.5*Math.sin(t*1.75+20*c),3)
      ctx.fillStyle=glow
      ctx.fillRect(x-10,y-10,20,20)
      ctx.globalAlpha=1
    }
  })
  ctx.stroke()
}
requestAnimationFrame(draw)

function start(){
  if(audio||!window.AudioContext)return
  audio=new AudioContext()
  master=audio.createGain()
  master.gain.value=0
  master.connect(audio.destination)
  const noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const source=audio.createBufferSource()
  source.buffer=noise
  source.loop=true
  wind=audio.createBiquadFilter()
  wind.type='lowpass'
  source.connect(wind).connect(master)
  source.start()
  // Short, staggered chirps over filtered wind and rainfall.
  setInterval(()=>{
    if(home.hidden||document.hidden||scene===1||!Number(volume.value))return
    const base=Math.random()>.65?340:3400
    for(let n=0;n<3;n++){
      const voice=audio.createOscillator(), gain=audio.createGain()
      const at=audio.currentTime+n*.115
      voice.frequency.setValueAtTime(base,at)
      voice.frequency.exponentialRampToValueAtTime(base*.88,at+.08)
      gain.gain.setValueAtTime(0,at)
      gain.gain.linearRampToValueAtTime(base>500?.045:.14,at+.018)
      gain.gain.linearRampToValueAtTime(0,at+.09)
      voice.connect(gain).connect(master)
      voice.start(at)
      voice.stop(at+.1)
    }
  },2400)
  ambience(scene)
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,start,{once:true})
export function ambience(index){
  scene=index
  document.getElementById('level').value=volume.value+'%'
  if(!audio)return
  music.pause(home.hidden||document.hidden)
  music.update({cue:'menu',base:0})
  wind.frequency.setTargetAtTime(scene===1?3400:530,audio.currentTime,.45)
  const target=home.hidden||document.hidden?0:Number(volume.value)*.002
  master.gain.setTargetAtTime(target,audio.currentTime,.18)
}
volume.oninput=()=>ambience(scene)
document.addEventListener('visibilitychange',()=>ambience(scene))

// Share the context opened by the first user gesture with the character viewer.
export function previewAudio(){return audio}
