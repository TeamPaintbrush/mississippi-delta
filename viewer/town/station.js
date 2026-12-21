import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const rooms=[
  ['Detectives','A missing-persons board. Someone has circled the last three Friday deliveries.'],
  ['Interview','Two chairs face each other. A paper cup has left a ring on the table.'],
  ['Evidence','An empty slot sits between two sealed cartons marked for Friday.'],
  ['Holding','A damp blanket lies folded at the end of the bunk.'],
  ['Briefing','The evening roll call is pinned under an old Delta flood map.'],
  ['Reception','The public entrance opens onto Main Street.'],
  ['Dispatch','The dispatcher is logging storm damage along the river road.'],
  ['Records','County receipts are filed by date. The carbon copies smell of mildew.']
]
export function makeStation(){
  const scene=new T.Scene(),obstacles=[],places=[],materials=new Map()
  scene.background=new T.Color('#121a1c')
  scene.add(new T.HemisphereLight(0xffefcb,0x8c9fa4,1.82))
  const sun=new T.DirectionalLight(0xffd59b,1.7)
  sun.position.set(-5,9,5);scene.add(sun)
  const wood=0x805239,metal=0x384342,paint=0xa2a18a,paper=0xe4d2a7
  function box(x,y,z,w,h,d,color,solid=false){
    if(solid)obstacles.push({x,z,w,d})
    if(!materials.has(color))materials.set(color,[])
    materials.get(color).push(new T.BoxGeometry(w,h,d).translate(x,y,z))
  }
  function label(text,x,z){
    const c=document.createElement('canvas');c.width=512;c.height=96
    const ctx=c.getContext('2d')
    ctx.fillStyle='#25302e';ctx.fillRect(0,0,512,96)
    ctx.fillStyle='#f9d896';ctx.font='bold 56px monospace';ctx.textAlign='center'
    ctx.fillText(text.toUpperCase(),256,68,490)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(3.6,.68),new T.MeshBasicMaterial({map}))
    sign.rotation.x=-Math.PI/2;sign.position.set(x,.035,z);scene.add(sign)
  }
  function chair(x,z){
    box(x,.48,z,.64,.14,.6,0x405453,true)
    box(x,.79,z-.27,.64,.53,.085,0x405453)
    for(const dx of [-.25,.25])for(const dz of [-.23,.23])box(x+dx,.22,z+dz,.05,.44,.05,metal)
  }
  function desk(x,z,screen){
    box(x,.8,z,2.62,.13,1.1,wood,true)
    for(const dx of [-1,1])box(x+dx,.39,z,.46,.78,.96,metal)
    for(let j=0;j<3;j++)box(x+.68+j*.045,.89+j*.025,z,.38,.024,.46,paper)
    if(screen){
      box(x-.4,1.2,z,.84,.58,.12,metal)
      box(x-.4,1.21,z+.066,.74,.45,.02,0x558483)
      box(x-.4,.89,z+.34,.69,.04,.21,metal)
    }
  }
  box(0,-.11,0,24,.2,16,0x645f51)
  for(const z of [-8,8])box(0,z<0?1.48:.28,z,24, z<0?2.96:.56,.18,paint,true)
  for(const x of [-12,12])box(x,.44,0,.18,.88,16,paint,true)
  rooms.forEach(([title,text],i)=>{
    const x=-9+6*(i%4),s=i<4?-1:1,z=4.8*s
    places.push({x,z:s*3.85,title,text})
    const floor=[0x646957,0x746352,0x435c57,0x505956,0x7e674e,0x917453,0x435860,0x6e6351][i]
    for(let j=0;j<6;j++)for(let k=0;k<6;k++)box(x+j-2.5,0,z+k-2.5,.989,.032,.989,floor)
    label(title,x,s*2.44)
    if(i%4)box(x-3,.65,z,.15,1.3,6.35,paint,true)
    for(const dir of [-1,1])box(x+dir*2,.42,s*1.7,2,.84,.16,wood,true)
    if(i<4){
      box(x,1.58,-7.87,3.5,1.68,.12,wood)
      box(x,1.58,-7.79,3.33,1.53,.07,0x46524a)
      for(let n=0;n<6;n++)box(x-1.2+n*.46,1.5+n%2*.27,-7.745,.34,.51,.03,paper)
    }
    if(i===3){
      for(let j=0;j<16;j++)box(x-2.8+j*.37,1.25,-4.94,.055,2.5,.055,metal)
      box(x,2.43,-4.94,5.9,.1,.12,metal,true)
      box(x,.38,-6.48,3,.68,1.22,0x596660,true)
      box(x+1,.78,-6.48,.55,.18,.91,paper)
    }else if(i===2||i===7){
      if(i===2){
        // Locked evidence drop boxes with seal tags and recessed handles.
        box(x,1.15,-7.21,2.82,2.3,.88,metal,true)
        for(let row=0;row<3;row++)for(let col=-1;col<=1;col++){
          const u=x+col*.91,y=.41+row*.73
          box(u,y,-6.747,.87,.68,.06,0x688078)
          box(u,y+.14,-6.7,.49,.09,.05,0x222c29)
          box(u-.22,y-.095,-6.69,.23,.11,.046,paper)
          box(u+.27,y-.08,-6.68,.058,.23,.057,0xcc983f)
        }
        label('Sealed intake',x,-5.78)
      }
      for(const dx of [-2,2]){
        box(x+dx,.91,z,.86,1.82,3.45,metal,true)
        for(let n=0;n<3;n++)for(let j=0;j<4;j++){
          box(x+dx,.29+n*.59,z-1.26+j*.84,.93,.48,.74,0x956e47)
          box(x+dx,.29+n*.59,z-.884+j*.84,.44,.15,.025,paper)
        }
      }
    }else if(i===5){
      desk(x-1.55,5.3,true)
      label('Booking',x-1.62,6.42)
      // Fingerprint reader and tray on the public side of the booking desk.
      box(x-1.43,.913,5.57,.43,.088,.38,metal)
      box(x-1.43,.966,5.57,.34,.025,.29,0x87bda6)
      for(let j=0;j<3;j++)box(x-.87,.98+j*.136,5.54,.51,.045,.41,metal)
      for(const dz of [4.3,5.3,6.3])chair(x+2.18,dz)
    }else{
      desk(x,s*5.68,i===0||i===6)
      chair(x,s*5.68-1.12)
      if(i===1||i===4)chair(x,s*5.68+1.12)
      if(i===4)for(const dx of [-1,1])chair(x+dx,4.56)
    }
  })
  places.push({x:-3,z:7.5,title:'Main Street',text:'Leave the office and return to Main Street.'})
  label('Exit',-3,7.46)
  for(const [color,parts] of materials){
    scene.add(new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({color})))
    parts.forEach(part=>part.dispose())
  }
  return {scene,places,obstacles}
}
