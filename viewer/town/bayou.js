import * as T from 'three'
import layout from './layout.json' with {type:'json'}
export const buildingCount=layout.lots.length
const {roads,lots,bayou,oxbow}=layout
const segments=(line,fn)=>{
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i]
    fn((x+a)/2,(z+b)/2,Math.hypot(a-x,b-z),Math.atan2(z-b,a-x))
  }
}
const links=roads.flatMap(([name,width,line])=>line.slice(1).map(([a,b],i)=>{
  const [x,z]=line[i],u=a-x,v=b-z
  return {name,width,x,z,u,v,len:u*u+v*v}
}))
function nearRoad(x,z,margin){
  return links.find(r=>{
    const dx=x-r.x,dz=z-r.z,t=Math.max(0,Math.min(1,(dx*r.u+dz*r.v)/r.len))
    return (dx-t*r.u)**2+(dz-t*r.v)**2<(r.width/2+margin)**2
  })
}
export function locationName({x,z}){
  const street=nearRoad(x,z,2)
  if(street)return street.name
  if(z< -48)return 'Industrial district'
  if(x>129)return 'Outskirts'
  if(x< -112)return 'Forgotten streets'
  if(z>87)return 'Old neighborhood'
  return z>41?'The bayou':'Bayou Main Street'
}

export function extendTown(root,obstacles,label,water){
  // Batch repeated architecture by area so distant streets can be culled.
  const batches=new Map(),matrix=new T.Object3D()
  const solid=new T.MeshStandardMaterial({roughness:.84})
  const shapes=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0)]
  function part(x,y,z,w,h,d,color,angle=0,pitch=0,shape=0){
    const key=[Math.floor(x/64),Math.floor(z/64),shape].join('/')
    if(!batches.has(key))batches.set(key,{shape,items:[]})
    matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.set(pitch,angle,0,'YXZ')
    matrix.updateMatrix()
    batches.get(key).items.push([matrix.matrix.clone(),new T.Color(color)])
  }
  part(0,-.32,5,660,.5,540,0x687047)
  const crossings=[[-50,70],[52,67]]
  const banks=new T.InstancedMesh(shapes[0],water,bayou.length+oxbow.length-2)
  let strip=0
  for(const [line,width] of [[bayou,18],[oxbow,13]]){
    segments(line,(x,z,len,angle)=>{
      matrix.position.set(x,-.04,z);matrix.rotation.set(0,angle,0);matrix.scale.set(len+1.5,.06,width)
      matrix.updateMatrix();banks.setMatrixAt(strip++,matrix.matrix)
    })
    // Sample across the channel, leaving just the two deck openings.
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i]
      const steps=Math.ceil(Math.hypot(a-x,b-z))
      for(let j=0;j<steps;j++){
        const cx=x+(a-x)*j/steps,cz=z+(b-z)*j/steps
        if(line===bayou){
          if(!crossings.some(([edge])=>Math.abs(cx-edge)<3.7))
            obstacles.push({x:cx,z:cz,w:1.2,d:width*Math.hypot(a-x,b-z)/(a-x),height:0})
        }else obstacles.push({x:cx,z:cz,w:width,d:width,height:0})
      }
    }
  }
  root.add(banks)
  for(const [x,z,w,d] of [[205,22,50,30],[230,115,46,32],[-150,-150,58,36],[40,-170,50,30],[-210,-70,40,28]]){
    for(let i=-w/2;i<w/2;i+=1.3){
      part(x+i,.01,z,.63,.16,d,0x7e8645)
      part(x+i+.5,0,z,.38,.14,d,0x745d3d)
    }
  }
  for(const [name,width,line] of roads)segments(line,(x,z,len,angle)=>{
    const lane=width<5,level=width===10.8?.022:width===8?.018:lane?.008:.014
    part(x,level-.04,z,len+.55,.08,width+1.1,0x897d5d,angle)
    part(x,level-.014,z,len+.3,.04,width,lane?0xa49370:0x464642,angle)
    if(width>=8)for(let i=2;i<len;i+=5){
      const a=x+(i-len/2)*Math.cos(angle)
      if(name==='Main Street'&&Math.abs(a)<64)continue
      part(a,.041,z-(i-len/2)*Math.sin(angle),2,.009,.13,0xdcb361,angle)
    }
  })
  for(const [x,z] of crossings){
    for(let i=-13;i<=13;i++)part(x,.052,z+i,7,.09,.96,i%2?0x80644c:0x705543)
    for(const side of [-1,1]){
      const edge=x+side*3.4
      for(let i=-12;i<=12;i+=3)part(edge,.51,z+i,.23,1.18,.24,0x523f32)
      part(edge,.91,z,.17,.2,26,0xb79e74)
      obstacles.push({x:edge,z,w:.2,d:26,height:1})
    }
  }
  for(const z of [-52.8,-51.2])part(0,.09,z,530,.12,.12,0x51483e)
  for(let x=-264;x<265;x+=1.4)part(x,.02,-52,.28,.09,2.6,0x544334)
  const shops=['DELTA FEED','RIVER BANK','LARK PHARMACY','POST OFFICE','HARDWARE','LAUNDRY','BARBER','RECORDS','MARKET','BAKERY','CAFÉ','PRINT SHOP']
  lots.forEach(([area,x,z,w,d,name],i)=>{
    if(i<8)return
    const shed=area==='Industrial district',shop=area==='Downtown',old=area==='Forgotten streets'
    const front=shed?(z< -76?1:-1):z<0?1:-1
    const h=shed?6:shop?4.7:3.4,face=z+front*d/2
    const wall=shed?0x938b78:shop?0x965841:old?0x736d60:[0xb6aa8d,0x637873,0x99896a,0x859899][i%4]
    const roof=i%3?0x464845:0x854934
    obstacles.push({x,z,w,d,height:h+1,material:shed?'metal':'wood'})
    part(x,h/2,z,w,h,d,wall)
    part(x,.27,z,w+.2,.55,d+.2,0x554d44)
    for(const s of [-1,1]){
      part(x,h+.55,z+s*d/4,w+.7,.22,d*.52+.5,roof,0,s*.24)
      for(const dx of [-w*.31,w*.31]){
        part(x+dx,1.81,z+s*d*.5,shop?2.9:1.65,1.65,.22,0xd3bf99)
        part(x+dx,1.81,z+s*(d*.5+.13),shop?2.68:1.43,1.45,.08,old?0x403c31:0x344348)
        part(x+dx,1.81,z+s*(d*.5+.2),.075,1.5,.08,0xcab693)
      }
    }
    part(x,1.28,face,shed?5:1.32,shed?4.5:2.65,.24,0x3c403c)
    part(x,2.88,face+front*.86,w*.79,.15,2,roof,0,front*.16)
    for(const s of [-1,1])part(x+s*w*.36,1.37,face+front*1.6,.14,2.75,.14,0xc6bda4)
    if(shop||shed||name==='Motel'||name==='Gas station')
      label(shop?shops[i-8]:shed?'DELTA STORAGE  '+(i-19):name.toUpperCase(),x,3.81,face+front*.18,w*.82,1.15,{rotation:front===1?0:Math.PI})
  })
  let seed=826
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<2150;i++){
    const x=rand()*570-285,z=rand()*450-220
    if(Math.abs(x)<63&&z> -40&&z<45||nearRoad(x,z,3)||Math.abs(z+52)<4||
      lots.some(([,a,b,w,d])=>Math.abs(x-a)<w/2+3&&Math.abs(z-b)<d/2+3))continue
    if(Math.abs(x)<210&&Math.abs(z)<170&&rand()<.65)continue
    const h=5+rand()*9
    part(x,h*.4,z,.5,h*.82,.51,0x493e2f)
    for(let j=0;j<3;j++)part(x+rand()*4-2,h*.74+rand()*2,z+rand()*4-2,3,2.7,3,[0x455c36,0x344d33,0x637144][j],0,0,1)
  }
  for(const {shape,items} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[shape],solid,items.length)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.receiveShadow=mesh.castShadow=true
    root.add(mesh)
  }
}

export function drawMap(canvas,player){
  const c=canvas.getContext('2d')
  c.setTransform(2,0,0,2,530,400)
  c.fillStyle='#34433b';c.fillRect(-265,-200,530,410)
  function path(line,w,color){
    c.beginPath()
    for(const [x,z] of line)c.lineTo(x,z)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  path(bayou,18,'#568592');path(oxbow,13,'#568592')
  path([[-265,-52],[265,-52]],1,'#252720')
  for(const [,width,line] of roads)path(line,width*.73,'#b8ab8a')
  for(const [,x,z,w,d] of lots){
    c.fillStyle='#d28c5f';c.fillRect(x-w/2,z-d/2,w,d)
  }
  c.textAlign='center';c.font='bold 9px Georgia'
  for(const [s,x,z] of [['WAREHOUSE ROW',0,-108],['MAIN STREET',0,4],['OLD NEIGHBORHOOD',0,185],['FORGOTTEN STREETS',-184,-10],['OUTSKIRTS',198,20],['CANAL RD',-78,55],['GIN RD',76,55],['SHERIFF',-31,-31],['N ↑',241,-174]]){
    c.lineWidth=3;c.strokeStyle='#1b2621';c.strokeText(s,x,z)
    c.fillStyle='#ffebbc';c.fillText(s,x,z)
  }
  c.beginPath();c.arc(player.x,player.z,5,0,Math.PI*2)
  c.fillStyle='#ffbc32';c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()
}
