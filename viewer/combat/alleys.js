import * as T from 'three'
import {box,mark} from '../fleet/parts.js'
import {crew} from './suspects.js'
import {vehicle} from '../fleet/vehicles.js'
import {batchRigid} from '../town/batch.js'
import {legs,pursuitStep} from '../town/pursuit.js'

export function alley(scene,leg,route){
  const lot=new T.Group(),walls=[],depot=route==='depot'
  scene.add(lot)
  const brick=[0x804d3b,0x6e5144,0x938574,0x595954,0x644739][leg]
  const block=(x,z,w,d,h,color)=>{
    box(lot,color,x,h/2,z,w,h,d,.025)
    walls.push({x,z,w,d,material:'concrete'})
  }
  box(lot,0x494541,0,-.16,0,35,.31,27)
  for(let i=-5;i<=5;i++)box(lot,0x373734,i*2,.002,-1,.024,.008,19)
  for(const side of [-1,1]){
    const x=side*6.6
    block(x,-9.45,8.6,1,3.7,brick)
    block(side*10.7,-1,1,17,1.35,brick)
    for(let j=0;j<10;j++)box(lot,0x372f29,x,1.5,-8.935,4.6,.052+j*.004,.06)
    box(lot,0x34393a,x,1.4,-8.86,4.75,2.8,.14)
    for(let j=0;j<12;j++)box(lot,0x515558,x,.15+j*.22,-8.76,4.6,.17,.09)
    box(lot,0xffce83,x,3.12,-8.72,1.05,.15,.18)
    for(let j=0;j<6;j++)box(lot,0x332e26,side*10.08,1,-8+j*2.65,.18,2,.2)
    if(leg===1)block(side*6.5,-1.7,7,1,1.45,0x7a5141)
    if(leg>=3)block(side*6.7,-2,4.4,1.45,1.18,0x795332)
  }
  // Curb drains, stained expansion joints and worn lane paint remain flat to
  // keep the traversable ground consistent with the collision map.
  for(const side of [-1,1]){
    for(let j=0;j<16;j++){
      const z=-8.4+j
      box(lot,0x766b5c,side*9.85,.049,z,.62,.1,.968)
      if(j%4===1){
        box(lot,0x272323,side*9.15,.007,z,.64,.02,.84)
        for(let k=-3;k<=3;k++)box(lot,0x58524a,side*9.15,.02,z+k*.108,.62,.016,.035)
      }
      if(leg>=3){
        box(lot,0xb48548,side*3.72,.012,z,.074,.015,.93)
        if(j%3===1)box(lot,0xaca181,side*6.4,.012,z,5.3,.014,.075)
      }
    }
    for(let j=0;j<4;j++){
      const z=-6+j*4
      box(lot,0x302f2d,side*5,.008,z,9.95,.009,.023)
      for(let k=0;k<7;k++){
        box(lot,0x655445,side*(8+.8*Math.cos(k*3+j)),.025,z+Math.sin(k+j),.12,.018,.064).rotation.y=k
      }
    }
    if(leg>=3){
      for(let i=-2;i<=2;i++){
        const x=side*6.7+i*.8
        box(lot,0x996e43,x,1.19,-2,.764,.05,1.4)
        for(const dz of [-.73,.73])box(lot,0x412f25,x,.59,-2+dz,.055,1.18,.04)
      }
      for(const offset of [-1.65,1.65])box(lot,0x463e37,side*6.7+offset,.61,-2,.14,1.25,1.51)
    }
    const light=new T.PointLight(side<0?0xffb465:0xffda94,17,8,2)
    light.position.set(side*6.6,3,-7.95)
    scene.add(light)
    for(const i of [-1,1]){
      const x=side*6.6+i*2.72
      box(lot,0xc58733,x,.48,-8.31,.21,.96,.21)
      box(lot,0x38342c,x,.76,-8.31,.22,.14,.22)
    }
  }
  const exitZ=depot?5.5:-7.7
  if(leg!==4){
    for(let j=-2;j<=2;j++)box(lot,0xe2b457,j*.83,.023,exitZ,.56,.022,.32)
    mark(lot,depot?'DEPOT ST':'ALLEY', '#ffe3a1',0,.036,exitZ+(depot?-.6:.6),2.64,.54,0,true)
  }else{
    block(0,-9.45,4.6,1,4,brick)
    mark(lot,'DELTA FREIGHT  41','#f1d291',0,3.15,-8.84,4.2,.5,0)
  }
  const van=leg===3?vehicle(['Freight','truck',0x6c817a,0x707876,'','',-1]).root:null
  const lamps=[]
  const cargo={x:8.35,z:-3.75,w:5.4,d:2,material:'metal'}
  if(van){
    scene.add(van);walls.push(cargo)
    for(const side of [-1,1]){
      const lamp=box(van,0xffffff,-2.74,.82,side*.68,.1,.22,.28)
      lamps.push(lamp)
      lamp.material=new T.MeshBasicMaterial({color:0xffebbc})
    }
  }
  const door=new T.Group(),bins=[],sheets=[]
  if(!leg){
    door.position.set(-3.9,0,-4);scene.add(door)
    box(door,0x45695f,.65,1.16,0,1.3,2.32,.14)
    block(-6.9,-4,6,.4,2.45,brick)
    mark(lot,'DINER', '#f4d596',-5,1.8,-3.76,1.35,.31,0)
    for(const x of [-1.65,1.65]){
      const bin=new T.Group()
      box(bin,0x405951,0,.51,0,.78,1,.78)
      box(bin,0x232d27,0,1.05,0,.88,.12,.86)
      bin.position.set(x,0,-2);scene.add(bin);bins.push(bin)
      walls.push({x,z:-2,w:1.25,d:.88,material:'metal'})
    }
  }
  const boots=new T.Group()
  if(leg===2){
    scene.add(boots)
    boots.position.set(1,0,-4.8)
    for(const side of [-1,1]){
      box(boots,0x312722,side*.19,.115,.08,.21,.23,.39,.04)
      box(boots,0x554739,side*.19,.44,0,.22,.51,.24)
    }
    box(boots,0x292421,0,.014,.24,.71,.01,.68)
    for(const z of [-3.35,.15]){
      box(lot,0x362c24,0,2.5,z,20,.034,.034)
      for(let i=-3;i<=3;i++){
        const sheet=box(scene,i%2?0x999884:0xb7b5ad,i*2.5,1.58,z,2.15,1.82,.05)
        sheet.material=sheet.material.clone()
        sheets.push(sheet)
      }
    }
  }
  batchRigid(lot)
  let runner,cook
  function prepare(create){
    if(leg<4)runner=create(crew[2],scene)
    if(!leg)cook=create(13,scene)
  }
  function reset(){return walls.slice()}
  function setup(state){
    state.civilians.length=0
    // The street's eastern ammo box would be inside the dock barricade.
    for(const [i,p] of state.pickups.entries())p.taken=!leg||i!==1
    if(!leg)for(const p of state.medical.supplies)p.taken=true
    Object.assign(state.player,{x:leg===4&&depot?-2.6:0,z:depot?-5.7:4.4})
    state.chase={hint:legs[leg].warning}
    state.protected=leg<4?[{x:0,z:depot?-1.3:1.3,hp:1}]:[]
    if(leg===1&&depot)state.foes[0].x=-3.6
    if(leg===4)state.foes[2].role='Runner'
    if(leg===2)state.foes[0].concealed='Hidden'
    for(const [i,a] of state.foes.entries()){
      a.cool=4+i*.9
      a.morale=leg===4&&i===1?6:4
    }
  }
  function step(state,dt,calm){
    const t=state.elapsed,clamp=n=>Math.max(0,Math.min(1,n))
    state.protected=[]
    if(runner){
      const z=(depot?-1:1)*(1.3-3.45*t)
      runner.model.visible=depot?z<6:z>-9
      if(runner.model.visible){
        runner.update(dt,0,z,depot?0:Math.PI,'Run',.04)
        state.protected.push({x:0,z,hp:1})
      }
    }
    if(cook){
      door.rotation.y=-1.45*clamp(t*2)
      const x=-3.25+clamp((t-.35)/4)*10.4
      cook.update(dt,x,-3.46,Math.PI/2,t<.35?'Look around':t<4.35?'Run':'Duck',.04)
      state.protected.push({x,z:-3.46,hp:1})
      for(const b of bins)b.rotation.z=-Math.sign(b.position.x)*1.53*clamp((t-.72)*3)
    }
    if(van){
      // Hold the truck while anyone is in the reversing lane.
      const next=Math.max(-7,cargo.x-dt*3.4)
      for(const lamp of lamps)lamp.visible=t>.6&&cargo.x>-7
      if(t<1.8)cargo.x=8.35
      else if(![state.player,...state.foes,state.police.partner].some(a=>a&&Math.abs(a.x-next)<3.1&&Math.abs(a.z-cargo.z)<1.4))cargo.x=next
      van.position.set(cargo.x,.05,cargo.z)
    }
    if(leg===2)boots.visible=!!state.foes[0].concealed
    for(const [i,s] of sheets.entries()){
      s.rotation.x=calm?0:Math.sin(t*2+i)*.09
      s.material.transparent=true
      const inFront=Math.abs(state.player.x-s.position.x)<1.55&&Math.abs(state.player.z-s.position.z)<2.35
      s.material.opacity=inFront?.12:t<2.6?.86:.24
    }
    const next=pursuitStep({...state.player,elapsed:t,police:state.police,result:state.result},leg,route)
    state.result=next.result
    state.chase.hint=next.hint
  }
  return {setup,prepare,step,reset}
}
