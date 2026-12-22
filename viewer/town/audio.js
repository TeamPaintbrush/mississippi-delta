// Original synthesized ambience. No recordings or external assets are loaded.
export class TownAudio{
  constructor(){this.volume=.38;this.muted=false;this.ctx=null;this.nextBird=0;this.nextFrog=0;this.steps=0}
  async start(){
    if(!this.ctx){
      const C=window.AudioContext||window.webkitAudioContext
      if(!C)return
      this.ctx=new C()
      this.out=this.ctx.createGain()
      this.out.gain.value=0
      this.out.connect(this.ctx.destination)
      this.channels={}
      for(const [name,freq,type,gain] of [['rain',1800,'lowpass',0],['wind',230,'lowpass',.2],['insects',3800,'bandpass',.08],['traffic',160,'lowpass',0]]){
        const buffer=this.ctx.createBuffer(1,this.ctx.sampleRate*4,this.ctx.sampleRate)
        const data=buffer.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
        const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true
        const filter=this.ctx.createBiquadFilter();filter.type=type;filter.frequency.value=freq;filter.Q.value=2
        const level=this.ctx.createGain();level.gain.value=gain
        source.connect(filter).connect(level).connect(this.out);source.start()
        this.channels[name]=level
      }
    }
    if(!this.mosquito){
      this.mosquito=this.ctx.createOscillator()
      this.mosquito.type='sawtooth'
      this.mosquito.frequency.value=510
      this.buzzLevel=this.ctx.createGain()
      this.buzzLevel.gain.value=.001
      this.buzzPan=this.ctx.createStereoPanner()
      this.mosquito.connect(this.buzzLevel).connect(this.buzzPan).connect(this.out)
      this.mosquito.start()
    }
    await this.ctx.resume()
    this.level(false)
  }
  level(paused){
    if(!this.ctx)return
    this.out.gain.setTargetAtTime(paused||this.muted?0:this.volume,this.ctx.currentTime,.12)
  }
  chirp(freq,duration,amount=1,fall=.7){
    if(!this.ctx)return
    const t=this.ctx.currentTime
    const osc=this.ctx.createOscillator(),v=this.ctx.createGain()
    osc.type='sine'
    osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(freq*fall,t+duration)
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.055*amount,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(v).connect(this.out);osc.start();osc.stop(t+duration+.02)
  }
  noise(seconds,cutoff,volume){
    if(!this.ctx)return
    const n=this.ctx.createBuffer(1,Math.ceil(this.ctx.sampleRate*seconds),this.ctx.sampleRate)
    const data=n.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain()
    s.buffer=n;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume
    s.connect(f).connect(g).connect(this.out);s.start()
  }
  roadEffects(impact,skid){
    if(!this.ctx)return
    const now=this.ctx.currentTime
    if(impact>1&&(now>=(this.nextCrash??0))){
      const force=Math.min(1,impact/16)
      this.nextCrash=now+.14
      this.chirp(145,.24,5*force,.26)
      this.noise(.1+force*.18,600+force*2400,.68*force)
      for(const hz of [460,732,1090])this.chirp(hz,.13+force*.22,force,.58)
      if(impact>9)this.noise(.38,8500,.17*force)
    }
    if(skid>.04&&now>=(this.nextSkid??0)){
      this.nextSkid=now+.065
      this.chirp(620+skid*370+Math.sin(now*48)*45,.16,skid*1.4,.89)
      this.noise(.15,3800,.1*skid)
    }
  }
  engine(time,speed,driving,siren){
    if(!this.ctx)return
    if(!this.motor){
      const tone=type=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain()
        gain.gain.value=0
        osc.type=type;osc.connect(gain).connect(this.out);osc.start()
        return (freq,vol)=>{
          osc.frequency.setTargetAtTime(freq,this.ctx.currentTime,.04)
          gain.gain.setTargetAtTime(vol,this.ctx.currentTime,.05)
        }
      }
      this.motor=tone('triangle')
      this.siren=tone('sine')
    }
    this.motor(52+speed*13+2*Math.sin(time*17),driving?.065:0)
    this.siren(860+260*Math.sin(time*4),siren?.048:0)
  }
  thunder(){this.noise(5.5,190,1.7);this.noise(2,420,.42)}
  footstep(surface){
    const road=surface==='road'
    this.noise(.095,road?630:surface==='pavement'?1600:420,road?.14:.11)
    if(road)this.noise(.14,2600,.08)
  }
  update(t,night,rain,vehicle,train){
    if(!this.ctx)return
    const now=this.ctx.currentTime
    if(this.mosquito){
      this.mosquito.frequency.setTargetAtTime(490+70*Math.sin(t*.8)+16*Math.sin(t*8),now,.12)
      this.buzzPan.pan.setTargetAtTime(Math.sin(t*.57)*.85,now,.12)
      this.buzzLevel.gain.setTargetAtTime(.0008+night*.0012*(.5+.5*Math.sin(t*.4)),now,.15)
    }
    this.channels.rain.gain.setTargetAtTime(rain*.34,now,.2)
    this.channels.insects.gain.setTargetAtTime((.04+night*.12)*(.8+.2*Math.sin(t*13)),now,.08)
    this.channels.traffic.gain.setTargetAtTime(vehicle*.18+train*.2,now,.14)
    if(t>this.nextBird){this.chirp(2200+Math.random()*900,.25,(1-night)*1.2,.67);this.nextBird=t+6+Math.random()*9}
    if(t>this.nextFrog){this.chirp(170+Math.random()*70,.24,.5+night,.58);this.nextFrog=t+2+Math.random()*5}
  }
  trainHorn(){
    for(const f of [175,220,262])this.chirp(f,2,.5,.97)
  }
}
