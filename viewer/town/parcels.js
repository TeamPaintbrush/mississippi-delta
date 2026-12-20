// Local coordinates use the original building centre. Wings are part of the
// same address. Keeping separate rectangles leaves courtyards walkable.
export function wing(lot,shape,width,length,side=-1,end=-1){
  const [area,x,z,w,d]=lot
  return [area,x+(shape==='T'?0:side*(w-width)/2),z+end*(d+length)/2,width,length]
}

export function parcels(lots){
  const wings=[],parking=[]
  for(const lot of lots){
    const [area,x,z,,,name]=lot
    // A U of rooms around the courtyard, open to the south.
    if(name==='Motel')wings.push(wing(lot,'L',7,13,-1,1),wing(lot,'L',7,13,1,1))
    if(name==='Gas station')parking.push({x:x-9,z:z+3,spaces:3,drive:13,cars:[1]})
    if(area==='Industrial district'&&z< -85){
      if(x===-62||x===39)wings.push(wing(lot,'T',8,13))
      if(x===11)wings.push(wing(lot,'L',7,11,1))
    }
  }
  return {wings,parking}
}

export function buildWing(part,lit,obstacles,[,x,z,w,d]){
  obstacles.push({x,z,w,d,height:5.5,material:'concrete'})
  part(x,2.75,z,w,5.5,d,0x807568)
  part(x,5.5,z,w+.48,.32,d+.48,0x424949)
  part(x,6.04,z,2,.85,1.5,0x818784)
  for(let level=0;level<2;level++){
    const y=level*3
    for(const s of [-1,1])for(const offset of [-.25,.25]){
      const u=x+s*w/2,v=z+d*offset
      part(u,y+1.6,v,.16,1.44,1.88,0xe0ceb1)
      lit(u+s*.11,y+1.6,v,.08,1.25,1.69)
      part(u+s*.18,y+1.6,v,.07,1.31,.08,0x394343)
    }
  }
}

// The motor inn's footprint: rooms, then the lot out to the south.
export const MOTEL_LOT={x:210,z:18,w:52,d:44}

// One row of rooms on two floors, with the upstairs walkway. (ax,az) is the
// left end of the wall; (ux,uz) runs along it and (nx,nz) points outward.
function rooms(part,lit,obstacles,count,width,ax,az,ux,uz,nx,nz){
  const turn=Math.atan2(nx,nz)
  const at=(along,y,out,w,h,d,color)=>part(ax+ux*along+nx*out,y,az+uz*along+nz*out,w,h,d,color,turn)
  for(const y of [0,3.1])for(let i=0;i<count;i++){
    const u=(i+.5)*width
    at(u-.9,y+1.14,.08,1.1,2.28,.16,0x295155)
    at(u+.82,y+1.55,.08,1.7,1.5,.16,0xf3d7ad)
    lit(ax+ux*(u+.82)+nx*.18,y+1.55,az+uz*(u+.82)+nz*.18,uz?.06:1.5,1.3,uz?1.5:.06)
    at(u+.82,y+1.55,.24,.08,1.35,.05,0x523e34)
    at(u-.55,y+1.15,.19,.09,.09,.09,0xd8ac5d)
  }
  const length=count*width
  at(length/2,3.03,.8,length,.21,1.6,0x435356)
  at(length/2,4.06,1.54,length,.09,.1,0xf2dab8)
  for(let u=0;u<=length;u+=.55)at(u,3.6,1.54,.055,.94,.06,0x373531)
  for(let i=0;i<=count;i+=1){
    const px=ax+ux*i*width+nx*1.54,pz=az+uz*i*width+nz*1.54
    part(px,1.5,pz,.18,3,.18,0x4a4f4d)
    obstacles.push({x:px,z:pz,w:.2,d:.2,height:1})
  }
}

// Ground-floor doors and the way each faces, matching the rooms drawn below.
export function motelDoors([,x,z,w,d]){
  const face=z+d/2,inner=w/2-7
  const row=(count,width,ax,az,ux,uz,nx,nz)=>Array.from({length:count},(_,i)=>{
    const u=(i+.5)*width-.9
    return {x:ax+ux*u,z:az+uz*u,nx,nz}
  })
  return [...row(6,inner/3,x-inner,face,1,0,0,1),
    ...row(3,13/3,x-inner,face,0,1,1,0),...row(3,13/3,x+inner,face,0,1,-1,0)]
}

// The way in from the south road, and a service gap in each side wall.
export const MOTEL_GATE={x:210.5,z:MOTEL_LOT.z+MOTEL_LOT.d/2,w:9}
export const SIDE_GAP={z:24,w:6}

export function motel(part,lit,label,obstacles,car,[,x,z,w,d]){
  obstacles.push({x,z,w,d,height:6.9,material:'concrete'})
  part(x,3.25,z,w,6.5,d,0xc6a481)
  part(x,6.6,z,w+.55,.36,d+.55,0x454c47)
  for(const side of [-1,1]){
    const wx=x+side*(w/2-3.5),wz=z+d/2+6.5
    part(wx,6.02,wz,7.1,.5,13.1,0xc6a481)
  }
  const face=z+d/2,inner=w/2-7
  // Six rooms across the back and three down each wing, on both floors: 24.
  rooms(part,lit,obstacles,6,inner/3,x-inner,face,1,0,0,1)
  rooms(part,lit,obstacles,3,13/3,x-inner,face,0,1,1,0)
  rooms(part,lit,obstacles,3,13/3,x+inner,face,0,1,-1,0)
  label('BAYOU  MOTOR  INN',x,8.25,face+1.24,16,2.2,{bg:'#541816',color:'#ffb863',size:99,lit:true})
  label('BAYOU  MOTOR  INN',x,7.75,z-d/2,16,2.2,{bg:'#6a352a',rotation:Math.PI})
  // Stairs up to the walkway at both corners.
  for(const side of [-1,1]){
    const sx=x+side*(w/2+.95)
    for(let j=0;j<14;j++)part(sx,.11*(j+1),face+4.2-j*.34,1.74,.22*(j+1),.35,0x989186)
    obstacles.push({x:sx,z:face+2,w:1.74,d:4.8,height:3})
  }

  // Asphalt, with one proper drive in from the south road.
  const {x:cx,z:cz,w:lw,d:ld}=MOTEL_LOT
  part(cx,-.012,cz,lw,.03,ld,0x55534d)
  const gate=MOTEL_GATE
  part(gate.x,-.008,gate.z+8.5,gate.w,.03,17,0x55534d)
  for(let j=2;j<16;j+=4)part(gate.x,.012,gate.z+j,.14,.012,2,0xdcb361)
  const solid=(u,v,a,h,b,color,material='concrete')=>{
    part(u,h/2,v,a,h,b,color)
    obstacles.push({x:u,z:v,w:a,d:b,height:h,material})
  }
  // Parking bays and cars in two rows, with lanes between them for the fight.
  const paint=['#894434','#587469','#aaa690','#3d4f66','#8a7440']
  for(const [row,taken] of [[20,[0,2,3,4,9,11]],[33,[1,4,5,9,10,13]]]){
    for(let j=0;j<=14;j++)part(cx-22.4+j*3.2,.012,row,.09,.012,5.4,0xe7d7aa)
    for(let j=0;j<14;j++){
      const u=cx-20.8+j*3.2
      part(u,.08,row-2.32,1.85,.15,.21,0xb6a889)
      for(const s of [-1,1])part(u+s*.62,.16,row-2.32,.25,.02,.21,0xe9ad4e)
    }
    for(const j of taken){
      const u=cx-20.8+j*3.2,sedan=car(paint[j%paint.length],j%3===0?'pickup':j%3===1?'wagon':'parked')
      sedan.position.set(u,.045,row)
      sedan.rotation.y=(j%2?1:-1)*Math.PI/2
      obstacles.push({x:u,z:row,w:2,d:4.7,height:1.7,material:'metal'})
    }
  }
  // Cover: a drained pool behind a low wall, road barriers, planters,
  // ice machines and a dumpster.
  part(x,.02,10,9,.03,5,0x4d7f8c)
  for(const s of [-1,1]){
    solid(x+s*3.6,7,3,1,.35,0xd5cdbb)
    solid(x+s*3.6,13,3,1,.35,0xd5cdbb)
    solid(x+s*5.1,10,.35,1,4,0xd5cdbb)
    solid(x+s*10.5,14.5,2.6,.9,.8,0x8a7a62)
    part(x+s*10.5,1.15,14.5,2.3,.5,.55,0x55703f)
    solid(x+s*17,26.5,3.4,1,.65,0xb9b2a2)
    solid(x+s*6,27,3.4,1,.65,0xb9b2a2)
    solid(x+s*(inner-2.2),face+2.6,1.1,1.8,.9,0xd9d4c8,'metal')
  }
  solid(cx+23,3,3,1.6,1.8,0x3f5a45,'metal')
  // Block wall and iron rail around the lot.
  const wall=(x0,z0,x1,z1)=>{
    const u=(x0+x1)/2,v=(z0+z1)/2,a=Math.abs(x1-x0)||.45,b=Math.abs(z1-z0)||.45
    part(u,.55,v,a,1.1,b,0xa9937a)
    part(u,1.14,v,a+.1,.12,b+.1,0xd5cdbb)
    part(u,1.72,v,a>b?a:.08,.08,a>b?.08:b,0x2c322f)
    const posts=Math.ceil(Math.max(a,b)/1.3)
    for(let i=0;i<=posts;i++)part(x0+(x1-x0)*i/posts,1.48,z0+(z1-z0)*i/posts,.09,.62,.09,0x2c322f)
    obstacles.push({x:u,z:v,w:a,d:b,height:1.8,material:'concrete'})
  }
  const west=cx-lw/2,east=cx+lw/2,north=cz-ld/2,south=gate.z
  wall(west,north,x-w/2,north)
  wall(x+w/2,north,east,north)
  for(const u of [west,east]){
    wall(u,north,u,SIDE_GAP.z-SIDE_GAP.w/2)
    wall(u,SIDE_GAP.z+SIDE_GAP.w/2,u,south)
  }
  wall(west,south,gate.x-gate.w/2,south)
  wall(gate.x+gate.w/2,south,east,south)
  // Gateway: brick pillars carrying the name over the drive.
  for(const side of [-1,1]){
    const u=gate.x+side*(gate.w/2+.5)
    solid(u,south,1.1,4.6,1.1,0x6a352a,'concrete')
    part(u,4.75,south,1.35,.28,1.35,0xd5cdbb)
    lit(u,5.15,south,.5,.5,.5)
  }
  part(gate.x,4.25,south,gate.w,.2,.3,0x2c322f)
  for(const turn of [0,Math.PI])label('BAYOU MOTOR INN · VACANCY',gate.x,5,south+(turn?-.1:.1),gate.w,1.25,{bg:'#6c1018',color:'#ffaf72',lit:true,rotation:turn})
}

export function parkingLot(part,obstacles,car,{x,z,spaces,drive,cars}){
  const width=spaces*2.9
  part(x,.004,z+drive/2-1.5,width+.6,.024,drive+3,0x55534d)
  for(let j=0;j<=spaces;j++)part(x-width/2+j*2.9,.027,z,.084,.02,5.42,0xe7d7aa)
  for(let j=0;j<spaces;j++){
    const u=x-width/2+(j+.5)*2.9
    part(u,.13,z-2.33,1.7,.23,.23,0xb5a489)
    if(!cars.includes(j))continue
    const sedan=car(j===0?'#894434':j===1?'#587469':'#aaa690')
    sedan.position.set(u,.045,z+.21)
    sedan.rotation.y=(j%2?1:-1)*Math.PI/2
    obstacles.push({x:u,z:z+.21,w:2,d:4.7,height:1.7,material:'metal'})
  }
}
