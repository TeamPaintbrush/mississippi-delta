import * as T from 'three'
import {box,round,mark,part} from './parts.js'
import {batchRigid} from '../town/batch.js'
import {crews} from '../people/crews.js'

export const fleet=[
  ['County cruiser','sedan',0x473931,0xe0c699,'SHERIFF','17'],
  ['Municipal interceptor','sedan',0x1b3455,0xeeeeea,'POLICE','32'],
  ['County utility SUV','suv',0x324738,0xe6daba,'SHERIFF','08'],
  ['Levee patrol pickup','truck',0x564134,0xdac492,'SHERIFF','41'],
  ['Prisoner transport','van',0x252e39,0xadb8bd,'TRANSPORT','06'],
  ['Unmarked sedan','sedan',0x696a66,0x505354,'','']
]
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
  const van=kind==='van',truck=kind==='truck',sedan=kind==='sedan'
  const long=van||truck,marked=!!agency,police=gang===undefined
  const root=new T.Group(),body=new T.Group()
  root.name=name;root.add(body)
  const r=sedan?.35:.405,h=sedan?.94:1.1,roof=van?2.23:sedan?1.49:1.82
  const back=truck?-.56:sedan?-1.68:-2.24
  const front=van?1.65:1.36,lip=sedan?.58:.32
  const lights=[],wheels=[]
  const lens=color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0})
  const head=lens(0xffe3aa),tail=lens(0xbd2224)
  shell(body,paint,[[.27,-2.22,2.24,.84],[.43,-2.37,2.36,.94],[h-.12,-2.36,2.35,.94],[h,-2.22,2.19,.88]])
  shell(body,0x263438,[[h,back,front,.878],[roof-.055,back+(sedan?.46:.09),front-lip,.736]])
  const left=back+(sedan?.46:.09),right=front-lip
  box(body,paint,(left+right)/2,roof,0,right-left+.09,.1,1.57,.045)
  box(body,black,0,.29,0,3.7,.15,1.68)
  box(body,black,2.349,h-.31,0,.06,.31,1.07)
  for(let i=0;i<5;i++)box(body,metal,2.386,h-.44+i*.063,0,.014,.018,1)
  box(body,metal,2.35,.385,0,.13,.11,1.81,.03)
  box(body,metal,-2.34,.385,0,.13,.11,1.81,.03)
  box(body,0xdad5bc,-2.38,.62,0,.033,.149,.37)
  const mid=(roof+h)/2
  for(const s of [-1,1]){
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
    for(const x of truck?[-.28]:[-1.01,-.14]){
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
  if(truck){
    box(body,black,-1.4,h+.014,0,1.62,.04,1.59)
    box(body,paint,-2.2,h+.14,0,.11,.28,1.72)
    box(body,metal,-.824,h+.16,0,.43,.31,1.53,.03)
  }
  if(marked){
    mark(body,unit,'#f0e8d6',truck?-.18:-.55,roof+.057,0,1.05,.54,0,true)
    box(body,black,.34,roof+.094,0,.242,.068,1.36)
    for(const y of [.54,.87])box(body,black,2.473,y,0,.07,.062,1.26)
  }
  if(police)for(const s of [-1,1]){
    const m=lens(s>0?0x134dff:0xe72121)
    lights.push(m)
    box(body,m,marked?.34:1.302,marked?roof+.174:h+.083,s*.35,marked?.211:.064,marked?.104:.04,marked?.6:.19,.015)
  }
  if(long)root.scale.x=1.1
  batchRigid(body)
  function update(time,speed,dt,night,on,reduced,controls){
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
    lights.forEach((m,i)=>m.emissiveIntensity=on?(reduced?1.25:Math.floor(time*4)%2===i?3.8:.15):0)
  }
  return {root,update,width:long?5.55:4.99}
}
