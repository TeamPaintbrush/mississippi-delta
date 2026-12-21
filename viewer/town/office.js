// The vehicle bay opens south onto Main Street, east of Canal Road.
export const transportBay={x:-38.45,z:-15.55,title:'Prisoner transport'}
export const intakeDoor={x:-36.65,z:-15,title:'Secure intake · Reception'}
export function inTransportBay(car){
  // Keep a walkable strip along the door even when the unit parks obliquely.
  const angle=car.angle??0
  const edge=car.x+Math.abs(Math.cos(angle))*(car.w??5)/2+Math.abs(Math.sin(angle))*(car.d??2)/2
  return edge<intakeDoor.x-.34&&Math.abs(car.x-transportBay.x)<1.25&&Math.abs(car.z-transportBay.z)<2.25
}
export function officeExterior(box,label,obstacle,place,light){
  place('CountyCrest',-30,6.78,-9.94)
  for(const s of [-1,1]){
    const x=-30+s*2.13
    place('EntryPier',x,.22,-8.62)
    box(x,2.91,-8.127,.237,.46,.034,light)
    obstacle(x,-8.62,.68,.68,4,'concrete')
    box(-30+s*5.65,2.21,-9.8,.69,4.24,.4,'brickDark')
    box(-30+s*5.65,4.18,-9.78,.83,.24,.56,'cream')
  }
  box(-30,4.25,-8.44,5.34,.37,.83,'cream')
  label('PUBLIC  ENTRANCE',-30,4.26,-8,4.93,.34,{size:154,lit:true})
  box(-30,.215,-8.82,3.57,.19,1.96,'concrete')
  // Keep the sidewalk continuous and the curb approach open for patrol cars.
  box(-40.4,.073,-15.55,8.72,.134,13.4,'road')
  for(const x of [-44.31,-40.76,-36.33])box(x,.149,-15.55,.105,.014,10.6,'cream')
  for(const x of [-42.54,transportBay.x]){
    box(x,.244,-19.71,1.92,.204,.23,'concrete')
    obstacle(x,-19.71,1.92,.23,.35,'concrete')
    box(x,.16,-18.44,2.7,.025,.14,'stripe')
    for(const side of [-1,1])box(x+side*.32,.157,-11.96,.14,.02,.93,'stripe',side*.81)
  }
  // A steel divider leaves space to exit either side of the cruiser.
  for(const x of [-44.43,-40.75,-36.21]){
    box(x,1.88,-20.9,.19,3.73,.19,'iron')
    box(x,3.74,-20.9,.36,.23,.36,light)
  }
  for(const z of [-20.9,-10.19]){
    box(-38.49,3.49,z,4.61,.65,.19,'iron')
    label('SECURE  INTAKE',-38.49,3.49,z+.11,4.4,.57,{lit:true,size:151})
    box(-38.49,3.13,z,2.82,.08,.18,light)
  }
  box(-42.53,3.49,-20.9,3.7,.65,.19,'iron')
  label('PATROL',-42.53,3.49,-20.79,3.58,.57,{lit:true,size:173})
  for(const x of [-40.75,-36.21]){
    box(x,1.79,-10.19,.23,3.39,.23,'iron')
    box(x,.61,-10.19,.3,.91,.3,'stripe')
    obstacle(x,-10.19,.3,.3,3.49,'metal')
  }
  for(const y of [.35,2.26]){
    box(-40.32,y,-20.9,8.4,.095,.16,'iron')
    box(-40.75,y,-15.53,.14,.095,10.72,'iron')
  }
  for(let i=0;i<37;i++)box(-44.43+i*.23,1.31,-20.9,.049,2.27,.049,'iron')
  for(let i=0;i<46;i++)box(-40.75,1.31,-20.9+i*.233,.047,2.27,.047,'iron')
  obstacle(-40.32,-20.9,8.4,.2,2.5,'metal')
  obstacle(-40.75,-15.53,.22,10.72,2.5,'metal')
  place('IntakeDoor',-36.14,0,-15,1,1,1,-Math.PI/2)
  box(-36.23,3.24,-15,.56,.16,2.86,light)
  label('BOOKING',-36.15,3.7,-15,2.83,.6,{rotation:-Math.PI/2,size:155,lit:true})
}
