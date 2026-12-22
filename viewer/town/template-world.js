// Drivable study of a real-road template: roads, swamp, water, trees and lighting only. No buildings.
// Road shapes: road-template.json, built from OpenStreetMap data (c) OpenStreetMap contributors, ODbL.
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {vehicle,coupe} from '../fleet/vehicles.js'

const rnd=(()=>{let s=20261221;return()=>((s=Math.imul(s^s>>>15,2246822519)+1013904223|0)>>>0)/4294967296})()
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
const smooth=t=>t*t*(3-2*t)
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy)
  const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1)
  return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}

const CLASS={motorway:'wide',trunk:'wide',primary:'wide',secondary:'two',tertiary:'two',unclassified:'two',residential:'one',service:'plain',track:'dirt'}
const kindOf=r=>{const k=CLASS[r.kind.replace('_link','')]||'plain';return r.kind.endsWith('_link')&&k==='wide'?'one':(r.surface&&/dirt|unpaved|gravel|ground/.test(r.surface)?'dirt':k)}

function roadTexture(kind,renderer){
  const W=128,H=256,c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=kind==='dirt'?'#5b4a36':'#2b2d33';g.fillRect(0,0,W,H)
  for(let i=0;i<2600;i++){const v=Math.floor(rnd()*40);g.fillStyle=kind==='dirt'?`rgba(${70+v},${55+v},${35+v},.35)`:`rgba(${40+v},${42+v},${48+v},.4)`;g.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1+rnd()*2)}
  const line=(x,w,col,dash)=>{g.fillStyle=col;if(!dash){g.fillRect(x-w/2,0,w,H);return}for(let y=0;y<H;y+=H/2)g.fillRect(x-w/2,y,w,H/4)}
  if(kind==='dirt'){g.fillStyle='rgba(20,14,8,.35)';g.fillRect(W*.3,0,10,H);g.fillRect(W*.62,0,10,H)}
  if(kind==='wide'){line(W*.04,3,'#cfcfc4');line(W*.96,3,'#cfcfc4');line(W*.47,2.4,'#d9b53a');line(W*.53,2.4,'#d9b53a');line(W*.255,2.4,'#cfcfc4',1);line(W*.745,2.4,'#cfcfc4',1)}
  if(kind==='two'){line(W*.06,3,'#cfcfc4');line(W*.94,3,'#cfcfc4');line(W*.5,3,'#d9b53a',1)}
  if(kind==='one'){line(W*.05,2,'rgba(200,200,190,.35)');line(W*.95,2,'rgba(200,200,190,.35)')}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t
}
function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')
  const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,205,120,1)');r.addColorStop(.35,'rgba(255,170,70,.35)');r.addColorStop(1,'rgba(255,150,50,0)')
  g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}

// A flat ribbon along a polyline. Returns position, uv, index arrays appended to out.
function ribbon(out,pts,width,y,tile){
  let len=0
  for(let i=0;i<pts.length-1;i++){
    const [ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<.01)continue
    const nx=-dz/l*width/2,nz=dx/l*width/2,i0=out.p.length/3
    out.p.push(ax+nx,y,az+nz, ax-nx,y,az-nz, bx-nx,y,bz-nz, bx+nx,y,bz+nz)
    out.u.push(0,len/tile, 1,len/tile, 1,(len+l)/tile, 0,(len+l)/tile)
    out.i.push(i0,i0+2,i0+1,i0,i0+3,i0+2);len+=l
    if(i>0){ // round join
      const j0=out.p.length/3;out.p.push(ax,y,az);out.u.push(.3,0)
      for(let k=0;k<=12;k++){const a=k/12*Math.PI*2;out.p.push(ax+Math.cos(a)*width/2,y,az+Math.sin(a)*width/2);out.u.push(.3,0)}
      for(let k=0;k<12;k++)out.i.push(j0,j0+k+2,j0+k+1)
    }
  }
}
const geoOf=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setIndex(o.i);g.computeVertexNormals();return g}
const bucket=()=>({p:[],u:[],i:[]})

function segHash(lines,cell=40){
  const m=new Map(),key=(i,j)=>i*100003+j
  for(const {pts,r} of lines)for(let k=0;k<pts.length-1;k++){
    const [ax,az]=pts[k],[bx,bz]=pts[k+1],pad=r
    for(let i=Math.floor((Math.min(ax,bx)-pad)/cell);i<=Math.floor((Math.max(ax,bx)+pad)/cell);i++)
      for(let j=Math.floor((Math.min(az,bz)-pad)/cell);j<=Math.floor((Math.max(az,bz)+pad)/cell);j++){
        const kk=key(i,j);if(!m.has(kk))m.set(kk,[]);m.get(kk).push([ax,az,bx,bz,r])}}
  // signed gap to nearest line edge: negative when inside
  return (x,z,max=60)=>{let best=1e9,i0=Math.floor(x/cell),j0=Math.floor(z/cell),n=Math.ceil(max/cell)
    for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++){const a=m.get(key(i,j));if(!a)continue
      for(const [ax,az,bx,bz,r] of a){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2))
        const d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r;if(d<best)best=d}}
    return best}
}

export async function templateWorld(canvas,hud){
  const area=new URLSearchParams(location.search).get('area')||'clarksdale'
  const data=await (await fetch((import.meta.env?.BASE_URL||'/')+'road-templates/'+area+'.json')).json()
  const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.toneMapping=T.ACESFilmicToneMapping
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.5,2600)
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture
  const hemi=new T.HemisphereLight(0x8aa0c8,0x1a2418,.4),moon=new T.DirectionalLight(0x9fb4e0,.6)
  moon.position.set(-300,400,200);scene.add(hemi,moon)

  const roads=data.roads.map(r=>({...r,k:kindOf(r),pts:r.pts}))
  const waters=data.waterways.map(pts=>({pts,r:9}))
  const nearRoad=segHash(roads.map(r=>({pts:r.pts,r:r.width/2})))
  const nearWater=segHash(waters,60)

  // ground, with cotton-field banding and darker mud near water
  const SIZE=3600,N=420,ground=new T.PlaneGeometry(SIZE,SIZE,N,N);ground.rotateX(-Math.PI/2)
  const gp=ground.attributes.position,col=new Float32Array(gp.count*3),c=new T.Color()
  for(let i=0;i<gp.count;i++){
    const x=gp.getX(i),z=gp.getZ(i),n=noise(x/170,z/170),n2=noise(x/35,z/35),field=noise(x/320+9,z/320)
    c.setRGB(.035+.025*n+.01*n2,.055+.035*n+.012*n2,.03+.015*n)
    {const k=smooth(Math.max(0,Math.min(1,(field-.52)/.12)));c.lerp(new T.Color(.07+.02*n2,.05+.015*n2,.032+.01*n2),k)}  // tilled soil
    const wd=nearWater(x,z,70);if(wd<70){const t=1-Math.max(0,wd)/70;c.lerp(new T.Color(.05,.06,.045),t*.8)}
    col.set([c.r,c.g,c.b],i*3)
  }
  ground.setAttribute('color',new T.BufferAttribute(col,3))
  const groundMesh=new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}));scene.add(groundMesh)

  // water: ribbons along the waterways plus irregular swamp pools
  const water=new T.MeshStandardMaterial({color:0x14302e,roughness:.12,metalness:.25,transparent:true,opacity:.95,envMapIntensity:.35})
  const mud=new T.MeshStandardMaterial({color:0x1a1a12,roughness:1}),wo=bucket(),mo=bucket()
  for(const w of waters){ribbon(wo,w.pts,16,.05,40);ribbon(mo,w.pts,30,.025,40)}
  scene.add(new T.Mesh(geoOf(mo),mud),new T.Mesh(geoOf(wo),water))
  const pools=[]
  for(const w of waters)for(let k=0;k<w.pts.length;k+=2){
    const [x,z]=w.pts[k];if(rnd()<.55){const r=14+rnd()*34,px=x+(rnd()-.5)*50,pz=z+(rnd()-.5)*50
      if(nearRoad(px,pz,r+10)>r*.6)pools.push([px,pz,r])}}
  const pg=new T.CircleGeometry(1,28);pg.rotateX(-Math.PI/2)
  const poolMesh=new T.InstancedMesh(pg,water,pools.length),mudMesh=new T.InstancedMesh(pg,mud,pools.length),m4=new T.Matrix4()
  pools.forEach(([x,z,r],i)=>{m4.compose(new T.Vector3(x,.06,z),new T.Quaternion().setFromEuler(new T.Euler(0,rnd()*6,0)),new T.Vector3(r,1,r*(.55+rnd()*.5)));poolMesh.setMatrixAt(i,m4)
    m4.compose(new T.Vector3(x,.03,z),new T.Quaternion(),new T.Vector3(r*1.3,1,r*1.3));mudMesh.setMatrixAt(i,m4)})
  scene.add(mudMesh,poolMesh)

  // roads
  const mats={},buckets={}
  for(const r of roads){(buckets[r.k]??=bucket());ribbon(buckets[r.k],r.pts,r.width,.1+(r.k==='wide'?.012:r.k==='two'?.008:0),12)}
  for(const k in buckets){mats[k]=new T.MeshStandardMaterial({map:roadTexture(k,renderer),roughness:k==='dirt'?.95:.38,metalness:k==='dirt'?0:.12,envMapIntensity:.9,polygonOffset:true,polygonOffsetFactor:-1})
    scene.add(new T.Mesh(geoOf(buckets[k]),mats[k]))}

  // street lamps along the bigger roads, glow pools on the asphalt
  const lamps=[]
  for(const r of roads){if(!['wide','two','one'].includes(r.k)||r.width<7)continue
    const gap=r.k==='wide'?48:r.k==='two'?64:90;let carry=gap/2
    for(let i=0;i<r.pts.length-1;i++){const [ax,az]=r.pts[i],[bx,bz]=r.pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)
      for(let d=carry;d<l;d+=gap){const t=d/l,side=lamps.length%2?1:-1,off=r.width/2+1.4
        lamps.push([ax+dx*t+(-dz/l)*off*side,az+dz*0+dz*t+(dx/l)*off*side,Math.atan2(dz,dx),side])}
      carry=(carry-l)%gap;if(carry<0)carry+=gap}}
  const pole=new T.InstancedMesh(new T.CylinderGeometry(.11,.16,7.4,6).translate(0,3.7,0),new T.MeshStandardMaterial({color:0x14161a,roughness:.7}),lamps.length)
  const head=new T.InstancedMesh(new T.BoxGeometry(1.5,.16,.5).translate(-.6,7.4,0),new T.MeshStandardMaterial({color:0xffc880,emissive:0xffae55,emissiveIntensity:3}),lamps.length)
  const pg2=new T.PlaneGeometry(26,26);pg2.rotateX(-Math.PI/2)
  const poolMat=new T.MeshBasicMaterial({map:glowTexture(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8})
  const glow=new T.InstancedMesh(pg2,poolMat,lamps.length)
  lamps.forEach(([x,z,a,side],i)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(0,-a+(side>0?Math.PI:0),0))
    // lamp arm points toward the road: head local -x faces the road
    m4.compose(new T.Vector3(x,0,z),q,new T.Vector3(1,1,1));pole.setMatrixAt(i,m4);head.setMatrixAt(i,m4)
    m4.compose(new T.Vector3(x-Math.cos(-a+(side>0?Math.PI:0))*0,0.16,z),new T.Quaternion(),new T.Vector3(1,1,1))
    const dirx=-Math.sin(a)*-side,dirz=Math.cos(a)*-side
    m4.compose(new T.Vector3(x+dirx*5,.17,z+dirz*5),new T.Quaternion(),new T.Vector3(1,1,1));glow.setMatrixAt(i,m4)})
  scene.add(pole,head,glow)

  // trees: cypress and live oak, thicker beside water. Reeds right at the water line.
  const trunk=new T.MeshStandardMaterial({color:0x2a2119,roughness:1}),leaf=new T.MeshStandardMaterial({color:0x1d3320,roughness:1,flatShading:true})
  const oakMat=new T.MeshStandardMaterial({color:0x26402a,roughness:1,flatShading:true}),reedMat=new T.MeshStandardMaterial({color:0x6b7a3a,roughness:1,flatShading:true})
  const spots=[],reeds=[]
  for(let tries=0;tries<42000;tries++){
    const x=(rnd()-.5)*(SIZE-200),z=(rnd()-.5)*(SIZE-200)
    if(nearRoad(x,z,14)<5)continue
    const wd=nearWater(x,z,60)
    if(wd<-1){if(wd>-4&&rnd()<.5)reeds.push([x,z]);continue}
    const p=wd<60?.75-wd/110:.16+noise(x/260,z/260)*.22
    if(rnd()<p&&spots.length<9000)spots.push([x,z,wd<35])
    if(wd<14&&reeds.length<3500&&rnd()<.5)reeds.push([x,z])
  }
  const cyp=spots.filter(s=>s[2]),oak=spots.filter(s=>!s[2])
  const tg=new T.CylinderGeometry(.25,.45,6,5).translate(0,3,0)
  const trunks=new T.InstancedMesh(tg,trunk,spots.length)
  const cypCrown=new T.InstancedMesh(new T.ConeGeometry(2.6,13,6).translate(0,11,0),leaf,cyp.length)
  const oakCrown=new T.InstancedMesh(new T.IcosahedronGeometry(5.2,0).scale(1,.72,1).translate(0,7.4,0),oakMat,oak.length)
  const reedMesh=new T.InstancedMesh(new T.ConeGeometry(.22,2.4,4).translate(0,1.2,0),reedMat,reeds.length)
  const put=(mesh,i,x,z,s,tilt=0)=>{m4.compose(new T.Vector3(x,0,z),new T.Quaternion().setFromEuler(new T.Euler(tilt*(rnd()-.5),rnd()*6,tilt*(rnd()-.5))),new T.Vector3(s,s*(.85+rnd()*.5),s));mesh.setMatrixAt(i,m4)}
  spots.forEach(([x,z],i)=>put(trunks,i,x,z,.7+rnd()*.7));cyp.forEach(([x,z],i)=>put(cypCrown,i,x,z,.7+rnd()*.7));oak.forEach(([x,z],i)=>put(oakCrown,i,x,z,.8+rnd()*.9))
  reeds.forEach(([x,z],i)=>put(reedMesh,i,x,z,.7+rnd()*.7,.35))
  scene.add(trunks,cypCrown,oakCrown,reedMesh)

  // fireflies over the swamp
  const flies=[];for(const w of waters)for(let k=0;k<w.pts.length;k+=3)if(rnd()<.7)flies.push([w.pts[k][0]+(rnd()-.5)*40,w.pts[k][1]+(rnd()-.5)*40,rnd()*6])
  const fp=new Float32Array(flies.length*3),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3))
  const fmat=new T.PointsMaterial({color:0xcaff7a,size:.7,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.9})
  const fireflies=new T.Points(fg,fmat);fireflies.frustumCulled=false;scene.add(fireflies)

  // rain
  const RN=3200,rp=new Float32Array(RN*6),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3))
  const rainMat=new T.LineBasicMaterial({color:0xaec4dc,transparent:true,opacity:.28}),rain=new T.LineSegments(rg,rainMat);rain.frustumCulled=false;scene.add(rain)
  const drops=Array.from({length:RN},()=>[(rnd()-.5)*90,rnd()*40,(rnd()-.5)*90])

  // car
  const car=vehicle(coupe),carRoot=car.root;scene.add(carRoot)
  const head1=new T.SpotLight(0xffe6b8,0,150,.42,.5,1.4),head2=head1.clone();for(const h of [head1,head2]){scene.add(h,h.target)}
  const main=[...roads].filter(r=>r.k==='wide'&&!r.kind.endsWith('_link')).sort((a,b)=>b.pts.length-a.pts.length)[0]||roads[0]
  const mid=Math.floor(main.pts.length/2),[sx,sz]=main.pts[mid],[ex,ez]=main.pts[mid+1]||main.pts[mid-1]
  const st={x:sx+3,z:sz,h:Math.atan2(-(ez-sz),ex-sx),v:0,steer:0,view:0}
  const q=new URLSearchParams(location.search)
  if(q.get('view'))st.view=+q.get('view')
  if(q.get('at')==='water'){const w=waters[+q.get('n')||0].pts;const p=w[Math.floor(w.length/2)];st.x=p[0]+14;st.z=p[1]}
  const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyM')hud.toggleMap?.();if(e.code==='KeyC')st.view=(st.view+1)%3;if(e.code==='KeyR')setRain(rainOn?0:1);if(e.code==='KeyT')cycleTime();if(e.code==='Space')e.preventDefault()})
  addEventListener('keyup',e=>keys[e.code]=0)

  // time of day
  const TIMES={
    night:{sky:0x070c12,fog:.0042,hemi:.32,moon:.55,lamp:1,env:.2,exp:1.25},
    dusk:{sky:0x4a3a45,fog:.0026,hemi:.9,moon:.9,lamp:.6,env:.45,exp:1.1},
    dawn:{sky:0x9a8f86,fog:.0022,hemi:1.4,moon:1.5,lamp:.15,env:.7,exp:1}}
  let timeName='night',rainOn=1,nightK=1
  function cycleTime(){setTime(timeName==='night'?'dusk':timeName==='dusk'?'dawn':'night')}
  function setTime(n){timeName=n;const t=TIMES[n];scene.background=new T.Color(t.sky);scene.fog=new T.FogExp2(t.sky,t.fog+(rainOn?.0008:0))
    hemi.intensity=t.hemi;moon.intensity=t.moon;poolMat.opacity=.8*t.lamp;head.material.emissiveIntensity=.8+2.4*t.lamp
    scene.environmentIntensity=t.env;renderer.toneMappingExposure=t.exp;nightK=n==='night'?1:n==='dusk'?.45:0;fmat.opacity=n==='dawn'?0:.9;hud.time(n)}
  function setRain(v){rainOn=v;rain.visible=!!v;wetness();setTime(timeName);hud.rain(v)}
  function wetness(){for(const k in mats){mats[k].roughness=k==='dirt'?(rainOn?.7:.95):(rainOn?.22:.5)}}
  setTime(q.get('time')||'night');setRain(q.get('rain')==='0'?0:1)

  function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
  addEventListener('resize',resize);resize()
  const cam=new T.Vector3(),look=new T.Vector3(),clock=new T.Clock()
  camera.position.set(st.x-Math.cos(st.h)*13,5.5,st.z+Math.sin(st.h)*13)
  let tt=0
  renderer.setAnimationLoop(()=>{
    const dt=Math.min(clock.getDelta(),.05);tt+=dt
    // drive
    const thr=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),str=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)
    const gap=nearRoad(st.x,st.z,6),surf=gap<0?1:0,wd=nearWater(st.x,st.z,12),inWater=wd<0&&!surf
    const vmax=surf?44:inWater?5:15
    st.v+=(thr>0?(st.v<vmax?15:0):thr<0?(st.v>0?-34:-9):0)*dt
    if(keys.Space)st.v-=Math.sign(st.v)*Math.min(Math.abs(st.v),36*dt)
    st.v*=Math.exp(-(surf?.06:inWater?1.6:.55)*dt)
    if(st.v>vmax)st.v-=(st.v-vmax)*Math.min(1,2*dt)
    st.steer+=(str*Math.max(.12,.55-Math.abs(st.v)*.011)-st.steer)*(1-Math.exp(-9*dt))
    st.h+=st.v/2.8*Math.tan(st.steer)*dt
    st.x+=Math.cos(st.h)*st.v*dt;st.z-=Math.sin(st.h)*st.v*dt
    const lim=SIZE/2-60;st.x=Math.max(-lim,Math.min(lim,st.x));st.z=Math.max(-lim,Math.min(lim,st.z))
    carRoot.position.set(st.x,inWater?-.05:0,st.z);carRoot.rotation.y=st.h
    car.update(tt,st.v,dt,nightK,false,false,{steer:-st.steer,throttle:thr,brake:keys.Space},rainOn)
    const fx=Math.cos(st.h),fz=-Math.sin(st.h),px=-fz,pz=fx,hon=.25+nightK*1.2+(timeName==='dusk'?.5:0)
    head1.intensity=head2.intensity=timeName==='dawn'?0:230*hon
    head1.position.set(st.x+fx*2.2+px*.65,.8,st.z+fz*2.2+pz*.65);head2.position.set(st.x+fx*2.2-px*.65,.8,st.z+fz*2.2-pz*.65)
    head1.target.position.set(st.x+fx*40+px*3,0,st.z+fz*40+pz*3);head2.target.position.set(st.x+fx*40-px*3,0,st.z+fz*40-pz*3)
    // camera: 0 chase, 1 high top-down (like the reference), 2 wide
    const v=st.view,back=[13,5,34][v],up=[5.5,40,60][v],ahead=[8,7,4][v]
    cam.set(st.x-fx*back,up,st.z-fz*back);look.set(st.x+fx*ahead,0,st.z+fz*ahead)
    if(!st.snapped){camera.position.copy(cam);st.snapped=1}else camera.position.lerp(cam,1-Math.exp(-5*dt));camera.lookAt(look)
    // rain follows the camera
    if(rainOn){for(let i=0;i<RN;i++){const d=drops[i];d[1]-=38*dt;if(d[1]<0){d[1]=40;d[0]=(rnd()-.5)*90;d[2]=(rnd()-.5)*90}
      const x=camera.position.x+d[0],z=camera.position.z+d[2];rp.set([x,d[1],z,x-.12,d[1]+1.1,z-.04],i*6)}
      rg.attributes.position.needsUpdate=true}
    // fireflies drift
    for(let i=0;i<flies.length;i++){const f=flies[i];fp[i*3]=f[0]+Math.sin(tt*.5+f[2])*5;fp[i*3+1]=1.5+Math.sin(tt*.9+f[2]*2)*.9;fp[i*3+2]=f[1]+Math.cos(tt*.4+f[2])*5}
    fg.attributes.position.needsUpdate=true;fmat.size=.55+.25*Math.sin(tt*3)
    hud.pos?.(st.x,st.z,st.h);hud.speed(Math.round(Math.abs(st.v)*2.23694))
    renderer.render(scene,camera)
  })
  return {stats:{roads:roads.length,lamps:lamps.length,trees:spots.length,reeds:reeds.length,pools:pools.length}}
}
