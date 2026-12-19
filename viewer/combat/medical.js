// Encounter-local first aid. Check incoming damage before consuming a kit.
export function firstAid(state,pouch,solids,trace){
  const {player,foes}=state
  const medical=state.medical={
    kits:pouch?2:1,used:0,bleeding:false,progress:0,prompt:'',notice:'',time:0,
    supplies:[{x:-6.4,z:2},{x:5.6,z:-.3}].map(p=>({...p,taken:false}))
  }
  let bleedTime=0,subject=null,release=false
  const range=a=>Math.hypot(player.x-a.x,player.z-a.z)
  const heading=a=>Math.atan2(a.x-player.x,a.z-player.z)
  const accessible=(a,r)=>range(a)<=r&&!trace(player,heading(a),solids,[],range(a)).wall
  function notify(text){
    medical.notice=text;medical.time=1.5
  }
  function cancel(){
    medical.progress=0;subject=null;player.treating=''
  }
  function before(input,dt){
    medical.time=Math.max(0,medical.time-dt)
    medical.prompt=''
    medical.available=''
    if(!input.heal&&!input.assist)release=false
    for(const p of medical.supplies){
      if(p.taken||!accessible(p,.9))continue
      // In the alleys a case patches you up on the spot, so a full pouch never wastes it.
      if(state.aggressive&&player.hp&&player.hp<100){
        const gain=Math.min(40,100-player.hp)
        p.taken=true;player.hp+=gain;medical.bleeding=false
        state.events.push({type:'treated'})
        notify('First aid · +'+gain+' HP')
      }else if(medical.kits<3){
        p.taken=true;medical.kits++
        state.events.push({type:'pickup'})
        notify('First-aid kit collected')
      }
    }
    if(medical.bleeding&&!state.police.clear){
      bleedTime+=dt
      if(bleedTime>=2){
        bleedTime-=2
        player.hp=Math.max(1,player.hp-1)
      }
    }
    const patient=state.police.clear&&foes.filter(a=>!a.hp&&!a.stable&&accessible(a,1.7))
      .sort((a,b)=>range(a)-range(b))[0]
    if(patient)medical.available='Hold T · Stabilize '+patient.role
    if(release||(!input.heal&&!input.assist)||input.finish||input.cuff||input.recover||
        input.order||input.switchGun||input.reload||input.holster){
      cancel()
      return input
    }
    const requested=input.heal?player:patient
    let holster=false
    if(!medical.kits)medical.prompt='No kits · Find a medical case'
    else if(!requested)medical.prompt=state.police.clear?'Move beside an injured suspect':'Clear the street first'
    else if(requested===player&&player.hp===100)medical.prompt='Full health'
    else if(input.x||input.z||player.hurt)medical.prompt='Stop moving and avoid hits'
    else if(player.reload||player.action||player.raised){
      medical.prompt='Preparing first aid'
      holster=player.raised===1&&!player.action&&!player.reload
    }
    else{
      if(subject!==requested)cancel()
      subject=requested
      player.treating=subject===player?'self':'patient'
      if(subject!==player)player.heading=heading(subject)
      return {...input,fire:false}
    }
    cancel()
    return {...input,fire:false,holster}
  }
  function after(dt,hpBefore){
    if(player.hp<hpBefore){
      if(player.hp<=60&&player.hp>0&&!medical.bleeding){
        medical.bleeding=true;bleedTime=0
      }
      if(subject){notify('First aid interrupted');medical.prompt=''}
      cancel()
    }
    if(!subject)return
    medical.progress=Math.min(1,medical.progress+dt/1.6)
    medical.prompt=(subject===player?'Treating wound':'Stabilizing '+subject.role)+' · '+Math.floor(medical.progress*100)+'%'
    if(medical.progress<1)return
    if(subject===player){
      const gain=Math.min(40,100-player.hp)
      player.hp+=gain;medical.bleeding=false
      notify('Treated · +'+gain+' HP')
    }else{
      subject.stable=true
      notify(subject.role+' stabilized')
    }
    medical.kits--;medical.used++;medical.prompt=''
    state.events.push({type:'treated'})
    medical.available='';release=true;cancel()
  }
  return {before,after}
}
