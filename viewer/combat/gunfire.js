// Vite embeds all eight CC0 takes in Town.html. No network or playback service.
const takes=import.meta.glob('./sounds/*.mp3',{eager:true,query:'?inline',import:'default'})
const voices={Delta:'walther-ppq-near',Reed:'bersa-near',Levee:'1911-45-near',other:'walther-ppq-mid'}

export function gunfire(audio){
  const clips=new Map(),next=new Map()
  let loading,played=0
  function prepare(){
    const ctx=audio.ctx
    if(!ctx)return
    loading??=Promise.allSettled(Object.entries(takes).map(async ([path,url])=>{
      const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
      const buffer=await ctx.decodeAudioData(bytes.buffer)
      clips.set(path,buffer)
    }))
    return loading
  }
  function play(weapon,source,listener,pitch){
    const ctx=audio.ctx
    if(!ctx)return
    const key=voices[weapon]||voices.other
    const take=next.get(key)||1
    next.set(key,3-take)
    const clip=clips.get('./sounds/'+key+'-shot'+take+'.mp3')
    const dx=source.x-listener.x,dz=source.z-listener.z
    const distance=Math.hypot(dx,dz)
    const gain=weapon?1:.84/(1+.072*distance)
    if(!clip){
      audio.noise(.076,4200*pitch,.49*gain)
      audio.noise(.27,540*pitch,.86*gain)
      audio.chirp(155*pitch,.16,2.6*gain,.37)
      return
    }
    const shot=ctx.createBufferSource(),level=ctx.createGain(),pan=ctx.createStereoPanner()
    shot.buffer=clip
    shot.playbackRate.value=.985+Math.random()*.03
    level.gain.value=gain*(weapon==='Delta'?1.32:.93)
    pan.pan.value=Math.max(-.85,Math.min(.85,(dx-dz/6)/12))
    shot.connect(level).connect(pan).connect(audio.out)
    // One quiet street reflection underneath the recorded outdoor tail.
    const echo=ctx.createDelay(),filter=ctx.createBiquadFilter(),returnLevel=ctx.createGain()
    echo.delayTime.value=.105+distance*.004
    filter.frequency.value=1450
    returnLevel.gain.value=.14
    pan.connect(echo).connect(filter).connect(returnLevel).connect(audio.out)
    shot.start(ctx.currentTime+distance/343)
    played++
  }
  return {prepare,play,status:()=>({decoded:clips.size,played})}
}
