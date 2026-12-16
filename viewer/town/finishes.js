import * as T from 'three'

// Painted light spill is shared by every camera. It avoids a second scene render.
export function streetFinish(root){
  let seed=819
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function sheet(width,height){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    return canvas.getContext('2d')
  }
  function map(ctx){
    const tex=new T.CanvasTexture(ctx.canvas)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=2
    return tex
  }
  function pool(ctx,x,y,w,h,color){
    ctx.save()
    ctx.translate(x,y);ctx.scale(w,h)
    const glow=ctx.createRadialGradient(0,0,0,0,0,1)
    glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
    ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  const pane=sheet(256,192)
  pane.fillStyle='#846040';pane.fillRect(0,0,256,192)
  pool(pane,115,48,180,171,'#ffe6ac')
  // Blinds, shelf lines and uneven rows of boxes behind the glass.
  for(let y=0;y<43;y+=6){
    pane.fillStyle='#30251897';pane.fillRect(0,y,256,2)
  }
  for(let x=0;x<256;x+=15){
    pane.fillStyle=random()<.55?'#312721ae':'#36291e62'
    pane.fillRect(x,177,11,-10-random()*43)
  }
  pane.fillStyle='#332d26';pane.fillRect(0,175,256,17)
  const glass=map(pane)
  const road=sheet(4096,512),walk=sheet(4096,160),spill=sheet(4096,160)
  const at=x=>(x+48)*4096/96
  for(let i=0;i<5;i++){
    const x=at([-35,-19,-1,16,33][i])
    pool(spill,x,117,200,125,'#ffb952e0')
    pool(road,x,48,180,340,'#ed9c536e')
    for(let n=0;n<1050;n++){
      const y=random()*460
      const t=1-y/460
      const dx=(random()+random()-1)*(105-66*t)
      road.fillStyle='rgba(255,184,94,'+(.32*t*t)+')'
      road.fillRect(x+dx-13,y,7+random()*39,1+random()*2)
    }
  }
  for(const [x,width] of [[-30,12],[-14,14],[3,12],[20,13]]){
    for(const sign of [-1,1]){
      const center=at(x+width*.3*sign)
      pool(spill,center,4,132,225,'#ffb054b8')
      pool(road,center,0,115,270,'#e7a75754')
      for(let j=0;j<330;j++){
        road.fillStyle='rgba(249,180,91,'+random()*.14+')'
        road.fillRect(center+(random()-.5)*135,random()**2*210,random()*30,2)
      }
    }
  }
  // Silt, water marks and leaves collect along the gutter and curb.
  for(let i=0;i<1800;i++){
    const x=random()*4096,y=random()<.7?159-random()**3*50:random()*70
    pool(walk,x,y,12+random()*70,4+random()*16,'#29231637')
    walk.fillStyle=['#704924cd','#bd7d39bb','#6a6634ac','#423e27dc'][i%4]
    walk.beginPath();walk.ellipse(x,y,1+random()*4,1.5,random()*Math.PI,0,Math.PI*2);walk.fill()
  }
  function decal(ctx,z,width,y,light){
    const material=new T.MeshBasicMaterial({map:map(ctx),transparent:true,depthWrite:false,
      blending:light?T.AdditiveBlending:T.NormalBlending,toneMapped:false})
    const mesh=new T.Mesh(new T.PlaneGeometry(96,width),material)
    mesh.rotation.x=-Math.PI/2;mesh.position.set(0,y,z)
    mesh.renderOrder=light?2:1
    root.add(mesh)
    return material
  }
  const reflection=decal(road,0,10.8,.066,true)
  decal(walk,-7.1,3.2,.227,false)
  const amber=decal(spill,-7.1,3.2,.229,true)
  return {glass,update(night,rain){
    amber.opacity=.11+night*.55
    reflection.opacity=rain*(.22+.78*night)
  }}
}
