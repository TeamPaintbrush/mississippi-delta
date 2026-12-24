import * as T from 'three'
import {box,round,mark,part} from './parts.js'
import {batchRigid} from '../town/batch.js'
import {crews} from '../people/crews.js'
import {bloom,beacon,contactShadow} from './road-light.js'

export const fleet=[
  ['County cruiser','sedan',0x473931,0xe0c699,'SHERIFF','17'],
  ['Municipal interceptor','sedan',0x1b3455,0xeeeeea,'POLICE','32'],
  ['County utility SUV','suv',0x324738,0xe6daba,'SHERIFF','08'],
  ['Levee patrol pickup','truck',0x564134,0xdac492,'SHERIFF','41'],
  ['Prisoner transport','van',0x252e39,0xadb8bd,'TRANSPORT','06'],
  ['Unmarked sedan','sedan',0x696a66,0x505354,'',''],
  ['Highway interceptor','fastback',0x142135,0xf1ebd9,'PATROL','53'],
  ['County rescue pickup','rescue',0x842c25,0xffe6ae,'RESCUE','26']
]
// Road traffic and responders for the district grid. They are not selectable patrol units.
export const stateTrooper=['State trooper','fastback',0x2b3036,0xd8d2c2,'STATE','71']
export const olderSedan=['Older sedan','sedan',0x6d6a52,0x4c4a3c,'','',-1]
export const workVan=['Work van','van',0xc9c4b2,0x8d8a7c,'','',-1]
export const farmPickup=['Farm pickup','truck',0xb47037,0xd8ba89,'','',-1]
export const stationWagon=['Station wagon','wagon',0xaf4532,0x855038,'','',-1]
export const countyBus=['County bus','bus',0xe0c14c,0x30363a,'DELTA TRANSIT']
export const towTruck=['Moss 41 · Tow truck','tow']
export const ambulance=['County ambulance','ambulance',0xece9da,0xae302b,'','',-1]
export const delivery=['Delivery bike','bike',0x8a2f2a,0x30363a]
export const patrolBike=['Motor unit','bike',0x1d2a3f,0xe6e1d1,'POLICE','24']
export const coupe=['Delta coupe','fastback',0xd84223,0xd84223,'','',-1]
export const crewCars=crews.map((c,i)=>[c.name+' · '+['Pickup','Panel van','Utility SUV','Sedan'][i],
  ['truck','van','suv','sedan'][i],parseInt(c.colors[0],16),parseInt(c.colors[1],16),'','',i])

const black=0x191c20,metal=0x687074,chrome=0xafb3ac
// Side profiles run from tail to nose. Each level narrows toward the roof.
function shell(parent,color,levels){
  const points=[],indices=[]
  for(const [i,[y,a,b,d]] of levels.entries()){
    const k=i*4
    points.push(a,y,-d,a,y,d,b,y,d,b,y,-d)
    if(i)for(let j=0;j<4;j++){
      const u=k+j,v=k+(j+1)%4
      indices.push(u-4,v-4,v,u-4,v,u)
    }
  }
  const n=levels.length*4-4
  indices.push(0,2,1,0,3,2,n,n+1,n+2,n,n+2,n+3)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return part(parent,geo.toNonIndexed(),color,0,0,0)
}

export function vehicle(spec){
  const [name,kind,paint,trim,agency,unit,gang]=spec
  const fast=kind==='fastback',rescue=kind==='rescue',wagon=kind==='wagon'
  const van=kind==='van',truck=kind==='truck'||rescue,sedan=kind==='sedan'||fast
  const long=van||truck,marked=!!agency,police=gang===undefined
  const root=new T.Group(),body=new T.Group()
  root.name=name;root.add(body)
  contactShadow(root)
  const r=sedan||wagon?.35:.405,h=fast?.86:sedan||wagon?.94:1.1,roof=van?2.23:fast?1.36:sedan?1.49:wagon?1.56:1.82
  const back=truck?-.56:fast?-2:sedan?-1.68:-2.24
  const front=van?1.65:1.36,lip=fast?.78:sedan?.58:.32
  const lights=[],wheels=[],halos=[],strobes=[]
  const lens=color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0})
  const head=lens(0xffe3aa),tail=lens(0xbd2224)
  shell(body,paint,[[.27,-2.22,2.24,.84],[.43,-2.37,2.36,.94],[h-.12,-2.36,2.35,.94],[h,-2.22,2.19,.88]])
  const left=back+(fast?(police?1.02:1.34):sedan?.46:.09),right=front-lip
  const glass=new T.MeshStandardMaterial({color:0x263c50,roughness:.19,flatShading:true})
  const windows=shell(body,glass,[[h,back,front,.878],[roof-.055,left,right,.736]])
  windows.geometry.computeVertexNormals()
  // Keep glass separate from the diffuse rigid batch.
  root.add(windows)
  box(body,marked?0xeee9db:paint,(left+right)/2,roof,0,right-left+.09,.1,1.57,.045)
  if(fast){
    for(const s of [-1,1]){
      box(body,black,-2.1,h+.07,s*.58,.09,.14,.06)
      for(let i=0;i<4;i++)box(body,black,1.53+i*.105,h+.01,s*.38,.055,.02,.31)
    }
    box(body,paint,-2.1,h+.15,0,.21,.05,1.79,.02)
    box(body,black,2.32,.28,0,.22,.06,1.95)
    if(!police){
      const slope=Math.atan2(roof-.055-h,left-back)
      for(let i=1;i<=6;i++){
        const f=i/7
        box(body,black,back+f*(left-back),h+.035+f*(roof-.055-h),0,.13,.035,1.65-.2*f).rotation.z=slope
      }
      box(body,black,-2.39,.59,0,.035,.14,1.14)
      box(body,tail,-2.412,.59,0,.018,.05,1.1)
    }
  }
  box(body,black,0,.29,0,3.7,.15,1.68)
  box(body,black,2.349,h-.31,0,.06,.31,1.07)
  for(let i=0;i<5;i++)box(body,metal,2.386,h-.44+i*.063,0,.014,.018,1)
  box(body,metal,2.35,.385,0,.13,.11,1.81,.03)
  box(body,metal,-2.34,.385,0,.13,.11,1.81,.03)
  box(body,0xdad5bc,-2.38,.62,0,.033,.149,.37)
  const mid=(roof+h)/2
  for(const s of [-1,1]){
    if(wagon||kind==='suv'){
      box(body,black,-.56,roof+.12,s*.62,2.72,.06,.06)
      for(const x of [-1.76,.62])box(body,metal,x,roof+.1,0,.09,.07,1.36)
      box(body,paint,-1.33,mid,s*.816,.08,roof-h,.06)
    }
    box(body,metal,(left+right)/2,roof-.048,s*.753,right-left,.025,.044)
    box(body,black,2.351,h-.24,s*.714,.048,.205,.385,.019)
    box(body,chrome,2.36,h-.13,s*.714,.038,.021,.37)
    halos.push([bloom(body,0xffefcd,2.41,h-.18,s*.72,1.54),bloom(body,0xff2225,-2.42,h-.23,s*.74,1.42)])
    box(body,head,2.354,h-.24,s*.717,.04,.155,.332,.018)
    box(body,tail,-2.364,h-.29,s*.741,.04,.25,.266,.016)
    box(body,black,.91,h+.08,s*.975,.18,.11,.27,.036)
    box(body,chrome,.818,h+.08,s*1.02,.019,.077,.149)
    box(body,black,0,.345,s*.945,2.36,.105,.045)
    box(body,metal,0,h-.044,s*.929,3.79,.017,.021)
    box(body,0xd67c2a,2.18,h-.26,s*.944,.169,.063,.016)
    box(body,0x981b1c,-2.21,h-.26,s*.944,.177,.084,.016)
    box(body,trim,0,h-.337,s*.944,2.34,.444,.018)
    box(body,paint,0,h-.516,s*.956,2.32,.04,.012)
    for(const x of truck?[-.28]:fast?[-.72]:[-1.01,-.14]){
      box(body,black,x,h-.295,s*.959,.015,.51,.01)
      box(body,black,x+.157,h-.155,s*.968,.171,.033,.028)
    }
    for(const x of [(back+left)/2,-.14,front-lip/2]){
      const post=box(body,paint,x,mid,s*.812,.096,roof-h,.052)
      post.rotation.x=-s*.2
      const rake=x>0?lip:x<-.25?back-left:0
      post.rotation.z=Math.atan(rake/(roof-h))
      post.scale.y=Math.hypot(1,rake/(roof-h))
    }
    if(van){
      box(body,paint,-1.19,mid,s*.826,2.08,roof-h,.134)
      box(body,black,-1.44,mid+.1,s*.9,1.14,.48,.025)
      if(police)for(let i=0;i<7;i++)box(body,metal,-1.94+i*.166,mid+.1,s*.924,.026,.49,.026)
    }
    if(marked){
      mark(body,agency,'#22282c',.237,h-.336,s*.966,1.28,.218,s<0?Math.PI:0)
      round(body,0xbb8a40,-.699,h-.336,s*.966,.158,.02,'z')
      round(body,paint,-.699,h-.336,s*.984,.113,.02,'z')
      mark(body,unit,'#fff3ce',-.699,h-.336,s*1.002,.36,.112,s<0?Math.PI:0)
      box(body,black,2.435,.736,s*.453,.119,.712,.082,.02)
    }else if(!police){
      for(let j=0;j<=gang;j++)box(body,paint,.47+j*.128,h-.3,s*.963,.06,.28,.02).rotation.z=-.3
    }
    if(truck){
      box(body,paint,-1.409,h+.129,s*.833,1.68,.28,.104)
      box(body,black,-1.409,h+.283,s*.833,1.69,.031,.113)
    }
    for(const x of [-1.62,1.61]){
      for(let j=0;j<7;j++){
        const a=(j+.5)*Math.PI/7
        box(body,black,x+(r+.035)*Math.cos(a),r+(r+.035)*Math.sin(a),s*.951,.054,.21,.028).rotation.z=a
      }
      const wheel=new T.Group()
      wheel.position.set(x,r,s*.866);root.add(wheel)
      round(wheel,black,0,0,0,r,.23,'z')
      round(wheel,metal,0,0,s*.117,r*.64,.023,'z')
      round(wheel,black,0,0,s*.133,r*.49,.017,'z')
      for(let i=0;i<5;i++)box(wheel,chrome,0,0,s*.148,r*.94,.028,.013).rotation.z=i*Math.PI/5
      round(wheel,metal,0,0,s*.156,.077,.024,'z')
      batchRigid(wheel);wheels.push(wheel)
    }
  }
  if(van){
    for(const s of [-1,1]){
      box(body,paint,-2.224,mid,s*.411,.094,roof-h,.802)
      box(body,black,-2.276,mid+.128,s*.411,.022,.453,.547)
      box(body,metal,-2.294,mid-.284,s*.127,.052,.135,.039)
    }
  }
  if(rescue){
    box(body,paint,-1.41,1.41,0,1.68,.79,1.82,.06)
    for(const s of [-1,1]){
      box(body,chrome,-1.42,1.44,s*.917,1.49,.58,.04)
      for(let i=0;i<6;i++)box(body,metal,-1.42,1.2+i*.09,s*.94,1.44,.018,.01)
      box(body,0xf1b334,-1.39,1.86,s*.56,1.42,.1,.16,.035)
      box(body,black,-2.27,1.39,s*.4,.05,.62,.71)
      for(let i=0;i<4;i++)box(body,0xffbc45,-2.3,1.23+i*.12,s*.4,.02,.061,.69).rotation.x=s*.39
    }
    for(let i=0;i<6;i++)box(body,metal,-2+i*.23,1.86,0,.055,.05,1.07)
  }else if(truck){
    box(body,black,-1.4,h+.014,0,1.62,.04,1.59)
    box(body,paint,-2.2,h+.14,0,.11,.28,1.72)
    box(body,metal,-.824,h+.16,0,.43,.31,1.53,.03)
  }
  if(marked){
    const bar=right-.23
    mark(body,unit,'#122138',(left+bar-.12)/2,roof+.057,0,Math.min(1.34,bar-left-.2),.94,0,true)
    box(body,black,bar,roof+.094,0,.242,.068,1.46)
    for(const s of [-1,1]){
      box(body,trim,-2.37,h-.31,s*.41,.03,.08,.39)
      box(body,black,left+.11,roof+.092,s*.66,.1,.084,.085)
      round(body,black,left+.11,roof+.27,s*.66,.012,.34)
    }
    for(const y of [.54,.87])box(body,black,2.473,y,0,.07,.062,1.26)
  }
  if(police)for(const s of [-1,1]){
    const m=lens(s>0?0x134dff:0xe72121)
    lights.push(m)
    strobes.push(bloom(body,m.color,marked?right-.23:1.37,marked?roof+.25:h+.15,s*.4,marked?2.65:1.25))
    box(body,m,marked?right-.23:1.302,marked?roof+.174:h+.083,s*.35,marked?.211:.064,marked?.104:.04,marked?.6:.19,.015)
    if(marked){
      box(body,m,2.401,h-.27,s*.28,.03,.074,.24)
      box(body,m,-2.375,h-.17,s*.43,.04,.075,.21)
    }
  }
  if(long)root.scale.x=1.1
  batchRigid(body)
  function update(time,speed,dt,night,on,reduced,controls,wet=0){
    const steer=controls?.steer??0
    for(const wheel of wheels){
      wheel.rotation.z-=speed*dt/r
      if(wheel.position.x>0){
        const target=-steer*.48
        wheel.rotation.y+=(target-wheel.rotation.y)*(1-Math.exp(-14*dt))
      }
    }
    head.emissiveIntensity=.14+night*1.85
    const braking=controls&&(controls.brake||controls.throttle*speed<0)
    tail.emissiveIntensity=braking?3.6:.2+night
    for(const [front,rear] of halos){
      front.opacity=night*(.62+.22*wet)
      rear.opacity=braking?.95:night*.48
    }
    lights.forEach((m,i)=>{
      const strength=on?beacon(time,i,reduced):0
      m.emissiveIntensity=strength*3.8
      strobes[i].opacity=strength*(.75+.22*wet)
    })
  }
  return {root,update,width:long?5.55:4.99}
}
