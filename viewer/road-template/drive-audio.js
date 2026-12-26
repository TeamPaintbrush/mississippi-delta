// Car sounds for the road-template page, made in code with Web Audio. No sound files.
// Browsers only allow sound after a key or click, so nothing is made until start() is called from one.
export class DriveAudio{
  constructor(){this.ctx=null;this.muted=false;this.gear=0;this.rpm=800;this.shift=0;this.wail=0}
  start(){
    if(this.ctx){if(this.ctx.state==='suspended'&&!document.hidden)this.ctx.resume();return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return
    const c=this.ctx=new A(),gain=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},filter=(type,f,q,to)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n}
    const squash=c.createDynamicsCompressor();squash.threshold.value=-16;squash.ratio.value=5;squash.connect(c.destination)
    this.meter=c.createAnalyser();this.meter.fftSize=8192;this.master=gain(this.muted?0:.75,squash);this.master.connect(this.meter)
    // engine: one full V8 cycle as a wave. The 8th partial is the firing beat, the lower ones give the uneven burble.
    const amp=[0,.16,.2,.1,.55,.12,.22,.1,1,.1,.14,.08,.42,.05,.08,.04,.34,.03,.05,.03,.15,0,0,0,.12],re=new Float32Array(amp.length),im=new Float32Array(amp.length);amp.forEach((a,i)=>{re[i]=a*Math.cos(i*i*1.7);im[i]=a*Math.sin(i*i*1.7)})
    this.engGain=gain(0,this.master);this.engTone=filter('lowpass',500,.8,this.engGain);const drive=c.createWaveShaper(),k=new Float32Array(1024);for(let i=0;i<1024;i++)k[i]=Math.tanh((i/511.5-1)*2.6);drive.curve=k;drive.connect(this.engTone)
    this.engine=[1,1.006].map((d,i)=>{const o=c.createOscillator();o.setPeriodicWave(c.createPeriodicWave(re,im));o.detune.value=i*9;o.connect(gain(i?.3:.55,drive));o.start();return o})
    // one loop of noise feeds the air intake, tires, wind and rain
    const len=c.sampleRate*3,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noise=buf
    const n=c.createBufferSource();n.buffer=buf;n.loop=true;n.start();const hiss=(type,f,q)=>{const g=gain(0,this.master),h=filter(type,f,q,g);n.connect(h);return{g:g.gain,f:h.frequency}}
    this.intake=hiss('bandpass',400,.8);this.tires=hiss('lowpass',260,.5);this.wind=hiss('bandpass',900,.4);this.rain=hiss('highpass',2600,.3);this.skidAir=hiss('bandpass',1500,3)
    this.skidGain=gain(0,filter('bandpass',1050,2.5,this.master));this.skid=[870,1013].map(f=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(this.skidGain);o.start();return o})
    // siren: a horn-like buzz that climbs and falls
    this.sirenGain=gain(0,filter('lowpass',3200,.6,filter('highpass',420,.7,this.master)));this.siren=[0,7].map((dt,i)=>{const o=c.createOscillator();o.type=i?'sawtooth':'square';o.detune.value=dt;o.connect(gain(i?.4:.5,this.sirenGain));o.start();return o})
    document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():c.resume())
  }
  mute(v=!this.muted){this.muted=v;if(this.ctx)this.master.gain.setTargetAtTime(v?0:.75,this.ctx.currentTime,.04);return v}
  /** speed m/s, throttle -1..1, skid 0..1, siren and rain on or off, road: on pavement. */
  update(dt,{speed,throttle,boost,skid,siren,rain,road,inside=1}){
    if(!this.ctx||this.ctx.state!=='running')return
    const v=Math.abs(speed),t=this.ctx.currentTime,set=(p,x,s=.05)=>p.setTargetAtTime(x,t,s),gas=Math.max(0,throttle)*(speed>=0?1:.6)+(throttle<0&&speed<=0?.5:0)
    // five gears. It shifts up later with your foot down and a little later than it shifts back, so it never hunts.
    const top=[0,10,18.5,28,41,64],late=gas>.5?1:.8;if(this.gear<4&&v>top[this.gear+1]*late){this.gear++;this.shift=.22}else if(this.gear>0&&v<top[this.gear]*late*.78)this.gear--
    this.shift=Math.max(0,this.shift-dt);const want=v<1?800+gas*1300:Math.max(1050,5000*v/top[this.gear+1])*(boost&&gas?1.06:1);this.rpm+=(want-this.rpm)*(1-Math.exp(-(this.shift?9:12)*dt))
    const r=this.rpm,load=this.shift?.25:gas;for(const o of this.engine)set(o.frequency,r/120,.03)
    set(this.engGain.gain,(.13+.17*load+.05*r/5000)*inside);set(this.engTone.frequency,260+r*.16+load*(500+r*.28))
    set(this.intake.g,load*(.03+.05*r/5000));set(this.intake.f,250+r*.22)
    const fast=Math.min(1,v/56);set(this.tires.g,road?.32*fast**.8:Math.min(.5,v*.04));set(this.tires.f,road?180+v*9:150);set(this.wind.g,.16*fast*fast);set(this.wind.f,600+v*16)
    set(this.rain.g,rain?.035+.05*fast:0,.3);set(this.skidGain.gain,skid*.035*(rain?.35:1)*(road?1:0));set(this.skidAir.g,skid*(road?.13:.07));this.skid.forEach((o,i)=>set(o.frequency,[870,1013][i]*(.86+.2*skid)))
    this.wail=siren?this.wail+dt:0;const p=this.wail/4.6%1,climb=p<.42?1-(1-p/.42)**2:1-((p-.42)/.58)**1.3;for(const o of this.siren)set(o.frequency,560+900*Math.max(0,climb),.02);set(this.sirenGain.gain,siren?.19:0,.06)
  }
  /** One short burst of filtered noise. */
  puff(type,f,peak,len,rate=1){if(!this.ctx||this.ctx.state!=='running')return;const c=this.ctx,t=c.currentTime,g=c.createGain(),n=c.createBufferSource(),h=c.createBiquadFilter();h.type=type;h.frequency.value=f*(.9+Math.random()*.2);n.buffer=this.noise;n.playbackRate.value=rate;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0006,t+len);n.connect(h);h.connect(g);g.connect(this.master);n.start(t,Math.random()*2,len+.05)}
  step(on,run){const k=run?1.5:1;if(on==='wood'){this.puff('lowpass',260,.3*k,.11);this.puff('bandpass',900,.05*k,.05)}else if(on==='road')this.puff('bandpass',1300,.11*k,.07);else if(on==='water'){this.puff('bandpass',700,.24*k,.24);this.puff('highpass',2200,.05*k,.3)}else this.puff('bandpass',2600,.075*k,.12)}
  door(k=1){this.puff('lowpass',240*k+60,.55,.16);this.puff('bandpass',1500,.1,.05)}
  /** power 0..1 */
  crash(power){
    if(!this.ctx||this.ctx.state!=='running')return;const c=this.ctx,t=c.currentTime,p=Math.max(.15,Math.min(1,power)),env=(peak,len)=>{const g=c.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);g.connect(this.master);return g}
    const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=this.noise;f.type='lowpass';f.frequency.setValueAtTime(5200*p+900,t);f.frequency.exponentialRampToValueAtTime(260,t+.45);n.connect(f);f.connect(env(.65*p,.25+.5*p));n.start(t,Math.random()*2,.9)
    const th=c.createOscillator();th.frequency.setValueAtTime(120,t);th.frequency.exponentialRampToValueAtTime(38,t+.2);th.connect(env(.65*p,.32));th.start(t);th.stop(t+.35)
    for(const q of [517,823,1291,1870]){const o=c.createOscillator();o.type='triangle';o.frequency.value=q*(.94+Math.random()*.12);o.connect(env(.07*p,.2+Math.random()*.5*p));o.start(t);o.stop(t+.8)}
  }
}
