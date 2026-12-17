// Original adult cast. Keep street IDs 0–29 stable for mission and dialogue scripts.
export const crews=[
  {name:'Levee Kings',colors:['973f38','392c2e','e1ac69'],base:'Floodwall garage',style:'Oxide red · leather and brass',members:[
    ['Otis Vale','Boss','brim','Revolver',0,1.06,1.15,1,'Measured',8,5,10],
    ['June Pike','Lookout','cap','Compact pistol',1,.96,.89,0,'Restless',10,9,4],
    ['Mack Bell','Enforcer','vest','Pump shotgun',0,1.09,1.24,2,'Defiant',6,4,8],
    ['Kit Crane','Wheelman','shades','Service pistol',1,1.01,.96,1,'Coolheaded',7,8,6]]},
  {name:'Black Bayou Reapers',colors:['355d80','212d41','b4d3d8'],base:'Cold storage pier',style:'River blue · canvas and silver',members:[
    ['Vera Holt','Boss','shades','Service pistol',1,1.04,1,0,'Calculating',9,6,10],
    ['Sol Dean','Courier','bag','Compact pistol',0,.97,.91,2,'Impatient',6,10,3],
    ['Della Rusk','Guard','float','Carbine',1,.99,1.12,1,'Protective',8,6,7],
    ['Clay Winn','Dockhand','work','Pump shotgun',0,1.03,1.19,0,'Guarded',5,7,5]]},
  {name:'Gator Boys',colors:['516537','2d3528','cfb881'],base:'Old hunting lodge',style:'Moss green · waxed field gear',members:[
    ['Russ Cade','Boss','vest','Hunting rifle',0,1.02,1.22,2,'Patient',9,4,10],
    ['Mina Weeks','Scout','brim','Carbine',1,.94,.89,1,'Vigilant',10,9,6],
    ['Finn Lowe','Poacher','waders','Pump shotgun',0,1.07,1,0,'Wary',8,7,4],
    ['Ada Flint','Fence','bag','Revolver',1,1.01,1.08,2,'Persuasive',7,5,8]]},
  {name:'Piney Woods Outlaws',colors:['b56a2d','38322d','f2cd81'],base:'Freight depot',style:'Burnt orange · denim and iron',members:[
    ['Inez Byrd','Boss','brim','Revolver',1,1.03,1.08,1,'Unflappable',8,6,10],
    ['Wes Fry','Mechanic','work','Service pistol',0,1,1.13,0,'Skeptical',6,5,6],
    ['May Vick','Runner','cap','Compact pistol',1,.92,.94,2,'Nervous',7,10,3],
    ['Len Cross','Muscle','vest','Carbine',0,1.1,1.23,1,'Abrasive',5,6,7]]}
]
export const members=crews.flatMap(({name:crew,colors,style,base:location,members},gang)=>
  members.map(([name,rank,look,gun,base,height,width,tone,personality,awareness,speed,influence],slot)=>{
    const index=30+gang*4+slot
    return {index,group:8+gang,number:String(index+1),id:name.toLowerCase().replace(' ','-'),
      name,rank,crew,colors,gang,gun,base,height,width,tone,personality,awareness,speed,influence,
      location,look,note:style,hair:['524137','291e19','312725','846752'][(slot+gang)%4],
      shirt:slot===2?colors[1]:colors[0],pants:colors[1],accent:slot===0?colors[1]:colors[0],
      routine:[['Talk','Look around','Sit'],['Walk','Look around','Run'],['Work','Walk','Look around'],['Sit','Work','Talk']][slot]}
  }))
export const suspects=[
  ['Independent rider','Pump shotgun',6,7,5],['Dealer','Compact pistol',8,9,4],
  ['Poacher','Hunting rifle',9,5,3],['Driver','Service pistol',7,8,6]
].map(([rank,gun,awareness,speed,influence])=>({rank,gun,awareness,speed,influence}))
