import {fleet,crewCars,vehicle,coupe,stateTrooper,olderSedan,workVan,farmPickup,stationWagon,countyBus,delivery,patrolBike,towTruck,ambulance} from '../fleet/vehicles.js'
import {roadVehicle} from '../fleet/riders.js'
import {supplies,motorcycle,helicopter} from './collection.js'
import {makeShop} from '../town/shops.js'
import * as T from 'three'
import {makeWorld} from '../town/world.js'
import {makeStation} from '../town/station.js'
import {makeWeather} from '../town/weather.js'
import {wardrobe} from '../people/clothing.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

export function studio(renderer,templates){
  const street=new T.Scene(),world=makeWorld(street),office=makeStation()
  const weather=makeWeather(street,renderer,world,{thunder(){},trainHorn(){}},()=>{})
  const items=[]
  function exhibit(name,source,y,size,category=1,update){
    const scene=new T.Scene()
    const sun=new T.DirectionalLight(0xffe7cc,2)
    sun.position.set(5,8,4)
    const object=update?source:source.clone()
    object.position.set(0,0,0)
    scene.add(object,sun,new T.HemisphereLight(0xffffed,0x888888,1.8))
    items.push({name,scene,x:0,y,z:0,size,category,update})
  }
  for(const spec of [...fleet,...crewCars,coupe,stateTrooper,olderSedan,workVan,farmPickup,stationWagon,countyBus,delivery,patrolBike,towTruck,ambulance]){
    const v=roadVehicle(spec)
    exhibit(spec[0],v.root,1,spec[1]==='bus'?13:spec[1]==='bike'?3.4:6.65,1,(t,dt)=>v.update(t,0,dt,.35,true,true))
  }
  for(const [name,build,size,y] of [['Patrol motorcycle',motorcycle,3,.68],['Police helicopter',helicopter,16,1.7]]){
    const model=new T.Group()
    const animate=build(model)
    exhibit(name,model,y,size,1,animate)
  }
  for(const [name,build] of supplies){
    const model=new T.Group()
    build(model)
    const bounds=new T.Box3().setFromObject(model)
    const dims=bounds.getSize(new T.Vector3())
    const center=bounds.getCenter(new T.Vector3())
    exhibit(name,model,center.y,Math.max(dims.x,dims.y,dims.z)*1.55,4)
  }
  exhibit('Pickup',world.pickup,.85,6)
  exhibit('Street bench',world.sampleBench,.6,3)
  const gear=wardrobe(clone(templates[0].scene),'SHERIFF')
  exhibit('Patrol vest',gear.vest,.23,.7,4)
  exhibit('Field pouch',gear.pouch,.01,.59,4)
  exhibit('Station wagon',world.wagon,.85,6)
  items.push({name:'Sheriff’s office · Floor plan',category:2,scene:office.scene,x:0,y:0,z:0,size:32})
  for(const room of office.places.slice(0,-1)){
    items.push({...room,name:room.title,category:2,scene:office.scene,y:.6,size:10})
  }
  for(const diner of [false,true]){
    const shop=makeShop(diner)
    items.push({name:shop.title,category:2,scene:shop.scene,x:0,y:1,z:0,size:17})
  }
  for(const place of world.places){
    items.push({...place,name:place.title,category:3,scene:street,y:2,size:22})
  }
  let t=0
  return {items,update(item,dt,night,rain){
    t+=dt
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)item.update?.(t,dt)
    if(item.scene===street){
      world.pickup.position.set(t*4%120-60,.04,1.65)
      world.wagon.position.set(60-t*5.1%120,.04,-1.9)
      weather.update(t,dt,item,night,rain,true,true)
    }
  }}
}
