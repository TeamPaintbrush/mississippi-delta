import {landing,streets,blocks,region,limit} from './landing.js'
import {cypress,wetlands} from './wetlands.js'
import {innArt} from './inn-art.js'
import {parcels,buildWing,motel,parkingLot,MOTEL_LOT} from './parcels.js'
import {house,isHome,gable} from './houses.js'
import {frontage,weathered} from './finishing.js'
import * as T from 'three'
import layout from './layout.json' with {type:'json'}
import {buildCrossing,drawCrossing} from './crossing.js'
import {crossingLots,district} from './crossing-plan.js'
export const buildingCount=layout.lots.length+blocks.length+crossingLots.length
const {lots,bayou,oxbow}=layout
const roads=layout.roads.concat(streets)
const {wings,parking}=parcels(lots)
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
  if(z>210)return district(x,z)
  const street=nearRoad(x,z,2)
  if(x>=limit)return region(x)+(street&&street.name!=='Levee Road'?' · '+street.name:'')
  if(x>265)return region(x)
  if(street)return street.name
  if(z< -48)return 'Industrial district'
  if(x>129)return 'Outskirts'
  if(x< -112)return 'Forgotten streets'
  if(z>87)return 'Old neighborhood'
  return z>41?'The bayou':'Bayou Main Street'
}

export function extendTown(root,obstacles,label,water,windows=[],car=()=>new T.Group(),kit=null){
  // Batch repeated architecture by area so distant streets can be culled.
  const batches=new Map(),matrix=new T.Object3D()
  const solid=new T.MeshStandardMaterial({roughness:.84})
  const sites=[]
  const mud=new T.MeshStandardMaterial({roughness:.93})
  const weather=weathered(solid,water,mud)
  const glow=new T.MeshStandardMaterial({color:0x64553f,emissive:0xffae54})
  windows.push(glow)
  const lit=(x,y,z,w,h,d)=>part(x,y,z,w,h,d,0xffffff,0,0,2)
  const shapes=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),new T.BoxGeometry(),gable()]
  function part(x,y,z,w,h,d,color,angle=0,pitch=0,shape=0,roll=0){
    const key=[Math.floor(x/64),Math.floor(z/64),shape].join('/')
    if(!batches.has(key))batches.set(key,{shape,items:[]})
    matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.set(pitch,angle,roll,'YXZ')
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
  for(const [x,z,w,d] of [[230,115,46,32],[-150,-150,58,36],[40,-170,50,30],[-224,-70,40,28]]){
    for(let i=-w/2;i<w/2;i+=1.3){
      part(x+i,.01,z,.63,.16,d,0x7e8645)
      part(x+i+.5,0,z,.38,.14,d,0x745d3d)
    }
  }
  function approach(name,line){
    const bridge=name==='Canal Road'?crossings[0]:name==='Gin Road'?crossings[1]:null
    if(!bridge)return line
    return line.map(([x,z])=>{
      const blend=Math.min(1,Math.max(0,(Math.abs(z-bridge[1])-14)/9))
      return [bridge[0]+blend*(x-bridge[0]),z]
    })
  }
  // Join the dirt shoulder and wheel tracks at shared cross sections.
  // The higher asphalt at Gin Road covers the tracks through the junction.
  const trail=roads.find(([name])=>name==='Swamp trail')[2]
  for(const [name,laneWidth,points] of roads){
    const muddy=name==='Swamp trail'
    if(!muddy&&name!=='Porch Lane')continue
    const vertices=[],colors=[],indices=[],offsets=[]
    const bands=[-laneWidth/2-.55,-laneWidth/2,-1.08,-.62,.62,1.08,laneWidth/2,laneWidth/2+.55]
    const dirt=[0x847757,0xaa9771,0x907e5c,0xa7936c,0x907e5c,0xaa9771,0x847757]
    points.forEach(([x,z],i)=>{
      const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(i+1,points.length-1)]
      const length=Math.hypot(c-a,d-b)
      dirt.forEach((tone,j)=>{
        const base=vertices.length/3
        const color=new T.Color(tone).multiplyScalar(.97+.05*Math.sin(i*13+j))
        for(const k of [j,j+1]){
          const offset=bands[k]+(muddy?.093*Math.sin(i*3+k*7):0)
          vertices.push(x-(d-b)*offset/length,Math.abs(offset)>laneWidth/2?.008:.014,z+(c-a)*offset/length)
          if(muddy)offsets.push(bands[k])
          else colors.push(color.r,color.g,color.b)
        }
        const prev=base-dirt.length*2
        if(i)indices.push(prev,prev+1,base,base,prev+1,base+1)
      })
    })
    const laneGeometry=new T.BufferGeometry()
    laneGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    if(muddy)laneGeometry.setAttribute('trackOffset',new T.Float32BufferAttribute(offsets,1))
    else laneGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    laneGeometry.setIndex(indices)
    laneGeometry.computeVertexNormals()
    const path=new T.Mesh(laneGeometry,muddy?mud:new T.MeshLambertMaterial({vertexColors:true}))
    path.receiveShadow=true
    root.add(path)
  }
  for(const [name,width,line] of roads)segments(approach(name,line),(x,z,len,angle)=>{
    if(name==='Porch Lane'||name==='Swamp trail')return
    if((name==='Canal Road'||name==='Gin Road')&&crossings.some(([a,b])=>Math.abs(x-a)<4&&Math.abs(z-b)<10))return
    const lane=width<5,level=width===10.8?.022:width===8?.018:lane?.008:.014
    part(x,level-.04,z,len+.55,.08,width+1.1,0x897d5d,angle)
    if(x>265){
      part(x,width===10?.006:angle?.002:-.002,z,len+.3,.04,width,0x43495d,angle)
      return
    }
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
  // Level crossing where Drive-in Road joins Depot Street.
  for(let i=-3;i<=3;i++)part(-195.3+i*.95,.1,-52,.9,.12,4.4,i%2?0x80644c:0x705543)
  for(let x=-264;x<265;x+=1.4)part(x,.02,-52,.28,.09,2.6,0x544334)
  for(const side of [-1,1]){
    for(const edge of [-1,1]){
      part(side*81,.036,edge*7.1,36,.22,3.4,0x969086)
      part(side*81,.085,edge*5.46,36,.27,.18,0xb4aa96)
      for(let i=64;i<99;i+=2)part(side*i,.151,edge*7.1,.024,.01,3.2,0x4a443d)
      for(const i of [74,93]){
        const x=side*i,z=edge*6
        part(x,2.2,z,.12,4.45,.12,0x292f2b)
        part(x,.32,z,.29,.69,.29,0x282a26)
        part(x,4.4,z-edge*.52,.12,.13,1.15,0x2c322f)
        part(x,4.31,z-edge*1,.52,.14,.63,0x393930)
        lit(x,4.18,z-edge*1,.41,.12,.53)
        obstacles.push({x,z,w:.2,d:.2,height:1})
      }
    }
    for(let z=-4.7;z<5;z+=.9)part(side*99,.058,z,2,.01,.43,0xc0bfa6)
  }
  lots.slice(8).forEach((lot,i)=>{
    if(isHome(lot))house(part,obstacles,links,lot,i+8,sites,kit?.place)
    else if(lot[5]==='Motel')motel(part,lit,label,obstacles,car,lot)
    else frontage(part,lit,label,obstacles,sites,lot,i+8,kit?.place)
  })
  for(const [x,z,title] of [[-50,57,'CANAL ROAD'],[52,54,'GIN ROAD']]){
    const u=x+3.8
    part(u,1.2,z,.15,2.7,.15,0x463a30)
    label(title,u,2.12,z+.1,2.85,.69,{bg:'#23554a',rotation:0})
    label(title,u,2.12,z-.1,2.85,.69,{bg:'#23554a',rotation:Math.PI})
    sites.push({x:u-1,z,title:title+' · flood gauge',text:'The brass marker sits above the handrail. In the last big flood the bayou came up over the boards. Two water lines are still visible on the post.'})
    for(let j=0;j<10;j++)part(u,1+j*.09,z-.1,j%5?.12:.26,.03,.04,0xe2dbb5)
    for(const side of [-1,1]){
      for(const end of [z,z+26]){
        part(x+side*3.4,1.27,end,.32,.67,.3,0x292a26)
        for(const y of [1.09,1.37])part(x+side*3.4,y,end,.34,.14,.32,0xffbc42)
        lit(x+side*3.4,1.65,end,.3,.1,.3)
      }
    }
  }
  for(const addition of wings)buildWing(part,lit,obstacles,addition)
  for(const lot of parking)parkingLot(part,obstacles,car,lot)
  const buildings=lots.concat(wings)
  let seed=826
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(const line of [bayou,oxbow])segments(line,(x,z,len,angle)=>{
    for(const side of [-1,1]){
      for(let n=0;n<len;n+=.85){
        const u=n-len/2,v=side*((line===bayou?9:6.5)+rand()*1.6-.9)
        const a=x+u*Math.cos(angle)+v*Math.sin(angle),b=z-u*Math.sin(angle)+v*Math.cos(angle)
        if(nearRoad(a,b,2))continue
        const height=rand()
        part(a,-.035,b,.96,.1+height*.17,.79,0x585533,angle,0,1)
        if(height>.81)kit?.place('Cattails',a,0,b,.79,height,.85,angle+a)
        for(let j=0;j<4;j++){
          const h=.38+rand()*.82
          part(a+rand()-.5,h/2,b+rand()-.5,.065,h,.064,j%2?0x948747:0x596032,rand()*5,rand()-.5)
        }
        if(rand()<.21)part(a-v*.25*Math.sin(angle),.013,b-v*.25*Math.cos(angle),.33,.022,.32,0x78904c,angle,0,1)
      }
    }
  })
  wetlands(root,part,kit?.place,water,obstacles,trail)
  // Retain the original woodland seed independently of the new ditch layout.
  for(let i=0;i<6*38*2;i++)rand()
  for(let i=0;i<2150;i++){
    const x=rand()*570-285,z=rand()*450-220
    if(z>185&&Math.abs(x-46)<9||Math.abs(x)<63&&z> -40&&z<45||nearRoad(x,z,3)||Math.abs(z+52)<4||
      parking.some(p=>Math.abs(x-p.x)<8&&Math.abs(z-p.z)<16)||
      Math.abs(x-MOTEL_LOT.x)<MOTEL_LOT.w/2+4&&z> -16&&z<44||Math.abs(x-MOTEL_LOT.x)<9&&z>0&&z<64||buildings.some(([,a,b,w,d])=>Math.abs(x-a)<w/2+3&&Math.abs(z-b)<d/2+3))continue
    if(Math.abs(x)<210&&Math.abs(z)<170&&rand()<.65)continue
    const h=5+rand()*9
    const wet=z>43&&z<94||x< -90&&z>120
    obstacles.push({x,z,w:.48,d:.48,height:1})
    if(wet){
      cypress(kit?.place,x,z,h/10,x+z)
      // Each old crown consumed three offsets for each of its three lobes.
      for(let j=0;j<9;j++)rand()
      continue
    }
    part(x,h*.4,z,.5,h*.82,.51,0x493e2f)
    for(let j=0;j<3;j++)part(x+rand()*4-2,h*.74+rand()*2,z+rand()*4-2,3,2.7,3,[0x455c36,0x344d33,0x637144][j],0,0,1)
  }
  const lights=landing(root,part,lit,label,obstacles,kit?.place,water)
  const southLights=buildCrossing(root,part,lit,label,obstacles,water,kit?.place)
  function update(t,rain=0,night=0){weather(t,rain);lights(night,rain);southLights(night,rain)}
  blocks.forEach((lot,i)=>{
    if(isHome(lot))house(part,obstacles,links,lot,i+100,sites,kit?.place)
    else frontage(part,lit,label,obstacles,sites,lot,i+100,kit?.place)
  })
  const inn=typeof document==='undefined'?null:innArt(root,part,lit,label)
  for(const {shape,items} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[shape],shape===2?glow:solid,items.length)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.receiveShadow=mesh.castShadow=true
    root.add(mesh)
  }
  return {sites,update,inn,kit,ready:Promise.all([inn?.kit,kit?.load()])}
}

export function drawMap(canvas,player,overview=false){
  const c=canvas.getContext('2d')
  const south=player.z>210,east=player.x>265,town=player.x>=limit
  const [scale,cx,cz]=overview?[.75,24,311]:south?(player.z<400?[1.24,-194,515]:[1.86,-194,610]):
    town?[5.8,435,-17]:east?[3.6,374,-24]:[1.94,0,5]
  c.setTransform(scale,0,0,scale,530-scale*cx,410-scale*cz)
  c.fillStyle='#34433b'
  c.fillRect(cx-531/scale,cz-411/scale,1062/scale,822/scale)
  c.lineJoin='round'
  c.lineCap='round'
  function path(line,w,color){
    c.beginPath()
    for(const [x,z] of line)c.lineTo(x,z)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function lot(x,z,w,d,vacant,home){
    c.fillStyle=vacant?'#c6b5da':home?'#a8d8bf':'#d28c5f'
    c.fillRect(x-w/2,z-d/2,w,d)
  }
  function labels(list){
    c.textAlign='center';c.font='bold '+(overview?19:18)/scale+'px Georgia'
    for(const [s,x,z] of list){
      c.lineWidth=5/scale;c.strokeStyle='#1b2621';c.strokeText(s,x,z)
      c.fillStyle='#ffebbc';c.fillText(s,x,z)
    }
  }
  if(!south||overview){
    path(bayou,18,'#568592');path(oxbow,13,'#568592')
    path([[326,-101],[326,29]],38,'#568592')
    path([[-265,-52],[265,-52]],1,'#252720')
    for(const [,width,line] of roads)path(line,width*.73,'#b8ab8a')
    c.fillStyle='#83857b'
    c.fillRect(MOTEL_LOT.x-MOTEL_LOT.w/2,MOTEL_LOT.z-MOTEL_LOT.d/2,MOTEL_LOT.w,MOTEL_LOT.d)
    for(const {x,z,spaces,drive} of parking)c.fillRect(x-spaces*1.45,z-3,spaces*2.9,drive+3)
    c.fillRect(461,-62,16,18)
    for(const l of lots.concat(wings,blocks))lot(l[1],l[2],l[3],l[4],l[6]==='vacant',isHome(l))
    c.fillStyle='#dfb075'
    for(const [x,z] of [[-50,70],[52,67]])c.fillRect(x-3.6,z-13,7.2,26)
    c.fillRect(307,-39.65,38,7.3)
  }
  if(south||overview)drawCrossing(c,lot,overview?()=>{}:labels)
  if(overview)labels([['BAYOU MAIN STREET',-34,-153],['CYPRESS LANDING',440,-102],
    ['LEVEE RD',320,30],['GIN RD',111,158],['CAUSEWAY',142,333],
    ['SWAMP CROSSING',-222,397],['BAYOU POINT',-285,794],['N ↑',650,-172]])
  else if(east)labels([['← BAYOU',town?370:253,-44],['CYPRESS LANDING',442,-72],
    ['LANDING AVE',446,-35],['WILLOW LN',446,9],['MILL ST',400,-3],['FERRY ST',491,-3],
    ['N ↑',town?516:506,-72],...(town?[]:[['LEVEE RD',325,-46]])])
  else if(!south)labels([['DELTA FEED',-82,-25],['POST OFFICE',78,-25],['MOTOR INN',210,-12],
    ['WAREHOUSE ROW',0,-108],['MAIN STREET',0,4],['OLD NEIGHBORHOOD',0,185],['SWAMP TRAIL',-151,181],
    ['FORGOTTEN STREETS',-184,-10],['OUTSKIRTS',198,20],['CANAL RD',-78,55],['GIN RD',76,55],
    ['SHERIFF',-31,-31],['N ↑',241,-174],['CYPRESS LANDING →',210,-51],['SWAMP CROSSING ↓',94,201]])
  c.beginPath();c.arc(player.x,player.z,9/scale,0,Math.PI*2)
  c.fillStyle='#ffbc32';c.fill();c.strokeStyle='#fff';c.lineWidth=3/scale;c.stroke()
}
