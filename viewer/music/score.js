import {cues,mix,stems,themes} from './director.js'

export const bpm=96
const step=60/bpm/4
const hz=note=>73.4162*2**(note/12)
const roots=[[0,0,5,0],[0,3,-2,0],[0,0,-2,-5],[0,-2,0,3],[0,5,0,-2],
  [0,3,5,-2],[0,-2,6,5],[0,0,3,5],[0,5,0,0]]

// All voices share the audio clock. The renderer and the studio only submit intent.
export function score(ctx,destination){
  const gain=(parent,value=0)=>{
    const v=ctx.createGain()
    v.gain.value=value;v.connect(parent)
    return v
  }
  const master=gain(destination),filter=ctx.createBiquadFilter()
  filter.frequency.value=12000
  filter.connect(master)
  const channels=stems.map(()=>gain(filter))
  const room=ctx.createDelay(),echo=gain(filter,.16)
  room.delayTime.value=step*3
  room.connect(echo)
  channels[1].connect(room);channels[6].connect(room)
  const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
  let intent={cue:'menu',level:0,gang:null,volume:.5,hp:100},current=null
  let timer=null,next=0,index=0,duckUntil=0,lastHit=-Infinity
  const levels=stems.map(()=>0)
  function tone(track,at,midi,length,volume,wave='sine',bend=0,attack=.007){
    const voice=ctx.createOscillator(),env=gain(track)
    voice.type=wave
    voice.frequency.setValueAtTime(hz(midi+bend),at)
    if(bend)voice.frequency.exponentialRampToValueAtTime(hz(midi),at+Math.min(.13,length*.6))
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(volume,at+attack)
    env.gain.exponentialRampToValueAtTime(.0001,at+length)
    voice.connect(env);voice.start(at);voice.stop(at+length+.01)
  }
  function brush(track,at,volume,frequency,length){
    const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),env=gain(track)
    source.buffer=noise
    band.type='bandpass';band.frequency.value=frequency
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(volume,at+.003)
    env.gain.exponentialRampToValueAtTime(.0001,at+length)
    source.connect(band).connect(env)
    source.start(at,Math.random()*.4);source.stop(at+length)
  }
  function hit(at,end){
    tone(filter,at,end?7:-5,.64,.22,'sine',end?0:14)
    brush(filter,at,.13,end?3600:1800,.44)
  }
  function schedule(at){
    const pos=index%16,bar=Math.floor(index/16)%8
    if(!current||pos%4===0){
      const change=current&&intent.level!==current.level
      if(change&&intent.level>=4&&!intent.solo&&intent.muted?.length!==stems.length)hit(at,intent.level===8)
      const cue=!current||pos===0?intent.cue:current.cue
      current={...intent,cue}
      const values=mix(current.level,current.gang)
      channels.forEach((v,i)=>{
        const target=current.solo?Number(current.solo===stems[i]):current.muted?.includes(stems[i])?0:values[i]
        if(target!==levels[i])v.gain.setTargetAtTime(target,at,.093)
        levels[i]=target
      })
    }
    const {level,cue,gang,corruption=0,speed=0}=current
    const motif=cues[cue][2],root=roots[level][bar%4],phrase=(bar*2+(pos>=8?1:0))%8
    const driving=level===7,heavy=level===6,resolve=level===8
    const note=(i,n,d,v,w,b,a)=>tone(channels[i],at,n,d,v,w,b,a)
    if(levels[0]&&pos===0){
      note(0,root,3.8,.15,'sine',0,.38)
      note(0,root+19-.3*corruption,3.5,.066,'triangle',0,.48)
    }
    if(levels[1]&&(pos===0||pos===10||level===1&&pos===7||bar>=4&&pos===14)){
      const n=12+motif[phrase]+(pos===7?7:pos===14?-5:0)
      note(1,n,1.65,.19,'triangle',pos===0?-.8:.4)
      note(1,n+12,.46,.045,'sine',-.3)
      if(corruption)note(1,n+6,1.2,.046*corruption,'triangle')
    }
    if(levels[2]&&(pos%8===0||level>=4&&pos%4===2||driving&&pos%2===1&&speed>10))
      note(2,root-5+(pos===14?7:0),.51,.21,'triangle')
    if(levels[3]&&(pos%2===0||driving||heavy))brush(channels[3],at,pos%4===2?.095:.04,6200,.105)
    if(levels[4]){
      if([0,6,8].includes(pos)||driving&&pos%4===0||heavy&&pos===15)note(4,-8,.32,.38,'sine',20)
      if(pos===4||pos===12){
        brush(channels[4],at,.25,1700,.26)
        note(4,14,.16,.1,'triangle',4)
      }
    }
    if(levels[4]&&bar%4===3&&pos>=13&&!resolve){
      note(4,10-(pos-13)*3,.18,.12,'triangle',6)
      brush(channels[4],at,.15,2300,.095)
    }
    if(levels[5]&&[0,3,6,10,14].includes(pos)){
      note(5,root,.27,.078,'sawtooth')
      note(5,root+7,.25,.063,'sawtooth')
    }
    if(levels[6]&&gang!=null){
      const [,,line,wave]=themes[gang]
      const rhythm=[[1,6,10,13],[0,7,11],[0,3,5,9,14],[0,2,6,8,10,14]][gang]
      const i=rhythm.indexOf(pos)
      if(i!==-1)note(6,12+line[(bar*rhythm.length+i)%8],gang===2?.18:.64,[.16,.2,.063,.082][gang],wave,gang===0?-2:0)
    }
    if(levels[7]&&[0,7,12].includes(pos)){
      note(7,root+7,.95,.087,'sawtooth',-.22,.07)
      note(7,root+12,.85,.12,'triangle',-.2,.06)
    }
    if(!current.solo&&current.muted?.length!==stems.length&&current.hp<30&&!resolve&&[0,2,8,10].includes(pos))tone(filter,at,-5,.26,pos%8?.12:.22)
    index++
  }
  let lastVolume=-1,lastCutoff=0
  function balance(now){
    const volume=intent.volume*(now<duckUntil?.28:1)
    const cutoff=intent.hp<30?850:12000
    if(volume!==lastVolume)master.gain.setTargetAtTime(volume,now,now<duckUntil?.035:.13)
    if(cutoff!==lastCutoff)filter.frequency.setTargetAtTime(cutoff,now,.13)
    lastVolume=volume;lastCutoff=cutoff
  }
  function pump(){
    const now=ctx.currentTime
    balance(now)
    if(next<now-.08)next=now+.012
    while(next<now+.12){schedule(next);next+=step}
  }
  function update(input){
    const now=ctx.currentTime
    intent={...intent,...input}
    if(input.voice)duckUntil=now+1.55
    if(input.blast&&!intent.solo&&now-lastHit>.75){hit(now+.01,false);lastHit=now}
    if(timer!==null)balance(now)
  }
  function start(){
    if(timer!==null)return
    next=ctx.currentTime+.02
    pump()
    timer=setInterval(pump,35)
  }
  function stop(){
    clearInterval(timer);timer=null;lastVolume=-1
    master.gain.setTargetAtTime(0,ctx.currentTime,.035)
  }
  function status(){
    return {running:timer!==null,level:current?.level,cue:current?.cue,levels:[...levels],
      step:Math.max(0,index-1)%16,bar:1+Math.floor(Math.max(0,index-1)/16)%8,ducked:ctx.currentTime<duckUntil}
  }
  function meters(){
    return channels.map(v=>{
      const meter=ctx.createAnalyser()
      meter.fftSize=1024
      v.connect(meter)
      return meter
    })
  }
  return {start,stop,update,status,meters}
}
