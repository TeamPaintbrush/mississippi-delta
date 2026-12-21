// The cooler and bottle cases sit tight to the facade, clear of the door.
export function storeStock(place,label,obstacles,x,face,front,base,spread){
  const rotation=front===1?0:Math.PI
  for(const [name,offset,w,d,height] of [['IceBox',-spread,2,.99,1.67],['Returns',spread,1.1,.74,1.18]]){
    const u=x+front*offset,z=face+front*.82
    place?.(name,u,base,z,1,1,1,rotation)
    obstacles.push({x:u,z,w,d,height:height+base,material:name==='IceBox'?'metal':'wood'})
    if(name==='IceBox')label('I C E',u,base+1.34,z+front*.46,1.76,.32,{rotation,size:203,bg:'#dee3cc',color:'#305575'})
  }
}

// The approach from Main Street splits around a raised north-south island.
// The back apron lets either lane exit onto North Highway.
export function fuelStop(part,lit,label,obstacles,place,x,z,face){
  const red=0x9f3726,cream=0xe9d7ae,iron=0x393932
  const island=x+11
  const pad=(u,v,w,d,color)=>part(u,.001,v,w,.03,d,color)
  pad(x+.475,face+4.28,9.05,8.56,0x75746a)
  pad(island,z+1.9,12,19.2,0x66645b)
  pad(island+7.65,z-3.7,3.3,6.4,0x66645b)
  // A worn pedestrian crossing between the west parking bays and the store.
  for(let j=0;j<6;j++)part(x-5.45,.028,face+.36+j*.47,1.64,.016,.23,0xc4b999)
  for(let j=-2;j<=2;j++)part(island,.02,z+1+j*3.3,11.9,.006,.039,0x494640)
  for(const side of [-1,1]){
    part(island+side*2.85,.021,z,4.35,.012,10.5,0x918979)
    for(let j=-1;j<=1;j++)part(island+side*2.85,.029,z+j*3.42,4.35,.006,.047,0x665e54)
    part(island+side*1.04,.034,z,.105,.012,9.6,0xe7b956)
    part(island+side*3,.035,z+5.56,3.1,.015,.12,cream)
  }
  part(island,.113,z,1.57,.21,9.4,0xbba78b)
  obstacles.push({x:island,z,w:1.57,d:9.4,height:.22,material:'concrete'})
  for(const side of [-1,1]){
    const v=z+side*2.87
    place?.('Dispenser',island,.22,v,1,1,1,side*Math.PI/2)
    obstacles.push({x:island,z:v,w:.74,d:1.58,height:2.44,material:'metal'})
    for(const s of [-1,1]){
      lit(island+s*.4,1.99,v,.024,.13,.66)
      part(island+s*.52,.73,z+side*4.21,.17,1.04,.17,0xefaf35)
      part(island+s*.52,1.06,z+side*4.21,.18,.14,.18,iron)
    }
    part(island,2.09,z+side*1.16,.41,3.84,.41,cream)
    part(island,.73,z+side*1.16,.48,1.04,.48,red)
  }
  // Short roof leaves both dispensers visible from the gameplay camera.
  part(island,4,z,7.55,.34,4.26,red)
  part(island,4.21,z,7.62,.105,4.32,cream)
  place?.('Tin',island,4.31,z,.76,1,1.06,0,0,0xbdb7a0)
  for(const s of [-1,1]){
    lit(island+s*2,3.79,z,.36,.1,3.59)
    label('F U E L',island,4.04,z+s*2.17,3.14,.45,{rotation:s>0?0:Math.PI,bg:'#962d20',size:209,lit:true})
  }
  // Shopfront, lit valance and a freestanding price board by the parking bays.
  part(x,.096,face+1,10,.16,2.1,0xa4947f)
  storeStock(place,label,obstacles,x,face,1,.18,2.88)
  part(x,3.58,face+.31,9.61,1.19,.29,cream)
  label('BAYOU  QUICK  MART',x,3.58,face+.47,9.39,1.02,{bg:'#842e21',size:137,lit:true})
  for(let j=-9;j<=9;j++)part(x+j*.45,2.69,face+1.86,.45,.29,.11,j%2?red:cream)
  for(const side of [-1,1])lit(x+side*2.23,2.7,face+1.42,2.22,.095,.17)
  const pole=x-4.36,v=face+4.37
  part(pole,2.4,v,.22,4.8,.22,iron)
  part(pole,.26,v,1,.48,.88,0xbda98f)
  obstacles.push({x:pole,z:v,w:1,d:.88,height:4.8,material:'metal'})
  part(pole,4.16,v,3.04,2.33,.29,cream)
  for(const [title,y,bg] of [['BAYOU',4.79,'#932e20'],['REG   3.19',4.03,'#26342d'],['DIESEL   3.59',3.39,'#26342d']]){
    label(title,pole,y,v+.16,2.9,.61,{size:163,bg,lit:true})
  }
}
