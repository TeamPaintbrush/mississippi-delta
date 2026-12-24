import {crumple} from './crumple.js'
import {officeExterior} from './office.js'
import {storeStock} from './retail.js'
import {wrecker} from '../fleet/wrecker.js'
import {fleet,vehicle,coupe} from '../fleet/vehicles.js'
import {roadLight} from '../fleet/road-light.js'
import {streetFinish} from './finishes.js'
import {swampTrees} from './trees.js'
import {batchRigid} from './batch.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

import {buildingKit} from './building-kit.js'
import {extendTown} from './bayou.js'
export function makeWorld(scene,expanded=false){
  let seed=581
  const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
  const doors=[],obstacles=[],places=[],windows=[],lamps=[],signLights=[]
  const buckets=new Map()
  const root=new T.Group()
  scene.add(root)
  const kit=expanded?buildingKit(root):null
  const temp=new T.Object3D()
  function texture(type){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const c=canvas.getContext('2d')
    c.fillStyle=type==='brick'?'#81513a':type==='road'?'#373d3c':type==='wood'?'#7d715a':'#aea38b'
    c.fillRect(0,0,512,512)
    if(type==='brick'){
      c.fillStyle='#b0a080'
      for(let row=0;row<16;row++){
        const offset=row%2*32
        for(let col=-1;col<9;col++){
          const x=col*64+offset,y=row*32
          c.fillStyle=['#92634c','#80543e','#a46d4f','#6f4c3a','#89583e'][Math.floor(random()*5)]
          c.fillRect(x+2,y+2,60,28)
          c.fillStyle='#d6bd8b22';c.fillRect(x+2,y+2,60,2)
        }
      }
    }
    if(type==='wood'){
      for(let i=0;i<16;i++){
        c.fillStyle='#241d1770';c.fillRect(i*32,0,2,512)
        for(let j=0;j<14;j++){
          c.strokeStyle='#463d2c55'
          c.beginPath();c.moveTo(i*32+random()*30,random()*512)
          c.lineTo(i*32+random()*30,random()*512);c.stroke()
        }
      }
    }
    for(let i=0;i<26000;i++){
      const shade=random()>.5?255:0
      c.fillStyle='rgba('+shade+','+shade+','+shade+','+(random()*.1)+')'
      c.fillRect(random()*512,random()*512,1+random()*2,1+random()*2)
    }
    if(type==='road'){
      c.strokeStyle='#131d2180'
      for(let j=0;j<15;j++){
        c.beginPath();let x=random()*512,y=random()*512
        c.moveTo(x,y)
        for(let n=0;n<8;n++){x+=random()*25-12;y+=random()*20;c.lineTo(x,y)}
        c.stroke()
      }
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    return map
  }
  const tex={brick:texture('brick'),road:texture('road'),wood:texture('wood'),plaster:texture('plaster')}
  function mat(color,type,roughness=.85){
    return new T.MeshStandardMaterial({color,map:type?tex[type]:null,roughness})
  }
  const mats={
    ground:mat('#646043','plaster'),road:mat('#aaaaaa','road',.34),
    brick:mat('#eeeecc','brick'),brickDark:mat('#aaa79d','brick'),
    cream:mat('#ede0bd','plaster'),blue:mat('#81928b','wood'),wood:mat('#9d9478','wood'),
    concrete:mat('#b8b29c','plaster'),curb:mat('#a9a48f'),iron:mat('#28332d',null,.53),
    roof:mat('#555d55','wood',.65),rust:mat('#a26e46','wood',.62),dark:mat('#171f20'),
    trim:mat('#b3ad8a','wood'),stripe:mat('#d1ae60'),leaf:mat('#4f6140'),bark:mat('#665d44','wood'),
    glass:new T.MeshStandardMaterial({color:0x597775,roughness:.21,metalness:.45}),
    red:mat('#9b4f35'),seat:mat('#41514b')
  }
  function staticMesh(geometry,material,parent=root){
    if(parent!==root){
      const mesh=new T.Mesh(geometry,material);parent.add(mesh);mesh.castShadow=mesh.receiveShadow=true;return mesh
    }
    if(!buckets.has(material))buckets.set(material,[])
    buckets.get(material).push(geometry.index?geometry.toNonIndexed():geometry)
  }
  function box(x,y,z,w,h,d,m,rot=0,parent=root){
    const g=new T.BoxGeometry(w,h,d)
    const material=typeof m==='string'?mats[m]:m
    if(material.map){
      const scale=material.map===tex.brick?2.8:material.map===tex.road?5:3
      const uv=g.attributes.uv
      const dimensions=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]
      for(let face=0;face<6;face++)for(let j=0;j<4;j++){
        const i=face*4+j
        uv.setXY(i,uv.getX(i)*dimensions[face][0]/scale,uv.getY(i)*dimensions[face][1]/scale)
      }
    }
    g.rotateY(rot).translate(x,y,z)
    return staticMesh(g,typeof m==='string'?mats[m]:m,parent)
  }
  function cylinder(x,y,z,r,h,m,rTop=r,parent=root){
    const g=new T.CylinderGeometry(rTop,r,h,9)
    g.translate(x,y,z)
    return staticMesh(g,typeof m==='string'?mats[m]:m,parent)
  }
  function segment(a,b,r,material){
    const d=new T.Vector3().subVectors(b,a)
    const g=new T.CylinderGeometry(r*.6,r,d.length(),7)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
    g.translate(...a.clone().add(b).multiplyScalar(.5).toArray())
    staticMesh(g,material)
  }
  function label(text,x,y,z,w,h,{bg='#26392e',color='#dfce9f',size=68,rotation=0,lit=false}={}){
    const c=document.createElement('canvas');c.width=1024;c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256)
    ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(14,14,996,228)
    ctx.fillStyle=color;ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,512,133,960)
    for(let i=0;i<1000;i++){
      ctx.fillStyle='rgba(0,0,0,'+random()*.18+')';ctx.fillRect(random()*1024,random()*256,1+random()*6,1)
    }
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    const material=new T.MeshStandardMaterial({map:t,roughness:.6,emissive:lit?color:'#ffdfa4',emissiveMap:t,emissiveIntensity:lit?.8:.48})
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material)
    mesh.position.set(x,y,z);mesh.rotation.y=rotation
    root.add(mesh)
    if(lit)signLights.push(material)
    return mesh
  }
  function obstacle(x,z,w,d,height=1,material='wood'){obstacles.push({x,z,w,d,height,material})}
  box(0,-.28,6,126,.45,76,'ground')
  box(0,-.025,0,126,.13,10.8,'road')
  for(const side of [-1,1]){
    box(0,.09,side*7.1,126,.24,3.4,'concrete')
    box(0,.2,side*5.48,126,.29,.18,'curb')
    box(0,.2,side*8.8,126,.29,.18,'curb')
    for(let i=-62;i<63;i+=2.4)box(i,.216,side*7.1,.025,.009,3.3,'curb')
  }
  for(let i=-60;i<63;i+=4.6){
    box(i,.049,-.12,2.1,.006,.085,'stripe')
    box(i,.049,.13,2.1,.006,.085,'stripe')
  }
  for(const x of [-39,37]){
    for(let z=-4.8;z<5;z+=.85)box(x,.051,z,2.4,.008,.36,'cream')
  }
  for(let i=0;i<6;i++)box(-17+i*6,.052,4.55,.12,.008,1.1,'concrete')
  // Warm windows use separate shared materials that fade into night.
  const finish=streetFinish(root)
  const pane=new T.MeshStandardMaterial({map:finish.glass,emissiveMap:finish.glass,emissive:'#ffdb9a',roughness:.45})
  windows.push(pane)
  const glassWarm=new T.MeshStandardMaterial({color:'#ccbc8b',emissive:'#ffaf4d',emissiveIntensity:.5,roughness:.29,metalness:.1})
  windows.push(glassWarm)
  function windowUnit(x,y,z,w,h,rotation=0,closed=false){
    const sx=Math.cos(rotation),sz=Math.sin(rotation)
    box(x,y,z,w,h,.15,'dark',rotation)
    const glass=new T.PlaneGeometry(w-.16,h-.16)
    glass.rotateY(rotation).translate(x+sz*.086,y,z+sx*.086)
    staticMesh(glass,closed?mats.glass:pane)
    box(x,y-h/2,z,w+.22,.1,.3,'trim',rotation)
    box(x,y,z,.075,h,.18,'trim',rotation)
    box(x,y,z,w,.065,.18,'trim',rotation)
    // Interior mullions and warm silhouettes avoid flat featureless panes.
    box(x+sx*w*.27+sz*.11,y-h*.13,z-sz*w*.27+sx*.11,w*.055,h*.55,.025,'dark',rotation)
  }
  function building({x,z,w=12,d=10,h=5,front=1,type='brick',sign,sub,closed=false,porch=false}){
    obstacle(x,z,w,d,h,type==='blue'?'wood':'concrete')
    box(x,h/2,z,w,h,d,type)
    const face=z+front*(d/2+.1),rot=front===1?0:Math.PI
    box(x,.3,z,w+.3,.5,d+.3,'concrete')
    box(x,h+.12,z,w+.35,.3,d+.35,'trim')
    box(x,h+.4,z-front*d*.45,w,.6,.35,type)
    if(kit){
      if(sign==='DELTA GENERAL STORE'){
        for(const side of [-1,1])box(x+side*4.23,.095,face+.74,2.25,.22,1.42,'concrete')
        storeStock(kit.place,label,obstacles,x,face,front,.22,4.23)
      }
      kit.place('Condenser',x+w*.21,h+.28,z+.85,1,1,1,rot)
      if(porch){
        kit.place('Tin',x,h-.58,face+front*1.6,(w+.8)/10,1,.94,rot,0,0xa96645)
        for(const s of [-1,1])kit.place('Post',x+s*w*.43,.34,face+front*2.9,1,(h-1.1)/2.57,1,rot)
      }else{
        kit.place('Tin',x,h*.61+.17,face+front*.8,(w+.35)/10,1,.46,rot,.16,closed?0x8e593c:0x607371)
      }
    }
    // Parapet caps, pitched drain pipes and rooftop cooling units.
    for(const side of [-1,1]){
      box(x+side*w*.49,h+.32,z,.2,.36,d,'trim')
      cylinder(x+side*(w/2-.24),h*.47,face+front*.17,.073,h*.94,'iron')
    }
    box(x,h+.34,face,w+.3,.24,.31,'trim')
    for(let i=0;i<7;i++)box(x-w*.3-.54+i*.18,h+.425,z-.5,.086,.05,1.45,'dark')
    if(!porch){
      box(x,h*.61-.17,face+front*1.67,w+.36,.3,.16,closed?'rust':type==='brickDark'?'red':'trim')
      for(const dx of [-w*.36,0,w*.36]){
        box(x+dx,h*.61-.21,face+front*1.61,.7,.11,.17,glassWarm)
      }
    }
    box(x,h-.25,face,w+.25,.18,.3,'cream')
    if(porch){
      const roof=box(x,h-.7,face+front*1.6,w+.8,.17,3.7,'rust')
      box(x,.2,face+front*1.5,w+.6,.28,3.2,'wood')
      obstacle(x,face+front*1.5,w+.6,2.8)
      for(const sx of [-w*.43,w*.43]){
        box(x+sx,(h-.7)/2,face+front*2.9,.14,h-.7,.14,'trim')
        box(x+sx,.8,face+front*1.55,.1,.14,2.7,'trim')
      }
    }else{
      // Corrugated storefront awning
      const g=new T.BoxGeometry(w+.35,.13,1.8)
      g.rotateX(front*.16).translate(x,h*.61,face+front*.8);staticMesh(g,mats.roof)
      for(let dx=-w/2;dx<w/2;dx+=.32)box(x+dx,h*.61+.13,face+front*.8,.025,.04,1.8,'iron')
      for(const dx of [-w*.44,w*.44])box(x+dx,h*.3,face+front*1.6,.08,h*.6,.08,'iron')
    }
    box(x,.2,face+front*.7,2,.3,1.4,'concrete')
    box(x,1.3,face,.95,2.45,.16,'dark')
    if(places.length<3){
      const hinge=new T.Group()
      hinge.position.set(x-.49,0,face+.18)
      root.add(hinge)
      box(.49,1.44,0,.98,2.18,.09,'wood',0,hinge)
      box(.49,1.75,.055,.78,1.21,.04,glassWarm,0,hinge)
      box(.49,1.76,.09,.78,.045,.04,'iron',0,hinge)
      box(.87,1.05,.13,.08,.25,.1,'stripe',0,hinge)
      batchRigid(hinge)
      doors.push(hinge)
    }else{
      windowUnit(x,1.55,face+front*.12,.8,1.7,rot)
      cylinder(x+.31,1.1,face+front*.25,.04,.1,'iron')
    }
    for(const dx of [-w*.3,w*.3]){
      windowUnit(x+dx,1.9,face+front*.03,w*.31,2.15,rot,closed)
      if(closed){
        for(let n=0;n<3;n++)box(x+dx,1.3+n*.6,face+front*.2,w*.33,.22,.12,'wood',rot+(.11*n-.08))
      }
    }
    for(const side of [-1,1]){
      for(const dz of [-d*.22,d*.22])windowUnit(x+side*(w/2+.03),2.25,z+dz,1.15,1.7,side*Math.PI/2)
      box(x+side*(w/2-.15),h/2,face-front*.12,.32,h,.32,type==='cream'?'trim':type)
    }
    if(h>6){
      for(const dx of [-w*.32,0,w*.32])windowUnit(x+dx,h-1.55,face,1.35,1.9,rot,closed)
    }
    label(sign,x,h-1.04,face+front*.23,w*.88,1.08,{rotation:rot,bg:closed?'#43392b':'#26392e',color:'#ebd9aa',size:146})
    if(sub)label(sub,x,h-.15,face+front*.2,w*.6,.3,{rotation:rot,bg:'#6d5039',size:58})
    const px=x,pz=face+front*(porch?3.4:1.8)
    places.push({x:px,z:pz,title:sign,text:closed?'A faded sign and boarded windows. The old business is waiting for a new chapter.':
      sign.includes('SHERIFF')?'The county police station. Reception, briefing and dispatch are inside.':
      sign.includes('GENERAL STORE')?'The grocer keeps a ledger beside the till. The counter is straight ahead.':
      sign.includes('DINER')?'Warm windows, coffee on the counter and a neon sign that needs attention.':
      porch?'A weathered porch under the trees. The neighborhood begins where Main Street ends.':
      'An open storefront on Bayou Main Street. You can explore the exterior in this first town study.'})
    box(x+w*.3,h+.65,z,.8,1.2,.8,type)
    box(x-w*.3,h+.25,z-.5,1.4,.3,1.6,'iron')
  }
  building({x:-30,z:-15,w:12,d:10,h:6.7,sign:"SHERIFF'S OFFICE",sub:expanded?'MISSISSIPPI':'COUNTY · PUBLIC ENTRANCE',type:expanded?'brick':'cream'})
  building({x:-14,z:-15.8,w:14,d:11.6,h:7.4,sign:'DELTA GENERAL STORE',sub:'HARDWARE · GROCERIES · SUPPLIES'})
  building({x:3,z:-15,w:12,d:10,h:5.2,sign:'MAGNOLIA DINER',sub:'BREAKFAST · COFFEE · SUPPER',type:'brickDark'})
  building({x:20,z:-16,w:13,d:12,h:5.9,sign:'MOSS MOTOR CO.',sub:'SERVICE · REPAIRS',type:'brick'})
  building({x:35,z:-15.5,w:10,d:11,h:5,sign:'BAYOU PICTURE HOUSE',closed:true,type:'brickDark'})
  building({x:-27,z:18,w:12,d:10,h:5.5,front:-1,sign:'RIVER MERCANTILE',closed:true})
  building({x:3,z:20,w:9,d:8,h:4.8,front:-1,sign:'WILLOW COTTAGE',porch:true,type:'blue'})
  building({x:20,z:21,w:10,d:9,h:4.6,front:-1,sign:'THE PORCH ON MAIN',porch:true,type:'wood'})
  // Willow Cottage delivery, visible from the sidewalk.
  box(3.65,.62,13.45,.86,.56,.66,mat('#b98b54'))
  box(3.65,.91,13.45,.115,.025,.67,'trim')
  box(3.65,.93,13.45,.53,.02,.28,'cream')
  label('RELIEF',3.65,.62,13.10,.62,.23,{rotation:Math.PI,bg:'#efdfbe',color:'#304748',size:119})
  for(const x of [3,20]){
    box(x,2.32,13.14,.38,.14,.3,'iron')
    box(x,2.15,13.14,.22,.23,.21,glassWarm)
  }
  // Diner neon and neighboring vacancy placard
  const neon=label('OPEN',7,2.45,-9.73,1.3,.5,{bg:'#171819',color:'#ff7250',size:106,lit:true})
  const neonEdge=new T.PointLight('#ff773e',0,5,2);neonEdge.position.set(7,2.8,-8.7);root.add(neonEdge)
  lamps.push(neonEdge)
  label('FOR LEASE',-27,1.7,12.7,2,.6,{rotation:Math.PI,bg:'#bbab81',color:'#463e30',size:86})
  function bench(x,z,rotation=0){
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rotation;root.add(g)
    box(0,.49,0,1.9,.12,.55,'wood',0,g)
    for(let j=0;j<3;j++)box(0,.79+j*.15,-.27,1.9,.11,.09,'wood',0,g)
    for(const side of [-.73,.73]){
      box(side,.26,0,.1,.5,.5,'iron',0,g)
      box(side,.8,-.28,.08,.9,.08,'iron',0,g)
    }
    batchRigid(g)
    obstacle(x,z,2,.72);return g
  }
  const sampleBench=bench(-23,-7.4);bench(-5,-7.5);bench(12,7.6,Math.PI)
  for(const x of [-35,-19,-1,16,33]){
    const z=-6.15
    cylinder(x,2.9,z,.09,5.8,'iron')
    cylinder(x,5.8,z,.32,.2,'iron')
    cylinder(x,5.53,z,.23,.4,glassWarm)
    cylinder(x,5.25,z,.3,.12,'iron')
    const l=new T.PointLight('#ffd49b',0,10,2)
    l.position.set(x,5.3,z);root.add(l);lamps.push(l)
    obstacle(x,z,.3,.3)
  }
  // Police flag and front-door fixtures.
  cylinder(-35,4,-8.5,.055,8,'iron');obstacle(-35,-8.5,.2,.2)
  for(let j=0;j<7;j++)box(-35.68,7-j*.14,-8.5,1.35,.12,.03,j%2?'cream':'red')
  box(-35.35,6.84,-8.47,.65,.53,.04,'blue')
  for(const x of [-37,-22,10,29]){
    cylinder(x,.5,-7.9,.27,1,'iron')
    cylinder(x,.98,-7.9,.31,.12,'iron')
    obstacle(x,-7.9,.65,.65,1,'metal')
  }
  for(const x of [-40,-10,15,39]){
    box(x,.29,7.9,1.7,.48,.85,'brick')
    for(let n=0;n<7;n++){
      const g=new T.IcosahedronGeometry(.25,0).scale(1,.8,1)
      g.translate(x+random()*1.3-.65,.6+random()*.18,7.9+random()*.5-.25)
      staticMesh(g,mats.leaf)
    }
    obstacle(x,7.9,1.8,.9,1,'concrete')
  }
  // Fences, drainage grates and mailboxes give the sidewalks a human scale.
  for(const [a,b,z] of [[-19,-6,14],[10,14,15],[27,34,17]]){
    for(let x=a;x<=b;x+=.85)box(x,.65,z,.1,1.3,.1,'trim')
    for(const y of [.45,1.05])box((a+b)/2,y,z,b-a,.1,.1,'wood')
    obstacle((a+b)/2,z,b-a,.2)
  }
  for(const x of [-34,-8,19,36]){
    box(x,.052,5.15,.8,.025,.35,'iron')
    for(let i=0;i<6;i++)box(x-.32+i*.13,.068,5.15,.025,.012,.3,'dark')
  }
  for(const x of [1,23]){
    cylinder(x,.55,10.8,.055,1.1,'iron')
    box(x,1.12,10.8,.48,.32,.3,'iron')
    obstacle(x,10.8,.5,.4)
  }
  // Water tower anchors the block skyline.
  for(const x of [-22.4,-17.6])for(const z of [-32.4,-27.6]){
    segment(new T.Vector3(x,0,z),new T.Vector3(-20+(x+20)*.65,15,z+1),.14,mats.iron)
  }
  for(let y=2;y<15;y+=3){
    segment(new T.Vector3(-22,y,-32),new T.Vector3(-18,y+3,-28),.06,mats.iron)
    segment(new T.Vector3(-18,y,-32),new T.Vector3(-22,y+3,-28),.06,mats.iron)
  }
  cylinder(-20,16.3,-30,3.2,4.6,'trim')
  cylinder(-20,19,-30,3.35,1.3,'iron',.1)
  label('BAYOU',-20,16.8,-26.76,4.8,.9,{bg:'#aaa383',color:'#344132',size:92})
  // Telegraph poles, sagging wires and a cross street.
  for(let x=-48;x<60;x+=24){
    cylinder(x,4.5,-8.3,.14,9,'bark')
    box(x,8.4,-8.3,2.5,.14,.17,'bark')
    for(const dx of [-1,1])cylinder(x+dx,8.65,-8.3,.07,.3,'glass')
    for(const dx of [-1,1]){
      const curve=new T.QuadraticBezierCurve3(new T.Vector3(x+dx,8.8,-8.3),new T.Vector3(x+12+dx,7.1,-8.3),new T.Vector3(x+24+dx,8.8,-8.3))
      staticMesh(new T.TubeGeometry(curve,20,.012,3,false),mats.iron)
    }
  }
  // Swamp trees ring the block, leaving the angled camera a clear view of the streets.
  const swampWood=swampTrees({random,add:staticMesh,root,bark:mats.bark})
  for(let i=0;i<30;i++){
    let x=random()*122-61
    const z=random()*68-34
    if(z>-24&&z<28&&Math.abs(x)<43)continue
    // Leave a clear view of the Picture House and its parking bay.
    if(x>43&&z>-24&&z<28)x+=18
    if(expanded&&(Math.abs(x)>42||Math.abs(z)>26))continue
    if(i%3)swampWood.cypress(x,z)
    else swampWood.oak(x,z)
  }
  // Cypress standing in the pool, a far tree line, and oaks behind the back lots.
  if(!expanded)for(let x=-58;x<=58;x+=9)swampWood.cypress(x+random()*5,43+random()*9,7+random()*5)
  if(!expanded)for(let x=-64;x<=64;x+=5.5)swampWood.cypress(x+random()*3,56+random()*6,11+random()*8)
  for(const [x,z] of [[-44,29],[-9,31],[27,30],[50,31],[-34,-38],[6,-39],[38,-37]])if(!expanded||z<0)swampWood.oak(x,z)
  swampWood.finish()
  const updateMoss=swampWood.update
  // Low swamp pool behind the homes, away from the walkable perimeter.
  const waterMat=new T.MeshPhongMaterial({color:'#47665d',specular:'#c7baa1',shininess:78,transparent:true,opacity:.9})
  const swamp=new T.Mesh(new T.PlaneGeometry(146,40,1,1),waterMat)
  swamp.rotation.x=-Math.PI/2;swamp.position.set(0,-.02,51);if(!expanded)root.add(swamp)
  for(let i=0;i<(expanded?0:160);i++){
    const x=random()*126-63,z=32+random()*15
    if(random()>.7)cylinder(x,.18,z,.6,.03,'leaf',.6)
    for(let j=0;j<3;j++){
      const g=new T.ConeGeometry(.08,.8+random(),3);g.translate(x+random()*.3,.5,z);staticMesh(g,mats.leaf)
    }
  }
  const tint=new T.MeshBasicMaterial({color:0x89b4bb,transparent:true,opacity:.17,depthWrite:false})
  function car(color,kind='parked'){
    const group=new T.Group()
    const body=mat(color,null,.36)
    box(0,.62,0,4.5,.65,1.8,body,0,group)
    const truck=kind==='pickup'
    const rear=truck?-.39:kind==='wagon'?-1.97:-1.36
    const length=1.12-rear,center=1.12-length/2
    box(center,1.67,0,length,.1,1.75,body,0,group)
    box(center,1.29,0,length,.72,1.66,tint,0,group)
    for(const side of [-1,1]){
      for(const col of [rear,1.08,-.22])box(col,1.3,.82*side,.09,.72,.09,body,0,group)
      box(.45,.98,.97*side,.2,.14,.21,'iron',0,group)
      if(truck)box(-1.27,1.045,.81*side,1.73,.23,.12,body,0,group)
      box(.05,.8,.91*side,.23,.04,.03,'iron',0,group)
    }
    if(truck)box(-1.31,.96,0,1.68,.04,1.4,'dark',0,group)
    const cabin=new T.Group()
    group.add(cabin)
    group.occupants=cabin
    for(const side of [-1,1]){
      box(.04,1.08,.43*side,.17,.45,.54,'seat',0,group)
      if(kind==='parked'||(side===1&&(truck||kind==='courier')))continue
      const skin=mat(side<0?'#b57a51':'#80563c')
      const shirt=side<0?'blue':'red'
      box(.29,1.115,.43*side,.3,.38,.41,shirt,0,cabin)
      for(const [y,r,m] of [[1.42,.145,skin],[1.505,.13,mats.dark]]){
        const head=new T.SphereGeometry(r,9,7)
        head.scale(.86,1,.82).translate(.31,y,.43*side)
        staticMesh(head,m,cabin)
      }
      for(const d of [-1,1])box(.49,1.16,.43*side+d*.18,.39,.113,.108,shirt,0,cabin)
    }
    if(cabin.children.length)batchRigid(cabin)
    for(const x of [-1.65,1.65])for(const z of [-.88,.88]){
      const g=new T.CylinderGeometry(.38,.38,.22,12)
      g.rotateX(Math.PI/2);g.translate(x,.4,z);staticMesh(g,mats.dark,group)
      const rim=new T.CylinderGeometry(.19,.19,.24,10);rim.rotateX(Math.PI/2);rim.translate(x,.4,z);staticMesh(rim,mats.iron,group)
    }
    box(2.27,.57,0,.08,.15,1.72,'iron',0,group)
    box(-2.27,.57,0,.08,.15,1.72,'iron',0,group)
    for(const z of [-.62,.62]){
      box(2.32,.78,z,.05,.2,.35,glassWarm,0,group)
      box(-2.32,.78,z,.05,.2,.3,'red',0,group)
    }
    batchRigid(group)
    root.add(group);return group
  }
  const town=expanded?extendTown(root,obstacles,label,waterMat,windows,car,kit):null
  if(expanded){
    const parked=vehicle(coupe).root
    parked.position.set(467.5,.04,-58)
    parked.rotation.y=-Math.PI/2
    root.add(parked)
    obstacle(467.5,-58,2,4.8,1,'metal')
  }
  const patrol=new T.Group(),motorPool=new Map()
  const patrolLight=roadLight(patrol,true)
  root.add(patrol);patrol.position.set(-30,.06,4.3)
  obstacle(-30,4.3,5,2)
  const cruiser=obstacles.at(-1);cruiser.speed=0
  let unit
  function selectUnit(index){
    if(!motorPool.has(index))motorPool.set(index,index===-1?wrecker():vehicle(fleet[index]))
    if(unit)patrol.remove(unit.root)
    unit=motorPool.get(index)
    patrol.add(unit.root)
    cruiser.w=unit.width
  }
  selectUnit(0)
  function unitLights(t,dt,night,on,reduced,controls,wet=0,driving=false,pickupSpeed=0,wagonSpeed=0){
    unit.update(t,cruiser.speed,dt,driving?night:0,on,reduced,controls,wet)
    truckModel.update(t,pickupSpeed,dt,night,false,reduced,null,wet)
    wagonModel.update(t,wagonSpeed,dt,night,false,reduced,null,wet)
    patrolLight(t,driving?night:0,wet,on,reduced,controls&&(controls.brake||controls.throttle*cruiser.speed<0))
    pickupLight(t,night,wet)
    wagonLight(t,night,wet)
  }
  // Public parking bays beside the theater.
  box(43.8,-.015,-12.74,7.24,.12,7.54,'road')
  for(const x of [40.39,43.63,46.87]){
    box(x,.051,-12.42,.076,.009,6.25,'cream')
  }
  for(const x of [42,45.25])box(x,.13,-15.46,1.58,.17,.21,'concrete')
  if(kit)officeExterior(box,label,obstacle,kit.place,glassWarm)
  else{
    // Small visitor lot beside the office.
    box(-40,.04,-15,7.8,.08,11,'road')
    for(const z of [-10.6,-13.45,-16.3,-19.15])box(-40,.09,z,5.7,.025,.09,'cream')
    car('#5a4740').position.set(-40,.09,-14.8)
  }
  const truckModel=vehicle(['Farm pickup','truck',0xb47037,0xd8ba89,'','',-1])
  const pickup=truckModel.root
  pickup.scale.x=1
  root.add(pickup)
  const pickupLight=roadLight(pickup)
  const courier=car('#417672','courier')
  courier.rotation.y=Math.PI
  courier.position.set(90,.04,-4)
  const wagonModel=vehicle(['Station wagon','wagon',0xaf4532,0x855038,'','',-1])
  const wagon=wagonModel.root
  root.add(wagon)
  const wagonLight=roadLight(wagon)
  wagon.rotation.y=Math.PI
  wagon.position.set(62,.04,-1.9)
  for(const [x,color] of [[-21,'#826044'],[-10,'#385363'],[9,'#813f36'],[24,'#666452']]){
    car(color).position.set(x,.06,4.3)
    obstacle(x,4.3,4.7,2,1,'metal')
  }
  // Far freight train, simplified but visibly articulated.
  const train=new T.Group();root.add(train)
  for(let i=0;i<6;i++){
    box(i*8,1.55,0,7,2.7,2.5,i===0?'iron':'rust',0,train)
    box(i*8,2.96,0,7.1,.12,2.6,'roof',0,train)
    for(const x of [-2.5,2.5])box(i*8+x,.35,0,1,.6,2.7,'dark',0,train)
    for(let n=-2;n<3;n++)box(i*8+n,1.6,1.28,.03,2.3,.06,'iron',0,train)
  }
  batchRigid(train)
  train.position.set(-90,0,expanded?-52:-36)
  for(const z of [-37,-35])box(0,.06,z,240,.1,.09,'iron')
  // Flatten static geometry by material to keep the block inexpensive to render.
  for(const [material,geos] of buckets){
    const merged=mergeGeometries(geos,false)
    const mesh=new T.Mesh(merged,material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
    for(const g of geos)g.dispose()
  }
  function crashPose(car,van){
    for(const [a,model,group,y] of [[cruiser,unit,patrol,.06],[car,truckModel,pickup,.04],[van,wagonModel,wagon,.04]]){
      const roll=a.roll||0
      group.rotation.set(roll,-a.angle,0,'YXZ')
      group.position.set(a.x,y+.94*(1-Math.cos(roll))+.95*Math.abs(Math.sin(roll)),a.z)
      if(a.dents)crumple(model,a.dents)
    }
  }
  return {town,crashPose,selectUnit,unitLights,cruiser,doors,courier,finish,road:mats.road,root,patrol,sampleBench,obstacles,places,windows,lamps,signLights,pickup,wagon,train,waterMat,updateMoss}
}
const pi2=Math.PI*2
