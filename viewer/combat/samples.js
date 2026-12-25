// Downloaded effects whose licence is not confirmed, so they stay out of Git.
// Without the files every call returns false and the built-in tones are used.
// Only the dev server uses them: a packaged build must never carry them.
const files=import.meta.env?.DEV?import.meta.glob('./sounds/local/*.{mp3,wav}',{eager:true,query:'?inline',import:'default'}):{}

export function samples(audio){
  const clips=new Map()
  let loading,loop,level
  function prepare(){
    const ctx=audio.ctx
    if(!ctx)return
    loading??=Promise.allSettled(Object.entries(files).map(async ([path,url])=>{
      const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
      clips.set(path.split('/').at(-1).split('.')[0],await ctx.decodeAudioData(bytes.buffer))
    }))
    return loading
  }
  function source(name,gain){
    const node=audio.ctx.createBufferSource(),volume=audio.ctx.createGain()
    node.buffer=clips.get(name);volume.gain.value=gain
    node.connect(volume).connect(audio.out)
    return {node,volume}
  }
  function play(name,gain=1,delay=0){
    if(!clips.has(name))return false
    source(name,gain).node.start(audio.ctx.currentTime+delay)
    return true
  }
  // Crackling that follows the nearest fire and fades out when there is none.
  function fire(gain){
    if(!clips.has('fire'))return
    if(!loop){
      if(!gain)return
      const {node,volume}=source('fire',0)
      node.loop=true;node.start()
      loop=node;level=volume
    }
    level.gain.setTargetAtTime(gain,audio.ctx.currentTime,.12)
  }
  return {prepare,play,fire,status:()=>[...clips.keys()]}
}
