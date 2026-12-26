import {PLAN} from '../mission-buildings/swamp-crossing/hunting-lodge/waves.js'

// Approach points in the compound's local coordinates. Each new scene starts on foot.
export const lodge={
  plan:PLAN,
  steps:[
    ['South gate',8,94,0,19,'Get past the wrecks. Watch the south tower.'],
    ['Cabin yard',2,30,0,12,'Clear the dog run and the crew lodge balcony.'],
    ['Waterfront',17,-43,0,15,'Watch both banks. The boat crew has landed.'],
    ['Inside Cade’s lodge',-2,-19,.57,6,'Clear both floors. Wound Cade to demand surrender.'],
    ['Gun room · Hijack list',6,-26,.57,2.6,'Secure the list or burn it to protect the deputies.']
  ],
  // Meet the flankers along their routes. Keep the high sentries on their decks.
  posts:{
    '1A':[13,84,0],'1B':[1,64,0],'1D':[21,61,0],'1E':[23,74,0],
    '2A':[-16,30,0],'2B':[22,26,0],'2C':[-8,24,0],'2D':[16,6,0],'2E':[-34,-11.6,3.48],
    '3A':[-16,-37,0],'3B':[-10,-48,0],'3C':[2,-54,0],'3E':[36,-39,0],'3F':[22,-32,0]
  }
}
export function objective(s,p){
  const [name,x,z,y,r,hint]=lodge.steps[s.wave]
  const distance=Math.hypot(x-p.x,z-p.z)
  const inside=s.wave<3||(p.z<-16.2&&Math.abs(p.y-y)<.4)
  return {name,x,z,y,hint,distance,ready:inside&&distance<=r}
}
export function outcome(s){
  const cade={Arrested:'Cade in custody · Statement pending',Down:'Cade down · County review',Deal:'Deal with Cade · Exposure risk'}
  return cade[s.cade]||'Find Russ Cade'
}
