import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function makeShop(diner){
  const scene=new T.Scene(),obstacles=[],parts=new Map()
  const title=diner?'Magnolia Diner':'Delta General Store'
  const trim=diner?0x923532:0x275348,wood=0x805137,cream=0xecd5ad,iron=0x343739
  scene.background=new T.Color(0x172127)
  function box(x,y,z,w,h,d,color,solid=false){
    if(solid)obstacles.push({x,z,w,d})
    if(!parts.has(color))parts.set(color,[])
    parts.get(color).push(new T.BoxGeometry(w,h,d).translate(x,y,z))
  }
  function board(x,y,z,w,h,lines){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=384
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#19332f';ctx.fillRect(0,0,768,384)
    ctx.strokeStyle=ctx.fillStyle='#ffe2aa';ctx.lineWidth=5;ctx.strokeRect(12,12,744,360)
    ctx.textAlign='center'
    lines.forEach((line,i)=>{
      ctx.font=i?'bold 44px monospace':'bold 68px Georgia'
      ctx.fillText(line,384,104+i*101,700)
    })
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    mesh.position.set(x,y,z);scene.add(mesh)
  }
  for(let i=0;i<24;i++){
    if(diner)for(let j=0;j<20;j++)box(i*.5-5.75,-.08,j*.5-4.75,.496,.16,.496,(i+j)%2?0x526362:0xd3c6ac)
    else box(i*.5-5.75,-.08,0,.494,.16,10,[0x88634c,0x966e50,0x94664a][i%3])
  }
  box(0,1.8,-5,12,3.6,.18,cream,true)
  box(0,.25,5,12,.5,.18,trim,true)
  box(0,.65,-4.86,12,1.3,.1,trim)
  box(0,1.36,-4.8,12,.1,.15,wood)
  for(const side of [-1,1]){
    box(side*6,.55,0,.18,1.1,10,trim,true)
    box(side*6,1.13,0,.26,.08,10,wood)
    if(side<0)for(let i=-4;i<=4;i+=2){
      box(-6,2.26,i,.12,2.2,2,0x547582)
      box(-5.92,2.26,i,.1,2.2,.065,cream)
      box(-5.92,2.26,i+1,.1,2.2,.1,wood)
      box(-5.93,2.27,i,.09,.07,2,cream)
    }
    const light=new T.PointLight(0xffbd73,12,7)
    light.position.set(side*3,3,-2);scene.add(light)
    box(side*3,3.3,-4.75,1.6,.15,.22,0xffe8ae)
  }
  board(0,2.46,-4.87,4,1.92,diner?
    ['MAGNOLIA','CATFISH  12   •   PIE  4','HOT COFFEE   1.50']:
    ['DELTA GENERAL','FEED  •  SEED  •  ICE','MON – SAT    7 TO 9'])
  box(0,.49,-1.94,5,1,.82,trim,true)
  box(0,1,-1.94,5.16,.12,.94,diner?cream:wood)
  box(0,.14,-1.51,5,.15,.05,iron)
  box(.97,1.17,-1.9,.56,.22,.46,iron)
  box(.97,1.39,-1.82,.46,.24,.12,0x747369)
  box(.97,1.41,-1.75,.36,.1,.03,0x80b999)
  box(-.4,1.08,-1.86,.44,.04,.34,cream)
  if(diner){
    for(const x of [-4,4])for(const z of [-2.1,1.85]){
      box(x,.74,z,2,.09,.92,cream,true)
      box(x,.37,z,.2,.74,.22,iron)
      for(const side of [-1,1]){
        box(x,.28,z+side*.91,2,.56,.62,trim,true)
        box(x,.82,z+side*1.19,2,.72,.17,trim)
        box(x,1.2,z+side*1.19,2,.05,.18,cream)
        box(x+side*.57,.88,z,.16,.17,.16,0xfaf5dd)
        box(x,.80,z+side*.26,.35,.03,.29,0xfffbed)
        box(x,.84,z+side*.26,.21,.055,.16,0xc87d32)
        box(x+.12,.85,z+side*.23,.08,.06,.12,0x567d46)
      }
      box(x,.97,z,.1,.36,.12,trim)
    }
    for(const x of [-2,-1.3,1.3,2]){
      box(x,.36,-.94,.18,.72,.18,iron,true)
      box(x,.72,-.94,.48,.14,.48,trim)
      box(x,1.17,-1.95,.16,.22,.16,cream)
    }
  }else{
    for(let i=0;i<6;i++){
      const x=-4.94+i%3*.7,y=.31+Math.floor(i/3)*.57
      box(x,y,-4.24,.67,.55,.67,0xb98752,true)
      box(x,y,-3.895,.12,.55,.02,0x714a28)
      box(x+.16,y+.04,-3.879,.21,.16,.02,cream)
    }
    board(-4.2,1.85,-4.86,2.6,1.02,['RELIEF','20 BILLED','6 RECEIVED'])
    const stock=[0xd49a34,0x386469,0xb34634,0xe7cb95,0x76924d]
    for(const x of [-4,4])for(const z of [-2.45,.06,2.6]){
      box(x,.61,z,2.5,1.22,.66,wood,true)
      for(let j=0;j<3;j++){
        box(x,.18+j*.48,z+.38,2.52,.08,.46,0xc9945e)
        for(let k=0;k<10;k++){
          const u=x-1.09+.24*k,v=.37+j*.48
          box(u,v,z+.42,.19,.3,.22,stock[(k+j+Math.round(z)+5)%5])
          box(u,v,z+.54,.14,.07,.02,cream)
        }
      }
    }
  }
  for(const [color,geometries] of parts){
    const mesh=new T.Mesh(mergeGeometries(geometries),new T.MeshStandardMaterial({color}))
    scene.add(mesh)
  }
  const sun=new T.DirectionalLight(0xffefda,1.6)
  sun.position.set(-5,7,3);scene.add(sun,new T.HemisphereLight(0xfff3e1,0x867360,1.65))
  const places=[
    {x:0,z:-1,title:title+' · Counter',text:diner?'A coffee cup sits untouched by the register. The server keeps glancing toward the last booth.':'A roll of carbon paper and a handwritten account book sit beside the till.'},
    {x:-2.18,z:1.8,title:diner?'Window booth':'Supply shelf',text:diner?'The initials E.B. are cut into the edge of the table.':'A penciled note reserves the remaining supplies for families on the river road.'},
    {x:0,z:4.45,title:'Main Street',text:'Step outside onto Bayou Main Street.'}
  ]
  return {title,scene,places,obstacles,spawn:{x:0,z:3.75,heading:Math.PI},
    staff:diner?[[4,0,-2.96,'Work'],[13,1.91,-3.78,'Work']]:[[12,0,-2.96,'Work']]}
}
