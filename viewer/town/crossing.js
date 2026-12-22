import * as T from 'three'
import {avenues,lanes,piers,crossingLots} from './crossing-plan.js'
import {streetLights} from './landing.js'
import {cypress} from './wetlands.js'

const timber=0x604734,iron=0x343938
function exterior({part,lit,label,obstacles,place},lot){
  const {x,z,w,d,side:s,seed:k,type,name,vacant}=lot
  const gallery=type==='gallery'||type==='lodge',shop=type==='store',garage=type==='workshop'
  const church=type==='chapel',bank=type==='bank'
  const floor=gallery?1.32:type==='cabin'?.54:0
  const h=gallery?6.7+k%3*.26:garage?4.8:church?5.6:bank?5:3.55+k%4*.18
  const top=h+floor,front=d/2
  const siding=bank?0x81493b:[0x788576,0xb7a980,0x657878,0x9d9984,0x8d8068,0x637069][k%6]
  const roof=[0x994932,0x6b7477,0x97583b,0x495553,0x7b4230][k%5]
  const b=(u,y,v,a,height,depth,color,pitch=0)=>part(x+u,y,z+s*v,a,height,depth,color,0,s*pitch)
  const solid=(u,v,a,depth,height)=>obstacles.push({x:x+u,z:z+s*v,w:a,d:depth,height,material:bank?'concrete':'wood'})
  solid(0,0,w,d,top+.7)
  b(0,floor+h/2,0,w,h,d,siding)
  const roadDistance=Math.abs(z-avenues.reduce((a,v)=>Math.abs(v-z)<Math.abs(a-z)?v:a))
  const yard=roadDistance-5-front
  const apron=shop||garage||bank||name==='LAST GAS'
  b(0,-.024,front+yard/2,apron?w+.6:2.3,.074,yard,apron?0x827565:0xa79a7d)
  for(const sign of [-1,1]){
    for(const v of [-d*.26,d*.26])for(const y of gallery?[2.87,6.25]:[floor+1.88]){
      const edge=sign*(w/2+.07)
      b(edge,y,v,.15,1.6,1.54,0x443930)
      if(vacant||garage)b(edge+sign*.09,y,v,.06,1.35,1.3,0x2a3339)
      else lit(x+edge+sign*.09,y,z+s*v,.06,1.35,1.3)
      b(edge+sign*.13,y,v,.05,.09,1.32,timber)
      b(edge+sign*.13,y,v,.05,1.36,.08,timber)
    }
    for(const y of gallery?[2.94,6.25]:[floor+1.74]){
      b(sign*w*.27,y,-front-.05,1.66,1.56,.14,iron)
      if(!vacant&&!garage)lit(x+sign*w*.27,y,z-s*(front+.15),1.46,1.37,.07)
      b(sign*w*.27,y,-front-.21,1.5,.12,.09,timber)
    }
    if(!garage){
      const u=sign*(w*.5+.8)
      for(let j=-2;j<4;j++){
        const v=j*1.4
        part(x+u,.18,z+v,.68,.33+(j+2)*.08,.95,j%2?0x57613a:0x667448,0,0,1)
      }
    }
  }
  if(k%3===0||type==='lodge'){
    b(w*.28,top+.94,-.6,.62,2.82,.65,0x644337)
    b(w*.28,top+2.38,-.6,.81,.19,.84,iron)
  }
  if(!apron){
    const u=k%2?1:-1
    const verge=roadDistance-9
    if(!gallery||u>0){
      for(let j=0;j<5;j++)b(u*(w*.45-j*.55),.54,verge,.39,1.2-j*.07,.08,0x73614c)
      b(u*(w*.45-1.1),.55,verge,3,.14,.14,timber)
    }
    place?.('Cattails',x+w*.55,0,z+s*verge,1.3,.8,1.3,k)
  }
  if(type==='lodge'||type==='cabin'&&k%3!==0){
    const u=k%2?w*.23:0
    const span=type==='lodge'?w*.86:w*.52
    b(u,top*.4,-front-2,span,top*.8,4,siding)
    solid(u,-front-2,span,4,top*.8)
    b(u,top*.8,-front-2,span+.7,.2,4.7,0x66615a,-.17)
    for(const dx of [-1,1])b(u+dx*span*.27,1.9,-front-4.1,1.16,1.41,.14,iron)
  }
  if(floor)for(const u of [-w*.45,0,w*.45])for(const v of [-front+.3,front-.3])
    b(u,floor/2,v,.42,floor,.42,timber)
  for(let j=1;j<h/.37;j++)b(0,floor+j*.37,front+.01,w,.035,.045,bank?0xb78868:0x534e41)
  if(bank){
    b(0,top,0,w+.55,.36,d+.55,0xc6b793)
    for(const u of [-w*.45,-1.5,1.5,w*.45])b(u,2,front+.19,.55,4,.44,0xb6ac94)
  }else if((gallery||type==='cabin'||shop)&&k%2){
    const rise=gallery?2.25:1.65
    const slope=Math.atan2(rise,w/2)
    part(x,top,z,w,rise,d,siding,0,0,3)
    for(const sign of [-1,1]){
      part(x+sign*w/4,top+rise/2,z,Math.hypot(w/2,rise)+.7,.17,d+.89,roof,0,0,0,-sign*slope)
    }
    b(0,top+rise,0,.28,.2,d+.95,iron)
    for(let j=-2;j<=2;j++)b(0,top+rise*.38+j*.12,front+.04,1.1,.065,.09,iron)
  }else{
    const rise=church?3:garage?.72:1.15+k%3*.26
    const angle=Math.atan2(rise,front)
    const length=Math.hypot(front,rise)+.65
    for(const sign of [-1,1]){
      b(0,top+rise/2,sign*front/2,w+.86,.18,length,roof,sign*angle)
      for(let j=0;j<8;j++){
        const u=(j-3.5)*w/8
        b(u,top+rise/2+.1,sign*front/2,.069,.07,length,timber,sign*angle)
        if(vacant&&j===2)b(u,top+rise/2+.15,sign*front/2,w/6,.04,length*.73,iron,sign*angle)
      }
    }
    part(x,top,z,d,rise,w,siding,Math.PI/2,0,3)
    b(0,top+rise,0,w+.9,.2,.27,iron)
  }
  if(church){
    b(0,7,front-1.3,2.7,4,2.7,0xb5ad96)
    b(0,9,front-1.3,3.1,.3,3.1,roof)
    b(0,10,front-1.3,.18,2,.18,timber)
    b(0,10.35,front-1.3,1.05,.16,.2,timber)
  }
  if(garage){
    for(const u of [-w*.23,w*.23]){
      b(u,1.8,front+.06,w*.39,3.6,.14,iron)
      for(let j=0;j<9;j++)b(u,3.45-j*.33,front+.15,w*.38,.27,.09,k%2?0x747370:0x596364)
      for(let j=0;j<3;j++)place?.('Tire',x+u,.15+j*.24,z+s*(front+1),1,1,1,0)
      solid(u,front+1,1,1,.84)
    }
    b(0,3.82,front+1,w,.16,2.5,roof,.09)
  }else{
    const depth=gallery?2.7:shop?2.3:1.7
    for(const y of gallery?[floor,floor+3.3]:[floor]){
      b(0,y+.08,front+depth/2,w,.19,depth,timber)
      b(0,y+1.39,front+.09,1.38,2.68,.16,vacant?iron:0x485d57)
      for(const sign of [-1,1]){
        const u=sign*w*.295
        b(u,y+1.68,front+.07,w*.25,1.72,.15,0xcac2a6)
        if(vacant)b(u,y+1.68,front+.17,w*.22,1.51,.09,0x232829)
        else lit(x+u,y+1.68,z+s*(front+.17),w*.22,1.51,.09)
        b(u,y+1.68,front+.23,.1,1.62,.09,iron)
        for(const dy of vacant?[-.37,.23]:[0])b(u,y+1.68+dy,front+.28,w*.24,vacant?.31:.09,.07,vacant?timber:iron)
        b(sign*(w/2-.29),y+1.55,front+depth-.18,.19,3.1,.19,timber)
        if(gallery||!shop){
          b(sign*w*.31,y+1,front+depth-.18,w*.36,.11,.14,0xb6a780)
          for(let j=0;j<7;j++)b(sign*w*(.14+j*.052),y+.55,front+depth-.18,.08,.86,.08,timber)
        }
      }
    }
    b(0,top-.32,front+depth/2,w+.4,.16,depth+.56,roof,.16)
    if(floor){
      const steps=gallery?6:3
      for(let n=0;n<steps;n++)b(0,floor*(1-n/steps),front+depth+n*.29,1.92,.23,.32,timber)
      solid(0,front+depth/2,w,depth,floor+.3)
    }
    if(gallery){
      for(let n=0;n<15;n++)b(-w/2+.94,floor+n*.225,front+6.9-n*.29,1.17,.18,.33,0x93806a)
      solid(-w/2+.94,front+4.9,1.17,4.3,3)
    }
  }
  if(name){
    const high=garage?4.37:gallery?5.25:top+.48
    const panel=front+(gallery?2.88:garage?1.94:1.12)
    label(name,x,high,z+s*panel,w*.86,1.44,{bg:bank?'#533328':'#304542',rotation:s>0?0:Math.PI,size:94,lit:!vacant})
    b(0,high,panel-.09,w*.89,1.55,.14,timber)
    for(const u of [-w*.35,w*.35])b(u,high-.68,panel-.21,.12,2,.12,timber)
  }
  if(name==='LAST GAS'){
    b(0,3.65,front+5,w,.4,5,0x8e3329)
    for(const u of [-3,3]){
      b(u,1.75,front+5,.23,3.5,.23,iron)
      b(u+.5,.78,front+5,.75,1.56,.69,0xa14532)
      b(u+.5,1.29,front+5.36,.63,.38,.07,0xcdbf95)
      solid(u+.25,front+5,1.4,.8,2)
    }
  }
  if(shop&&name!=='LAST GAS'){
    for(let j=0;j<5;j++){
      const u=(j-2)*1.4
      b(u,top-.56,front+2.06,1.39,.21,.53,j%2?0xdcc99c:0x8c4333)
    }
    for(const u of [-3,-2.1]){
      b(u,.47,front+1.65,.85,.82,.69,0x845531)
      b(u,.9,front+1.65,.88,.1,.72,0xb38e60)
    }
  }
}

export function buildCrossing(root,part,lit,label,obstacles,water,place){
  const pools=[[46,330,480,140],[-195,875,790,190]]
  part(-195,-.35,590,730,.56,380,0x777146)
  // Open bridge, then an earthen causeway between the reed islands.
  part(46,-.055,353,11,.13,94,0x877451)
  for(let z=190;z<306;z++){
    part(46,.04,z+.5,10,.13,.98,z%3?0x816347:0x725742)
    if(z%3===0)for(const s of [-1,1]){
      part(46+s*4.91,.52,z+.5,.24,1.24,.27,0x554433)
      part(46+s*4.91,1.07,z+.5,.28,.13,.31,0xf9be47)
    }
  }
  for(const s of [-1,1]){
    part(46+s*4.91,.88,248,.17,.19,116,timber)
    obstacles.push({x:46+s*4.91,z:248,w:.24,d:116,height:1})
    for(let i=0;i<32;i++){
      const x=46+s*(9+Math.abs(Math.cos(i*13))*22),z=232+i*5
      cypress(place,x,z,.85+.21*Math.sin(i),i)
      place?.('Cattails',x-s*3,0,z,1.4,1.2,1.3,i)
      part(x,-.18,z,3.4,.43,2.1,0x666b39,0,0,1)
    }
  }
  for(const z of [193,397]){
    for(const dx of [0,4])part(52+dx,1.2,z,.15,2.5,.15,timber)
    for(const s of [-1,1])label(s<0?'SWAMP CROSSING':'BAYOU MAIN ST',54,2,z+s*.08,5.3,1.12,{rotation:s<0?Math.PI:0})
  }
  const lamps=[]
  // Flood debris and a stripped school bus on the verge by the chapel.
  const busX=-303,busZ=601
  part(busX,.98,busZ,8.2,1.28,2.55,0xc59237)
  part(busX,2,busZ,8.1,1.2,2.54,0x333e3c)
  part(busX,2.68,busZ,8.38,.21,2.72,0x92703b)
  for(let j=0;j<10;j++)part(busX-4+j*.89,2,busZ,.1,1.19,2.57,0xbb8b39)
  for(const u of [-2.8,2.6])for(const v of [-1.24,1.24])
    part(busX+u,.43,busZ+v,.55,.55,.23,iron,0,0,1)
  obstacles.push({x:busX,z:busZ,w:8.4,d:2.7,height:2.8,material:'metal'})
  for(const x of lanes){
    const start=x===46?306:425
    part(x,-.023,(start+755)/2,9,.08,755-start,0x8d7756)
    for(let z=start+6;z<748;z+=6){
      if(avenues.some(a=>Math.abs(z-a)<8))continue
      for(const s of [-1,1])part(x+s*1.26,.021,z,.5,.006,5.94,0x73634f)
    }
  }
  for(const z of avenues){
    const paved=z===590||z===750
    part(-194,-.01,z,490,.08,10,paved?0x424a5d:0x957d5a)
    for(const x of lanes.slice(0,-1)){
      for(const s of [-1,1]){
        if(paved){
          part(x+48,.04,z+s*.14,84,.01,.1,0xe8b854)
          part(x+48,.04,z+s*4.67,84,.01,.12,0xeee0bc)
          for(let j=0;j<21;j++)part(x+8+j*4,.06,z+s*6.5,3.96,.17,2.95,0x928e84)
        }
        for(const offset of paved?[11,36,61,85]:[12,82]){
          if(z===430&&x===-50&&offset===82&&s===1)continue
          lamps.push([x+offset,z+s*5.66,s])
        }
      }
      if(paved)for(let j=-4;j<=4;j++)part(x+6,.05,z+j,2,.01,.5,0xdfd7c2)
      if(z<750){
        for(let i=0;i<5;i++){
          const u=x+12+18*i,v=z+40+Math.sin(i+x)*3
          cypress(place,u,v,.83+.21*Math.cos(i+x),u)
          obstacles.push({x:u,z:v,w:.55,d:.55,height:1})
          place?.('Cattails',u+2,0,v,1,1,1,v)
        }
        if(z===590||z===670&&x===-146)pools.push([x+48,z+40,78,18])
      }
    }
  }
  for(const z of [412,766])for(let i=0;i<46;i++){
    const x=-442+i*11
    if(piers.some(a=>Math.abs(x-a)<9)||Math.abs(x-46)<10||Math.abs(x+291)<9)continue
    const v=z+Math.sin(i*6.9)*5
    cypress(place,x,v,.86+.27*Math.sin(i*12),i)
    obstacles.push({x,z:v,w:.54,d:.54,height:1})
  }
  const channels=new T.InstancedMesh(new T.BoxGeometry(),water,pools.length)
  pools.forEach(([x,z,w,d],i)=>channels.setMatrixAt(i,new T.Matrix4().makeScale(w,.06,d).setPosition(x,-.04,z)))
  root.add(channels)
  for(const lot of crossingLots)exterior({part,lit,label,obstacles,place},lot)
  for(const x of piers){
    for(let i=0;i<66;i++){
      part(x,.06,757+i,5.8,.18,.975,i%3?0x927457:0x78634b)
      if(i%4===0)for(const s of [-1,1])part(x+2.76*s,.36,757+i,.24,1.2,.24,timber)
    }
    for(const s of [-1,1])for(const z of [810,819])part(x+s*2.6,2,z,.25,4,.25,timber)
    part(x,4,814.5,6.7,.24,11,0x8e513a)
    part(x+4.8,.18,801,2,.44,5.8,0x755331)
    part(x+4.8,.4,801,1.6,.05,5.4,iron)
    for(let i=0;i<18;i++)place?.('Cattails',x-6-i,0,783+Math.sin(i)*2,1,1,1,i)
  }
  for(const a of [-2,2])for(const b of [-2,2])part(-291+a,5,766+b,.36,10,.36,timber)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    part(-291+3*Math.cos(a),11,766+3*Math.sin(a),.22,5,1.1,0x845635,-a)
  }
  for(const y of [9,12.7,13.6])part(-291,y,766,3.65,.4,3.65,iron,0,0,1)
  obstacles.push({x:-291,z:766,w:5,d:5,height:14})
  return streetLights(root,part,lit,obstacles,lamps)
}

export function drawCrossing(c,player){
  const scale=player.z<400?1.24:1.86
  c.setTransform(scale,0,0,scale,530+scale*194,410-scale*(player.z<400?515:610))
  c.fillStyle='#203847';c.fillRect(-650,125,940,820)
  c.fillStyle='#354638';c.fillRect(-460,400,532,380)
  c.fillStyle='#b49462'
  c.fillRect(41,192,10,235)
  for(const x of piers)c.fillRect(x-3,755,6,67)
  for(const x of lanes)c.fillRect(x-4,425,8,330)
  for(const z of avenues){
    c.fillStyle=z===590||z===750?'#e8d8ae':'#b49462'
    c.fillRect(-439,z-5,490,10)
  }
  for(const {x,z,w,d,vacant,type} of crossingLots){
    c.fillStyle=vacant?'#c6b5da':['gallery','cabin'].includes(type)?'#a8d8bf':'#d28c5f'
    c.fillRect(x-w/2,z-d/2,w,d)
  }
  c.textAlign='center';c.font='bold 10px Georgia'
  for(const [name,x,z] of [['SWAMP CROSSING',-194,414],['BAYOU ↑',46,407],['GHOST HAMLET',-340,474],
    ['LAST GAS',7,474],['HUNTING LODGE',-386,552],['OLD MAIN ST',-194,552],['TIRE ROW',-64,552],
    ['SUNKEN QUARTER',-290,630],['BAYOU POINT',-290,713],['WATER TOWER',-291,770],['N ↑',-442,415]]){
    c.lineWidth=3;c.strokeStyle='#142429';c.strokeText(name,x,z)
    c.fillStyle='#fff0cb';c.fillText(name,x,z)
  }
  c.beginPath();c.arc(player.x,player.z,9/scale,0,Math.PI*2)
  c.fillStyle='#ffbc32';c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()
}
