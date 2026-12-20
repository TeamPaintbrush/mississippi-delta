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
    if(name==='Motel'){
      wings.push(wing(lot,'L',5,10,-1,1))
      parking.push({x:x+4,z:z+7.9,spaces:3,drive:8,cars:[0,2]})
    }
    if(name==='Gas station')parking.push({x:x-9,z:z+3,spaces:3,drive:13,cars:[1]})
    if(area==='Industrial district'&&z< -85){
      if(x===-62||x===39)wings.push(wing(lot,'T',8,13))
      if(x===11)wings.push(wing(lot,'L',7,11,1))
    }
  }
  return {wings,parking}
}

export function buildWing(part,lit,obstacles,[area,x,z,w,d]){
  const lodging=area==='Outskirts',h=lodging?6.5:5.5
  obstacles.push({x,z,w,d,height:h,material:'concrete'})
  part(x,h/2,z,w,h,d,lodging?0xb79370:0x807568)
  part(x,h,z,w+.48,.32,d+.48,0x424949)
  part(x,h+.54,z,2,.85,1.5,0x818784)
  for(let level=0;level<2;level++){
    const y=level*3
    for(const s of [-1,1])for(const offset of [-.25,.25]){
      const u=x+s*w/2,v=z+d*offset
      part(u,y+1.6,v,.16,1.44,1.88,0xe0ceb1)
      lit(u+s*.11,y+1.6,v,.08,1.25,1.69)
      part(u+s*.18,y+1.6,v,.07,1.31,.08,0x394343)
    }
    if(lodging){
      part(x,y+1.4,z+d/2,w+.04,.35,.1,0x416662)
      for(const s of [-1,1])part(x+s,y+1.55,z+d/2+.12,1,1.7,.15,0x314342)
    }
  }
}

export function motel(part,lit,label,obstacles,[,x,z,w,d]){
  const face=z+d/2
  obstacles.push({x,z,w,d,height:6.9,material:'concrete'})
  part(x,3.25,z,w,6.5,d,0xc6a481)
  part(x,6.6,z,w+.55,.36,d+.55,0x454c47)
  label('BAYOU  MOTOR  INN',x,7.15,face,10,1.42,{bg:'#6a352a'})
  for(const y of [0,3.1]){
    for(const u of [-4.4,0,4.4]){
      part(x+u-.96,y+1.14,face,1.2,2.28,.22,0x295155)
      part(x+u+.83,y+1.54,face,1.85,1.55,.23,0xf3d7ad)
      lit(x+u+.83,y+1.54,face+.14,1.64,1.36,.06)
      part(x+u+.83,y+1.54,face+.2,.08,1.4,.05,0x523e34)
    }
    part(x+2.5,y+3.03,face+.78,w-5,.21,1.65,0x435356)
  }
  for(let j=0;j<=20;j++)part(x-1.4+j*.39,3.6,face+1.48,.055,1,.06,0x373531)
  part(x+2.5,4.09,face+1.48,8,.09,.1,0xf2dab8)
  for(let j=0;j<14;j++)part(x+w/2+.87,.11*(j+1),face+1.25-j*.34,1.74,.22*(j+1),.35,0x989186)
  obstacles.push({x:x+w/2+.87,z:face-.96,w:1.74,d:4.8,height:3})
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
    sedan.rotation.y=Math.PI/2
    obstacles.push({x:u,z:z+.21,w:2,d:4.7,height:1.7,material:'metal'})
  }
}
