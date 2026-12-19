// What a gunman carries decides how he fights. damage is per round, wind is the aiming
// warning, keep is the distance he likes, burst rounds leave .12 seconds apart.
export const arms={
  'Compact pistol':{sound:'compact',damage:6,wind:.5,cool:.7,capacity:6,reload:1.3,range:13,keep:5,impulse:.8},
  'Service pistol':{sound:'service',damage:8,wind:.6,cool:.95,capacity:5,reload:1.65,range:15,keep:5.5,impulse:1},
  Revolver:{sound:'revolver',damage:12,wind:.75,cool:1.4,capacity:6,reload:2.2,range:15,keep:6,impulse:1.5},
  'Pump shotgun':{sound:'shotgun',damage:22,wind:.75,cool:1.7,capacity:4,reload:2,range:9,keep:3.5,impulse:2,tag:'SHOTGUN',pump:.55},
  Carbine:{sound:'carbine',damage:5,wind:.7,cool:1.7,capacity:15,reload:2,range:17,keep:7,impulse:.7,burst:3,tag:'CARBINE'},
  'Hunting rifle':{sound:'rifle',damage:20,wind:1.3,cool:2.6,capacity:4,reload:2.4,range:26,keep:10,impulse:1.8,tag:'RIFLE'}
}
// Heavier guns come out as the chase goes on.
const issue=[
  ['Compact pistol','Service pistol','Revolver','Service pistol'],
  ['Compact pistol','Service pistol','Revolver','Pump shotgun'],
  ['Service pistol','Carbine','Compact pistol','Pump shotgun','Revolver'],
  ['Carbine','Service pistol','Pump shotgun','Compact pistol','Hunting rifle','Revolver'],
  ['Pump shotgun','Carbine','Service pistol','Hunting rifle','Revolver','Carbine','Compact pistol']
]
export const gunFor=(leg,i)=>issue[leg][i%issue[leg].length]
export function arm(a,name){
  const gun=arms[name]
  return Object.assign(a,{arm:gun,weapon:name,capacity:gun.capacity,ammo:gun.capacity,recoil:gun.impulse})
}
