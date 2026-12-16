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
  function exhibit(name,source,y,size){
    const scene=new T.Scene()
    const sun=new T.DirectionalLight(0xffe7cc,2)
    sun.position.set(5,8,4)
    const object=source.clone()
    object.position.set(0,0,0)
    scene.add(object,sun,new T.HemisphereLight(0xffffed,0x888888,1.8))
    items.push({name,scene,x:0,y,z:0,size})
  }
  exhibit('County cruiser',world.patrol,.85,6)
  exhibit('Pickup',world.pickup,.85,6)
  exhibit('Street bench',world.sampleBench,.6,3)
  const gear=wardrobe(clone(templates[0].scene),'SHERIFF')
  exhibit('Patrol vest',gear.vest,.23,.7)
  exhibit('Field pouch',gear.pouch,.01,.59)
  exhibit('Station wagon',world.wagon,.85,6)
  items.push({name:'Sheriff’s office · Floor plan',scene:office.scene,x:0,y:0,z:0,size:32})
  for(const room of office.places.slice(0,-1)){
    items.push({...room,name:room.title,scene:office.scene,y:.6,size:10})
  }
  for(const diner of [false,true]){
    const shop=makeShop(diner)
    items.push({name:shop.title,scene:shop.scene,x:0,y:1,z:0,size:17})
  }
  for(const place of world.places){
    items.push({...place,name:place.title,scene:street,y:2,size:22})
  }
  let t=0
  return {items,update(item,dt,night,rain){
    t+=dt
    if(item.scene===street){
      world.pickup.position.set(t*4%120-60,.04,1.65)
      world.wagon.position.set(60-t*5.1%120,.04,-1.9)
      weather.update(t,dt,item,night,rain,true,true)
    }
  }}
}
