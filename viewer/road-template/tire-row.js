import {PLAN} from '../mission-buildings/swamp-crossing/tire-and-junk-row/waves.js'

export const tireRow={
  plan:PLAN,
  routes:[
    [['Roadblock',-56,26,0,9],['Front counter',-66,9,.1,1.8]],
    [['Drive-through garage',-34,6,.1,5],['Junk Alley',-59,-11,0,6]],
    [['West maze entrance',11,-27,0,6],['South tire gap',26,-17,0,4]],
    [['Plate book · Office',-68.5,3,.1,1.75]]
  ],
  // Route B puts guards on the other side of the approach.
  posts:[
    {'2B':[-37,-4,0],'2C':[-13,-6,0],'2D':[-54,-11,0],'3E':[44,-12,0]},
    {'1A':[-47,18,0],'1B':[-54,12,0],'1C':[-39,14,0],
     '2A':[-34,4,.1],'2B':[-52,-20,0],'2C':[-29,-10,0],'2D':[-70,-11,0],
     '3A':[23,-22,0],'3B':[31,-25,0],'3C':[43,-29,0],'3E':[34,-12,0]}
  ]
}

export function tireObjective(s,p){
  const choices=tireRow.routes[s.wave].map(([name,x,z,y,r],route)=>{
    const distance=Math.hypot(x-p.x,z-p.z)
    return {name,x,z,y,route,distance,ready:distance<=r&&Math.abs(y-p.y)<.45}
  })
  choices.sort((a,b)=>a.distance-b.distance)
  return {...choices[0],hint:choices[1]?'Other way · '+choices[1].name:'Match the hijacked truck · MS 714'}
}
