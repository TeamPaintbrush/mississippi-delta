import * as T from 'three'

export function isHome([area,,,,,name]){
  return area==='Swamp trail'||area==='Old neighborhood'||area==='Forgotten streets'||
    ['House','Farmhouse','Willow Cottage','The Porch'].includes(name)
}

// A unit gable with the ridge running front to back. Reused for porch roofs.
export function gable(){
  const section=new T.Shape()
  section.moveTo(-.5,0);section.lineTo(0,1);section.lineTo(.5,0);section.closePath()
  return new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}

function facing(x,z,links){
  let nearest=Infinity,angle=0,toStreet
  // Front doors and walks face the side lanes, not the through roads.
  for(const r of links.filter(r=>r.name!=='Main Street'&&r.name!=='North Highway')){
    const t=Math.max(0,Math.min(1,((x-r.x)*r.u+(z-r.z)*r.v)/r.len))
    const dx=r.x+t*r.u-x,dz=r.z+t*r.v-z
    const distance=Math.hypot(dx,dz)-r.width/2
    if(distance<nearest){
      nearest=distance
      toStreet={dx,dz,radius:r.width/2}
      angle=Math.round(Math.atan2(dx,dz)/(Math.PI/2))*Math.PI/2
    }
  }
  return {angle,toStreet}
}

export function house(part,obstacles,links,lot,i,sites,place){
  const [area,x,z,w,d,name]=lot
  const {angle,toStreet}=facing(x,z,links),sin=Math.round(Math.sin(angle)),cos=Math.round(Math.cos(angle))
  const across=sin?d:w,depth=sin?w:d
  // Work in local metres with the front door facing positive Z.
  function add(u,y,v,width,height,length,color,turn=0,pitch=0,shape=0){
    part(x+u*cos+v*sin,y,z+v*cos-u*sin,width,height,length,color,angle+turn,pitch,shape)
  }
  function detail(name,u,y,v,a=1,b=1,c=1,turn=0,pitch=0,tint){
    place?.(name,x+u*cos+v*sin,y,z+v*cos-u*sin,a,b,c,angle+turn,pitch,tint)
  }
  const vacant=lot[6]==='vacant',worn=vacant||area==='Forgotten streets'
  if(lot[7]==='single-wide'){
    // The Blender body faces local +Z. Keep the long sides walkable past the stoop.
    const scale=(across-.9)/10.4
    detail('SingleWide',0,0,0,scale,1,1,0,0,vacant?0xb29b79:worn?0xe7c7a5:0xffffff)
    function solid(u,v,w,d,height){
      obstacles.push({x:x+u*scale*cos+v*sin,z:z+v*cos-u*scale*sin,
        w:sin?d:w*scale,d:sin?w*scale:d,height,material:'metal'})
    }
    solid(0,-1,10.4,4.5,3.6)
    solid(-.85,2,2.93,1.55,2.9)
    solid(-.85,3.2,1.7,.86,.98)
    if(vacant){
      for(const u of [-3.23,-.85,1.57,3.86]){
        for(const y of [1.9,2.43])add(u*scale,y,1.49,1.73*scale,.23,.09,0x875933)
      }
      for(let j=0;j<19;j++){
        const u=1.03+j*.204
        add(u*scale,.29,1.62+.37*Math.sin(j),.106,.8+.26*Math.sin(5*j),.13,0x666631,j,.45)
      }
    }else{
      detail('Condenser',1.52*scale,3.59,-1,.82,.83,.82)
      add(-.85*scale,2.23,1.42,.7*scale,1.04,.04,0xffffff,0,0,2)
    }
    return
  }
  const style=name==='Farmhouse'?3:i%4
  const shotgun=style===0,raised=style===2
  const width=shotgun?5.4:across-.9,length=depth-2.5
  const front=length/2-1,back=front-length
  const derelict=vacant&&shotgun
  const gallery=x===70&&z===97,pump=name==='The Pump House'
  const upper=gallery?2.84:0
  const floor=raised?1.02:.48,wallTop=floor+(style===3?3.7:3.05)+upper
  const paint=worn?[0x978973,0x817f70,0x8c9586][i%3]:[0x90aea4,0xd4b478,0xb3c5ce,0xe4d3b4,0xb57b69,0xabb182,0xd4c5ae][i%7]
  const trim=worn?0xb6a486:0xf3e5c7,accent=[0x415944,0x663e33,0x264956,0x535d53][i%4]
  const roof=vacant?[0x643926,0x433d36,0x714634][i%3]:[0x684239,0x3d474a,0x52635f,0x68564b][i%4]
  const brick=0x844a37
  const door=shotgun?-1.05:style===1?-.65:0
  const doorTop=floor+2.24
  const span=style===1?width*.65:width
  const half=Math.PI/2
  function pitched(u,y,v,a,b,rise,turn){
    add(u,y,v,a,rise,b,paint,turn,0,3)
    const slope=Math.atan2(rise,a/2)
    for(const s of [-1,1]){
      const shift=s*a/4
      const du=shift*Math.cos(turn),dv=-shift*Math.sin(turn)
      add(u+du,y+rise/2+.04,v+dv,b+.65,.21,Math.hypot(a/2,rise)+.53,trim,turn+half,slope*s)
      const sheet=vacant?0x936048:[0xa56143,0x667474,0x668583,0x93674d][(i+Math.floor(i/12))%4]
      detail('Tin',u+du,y+rise/2+(vacant?.327:.265),v+dv,(b+.72)/10,1,(Math.hypot(a/2,rise)+.58)/4,turn+half,slope*s,sheet)
      if(derelict&&s===1)detail('StormPatch',u+du,y+rise/2+.41,v+dv+.63,1,1,1,turn+half,slope)
      add(u+du,y+rise/2+.16,v+dv,b+.72,.12,Math.hypot(a/2,rise)+.58,roof,turn+half,slope*s)
    }
    if(vacant&&y===wallTop){
      // Weathered sheet metal, mismatched repairs and tarps on the roof.
      for(const s of [-1,1])for(let j=0;j<8;j++){
        const shift=s*a/4,along=b*((j+.5)/8-.5)
        const dx=shift*Math.cos(turn)+along*Math.sin(turn)
        const dz=-shift*Math.sin(turn)+along*Math.cos(turn)
        const patch=[0x794d34,0x473f36,0x6b3826,0x4c4537,0x554e43][(i+j*3+s+1)%5]
        add(u+dx,y+rise/2+.237,v+dz,b/8-.035,.04,Math.hypot(a/2,rise)+.35,patch,turn+half,slope*s)
        if(j===3&&s===-1&&i%2) add(u+dx,y+rise/2+.41,v+dz,b*.44,.052,a*.46,0x354f58,turn+half,slope*s)
      }
    }
    add(u,y+rise+.22,v,.22,.14,b+.77,roof,turn)
  }
  const high=wallTop+(shotgun?1.86:2.25)
  obstacles.push({x,z,w:sin?depth:width,d:sin?width:depth,height:high,material:'wood'})
  add(0,(wallTop+floor)/2,-1,width,wallTop-floor,length,paint)
  add(0,floor-.09,-1,width+.12,.24,length+.12,accent)
  for(const s of [-1,1]){
    for(const v of [front,-1,back])add(s*(width/2-.22),floor/2,v,.4,floor,.4,brick)
    for(const v of [front,back])add(s*width/2,(floor+wallTop)/2,v,.16,wallTop-floor,.16,trim)
    for(let y=floor+.21;y<wallTop;y+=.25){
      add(0,y,s===1?front:back,width,.025,.055,0x806f5c)
      add(s*width/2,y,-1,.052,.026,length,0x806f5c)
    }
  }
  pitched(0,wallTop,-1,shotgun?width:length,shotgun?length:width,high-wallTop,shotgun?0:half)
  if(!shotgun){
    detail('Flue',width*.31,wallTop+1.72,-1.8,1,.61,1)
    add(width*.31,wallTop+.83,-1.8,.75,3.8,.82,brick)
    add(width*.31,wallTop+2.77,-1.8,.9,.18,.97,0xc2b299)
  }
  function windowAt(u,v,turn,glow,level=0){
    function frame(dx,y,out,a,b,c,color,shape=0){
      add(u+dx*Math.cos(turn)+out*Math.sin(turn),floor+level+y,v+out*Math.cos(turn)-dx*Math.sin(turn),a,b,c,color,turn,0,shape)
    }
    if(turn===0)detail('Shutters',u,floor+level+1.62,v+.16,1,1,1,turn,0,vacant?0xb0a080:0xffffff)
    frame(0,1.62,.07,1.22,1.75,.14,trim)
    frame(0,1.62,.16,1,1.53,.05,glow?0xffffff:0x384549,glow?2:0)
    frame(0,1.62,.21,.05,1.52,.05,trim)
    frame(0,1.62,.21,1,.07,.05,trim)
    for(const s of [-1,1]){
      frame(s*.78,1.62,.08,.31,1.73,.1,accent)
      if(vacant)frame(0,1.62+s*.34,.27,1.52,.21,.09,0x76523a)
    }
  }
  for(const s of [-1,1]){
    if(!shotgun||s===1)windowAt(s*width*.29,front,0,!vacant)
    windowAt(s*width*.26,back,Math.PI,!vacant&&s===1)
    for(const v of [-1-length*.25,-1+length*.25])windowAt(s*width/2,v,s*half,!vacant&&v< -1)
  }
  if(gallery){
    const landing=floor+upper
    detail('Gallery',0,landing,front)
    add(0,landing-.12,-1,width+.18,.2,length+.18,trim)
    for(const s of [-1,1]){
      windowAt(s*width*.29,front,0,true,upper)
      windowAt(s*width*.29,back,Math.PI,false,upper)
      windowAt(s*width/2,-1,s*half,true,upper)
    }
    add(0,landing+1.19,front+.09,1.55,2.38,.18,trim)
    for(const s of [-1,1]){
      add(s*.34,landing+1.16,front+.2,.655,2.25,.09,accent)
      add(s*.34,landing+1.46,front+.26,.48,1.39,.045,0xf8db97,0,0,2)
      for(const h of [1.22,1.72])add(s*.34,landing+h,front+.29,.5,.05,.04,trim)
    }
  }
  add(door,floor+1.14,front+.08,1.29,2.35,.16,trim)
  add(door,floor+1.1,front+.19,1.08,2.2,.1,accent)
  add(door,doorTop-.62,front+.26,.79,.79,.05,0x594d36,0,0,vacant?0:2)
  add(door+.4,floor+1,front+.28,.09,.09,.11,0xd8ac5d)
  // Porch Lane's raised home has a vented dormer above its steps.
  if(x===58&&z===99)detail('Dormer',door,wallTop+1.01,front-1.02,1.22,1.08,1.55)
  detail('Deck',0,floor+.044,front+.87,span/10)
  if(!pump&&!shotgun&&span>6&&i%5!==1)detail('Barrel',span*.34,floor+.08,front+.67,.85,.88,.85)
  if(derelict){
    detail('VineScreen',0,floor,front+1.69)
    detail('Rafters',0,floor+2.67,front,(span+.5)/9.48)
  }else if(pump){
    detail('Rafters',0,floor+2.67,front)
    detail('Pump',span*.34,floor+.09,front+.9)
  }else if(style!==1&&style!==3)detail('Tin',0,floor+upper+2.95,front+.85,(span+.53)/10,1,.61,0,.18,vacant?0x79402c:i%5===1?0x688180:0xa66140)
  // Deep front porch, open stairs, and a gate between the railings.
  add(0,floor-.1,front+.87,span,.21,1.88,0x88684d)
  for(let j=0;j<4;j++)add(door,floor*(j+1)/8,front+2.48-j*.23,1.76,floor*(j+1)/4,.25,0xa08366)
  for(const s of [-1,1]){
    const a=s*span*.47,b=door+s*.99
    for(const u of [a,b]){
      if(!pump&&!derelict)detail('Post',u,floor,front+1.64,.84,1.02,.84,0,0,trim)
      add(u,floor/2,front+1.64,.29,floor,.31,brick)
      add(u,floor+1.31,front+1.64,.14,2.63,.14,trim)
    }
    if(vacant&&s===1)continue
    add((a+b)/2,floor+.85,front+1.64,Math.abs(a-b),.1,.14,trim)
    for(let j=.18;j<Math.abs(a-b);j+=.22)add(b+s*j,floor+.41,front+1.64,.06,.82,.06,trim)
  }
  if(style===1||style===3)pitched(0,floor+2.67,front+.55,span,2.54,1.18,0)
  else if(!pump&&!derelict)add(0,floor+upper+2.82,front+.85,span+.53,.17,2.42,roof,0,.18)
  if(vacant){
    // High-water stain, an eviction notice and boards over the door.
    for(const side of [-1,1]){
      add(0,floor+.37,side===1?front+.05:back-.05,width,.74,.08,0x554e38)
      add(side*width/2,floor+.37,-1,.12,.74,length,0x554e38)
    }
    for(const y of [.54,1.14,1.81])add(door,floor+y,front+.34,1.56,.26,.09,0x896346)
    add(door,floor+1.57,front+.41,.47,.62,.035,0xcbb78c)
    add(door,floor+1.75,front+.44,.38,.09,.025,0x872f19)
    for(let j=0;j<27;j++){
      const u=Math.sin(i+j*17)*width*.5
      const h=.42+.53*Math.abs(Math.cos(j*2.8))
      if(Math.abs(u-door)>.85)add(u,h*.46,front+1.96+(j%5)*.19,.11,h,.12,0x66602c,j,h*.44)
    }
    if(area==='Swamp trail'){
      const notes={
        'High Water Cottage':'A child marked each flood on the porch post in pencil. The last line is above the doorknob. A forwarding address has washed off the mail.',
        'Cottonwood House':'A sheriff’s seal hangs torn from the jamb. The incident slip says the tenants reported a break-in twice before they left.',
        'The Pump House':'Fresh tire tracks stop beside the steps. Someone stripped the wiring and left a pile of empty cable jackets under the porch.',
        'Last House on the Trail':'The boarded window faces the trail. A neighbor has pinned up a missing tools notice with three names written below it.'
      }
      const v=front+2.8
      sites.push({x:x+door*cos+v*sin,z:z+v*cos-door*sin,title:name,text:notes[name]})
      if(name==='Cottonwood House'){
        for(const h of [.91,1.35]){
          add(0,floor+h,front+1.82,span,.12,.04,0xe9bb2c)
          for(let j=-4;j<=4;j++)add(j*span/10,floor+h,front+1.85,.31,.065,.02,0x282419)
        }
      }
    }
  }else{
    // Suspended bench and chains.
    const seat=shotgun?1.04:-span*.29
    add(seat,floor+.5,front+.94,1.45,.1,.52,accent)
    add(seat,floor+.8,front+.72,1.45,.53,.09,accent)
    for(const s of [-1,1])add(seat+s*.61,floor+1.57,front+.91,.025,2.09,.025,0x2b3028)
  }
  // Lead from the last step to the near edge of the lane.
  const du=toStreet.dx*cos-toStreet.dz*sin-door
  const dv=toStreet.dx*sin+toStreet.dz*cos-front-2.59
  const distance=Math.hypot(du,dv)
  const pathLength=distance-toStreet.radius
  if(dv>0&&pathLength>.25&&pathLength<13){
    const count=Math.ceil(pathLength/1.05)
    for(let k=0;k<count;k++){
      const t=(k+.5)*pathLength/count/distance
      add(door+du*t,-.029,front+2.59+dv*t,1.16,.065,pathLength/count-.035,
        worn?0x877761:0xbab49e,Math.atan2(du,dv))
    }
  }
  if(shotgun){
    for(let j=0;j<4;j++)add(0,wallTop+.42+j*.105,front+.045,.72,.061,.08,accent)
  }
  const post=width*.42
  if(!vacant){
    add(post,.56,front+2.49,.1,1.12,.1,0x73533b)
    add(post,1.14,front+2.49,.36,.3,.52,accent)
    add(post+.2,1.32,front+2.49,.055,.34,.06,0xbc3928)
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const u=side*(width*.45-j*.45)
    if(Math.abs(u-door)<1.16||Math.abs(u)<1)continue
    add(u,.3,front+2.06,.45,.4,.43,j%2?0x465932:0x607743,0,0,1)
    if(!worn)for(const dx of [-.18,.12])add(u+dx,.63,front+2.2,.14,.14,.16,i%2?0xcd7868:0xdbcaa8,0,0,1)
  }
}
