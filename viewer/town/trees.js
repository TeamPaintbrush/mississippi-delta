// Swamp trees: bald cypress with flared trunks and knees, spreading live oaks,
// and curtains of Spanish moss. All shapes and leaf art are drawn here.
import * as T from 'three'

const turn=Math.PI*2

// A sheet of small leaves or hanging moss on a clear background.
function card(random,width,height,paint){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  paint(canvas.getContext('2d'),random)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:.95,emissive:0x2a2a12,emissiveMap:map})
}
const sprigs=colors=>(c,random)=>{
  for(let i=0;i<1400;i++){
    const angle=random()*turn,r=Math.pow(random(),.6)*118
    c.save()
    c.translate(128+Math.cos(angle)*r,128+Math.sin(angle)*r*.8)
    c.rotate(random()*turn)
    c.fillStyle=colors[Math.floor(random()*colors.length)]
    c.beginPath();c.ellipse(0,0,7+random()*6,1.8+random()*2,0,0,turn);c.fill()
    c.restore()
  }
}
function strands(c,random){
  const colors=['#8d8a5e','#a39a6b','#76754f','#b2a676']
  for(let i=0;i<34;i++){
    let x=8+random()*112,y=random()*14
    const end=110+random()*400*(1-Math.abs(x-64)/90)
    c.strokeStyle=colors[Math.floor(random()*colors.length)]
    while(y<end){
      const nx=x+(random()-.5)*7,ny=y+9+random()*8
      c.lineWidth=1+3.5*(1-y/end)
      c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke()
      for(let k=0;k<3;k++){
        c.lineWidth=1
        c.beginPath();c.moveTo(nx,ny);c.lineTo(nx+(random()-.5)*15,ny+random()*14);c.stroke()
      }
      x=nx;y=ny
    }
  }
}

// add(geometry,material) is the world's static batcher.
export function swampTrees({random,add,root,bark}){
  const needles=card(random,256,256,sprigs(['#6d6a2f','#857a34','#525a2b','#9c8438']))
  const leaves=card(random,256,256,sprigs(['#3f5130','#516236','#2f4029','#6b6f38']))
  const mossCard=card(random,128,512,strands)
  const hanging=[],temp=new T.Object3D(),up=new T.Vector3(0,1,0)

  function limb(a,b,r0,r1){
    const d=b.clone().sub(a)
    const g=new T.CylinderGeometry(r1,r0,d.length(),7)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()))
    g.translate(...a.clone().add(b).multiplyScalar(.5))
    add(g,bark)
  }
  // Leaf cards at mixed angles read as a soft, layered crown from any side.
  function crown(at,size,material,count,flat){
    for(let i=0;i<count*2;i++){
      const g=new T.PlaneGeometry(size*(.45+random()*.35),size*(.34+random()*.28))
      // Every third card stands nearly upright so the crown has depth from the side.
      g.rotateX(i%3?-Math.PI/2+(random()-.5)*flat:(random()-.5)*.9)
      g.rotateY(random()*turn)
      g.translate(at.x+(random()-.5)*size*.95,at.y+(random()-.5)*size*.5,at.z+(random()-.5)*size*.9)
      add(g,material)
    }
  }
  function drape(at,spread,count,longest){
    for(let i=0;i<count;i++)hanging.push({x:at.x+(random()-.5)*spread,y:at.y+random()*.3,z:at.z+(random()-.5)*spread,
      length:longest*(.35+random()*.65),facing:random()*turn,phase:random()*6})
  }

  function cypress(x,z,h=9+random()*7){
    const r=.28+random()*.2
    // Buttressed foot: deep ridges at the waterline that fade into a straight trunk.
    const g=new T.CylinderGeometry(r*.35,r,h,18,14)
    const p=g.attributes.position,twist=random()*turn,ribs=5+Math.floor(random()*3)
    for(let i=0;i<p.count;i++){
      const height=p.getY(i)+h/2,angle=Math.atan2(p.getZ(i),p.getX(i))
      const foot=Math.pow(Math.max(0,1-height/(h*.3)),2.2)
      const swell=1+foot*(1.5+1.1*Math.max(0,Math.cos(angle*ribs+twist)))
      p.setXYZ(i,p.getX(i)*swell,p.getY(i),p.getZ(i)*swell)
    }
    g.computeVertexNormals()
    add(g.translate(x,h/2,z),bark)
    // Knees poke up around the foot.
    for(let i=0,n=4+Math.floor(random()*6);i<n;i++){
      const angle=random()*turn,far=r*3.4+random()*1.6,tall=.3+random()*.9
      const knee=new T.ConeGeometry(.1+tall*.12,tall,6)
      add(knee.translate(x+Math.cos(angle)*far,tall/2,z+Math.sin(angle)*far),bark)
    }
    const tiers=5
    for(let j=0;j<tiers;j++){
      const k=j/tiers,y=h*(.55+k*.45),angle=j*2.4+random()
      const reach=(1-k*.6)*(1.6+random()*1.8)
      const a=new T.Vector3(x,y,z),b=new T.Vector3(x+Math.cos(angle)*reach,y+.3+random()*.5,z+Math.sin(angle)*reach)
      limb(a,b,r*.28*(1-k*.5),.03)
      crown(b,2.6-k,needles,7,.7)
      drape(b,1.6,3,2.6)
    }
    crown(new T.Vector3(x,h+.3,z),2.2,needles,9,.9)
  }

  function oak(x,z){
    const h=2.6+random()*1.2,r=.55+random()*.25
    const fork=new T.Vector3(x,h,z)
    limb(new T.Vector3(x,0,z),fork,r*1.5,r)
    for(let j=0;j<5;j++){
      const angle=j*turn/5+random()*.7
      let at=fork,thick=r*.7
      // Each limb wanders out in three crooked lengths.
      for(let s=0;s<3;s++){
        const reach=1.5+random()*1.4,bend=angle+(random()-.5)*1.1
        const next=new T.Vector3(at.x+Math.cos(bend)*reach,at.y+(s?random()*1.3-.25:1+random()),at.z+Math.sin(bend)*reach)
        limb(at,next,thick,thick*.62)
        at=next;thick*=.62
        if(s){
          crown(at,3.1,leaves,9,1.3)
          drape(at,2.2,5,3.2)
        }
      }
    }
  }

  let mossMesh
  function finish(){
    const g=new T.PlaneGeometry(1,1).translate(0,-.5,0)
    mossMesh=new T.InstancedMesh(g,mossCard,hanging.length)
    mossMesh.frustumCulled=false
    root.add(mossMesh)
    update(0)
  }
  function update(t){
    hanging.forEach((m,i)=>{
      temp.position.set(m.x,m.y,m.z)
      temp.scale.set(.3+m.length*.22,Math.min(m.length,m.y-.4),1)
      temp.rotation.set(.05*Math.sin(t*.8+m.phase),m.facing,.08*Math.sin(t*.7+m.phase))
      temp.updateMatrix();mossMesh.setMatrixAt(i,temp.matrix)
    })
    mossMesh.instanceMatrix.needsUpdate=true
  }
  return {cypress,oak,finish,update}
}
